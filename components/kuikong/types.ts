// a4 - 稠油藏亏空块注水开发原理演示系统类型定义

export enum KuikongSimulationState {
  IDLE = 'IDLE',
  RUNNING = 'RUNNING',
  PAUSED = 'PAUSED',
  DEPLETED = 'DEPLETED'
}

export interface KuikongSimulationParams {
  viscosity: number; // Oil viscosity (mPa·s)
  initialVoidage: number; // 0-1 percentage of reservoir currently empty/depleted
  injectionRate: number; // Water injection volume per step
  porosity: number;
  permeability: number; // Reservoir permeability (mD)
  waterViscosity: number; // Water viscosity (mPa·s)
}

export interface KuikongMetricPoint {
  time: number;
  pressure: number;
  oilRecovery: number;
  waterCut: number;
  voidage: number;
}
