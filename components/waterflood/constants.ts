import { WaterFloodWell, WaterFloodWellType, WaterFloodProductionData } from './types';

export const INITIAL_WATERFLOOD_WELLS: WaterFloodWell[] = [
  // injectors (Blue)
  { id: 'I1', name: '注-1', type: WaterFloodWellType.INJECTOR, x: 20, y: 20, status: 'active', rate: 150 },
  { id: 'I2', name: '注-2', type: WaterFloodWellType.INJECTOR, x: 80, y: 20, status: 'active', rate: 160 },
  { id: 'I3', name: '注-3', type: WaterFloodWellType.INJECTOR, x: 50, y: 50, status: 'active', rate: 180 },
  { id: 'I4', name: '注-4', type: WaterFloodWellType.INJECTOR, x: 20, y: 80, status: 'active', rate: 140 },
  { id: 'I5', name: '注-5', type: WaterFloodWellType.INJECTOR, x: 80, y: 80, status: 'active', rate: 170 },
  
  // producers (Red)
  { id: 'P1', name: '采-1', type: WaterFloodWellType.PRODUCER, x: 50, y: 20, status: 'active', rate: 45, waterCut: 15 },
  { id: 'P2', name: '采-2', type: WaterFloodWellType.PRODUCER, x: 20, y: 50, status: 'active', rate: 50, waterCut: 20 },
  { id: 'P3', name: '采-3', type: WaterFloodWellType.PRODUCER, x: 80, y: 50, status: 'active', rate: 48, waterCut: 18 },
  { id: 'P4', name: '采-4', type: WaterFloodWellType.PRODUCER, x: 50, y: 80, status: 'active', rate: 52, waterCut: 22 },
];

export const INITIAL_WATERFLOOD_HISTORY: WaterFloodProductionData[] = Array.from({ length: 30 }, (_, i) => ({
  time: i,
  oilRate: 200 - i * 0.5,
  waterRate: 50 + i * 2,
  injectionRate: 800,
  reservoirPressure: 25 - i * 0.02,
  waterCut: 20 + i * 0.5,
}));
