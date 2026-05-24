
export enum SimulationPhase {
  IDLE = 'IDLE',
  INJECTION = 'INJECTION', // 注汽阶段
  SOAKING = 'SOAKING',     // 焖井阶段
  PRODUCTION = 'PRODUCTION' // 采油阶段
}

export interface ReservoirState {
  temperature: number;      // 摄氏度
  pressure: number;         // MPa
  oilViscosity: number;    // mPa·s
  productionRate: number;   // m³/d
  cumulativeOil: number;    // m³
  cycleCount: number;       // 吞吐轮次
}

export interface Message {
  role: 'user' | 'assistant';
  content: string;
}
