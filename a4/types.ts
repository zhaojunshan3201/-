
export enum SimulationState {
  IDLE = 'IDLE',
  RUNNING = 'RUNNING',
  PAUSED = 'PAUSED',
  DEPLETED = 'DEPLETED'
}

export interface SimulationParams {
  viscosity: number; // Oil viscosity (mPa·s)
  initialVoidage: number; // 0-1 percentage of reservoir currently empty/depleted
  injectionRate: number; // Water injection volume per step
  porosity: number;
  permeability: number; // Reservoir permeability (mD)
  waterViscosity: number; // Water viscosity (mPa·s)
}

export interface MetricPoint {
  time: number;
  pressure: number;
  oilRecovery: number;
  waterCut: number;
  voidage: number;
}
