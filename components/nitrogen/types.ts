
export enum NitrogenSimulationPhase {
  INJECTION = 'INJECTION',
  SOAKING = 'SOAKING',
  PRODUCTION = 'PRODUCTION'
}

export interface NitrogenMechanismInfo {
  title: string;
  description: string;
  icon: string;
}

export interface NitrogenChatMessage {
  role: 'user' | 'model';
  content: string;
}
