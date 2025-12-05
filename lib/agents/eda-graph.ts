import { StateGraph, START, END, Annotation } from '@langchain/langgraph';
import { ChatGoogleGenerativeAI } from '@langchain/google-genai';
import { DataProfiler } from '../data/profiler';
import { db, datasets, edaRuns } from '../db';
import { eq } from 'drizzle-orm';
import type { EdaSummary, PlotConfig } from '../data/types';

const EdaState = Annotation.Root({
  datasetId: Annotation<string>,
  data: Annotation<any[]>,
  columns: Annotation<string[]>,
  profiler: Annotation<DataProfiler | null>,
  summary: Annotation<EdaSummary | null>,
  textSummary: Annotation<string>,
  error: Annotation<string | null>,
});

async function loadDataset(state: typeof EdaState.State) {
  try {
    const dataset = await db.query.datasets.findFirst({
      where: eq(datasets.id, state.datasetId),
    });

    if (!dataset || !dataset.sampleJson) {
      return { error: 'Dataset not found or no data available' };
    }

    const data = dataset.sampleJson as any[];
    const profiler = new DataProfiler(data);

    return {
      data,
      columns: data.length > 0 ? Object.keys(data[0]) : [],
      profiler,
      error: null,
    };
  } catch (error) {
    return { error: `Failed to load dataset: ${error}` };
  }
}

async function computeStats(state: typeof EdaState.State) {
  if (!state.profiler || state.error) {
    return { error: state.error || 'No profiler available' };
  }

  try {
    const columns = state.profiler['columns'];
    const columnInfos = columns.map(col => state.profiler!.getColumnInfo(col));
    const stats = state.profiler.computeAllStats();
    const correlations = state.profiler.computeCorrelations();

    const summary: EdaSummary = {
      nRows: state.data.length,
      nCols: columns.length,
      columns: columnInfos,
      stats,
      correlations: correlations || undefined,
      plots: [],
      textSummary: '',
    };

    return { summary };
  } catch (error) {
    return { error: `Failed to compute stats: ${error}` };
  }
}

async function generateDefaultPlots(state: typeof EdaState.State) {
  if (!state.summary || !state.profiler || state.error) {
    return { error: state.error || 'No summary available' };
  }

  try {
    const plots: PlotConfig[] = [];
    const numericCols = state.summary.columns.filter(c => c.type === 'numeric');
    const categoricalCols = state.summary.columns.filter(c => c.type === 'categorical');

    if (numericCols.length > 0) {
      const col = numericCols[0].name;
      const values = state.data.map(row => Number(row[col])).filter(v => !isNaN(v));
      const bins = 20;
      const min = Math.min(...values);
      const max = Math.max(...values);
      const binSize = (max - min) / bins;

      const histogram = Array.from({ length: bins }, (_, i) => {
        const binStart = min + i * binSize;
        const binEnd = binStart + binSize;
        const count = values.filter(v => v >= binStart && v < binEnd).length;
        return { bin: `${binStart.toFixed(2)}`, count };
      });

      plots.push({
        id: `hist-${col}`,
        type: 'histogram',
        title: `Distribution of ${col}`,
        xColumn: col,
        data: histogram,
      });
    }

    if (categoricalCols.length > 0) {
      const col = categoricalCols[0].name;
      const catStats = state.profiler.computeCategoricalStats(col);
      
      if (catStats) {
        plots.push({
          id: `bar-${col}`,
          type: 'bar',
          title: `Top values of ${col}`,
          xColumn: col,
          data: catStats.topValues.map(v => ({
            category: v.value,
            count: v.count,
          })),
        });
      }
    }

    if (numericCols.length >= 2) {
      const xCol = numericCols[0].name;
      const yCol = numericCols[1].name;
      
      const scatterData = state.data
        .filter(row => !isNaN(Number(row[xCol])) && !isNaN(Number(row[yCol])))
        .slice(0, 500)
        .map(row => ({
          x: Number(row[xCol]),
          y: Number(row[yCol]),
        }));

      plots.push({
        id: `scatter-${xCol}-${yCol}`,
        type: 'scatter',
        title: `${yCol} vs ${xCol}`,
        xColumn: xCol,
        yColumn: yCol,
        data: scatterData,
      });
    }

    return {
      summary: {
        ...state.summary,
        plots,
      },
    };
  } catch (error) {
    return { error: `Failed to generate plots: ${error}` };
  }
}

async function generateTextSummary(state: typeof EdaState.State) {
  if (!state.summary || state.error) {
    return { error: state.error || 'No summary available' };
  }

  try {
    const model = new ChatGoogleGenerativeAI({
      model: 'gemini-1.5-flash',
      apiKey: process.env.GOOGLE_API_KEY,
      temperature: 0.3,
    });

    const prompt = `You are a senior data scientist. Analyze this dataset summary and provide a concise, professional EDA report.

Dataset Overview:
- Rows: ${state.summary.nRows}
- Columns: ${state.summary.nCols}

Columns:
${state.summary.columns.map(c => `- ${c.name} (${c.type}): ${c.missingPercent.toFixed(1)}% missing, ${c.unique} unique values`).join('\n')}

Statistics:
${JSON.stringify(state.summary.stats.slice(0, 5), null, 2)}

Correlations:
${state.summary.correlations ? JSON.stringify(state.summary.correlations, null, 2) : 'Not available'}

Provide:
1. Key observations about data quality
2. Notable patterns or distributions
3. Potential data issues to address
4. Recommended next steps for analysis

Keep it concise and actionable.`;

    const response = await model.invoke(prompt);
    const textSummary = response.content.toString();

    return { textSummary };
  } catch (error) {
    return { textSummary: 'Failed to generate AI summary, but EDA completed successfully.' };
  }
}

async function saveResults(state: typeof EdaState.State) {
  if (!state.summary || state.error) {
    return { error: state.error || 'No summary to save' };
  }

  try {
    await db.insert(edaRuns).values({
      datasetId: state.datasetId,
      summaryJson: state.summary as any,
      correlationJson: state.summary.correlations as any,
      plotsJson: state.summary.plots as any,
      textSummary: state.textSummary,
    });

    await db.update(datasets)
      .set({ status: 'completed' })
      .where(eq(datasets.id, state.datasetId));

    return { error: null };
  } catch (error) {
    return { error: `Failed to save results: ${error}` };
  }
}

export function createEdaGraph() {
  const graph = new StateGraph(EdaState)
    .addNode('load', loadDataset)
    .addNode('stats', computeStats)
    .addNode('plots', generateDefaultPlots)
    .addNode('summary', generateTextSummary)
    .addNode('save', saveResults)
    .addEdge(START, 'load')
    .addEdge('load', 'stats')
    .addEdge('stats', 'plots')
    .addEdge('plots', 'summary')
    .addEdge('summary', 'save')
    .addEdge('save', END);

  return graph.compile();
}

export async function runEda(datasetId: string) {
  const graph = createEdaGraph();
  const result = await graph.invoke({
    datasetId,
    data: [],
    columns: [],
    profiler: null,
    summary: null,
    textSummary: '',
    error: null,
  });

  return result;
}
