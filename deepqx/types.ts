export interface DataPoint {
  [key: string]: string | number;
}

export interface MetricConfig {
  key: string;
  color: string;
  minThreshold?: number;
  maxThreshold?: number;
  enabled: boolean;
}

export interface AnalysisResult {
  trendAnalysis: string;
  anomalyDetection: string;
  recommendations: string;
}

export enum LoadingState {
  IDLE = 'IDLE',
  PARSING = 'PARSING',
  ANALYZING = 'ANALYZING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR'
}

export interface AppState {
  data: DataPoint[];
  metrics: MetricConfig[];
  xAxisKey: string; // usually 'Date' or '旬度'
  analysis: AnalysisResult | null;
  loadingState: LoadingState;
  errorMessage?: string;
}