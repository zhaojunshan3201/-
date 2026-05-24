
export enum SimulationPhase {
  INJECTION = 'INJECTION',
  SOAKING = 'SOAKING',
  PRODUCTION = 'PRODUCTION',
  IDLE = 'IDLE'
}

export enum InjectionMode {
  PRE_INJECTION = 'PRE_INJECTION', // 氮气前置
  CO_INJECTION = 'CO_INJECTION'    // 氮气同注
}

export interface PhaseInfo {
  id: SimulationPhase;
  title: string;
  description: string;
  benefits: string[];
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}
