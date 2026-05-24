
export enum WashMode {
  IDLE = 'IDLE',
  POSITIVE = 'POSITIVE', // 正洗
  REVERSE = 'REVERSE',  // 反洗
  PRODUCTION = 'PRODUCTION' // 正常生产
}

export interface WellStats {
  pumpPressure: number; // Mpa
  flowRate: number;    // m³/h
  temperature: number; // ℃
  debrisLevel: number; // 0-100%
  casingPressure: number; // Mpa
}

export interface Message {
  role: 'user' | 'assistant';
  content: string;
}
