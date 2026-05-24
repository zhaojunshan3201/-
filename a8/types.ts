
export interface Particle {
  id: number;
  x: number;
  y: number;
  type: 'oil' | 'microbe' | 'emulsion' | 'surfactant';
  vx: number;
  vy: number;
  size: number;
  life?: number; // Optional life span for surfactant particles
}

export interface SimulationState {
  viscosity: number;
  productionRate: number;
  microbeCount: number;
  timeElapsed: number;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}
