export interface DataRow {
  [key: string]: any;
}

export interface DataSet {
  fileName: string;
  headers: string[];
  data: DataRow[];
  numericColumns: string[];
  categoricalColumns: string[];
}

export interface AIAnalysisResult {
  summary: string;
  keyFindings: string[];
  recommendations: string[];
}

export enum AnalysisStatus {
  IDLE = 'IDLE',
  ANALYZING = 'ANALYZING',
  COMPLETED = 'COMPLETED',
  ERROR = 'ERROR'
}
