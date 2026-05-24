// a5 - 油田注氮气辅助蒸汽吞吐仿真系统类型定义

export enum N2HuffSimulationPhase {
  INJECTION = 'INJECTION',
  SOAKING = 'SOAKING',
  PRODUCTION = 'PRODUCTION',
  IDLE = 'IDLE'
}

export enum N2HuffInjectionMode {
  PRE_INJECTION = 'PRE_INJECTION', // 氮气前置
  CO_INJECTION = 'CO_INJECTION'    // 氮气同注
}

export interface N2HuffPhaseInfo {
  id: N2HuffSimulationPhase;
  title: string;
  description: string;
  benefits: string[];
}
