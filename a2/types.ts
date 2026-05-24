
export enum WellType {
  INJECTOR = 'INJECTOR',
  PRODUCER = 'PRODUCER'
}

export interface Well {
  id: string;
  name: string;
  type: WellType;
  x: number; // 0-100 percentage
  y: number; // 0-100 percentage
  status: 'active' | 'inactive';
  rate: number; // m3/d
  waterCut?: number; // % (for producers)
}

export interface ProductionData {
  time: number; // days
  oilRate: number;
  waterRate: number;
  injectionRate: number;
  reservoirPressure: number;
  waterCut: number;
}

export interface SimulationState {
  wells: Well[];
  currentDay: number;
  history: ProductionData[];
  isSimulating: boolean;
  globalInjectionMultiplier: number;
}
