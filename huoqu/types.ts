
export interface ZoneData {
  id: string;
  name: string;
  color: string;
  description: string;
  temperature: string;
  chemicalProcess: string;
}

export interface SimulationState {
  progress: number; // 0 to 100
  isRunning: boolean;
  speed: number;
  temperature: number;
  oilRecovery: number;
  airInjectionRate: number;
  thermalDiffusivity: number; // New parameter: controlling heat spread
}

export interface ProductionPoint {
  time: number;
  oilRate: number;
  cumulativeOil: number;
  temperature: number;
}
