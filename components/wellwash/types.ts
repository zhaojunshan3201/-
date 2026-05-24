// a9 - 油田洗井工艺原理演示类型定义

export enum WellWashMode {
  IDLE = 'IDLE',
  POSITIVE = 'POSITIVE', // 正洗
  REVERSE = 'REVERSE',  // 反洗
  PRODUCTION = 'PRODUCTION' // 正常生产
}

export interface WellWashStats {
  pumpPressure: number; // Mpa
  flowRate: number;    // m³/h
  temperature: number; // ℃
  debrisLevel: number; // 0-100%
  casingPressure: number; // Mpa
}
