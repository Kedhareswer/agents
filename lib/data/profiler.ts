import * as stats from 'simple-statistics';
import type { ColumnType, ColumnInfo, ColumnStats, NumericStats, CategoricalStats, CorrelationMatrix } from './types';

export class DataProfiler {
  private data: any[];
  private columns: string[];

  constructor(data: any[]) {
    this.data = data;
    this.columns = data.length > 0 ? Object.keys(data[0]) : [];
  }

  inferColumnType(columnName: string): ColumnType {
    const values = this.data.map(row => row[columnName]).filter(v => v !== null && v !== undefined && v !== '');
    
    if (values.length === 0) return 'text';

    const numericCount = values.filter(v => !isNaN(Number(v)) && v !== '').length;
    const numericRatio = numericCount / values.length;

    if (numericRatio > 0.8) return 'numeric';

    const datePatterns = [
      /^\d{4}-\d{2}-\d{2}/,
      /^\d{2}\/\d{2}\/\d{4}/,
      /^\d{2}-\d{2}-\d{4}/,
    ];
    
    const dateCount = values.filter(v => {
      const str = String(v);
      return datePatterns.some(pattern => pattern.test(str)) || !isNaN(Date.parse(str));
    }).length;

    if (dateCount / values.length > 0.8) return 'datetime';

    const uniqueRatio = new Set(values).size / values.length;
    if (uniqueRatio < 0.05 || new Set(values).size < 20) return 'categorical';

    if (values.every(v => typeof v === 'boolean' || v === 'true' || v === 'false' || v === '0' || v === '1')) {
      return 'boolean';
    }

    return 'text';
  }

  getColumnInfo(columnName: string): ColumnInfo {
    const allValues = this.data.map(row => row[columnName]);
    const missing = allValues.filter(v => v === null || v === undefined || v === '').length;
    const validValues = allValues.filter(v => v !== null && v !== undefined && v !== '');
    
    return {
      name: columnName,
      type: this.inferColumnType(columnName),
      missing,
      missingPercent: (missing / allValues.length) * 100,
      unique: new Set(validValues).size,
      sample: validValues.slice(0, 5),
    };
  }

  computeNumericStats(columnName: string): NumericStats | null {
    const values = this.data
      .map(row => Number(row[columnName]))
      .filter(v => !isNaN(v));

    if (values.length === 0) return null;

    const sorted = [...values].sort((a, b) => a - b);

    return {
      mean: stats.mean(values),
      median: stats.median(values),
      std: stats.standardDeviation(values),
      min: stats.min(values),
      max: stats.max(values),
      q25: stats.quantile(sorted, 0.25),
      q75: stats.quantile(sorted, 0.75),
    };
  }

  computeCategoricalStats(columnName: string): CategoricalStats | null {
    const values = this.data
      .map(row => String(row[columnName]))
      .filter(v => v !== 'null' && v !== 'undefined' && v !== '');

    if (values.length === 0) return null;

    const counts = new Map<string, number>();
    values.forEach(v => counts.set(v, (counts.get(v) || 0) + 1));

    const topValues = Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([value, count]) => ({
        value,
        count,
        percent: (count / values.length) * 100,
      }));

    return {
      topValues,
      uniqueCount: counts.size,
    };
  }

  computeAllStats(): ColumnStats[] {
    return this.columns.map(col => {
      const info = this.getColumnInfo(col);
      const stat: ColumnStats = {
        column: col,
        type: info.type,
        missing: info.missing,
        missingPercent: info.missingPercent,
      };

      if (info.type === 'numeric') {
        stat.numeric = this.computeNumericStats(col) || undefined;
      } else if (info.type === 'categorical' || info.type === 'boolean') {
        stat.categorical = this.computeCategoricalStats(col) || undefined;
      }

      return stat;
    });
  }

  computeCorrelations(): CorrelationMatrix | null {
    const numericColumns = this.columns.filter(col => this.inferColumnType(col) === 'numeric');
    
    if (numericColumns.length < 2) return null;

    const matrix: number[][] = [];

    for (const col1 of numericColumns) {
      const row: number[] = [];
      const values1 = this.data.map(r => Number(r[col1])).filter(v => !isNaN(v));

      for (const col2 of numericColumns) {
        const values2 = this.data.map(r => Number(r[col2])).filter(v => !isNaN(v));
        
        if (values1.length === values2.length && values1.length > 1) {
          try {
            const corr = stats.sampleCorrelation(values1, values2);
            row.push(isNaN(corr) ? 0 : corr);
          } catch {
            row.push(0);
          }
        } else {
          row.push(col1 === col2 ? 1 : 0);
        }
      }
      matrix.push(row);
    }

    return { columns: numericColumns, matrix };
  }

  getSample(n: number = 100): any[] {
    return this.data.slice(0, n);
  }
}
