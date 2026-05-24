// a8 - 油田微生物降粘助排原理演示类型定义

export interface MeorParticle {
  id: number;
  x: number;
  y: number;
  type: 'oil' | 'microbe' | 'emulsion' | 'surfactant';
  vx: number;
  vy: number;
  size: number;
  life?: number; // Optional life span for surfactant particles
}

export interface MeorSimulationState {
  viscosity: number;
  productionRate: number;
  microbeCount: number;
  timeElapsed: number;
}
