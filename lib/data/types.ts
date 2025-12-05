export type ColumnType = 'numeric' | 'categorical' | 'datetime' | 'text' | 'boolean';

export interface ColumnInfo {
  name: string;
  type: ColumnType;
  missing: number;
  missingPercent: number;
  unique: number;
  sample: any[];
}

export interface NumericStats {
  mean: number;
  median: number;
  std: number;
  min: number;
  max: number;
  q25: number;
  q75: number;
}

export interface CategoricalStats {
  topValues: Array<{ value: string; count: number; percent: number }>;
  uniqueCount: number;
}

export interface ColumnStats {
  column: string;
  type: ColumnType;
  missing: number;
  missingPercent: number;
  numeric?: NumericStats;
  categorical?: CategoricalStats;
}

export interface CorrelationMatrix {
  columns: string[];
  matrix: number[][];
}

export interface PlotConfig {
  id: string;
  type: 'histogram' | 'bar' | 'scatter' | 'line' | 'box';
  title: string;
  xColumn?: string;
  yColumn?: string;
  data: any[];
  config?: any;
}

export interface EdaSummary {
  nRows: number;
  nCols: number;
  columns: ColumnInfo[];
  stats: ColumnStats[];
  correlations?: CorrelationMatrix;
  plots: PlotConfig[];
  textSummary: string;
}
