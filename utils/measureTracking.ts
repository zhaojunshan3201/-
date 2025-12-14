import { MeasureDataset, MeasureReport, MonthlyMeasureStats, MeasureTypeStats } from '../types';

export const processMeasureData = (data: Record<string, any>[]): MeasureReport => {
  // 1. Effectiveness Analysis (措施有效率)
  const effectivenessMap: Record<string, number> = { A: 0, B: 0, C: 0, D: 0 };
  
  // 2. Separate Aggregation Maps
  interface PumpAgg {
    count: number;
    steamSum: number;
    drainageSum: number;
    oilCurrentSum: number;
    oilPrevSum: number;
  }
  const pumpMonthMap: Record<string, PumpAgg> = {};
  
  // sightMonthMap aggregates counts based on "Oil Sighting Date" (见油日期)
  const sightMonthMap: Record<string, number> = {};

  // 3. Measure Type Stats
  const typeStatsMap: Record<string, { currentCount: number, prevCount: number, currentOil: number, prevOil: number }> = {};

  // Helper to extract YYYY-MM from various date formats
  const getMonthStr = (val: any): string | null => {
    if (!val) return null;
    let d: Date | null = null;
    
    if (val instanceof Date && !isNaN(val.getTime())) {
      d = val;
    } else if (typeof val === 'string') {
      const parsed = new Date(val);
      if (!isNaN(parsed.getTime())) {
        d = parsed;
      }
    }

    if (d) {
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    }
    return null;
  };

  // Helper to get number safely
  const getNum = (row: Record<string, any>, key: string | undefined) => 
    (key && typeof row[key] === 'number') ? Number(row[key]) : 0;

  data.forEach(row => {
    // --- Effectiveness ---
    const effKey = Object.keys(row).find(k => k.includes('措施有效率'));
    if (effKey) {
      const val = String(row[effKey]).trim().toUpperCase();
      if (['A', 'B', 'C', 'D'].includes(val)) {
        effectivenessMap[val]++;
      }
    }

    // --- Identify Keys ---
    const dateKey = Object.keys(row).find(k => k.includes('本轮转抽日期'));
    const sightDateKey = Object.keys(row).find(k => k.includes('见油日期'));
    
    const steamKey = Object.keys(row).find(k => k.includes('本轮注汽量'));
    const drainageKey = Object.keys(row).find(k => k.includes('本轮排水期'));
    const oilCurrentKey = Object.keys(row).find(k => k.includes('本轮同期产油'));
    const oilPrevKey = Object.keys(row).find(k => k.includes('上轮同期产油'));

    // --- Pump Date Aggregation (Well Count, Averages) ---
    const pumpMonth = getMonthStr(row[dateKey as string]);
    if (pumpMonth) {
      if (!pumpMonthMap[pumpMonth]) {
        pumpMonthMap[pumpMonth] = { count: 0, steamSum: 0, drainageSum: 0, oilCurrentSum: 0, oilPrevSum: 0 };
      }
      const agg = pumpMonthMap[pumpMonth];
      agg.count++;
      agg.steamSum += getNum(row, steamKey);
      agg.drainageSum += getNum(row, drainageKey);
      agg.oilCurrentSum += getNum(row, oilCurrentKey);
      agg.oilPrevSum += getNum(row, oilPrevKey);
    }

    // --- Sight Date Aggregation (Oil Sighting Counts) ---
    const sightMonth = getMonthStr(row[sightDateKey as string]);
    if (sightMonth) {
      sightMonthMap[sightMonth] = (sightMonthMap[sightMonth] || 0) + 1;
    }

    // --- Measure Types ---
    const currentTypeKey = Object.keys(row).find(k => k.trim() === '本轮措施类型' || k.includes('本轮措施'));
    const prevTypeKey = Object.keys(row).find(k => k.trim() === '上轮措施类型' || k.includes('上轮措施'));
    
    const currentOil = getNum(row, oilCurrentKey);
    const prevOil = getNum(row, oilPrevKey);

    const currentType = currentTypeKey ? String(row[currentTypeKey]).trim() : null;
    const prevType = prevTypeKey ? String(row[prevTypeKey]).trim() : null;

    if (currentType) {
      if (!typeStatsMap[currentType]) typeStatsMap[currentType] = { currentCount: 0, prevCount: 0, currentOil: 0, prevOil: 0 };
      typeStatsMap[currentType].currentCount++;
      typeStatsMap[currentType].currentOil += currentOil;
    }

    if (prevType) {
      if (!typeStatsMap[prevType]) typeStatsMap[prevType] = { currentCount: 0, prevCount: 0, currentOil: 0, prevOil: 0 };
      typeStatsMap[prevType].prevCount++;
      typeStatsMap[prevType].prevOil += prevOil;
    }
  });

  // --- Merge & Transform ---
  const allMonths = Array.from(new Set([...Object.keys(pumpMonthMap), ...Object.keys(sightMonthMap)])).sort();

  const monthlyStats: MonthlyMeasureStats[] = allMonths.map(date => {
    const p = pumpMonthMap[date] || { count: 0, steamSum: 0, drainageSum: 0, oilCurrentSum: 0, oilPrevSum: 0 };
    const sightCount = sightMonthMap[date] || 0;

    return {
      date,
      wellCount: p.count,
      avgSteam: p.count ? parseFloat((p.steamSum / p.count).toFixed(2)) : 0,
      avgDrainage: p.count ? parseFloat((p.drainageSum / p.count).toFixed(2)) : 0,
      avgOilCurrent: p.count ? parseFloat((p.oilCurrentSum / p.count).toFixed(2)) : 0,
      avgOilPrev: p.count ? parseFloat((p.oilPrevSum / p.count).toFixed(2)) : 0,
      oilSightCount: sightCount
    };
  });

  const effectiveness = Object.entries(effectivenessMap)
    .filter(([_, value]) => value > 0)
    .map(([name, value]) => ({ name, value }));

  const measureTypeStats = Object.entries(typeStatsMap)
    .map(([type, stats]) => ({
      type,
      ...stats,
      currentOil: Math.round(stats.currentOil * 100) / 100,
      prevOil: Math.round(stats.prevOil * 100) / 100,
    }))
    .sort((a, b) => b.currentCount - a.currentCount);

  return {
    effectiveness,
    monthlyStats,
    measureTypeStats
  };
};

