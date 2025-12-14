export interface DataRow {
  [key: string]: string | number | boolean | Date | null;
}

export interface Dataset {
  fileName: string;
  columns: string[];
  data: DataRow[];
  numericColumns: string[];
  categoricalColumns: string[];
}

export interface MonthlyStats {
  date: string;
  wellCount: number;
  avgSteam: number;       // 本轮注汽量
  avgDrainage: number;    // 本轮排水期
  avgOilCurrent: number;  // 本轮同期产油
  avgOilPrev: number;     // 上轮同期产油
  oilSightCount: number;  // 月度见油次数 (Total count based on dates)
}

export interface CnpcReport {
  effectiveness: { name: string; value: number }[];
  monthlyStats: MonthlyStats[];
  measureTypeStats: {
    type: string;
    currentCount: number;
    prevCount: number;
    currentOil: number;
    prevOil: number;
  }[];
}

export interface AnalysisResult {
  summary: string;
  keyInsights: string[];
  risks: string[];
  recommendations: string[];
}

export enum AppState {
  DASHBOARD, // Default state is now dashboard (with mock data)
  PROCESSING,
  ERROR
}