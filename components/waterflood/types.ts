
export enum WaterFloodWellType {
  INJECTOR = 'INJECTOR',
  PRODUCER = 'PRODUCER'
}

export interface WaterFloodWell {
  id: string;
  name: string;
  type: WaterFloodWellType;
  x: number; // 0-100 percentage
  y: number; // 0-100 percentage
  status: 'active' | 'inactive';
  rate: number; // m3/d
  waterCut?: number; // % (for producers)
}

export interface WaterFloodProductionData {
  time: number; // days
  oilRate: number;
  waterRate: number;
  injectionRate: number;
  reservoirPressure: number;
  waterCut: number;
}

export interface WaterFloodSimulationState {
  wells: WaterFloodWell[];
  currentDay: number;
  history: WaterFloodProductionData[];
  isSimulating: boolean;
  globalInjectionMultiplier: number;
}
