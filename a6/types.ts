
export enum SimulationStage {
  INITIAL = 'INITIAL',
  FRACTURING = 'FRACTURING',
  PROPPING = 'PROPPING',
  PRODUCTION = 'PRODUCTION'
}

export interface SensorData {
  time: number;
  pressure: number;
  flowRate: number;
  sandConcentration: number;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}
