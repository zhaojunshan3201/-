
export enum StrokePhase {
  UPSTROKE = 'UPSTROKE',
  DOWNSTROKE = 'DOWNSTROKE',
  IDLE = 'IDLE'
}

export interface SimulationState {
  isRunning: boolean;
  phase: StrokePhase;
  position: number; // 0 to 1
  speed: number;
  strokeLength: number;
  isTaggingEnabled: boolean;
  lastTagTime: number | null;
  efficiency: number;
  scalingLevel: number; // 0 to 100, representing sand/scaling buildup
}

export interface DynamometerDataPoint {
  displacement: number;
  load: number;
  type?: 'normal' | 'tagging';
}
