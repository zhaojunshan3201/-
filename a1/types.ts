
export enum SimulationPhase {
  INJECTION = 'INJECTION',
  SOAKING = 'SOAKING',
  PRODUCTION = 'PRODUCTION'
}

export interface MechanismInfo {
  title: string;
  description: string;
  icon: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  content: string;
}
