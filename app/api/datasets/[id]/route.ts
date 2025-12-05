import { NextRequest, NextResponse } from 'next/server';
import { db, datasets, edaRuns } from '@/lib/db';
import { eq } from 'drizzle-orm';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const dataset = await db.query.datasets.findFirst({
      where: eq(datasets.id, id),
    });

    if (!dataset) {
      return NextResponse.json({ error: 'Dataset not found' }, { status: 404 });
    }

    const eda = await db.query.edaRuns.findFirst({
      where: eq(edaRuns.datasetId, id),
      orderBy: (edaRuns, { desc }) => [desc(edaRuns.createdAt)],
    });

    return NextResponse.json({
      dataset: {
        id: dataset.id,
        name: dataset.name,
        rows: dataset.nRows,
        columns: dataset.nCols,
        status: dataset.status,
        createdAt: dataset.createdAt,
      },
      eda: eda ? {
        summary: eda.summaryJson,
        correlations: eda.correlationJson,
        plots: eda.plotsJson,
        textSummary: eda.textSummary,
        createdAt: eda.createdAt,
      } : null,
    });
  } catch (error) {
    console.error('Dataset fetch error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch dataset', details: String(error) },
      { status: 500 }
    );
  }
}