export const getMockMeasureReport = (): MeasureReport => {
  return {
    effectiveness: [
      { name: 'A', value: 450 },
      { name: 'B', value: 320 },
      { name: 'C', value: 150 },
      { name: 'D', value: 80 },
    ],
    monthlyStats: [
      { date: '2025-01', wellCount: 45, avgSteam: 120.5, avgDrainage: 4.2, avgOilCurrent: 12.5, avgOilPrev: 10.1, oilSightCount: 15 },
      { date: '2025-02', wellCount: 48, avgSteam: 115.0, avgDrainage: 4.5, avgOilCurrent: 13.2, avgOilPrev: 10.8, oilSightCount: 18 },
      { date: '2025-03', wellCount: 52, avgSteam: 130.2, avgDrainage: 3.8, avgOilCurrent: 14.5, avgOilPrev: 11.2, oilSightCount: 22 },
      { date: '2025-04', wellCount: 50, avgSteam: 125.8, avgDrainage: 4.0, avgOilCurrent: 14.1, avgOilPrev: 11.5, oilSightCount: 19 },
      { date: '2025-05', wellCount: 55, avgSteam: 140.5, avgDrainage: 3.5, avgOilCurrent: 15.8, avgOilPrev: 12.0, oilSightCount: 25 },
      { date: '2025-06', wellCount: 58, avgSteam: 138.2, avgDrainage: 3.6, avgOilCurrent: 16.2, avgOilPrev: 12.5, oilSightCount: 28 },
    ],
    measureTypeStats: [
      { type: '压裂', currentCount: 120, prevCount: 100, currentOil: 540.5, prevOil: 450.2 },
      { type: '补孔', currentCount: 85, prevCount: 90, currentOil: 320.1, prevOil: 340.5 },
      { type: '酸化', currentCount: 60, prevCount: 50, currentOil: 210.8, prevOil: 180.2 },
      { type: '卡堵水', currentCount: 45, prevCount: 40, currentOil: 150.5, prevOil: 130.0 },
      { type: '防砂', currentCount: 30, prevCount: 25, currentOil: 95.2, prevOil: 80.5 },
    ]
  };
};
