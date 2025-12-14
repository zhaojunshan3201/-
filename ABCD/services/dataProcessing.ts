import { DataRow, CnpcReport, MonthlyStats } from '../types';

export const processCnpcData = (data: DataRow[]): CnpcReport => {
  // 1. Effectiveness Analysis (措施有效率)
  const effectivenessMap: Record<string, number> = { A: 0, B: 0, C: 0, D: 0 };
  
  // 2. Separate Aggregation Maps
  // pumpMonthMap aggregates data based on "Start of Pump Date" (本轮转抽日期)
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
      // Attempt to parse string
      const parsed = new Date(val);
      if (!isNaN(parsed.getTime())) {
        d = parsed;
      }
    } else if (typeof val === 'number') {
        // Assuming data came via SheetJS with cellDates: true, numbers shouldn't happen for dates usually,
        // but just in case, we skip logic or treat as null to avoid bad parsing unless we use xlsx utils.
        // We'll rely on the Date object or String provided by excelService.
    }

    if (d) {
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    }
    return null;
  };

  // Helper to get number safely
  const getNum = (row: DataRow, key: string | undefined) => (key && typeof row[key] === 'number') ? Number(row[key]) : 0;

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
  // Combine all months found in either aggregation
  const allMonths = Array.from(new Set([...Object.keys(pumpMonthMap), ...Object.keys(sightMonthMap)])).sort();

  const monthlyStats: MonthlyStats[] = allMonths.map(date => {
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