import { WellRow } from '../types';

// Format: YYYY/MM/DD
export const formatDate = (date: Date): string => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}/${m}/${d}`;
};

export const parseDate = (dateStr: string): Date => {
  return new Date(dateStr);
};

export const generateSampleData = (): WellRow[] => {
  const wells = Array.from({ length: 50 }, (_, i) => `井${String(i + 1).padStart(3, '0')}`);
  const stations = ['计量站1', '计量站2', '计量站3', '计量站4'];
  const blocks = ['区块A', '区块B', '区块C'];
  const notesList = ['', '', '', '转抽开', '注窜', '检泵', '捞油', '含水上升', '转注'];

  const data: WellRow[] = [];
  const startDate = new Date(2025, 0, 1); // Jan 1, 2025

  wells.forEach((well) => {
    const station = stations[Math.floor(Math.random() * stations.length)];
    const block = blocks[Math.floor(Math.random() * blocks.length)];
    
    // Simulate some realistic base values for a well
    let currentOil = Math.max(0, 10 + Math.random() * 5);
    let currentWater = Math.min(100, Math.max(0, 80 + Math.random() * 10));
    let currentLiquid = Math.max(0, 50 + Math.random() * 20);

    for (let day = 0; day < 120; day++) {
      const date = new Date(startDate);
      date.setDate(startDate.getDate() + day);
      
      // Random daily fluctuation
      const dailyLiquid = Math.max(0, currentLiquid + (Math.random() - 0.5) * 5);
      const dailyOil = Math.max(0, currentOil + (Math.random() - 0.5) * 2);
      const dailyWater = Math.max(0, Math.min(100, currentWater + (Math.random() - 0.5) * 2));
      const dailyNote = Math.random() > 0.95 ? notesList[Math.floor(Math.random() * notesList.length)] : '';

      data.push({
        id: `${well}-${day}`,
        wellName: well,
        date: formatDate(date),
        liquid: Number(dailyLiquid.toFixed(2)),
        oil: Number(dailyOil.toFixed(2)),
        mixOil: Number((Math.random() * 5).toFixed(2)),
        waterContent: Number(dailyWater.toFixed(2)),
        gas: Number((Math.random() * 1000).toFixed(2)),
        station,
        block,
        note: dailyNote,
      });

      // Drift values over time to simulate trends
      currentOil += (Math.random() - 0.5) * 0.1;
      currentWater += (Math.random() - 0.5) * 0.1;
    }
  });

  return data;
};

// Histogram binning helper
export const binData = (data: number[], binCount: number = 20) => {
  if (data.length === 0) return [];
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min;
  const step = range / binCount || 1;
  
  const bins = Array.from({ length: binCount }, (_, i) => ({
    name: (min + i * step).toFixed(1),
    rangeStart: min + i * step,
    rangeEnd: min + (i + 1) * step,
    count: 0
  }));

  data.forEach(val => {
    const index = Math.min(Math.floor((val - min) / step), binCount - 1);
    if (index >= 0) bins[index].count++;
  });

  return bins;
};
