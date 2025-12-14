export interface AuthUser {
  id: number;
  username: string;
  role: 'admin' | 'user';
  phone?: string;
  group_name?: string;
}

export interface LoginResponse {
  token: string;
  user: AuthUser;
}

export interface ForumPost {
  id: number;
  title: string;
  author: string;
  date: string;
  replies: number;
  views: number;
  tag: string;
  summary: string;
  images?: string[];
}

export interface HotTopic {
  id: number;
  title: string;
  views: number;
}

export interface ProductionIndicator {
  id: number;
  metric_date: string;
  name: string;
  value: number;
  extra?: any;
}

export interface KeySituation {
  id: number;
  name: string;
  category: string;
  date: string;
  publisher: string;
  status: string;
  details: string;
}

export interface ProblemWell {
  id: number;
  wellNo: string;
  block: string;
  date: string;
  reason: string;
  liquid: number;
  oil: number;
  advice: string;
  predictedGain: number;
  normalDynagraph?: string;
  currentDynagraph?: string;
}

export interface TeamMember {
  id: number;
  name: string;
  gender: string;
  age: number;
  contact: string;
  role: string;
  avatar?: string;
}

// ========== DeepQX 曲线管理系统类型 ==========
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

export interface CurveAppState {
  data: DataPoint[];
  metrics: MetricConfig[];
  xAxisKey: string;
  analysis: AnalysisResult | null;
  loadingState: LoadingState;
  errorMessage?: string;
}

// ========== 油井对比分析系统类型 ==========
export interface WellRow {
  id: string;
  wellName: string;
  date: string;
  liquid: number;
  oil: number;
  mixOil: number;
  waterContent: number;
  gas: number;
  station: string;
  block: string;
  note: string;
}

export interface ComparisonResult {
  wellName: string;
  diffLiquid: number;
  diffOil: number;
  diffMixOil: number;
  diffWater: number;
  diffGas: number;
  note: string;
  station: string;
  block: string;
  liquidA: number;
  oilA: number;
  waterA: number;
  liquidB: number;
  oilB: number;
  waterB: number;
}

export interface SummaryStats {
  category: string;
  count: number;
  diffLiquid: number;
  diffOil: number;
}

export interface ComparisonConfig {
  startA: string;
  endA: string;
  startB: string;
  endB: string;
  selectedStations: string[];
}

export interface ProblemWellDb {
  id: number;
  well_no: string;
  block: string;
  date: string;
  reason: string;
  liquid: number;
  oil: number;
  advice: string;
  predicted_gain: number;
  normal_dynagraph_url?: string;
  current_dynagraph_url?: string;
}

// ========== 措施井跟踪系统类型 ==========
export interface MonthlyMeasureStats {
  date: string;
  wellCount: number;
  avgSteam: number;
  avgDrainage: number;
  avgOilCurrent: number;
  avgOilPrev: number;
  oilSightCount: number;
}

export interface MeasureTypeStats {
  type: string;
  currentCount: number;
  prevCount: number;
  currentOil: number;
  prevOil: number;
}

export interface MeasureReport {
  effectiveness: { name: string; value: number }[];
  monthlyStats: MonthlyMeasureStats[];
  measureTypeStats: MeasureTypeStats[];
}

export interface MeasureDataset {
  fileName: string;
  columns: string[];
  data: Record<string, any>[];
  numericColumns: string[];
  categoricalColumns: string[];
}

// ========== 注汽井跟踪系统类型 ==========
export interface SteamInjectionDataRow {
  [key: string]: any;
}

export interface SteamInjectionDataSet {
  fileName: string;
  headers: string[];
  data: SteamInjectionDataRow[];
  numericColumns: string[];
  categoricalColumns: string[];
}

export type SubTabType = 'measure-tracking' | 'occupied-wells' | 'production-status' | 'abcd-classification' | 'block-measure' | 'monthly-measure' | 'measure-forecast' | 'problem-wells' | 'zhuchuan-wells' | 'comparison-analysis' | 'steam-injection';
