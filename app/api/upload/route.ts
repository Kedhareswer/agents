import { NextRequest, NextResponse } from 'next/server';
import Papa from 'papaparse';
import { db, datasets } from '@/lib/db';
import { eq } from 'drizzle-orm';
import { runEda } from '@/lib/agents/eda-graph';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    if (!file.name.endsWith('.csv')) {
      return NextResponse.json({ error: 'Only CSV files are supported' }, { status: 400 });
    }

    const text = await file.text();
    
    const parseResult = await new Promise<Papa.ParseResult<any>>((resolve, reject) => {
      Papa.parse(text, {
        header: true,
        dynamicTyping: true,
        skipEmptyLines: true,
        complete: resolve,
        error: reject,
      });
    });

    if (parseResult.errors.length > 0) {
      return NextResponse.json(
        { error: 'Failed to parse CSV', details: parseResult.errors },
        { status: 400 }
      );
    }

    const data = parseResult.data;
    
    if (data.length === 0) {
      return NextResponse.json({ error: 'CSV file is empty' }, { status: 400 });
    }

    const sample = data.slice(0, 1000);
    const columns = Object.keys(data[0]);
    
    const columnTypes: Record<string, string> = {};
    columns.forEach(col => {
      const values = sample.map(row => row[col]).filter(v => v !== null && v !== undefined);
      const numericCount = values.filter(v => !isNaN(Number(v))).length;
      columnTypes[col] = numericCount / values.length > 0.8 ? 'numeric' : 'text';
    });

    const [dataset] = await db.insert(datasets).values({
      name: file.name,
      nRows: data.length,
      nCols: columns.length,
      status: 'processing',
      sampleJson: sample as any,
      metadataJson: { originalSize: data.length } as any,
      columnTypes: columnTypes as any,
    }).returning();

    runEda(dataset.id).catch(error => {
      console.error('EDA failed:', error);
      db.update(datasets)
        .set({ status: 'failed' })
        .where(eq(datasets.id, dataset.id));
    });

    return NextResponse.json({
      datasetId: dataset.id,
      name: dataset.name,
      rows: dataset.nRows,
      columns: dataset.nCols,
      status: 'processing',
    });
  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json(
      { error: 'Failed to process upload', details: String(error) },
      { status: 500 }
    );
  }
}
