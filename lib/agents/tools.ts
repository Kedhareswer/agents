import { tool } from '@langchain/core/tools';
import { z } from 'zod';
import { db, datasets, edaRuns } from '../db';
import { eq } from 'drizzle-orm';
import { DataProfiler } from '../data/profiler';
import type { PlotConfig } from '../data/types';

export const getDatasetInfo = tool(
  async ({ datasetId }) => {
    const dataset = await db.query.datasets.findFirst({
      where: eq(datasets.id, datasetId),
    });

    if (!dataset) {
      return JSON.stringify({ error: 'Dataset not found' });
    }

    const eda = await db.query.edaRuns.findFirst({
      where: eq(edaRuns.datasetId, datasetId),
      orderBy: (edaRuns, { desc }) => [desc(edaRuns.createdAt)],
    });

    return JSON.stringify({
      dataset: {
        name: dataset.name,
        rows: dataset.nRows,
        columns: dataset.nCols,
        status: dataset.status,
      },
      eda: eda ? {
        summary: eda.summaryJson,
        correlations: eda.correlationJson,
        textSummary: eda.textSummary,
      } : null,
    });
  },
  {
    name: 'get_dataset_info',
    description: 'Get comprehensive information about a dataset including EDA results, statistics, and correlations.',
    schema: z.object({
      datasetId: z.string().describe('The UUID of the dataset'),
    }),
  }
);

export const getColumnStats = tool(
  async ({ datasetId, columnName }) => {
    const dataset = await db.query.datasets.findFirst({
      where: eq(datasets.id, datasetId),
    });

    if (!dataset || !dataset.sampleJson) {
      return JSON.stringify({ error: 'Dataset or sample not found' });
    }

    const data = dataset.sampleJson as any[];
    const profiler = new DataProfiler(data);
    const info = profiler.getColumnInfo(columnName);
    
    let stats: any = { info };

    if (info.type === 'numeric') {
      stats.numeric = profiler.computeNumericStats(columnName);
    } else if (info.type === 'categorical') {
      stats.categorical = profiler.computeCategoricalStats(columnName);
    }

    return JSON.stringify(stats);
  },
  {
    name: 'get_column_stats',
    description: 'Get detailed statistics for a specific column including distribution, missing values, and summary stats.',
    schema: z.object({
      datasetId: z.string().describe('The UUID of the dataset'),
      columnName: z.string().describe('The name of the column to analyze'),
    }),
  }
);

export const generatePlot = tool(
  async ({ datasetId, plotType, xColumn, yColumn, title }) => {
    const dataset = await db.query.datasets.findFirst({
      where: eq(datasets.id, datasetId),
    });

    if (!dataset || !dataset.sampleJson) {
      return JSON.stringify({ error: 'Dataset or sample not found' });
    }

    const data = dataset.sampleJson as any[];
    const profiler = new DataProfiler(data);

    let plotData: any[] = [];
    let plotConfig: PlotConfig;

    if (plotType === 'histogram' && xColumn) {
      const values = data.map(row => Number(row[xColumn])).filter(v => !isNaN(v));
      const bins = 20;
      const min = Math.min(...values);
      const max = Math.max(...values);
      const binSize = (max - min) / bins;

      const histogram = Array.from({ length: bins }, (_, i) => {
        const binStart = min + i * binSize;
        const binEnd = binStart + binSize;
        const count = values.filter(v => v >= binStart && v < binEnd).length;
        return { bin: `${binStart.toFixed(2)}-${binEnd.toFixed(2)}`, count };
      });

      plotConfig = {
        id: `plot-${Date.now()}`,
        type: 'histogram',
        title: title || `Distribution of ${xColumn}`,
        xColumn,
        data: histogram,
      };
    } else if (plotType === 'bar' && xColumn) {
      const profiler = new DataProfiler(data);
      const catStats = profiler.computeCategoricalStats(xColumn);
      
      plotData = catStats?.topValues.map(v => ({
        category: v.value,
        count: v.count,
      })) || [];

      plotConfig = {
        id: `plot-${Date.now()}`,
        type: 'bar',
        title: title || `Top values of ${xColumn}`,
        xColumn,
        data: plotData,
      };
    } else if (plotType === 'scatter' && xColumn && yColumn) {
      plotData = data
        .filter(row => !isNaN(Number(row[xColumn])) && !isNaN(Number(row[yColumn])))
        .slice(0, 500)
        .map(row => ({
          x: Number(row[xColumn]),
          y: Number(row[yColumn]),
        }));

      plotConfig = {
        id: `plot-${Date.now()}`,
        type: 'scatter',
        title: title || `${yColumn} vs ${xColumn}`,
        xColumn,
        yColumn,
        data: plotData,
      };
    } else {
      return JSON.stringify({ error: 'Invalid plot configuration' });
    }

    return JSON.stringify(plotConfig);
  },
  {
    name: 'generate_plot',
    description: 'Generate a plot (histogram, bar chart, or scatter plot) for visualizing data. Returns plot configuration that can be rendered.',
    schema: z.object({
      datasetId: z.string().describe('The UUID of the dataset'),
      plotType: z.enum(['histogram', 'bar', 'scatter']).describe('Type of plot to generate'),
      xColumn: z.string().describe('Column name for x-axis'),
      yColumn: z.string().optional().describe('Column name for y-axis (required for scatter plots)'),
      title: z.string().optional().describe('Custom title for the plot'),
    }),
  }
);

export const recommendNextSteps = tool(
  async ({ datasetId, goal }) => {
    const dataset = await db.query.datasets.findFirst({
      where: eq(datasets.id, datasetId),
    });

    if (!dataset) {
      return JSON.stringify({ error: 'Dataset not found' });
    }

    const eda = await db.query.edaRuns.findFirst({
      where: eq(edaRuns.datasetId, datasetId),
      orderBy: (edaRuns, { desc }) => [desc(edaRuns.createdAt)],
    });

    const context = {
      nRows: dataset.nRows,
      nCols: dataset.nCols,
      columns: dataset.columnTypes,
      goal,
    };

    return JSON.stringify({
      context,
      recommendations: [
        'Check for missing values and decide on imputation strategy',
        'Examine correlations between features and target variable',
        'Look for outliers using box plots or z-scores',
        'Consider feature engineering based on domain knowledge',
        'Split data into train/test sets before any modeling',
      ],
    });
  },
  {
    name: 'recommend_next_steps',
    description: 'Get recommendations for next analysis steps based on the dataset and user goal (e.g., prediction, clustering, etc.)',
    schema: z.object({
      datasetId: z.string().describe('The UUID of the dataset'),
      goal: z.string().describe('The analysis goal (e.g., "predict churn", "segment customers")'),
    }),
  }
);

export const allTools = [
  getDatasetInfo,
  getColumnStats,
  generatePlot,
  recommendNextSteps,
];
