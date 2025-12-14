export interface WellRow {
  id: string; // generated unique id
  wellName: string; // 井号
  date: string; // 生产日期 (YYYY/MM/DD)
  liquid: number; // 日产液
  oil: number; // 日产油
  mixOil: number; // 日掺油
  waterContent: number; // 含水
  gas: number; // 日产气
  station: string; // 计量站
  block: string; // 区块
  note: string; // 备注
}

export interface ComparisonResult {
  wellName: string;
  diffLiquid: number;
  diffOil: number;
  diffMixOil: number;
  diffWater: number;
  diffGas: number;
  note: string; // Calculated reason
  station: string;
  block: string;
  // Raw stats for A and B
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
