import { WellRow, ComparisonResult, ComparisonConfig, SummaryStats } from '../types';

// Format: YYYY/MM/DD
export const formatDate = (date: Date): string => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}/${m}/${d}`;
};

// 解析日期字符串，支持多种格式
export const parseDate = (dateStr: string): Date => {
  if (!dateStr) return new Date(NaN);
  
  let str = String(dateStr).trim();
  
  // 处理 ISO 格式: 2025/03/15T00:00:00.000Z 或 2025-03-15T00:00:00.000Z
  if (str.includes('T')) {
    // 提取日期部分（T之前的部分）
    str = str.split('T')[0];
  }
  
  // 统一替换分隔符为 -
  const normalized = str.replace(/[\/\.]/g, '-');
  
  // 尝试解析 YYYY-MM-DD 格式
  const parts = normalized.split('-');
  if (parts.length === 3) {
    const year = parseInt(parts[0], 10);
    const month = parseInt(parts[1], 10) - 1; // 月份从0开始
    const day = parseInt(parts[2], 10);
    if (!isNaN(year) && !isNaN(month) && !isNaN(day)) {
      return new Date(year, month, day);
    }
  }
  
  // 回退到默认解析
  return new Date(dateStr);
};

// 比较两个日期字符串是否在范围内
export const isDateInRange = (dateStr: string, startStr: string, endStr: string): boolean => {
  const date = parseDate(dateStr);
  const start = parseDate(startStr);
  const end = parseDate(endStr);
  
  if (isNaN(date.getTime()) || isNaN(start.getTime()) || isNaN(end.getTime())) {
    return false;
  }
  
  return date >= start && date <= end;
};

// Helper: 模拟 VBA 的 Format(date, "m.d")
const formatDateShort = (date: Date): string => {
  return `${date.getMonth() + 1}.${date.getDate()}`;
};

// Banker's Rounding (四舍六入五成双)
const bankersRound = (num: number, decimalPlaces: number = 2): number => {
  const m = Math.pow(10, decimalPlaces);
  const epsilon = 1e-12;
  const n = num * m;
  const i = Math.floor(n);
  const f = n - i;
  if (Math.abs(f - 0.5) < epsilon) {
    return (i % 2 === 0 ? i : i + 1) / m;
  } else {
    return Math.round(n) / m;
  }
};

// 高精度求和函数
const preciseSumField = (items: WellRow[], field: keyof WellRow): number => {
  const SCALE = 10000;
  const sumInt = items.reduce((acc, row) => {
    const val = Number(row[field]) || 0;
    return acc + Math.round(val * SCALE);
  }, 0);
  return sumInt / SCALE;
};

// Calculate inclusive days between two dates
const calculateDays = (d1: Date, d2: Date): number => {
  const utc1 = Date.UTC(d1.getFullYear(), d1.getMonth(), d1.getDate());
  const utc2 = Date.UTC(d2.getFullYear(), d2.getMonth(), d2.getDate());
  const diffMs = utc2 - utc1;
  const days = Math.floor(diffMs / (1000 * 60 * 60 * 24)) + 1;
  return Math.max(1, days);
};

const addDays = (date: Date, days: number): Date => {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
};

// Check keywords in notes within a date range
const checkKeywordsInNotes = (
  wellName: string,
  keywords: string[],
  startDate: Date,
  endDate: Date,
  wellNotesDict: Record<string, Record<string, string>>
): string | null => {
  if (!wellNotesDict[wellName]) return null;
  const dates = Object.keys(wellNotesDict[wellName]);
  for (const dateStr of dates) {
    const date = parseDate(dateStr);
    if (date >= startDate && date <= endDate) {
      const noteText = wellNotesDict[wellName][dateStr];
      for (const keyword of keywords) {
        if (noteText.includes(keyword)) {
          return `${formatDateShort(date)} ${noteText}`;
        }
      }
    }
  }
  return null;
};

const checkDataTimeRange = (
  wellName: string,
  startDate: Date,
  endDate: Date,
  wellNotesDict: Record<string, Record<string, string>>
): boolean => {
  if (!wellNotesDict[wellName]) return false;
  const dates = Object.keys(wellNotesDict[wellName]);
  for (const dateStr of dates) {
    const date = parseDate(dateStr);
    if (date >= startDate && date <= endDate) {
      return true;
    }
  }
  return false;
};

// Analyze Increase Reason
const analyzeIncreaseReason = (
  wellName: string,
  endDateB: Date,
  waterDiff: number,
  wellNotesDict: Record<string, Record<string, string>>
): string | null => {
  const transferReason = checkKeywordsInNotes(wellName, ["转抽开", "抽开"], addDays(endDateB, -60), endDateB, wellNotesDict);
  if (transferReason) return `${transferReason.split(' ')[0]}转抽开增产`;

  const zhuchuanReason = checkKeywordsInNotes(wellName, ["注窜开"], addDays(endDateB, -60), endDateB, wellNotesDict);
  if (zhuchuanReason) return `${zhuchuanReason.split(' ')[0]}注窜开增产`;

  const inspectionReason = checkKeywordsInNotes(wellName, ["检泵开", "检泵"], addDays(endDateB, -30), endDateB, wellNotesDict);
  if (inspectionReason) return `${inspectionReason.split(' ')[0]}检泵开增产`;

  if (waterDiff < 0) {
    if (checkDataTimeRange(wellName, addDays(endDateB, -200), endDateB, wellNotesDict)) return "含水下降增产";
  }
  return null;
};

// Analyze Decrease Reason
const analyzeDecreaseReason = (
  wellName: string,
  endDateB: Date,
  waterDiff: number,
  wellNotesDict: Record<string, Record<string, string>>
): string | null => {
  const transferReason = checkKeywordsInNotes(wellName, ["转注"], addDays(endDateB, -30), endDateB, wellNotesDict);
  if (transferReason) return `${transferReason.split(' ')[0]}转注占产减产`;

  const zhuchuanReason = checkKeywordsInNotes(wellName, ["注窜"], addDays(endDateB, -30), endDateB, wellNotesDict);
  if (zhuchuanReason) return `${zhuchuanReason.split(' ')[0]}注窜占产减产`;

  const pendingReason = checkKeywordsInNotes(wellName, ["待检泵"], addDays(endDateB, -30), endDateB, wellNotesDict);
  if (pendingReason) return `${pendingReason.split(' ')[0]}待检泵占产减产`;

  const transferDecReason = checkKeywordsInNotes(wellName, ["转抽开", "抽开"], addDays(endDateB, -200), endDateB, wellNotesDict);
  if (transferDecReason) return `${transferDecReason.split(' ')[0]}转抽开，措施递减减产`;

  const inspectDecReason = checkKeywordsInNotes(wellName, ["检泵开", "检泵"], addDays(endDateB, -100), endDateB, wellNotesDict);
  if (inspectDecReason) return "检泵递减减产";

  if (waterDiff > 0) {
    if (checkDataTimeRange(wellName, addDays(endDateB, -100), endDateB, wellNotesDict)) return "含水上升减产";
  }

  if (checkDataTimeRange(wellName, addDays(endDateB, -200), endDateB, wellNotesDict)) return "老井递减减产";
  return null;
};


// 安全的日期格式化函数
const safeDateStr = (d: Date): string => {
  if (!d || isNaN(d.getTime())) return 'Invalid Date';
  return `${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()}`;
};

// Main Comparison Function
export const performComparison = async (
  rawData: WellRow[],
  config: ComparisonConfig,
  onProgress?: (progress: number, stage: string) => void
): Promise<ComparisonResult[]> => {
  const dateStartA = parseDate(config.startA);
  const dateEndA = parseDate(config.endA);
  const dateStartB = parseDate(config.startB);
  const dateEndB = parseDate(config.endB);

  // 调试：输出解析后的日期
  console.log('[对比分析] 配置日期解析结果:');
  console.log('  A阶段:', safeDateStr(dateStartA), '至', safeDateStr(dateEndA));
  console.log('  B阶段:', safeDateStr(dateStartB), '至', safeDateStr(dateEndB));

  if (onProgress) onProgress(5, "正在过滤与预处理数据...");

  let filteredData = rawData;
  if (config.selectedStations.length > 0) {
    filteredData = rawData.filter(row => config.selectedStations.includes(row.station));
  }

  // 调试：检查数据中的日期格式
  if (filteredData.length > 0) {
    const sampleDates = filteredData.slice(0, 5).map(r => r.date);
    console.log('[对比分析] 数据日期样本:', sampleDates);
    const parsedSamples = sampleDates.map(d => ({ original: d, parsed: safeDateStr(parseDate(d)) }));
    console.log('[对比分析] 解析后的日期样本:', parsedSamples);
  }

  await new Promise(r => setTimeout(r, 0));
  if (onProgress) onProgress(10, "正在构建备注索引...");

  const notesStartDate = addDays(dateStartB, -300);
  const wellNotesDict: Record<string, Record<string, string>> = {};

  const notesData = filteredData.filter(row => {
    const d = parseDate(row.date);
    return d >= notesStartDate && d <= dateEndB;
  });

  notesData.forEach(row => {
    if (row.note) {
      if (!wellNotesDict[row.wellName]) wellNotesDict[row.wellName] = {};
      if (wellNotesDict[row.wellName][row.date]) {
        wellNotesDict[row.wellName][row.date] += ";" + row.note;
      } else {
        wellNotesDict[row.wellName][row.date] = row.note;
      }
    }
    if (!wellNotesDict[row.wellName]) wellNotesDict[row.wellName] = {};
    if (!wellNotesDict[row.wellName][row.date]) wellNotesDict[row.wellName][row.date] = "";
  });

  await new Promise(r => setTimeout(r, 0));
  if (onProgress) onProgress(20, "正在计算阶段产量均值...");

  const periodA = filteredData.filter(row => {
    const d = parseDate(row.date);
    const inRange = d >= dateStartA && d <= dateEndA;
    return inRange;
  });
  const periodB = filteredData.filter(row => {
    const d = parseDate(row.date);
    const inRange = d >= dateStartB && d <= dateEndB;
    return inRange;
  });

  // 调试：输出过滤后的数据量
  console.log('[对比分析] 过滤结果:');
  console.log('  总数据量:', filteredData.length);
  console.log('  A阶段数据量:', periodA.length);
  console.log('  B阶段数据量:', periodB.length);

  const mapA: Record<string, WellRow[]> = {};
  periodA.forEach(r => {
    if (!mapA[r.wellName]) mapA[r.wellName] = [];
    mapA[r.wellName].push(r);
  });

  const mapB: Record<string, WellRow[]> = {};
  periodB.forEach(r => {
    if (!mapB[r.wellName]) mapB[r.wellName] = [];
    mapB[r.wellName].push(r);
  });

  const daysA = calculateDays(dateStartA, dateEndA);
  const daysB = calculateDays(dateStartB, dateEndB);

  const wellsA = new Set(Object.keys(mapA));
  const wellsB = new Set(Object.keys(mapB));
  const allWellsArray = Array.from(new Set([...wellsA, ...wellsB]));

  const results: ComparisonResult[] = [];
  const totalWells = allWellsArray.length;
  const CHUNK_SIZE = 200;

  if (onProgress) onProgress(30, "正在计算阶段产量均值...");

  for (let i = 0; i < totalWells; i += CHUNK_SIZE) {
    if (onProgress) {
      const percentComplete = 30 + Math.floor(((i + 1) / totalWells) * 60);
      const stage = percentComplete > 60 ? "正在分析单井变化原因..." : "正在计算阶段产量均值...";
      onProgress(percentComplete, stage);
    }

    await new Promise(r => setTimeout(r, 0));
    const chunk = allWellsArray.slice(i, i + CHUNK_SIZE);

    chunk.forEach(well => {
      let lA = 0, oA = 0, mA = 0, wA = 0, gA = 0;
      let lB = 0, oB = 0, mB = 0, wB = 0, gB = 0;
      let station = "", block = "", note = "";

      const rowsA = mapA[well] || [];
      if (rowsA.length > 0) {
        lA = bankersRound(preciseSumField(rowsA, 'liquid') / daysA);
        oA = bankersRound(preciseSumField(rowsA, 'oil') / daysA);
        mA = bankersRound(preciseSumField(rowsA, 'mixOil') / daysA);
        wA = bankersRound(preciseSumField(rowsA, 'waterContent') / daysA);
        gA = bankersRound(preciseSumField(rowsA, 'gas') / daysA);
        station = rowsA[rowsA.length - 1].station;
        block = rowsA[rowsA.length - 1].block;
      }

      const rowsB = mapB[well] || [];
      if (rowsB.length > 0) {
        lB = bankersRound(preciseSumField(rowsB, 'liquid') / daysB);
        oB = bankersRound(preciseSumField(rowsB, 'oil') / daysB);
        mB = bankersRound(preciseSumField(rowsB, 'mixOil') / daysB);
        wB = bankersRound(preciseSumField(rowsB, 'waterContent') / daysB);
        gB = bankersRound(preciseSumField(rowsB, 'gas') / daysB);
        station = rowsB[rowsB.length - 1].station;
        block = rowsB[rowsB.length - 1].block;
      }

      if (wellsB.has(well) && !wellsA.has(well)) {
        note = "新开的井";
      } else if (wellsA.has(well) && !wellsB.has(well)) {
        note = "已关的井";
      }

      const diffLiquid = bankersRound(lB - lA);
      const diffOil = bankersRound(oB - oA);
      const diffMixOil = bankersRound(mB - mA);
      const diffWater = bankersRound(wB - wA);
      const diffGas = bankersRound(gB - gA);

      const laoyou = checkKeywordsInNotes(well, ["捞", "捞油"], addDays(dateStartB, -300), dateEndB, wellNotesDict);

      if (laoyou) {
        const laoyouText = "捞油";
        note = note ? `${note}；${laoyouText}` : laoyouText;
      } else {
        let analysisResult: string | null = null;
        if (diffOil > 0) {
          analysisResult = analyzeIncreaseReason(well, dateEndB, diffWater, wellNotesDict);
        } else if (diffOil < 0) {
          analysisResult = analyzeDecreaseReason(well, dateEndB, diffWater, wellNotesDict);
        }
        if (analysisResult) {
          note = note ? `${note}；${analysisResult}` : analysisResult;
        }
      }

      results.push({
        wellName: well, diffLiquid, diffOil, diffMixOil, diffWater, diffGas, note, station, block,
        liquidA: lA, oilA: oA, waterA: wA, liquidB: lB, oilB: oB, waterB: wB,
      });
    });
  }

  if (onProgress) onProgress(95, "正在生成分类汇总报表...");

  const sorted = results.sort((a, b) => {
    const getScore = (n: string) => {
      if (n.includes('增产')) return 1;
      if (n.includes('减产')) return 2;
      if (n === '新开的井') return 3;
      if (n === '已关的井') return 4;
      return 5;
    };
    const sA = getScore(a.note);
    const sB = getScore(b.note);
    if (sA !== sB) return sA - sB;
    return a.note.localeCompare(b.note);
  });

  if (onProgress) onProgress(100, "分析完成！");
  return sorted;
};

// Generate Summary
export const generateSummary = (results: ComparisonResult[]): SummaryStats[] => {
  const stats: SummaryStats[] = [];

  const agg = (items: ComparisonResult[], category: string): SummaryStats => ({
    category,
    count: items.length,
    diffLiquid: bankersRound(items.reduce((s, i) => s + i.diffLiquid, 0)),
    diffOil: bankersRound(items.reduce((s, i) => s + i.diffOil, 0)),
  });

  const newWells = results.filter(r => r.note.includes('新开的井'));
  const closedWells = results.filter(r => r.note.includes('已关的井'));

  stats.push({
    category: "总计差异",
    count: newWells.length - closedWells.length,
    diffLiquid: bankersRound(results.reduce((s, r) => s + r.diffLiquid, 0)),
    diffOil: bankersRound(results.reduce((s, r) => s + r.diffOil, 0))
  });

  stats.push(agg(newWells, "新开的井"));
  stats.push(agg(closedWells, "已关的井"));

  const increaseMap: Record<string, ComparisonResult[]> = {};
  const decreaseMap: Record<string, ComparisonResult[]> = {};

  results.forEach(r => {
    if (r.note.includes("增产")) {
      let key = "";
      if (r.note.includes("转抽开")) key = "转抽开";
      else if (r.note.includes("注窜开")) key = "注窜开";
      else if (r.note.includes("检泵开")) key = "检泵开";
      else if (r.note.includes("含水下降")) key = "含水下降";
      if (key) {
        if (!increaseMap[key]) increaseMap[key] = [];
        increaseMap[key].push(r);
      }
    }
    if (r.note.includes("减产")) {
      let key = "";
      if (r.note.includes("转抽开") && r.note.includes("措施递减")) key = "转抽开（措施递减）";
      else if (r.note.includes("含水上升")) key = "含水上升";
      else if (r.note.includes("注窜")) key = "注窜";
      else if (r.note.includes("转注")) key = "转注";
      else if (r.note.includes("老井递减")) key = "老井递减";
      else if (r.note.includes("待检泵")) key = "待检泵";
      if (key) {
        if (!decreaseMap[key]) decreaseMap[key] = [];
        decreaseMap[key].push(r);
      }
    }
  });

  Object.keys(increaseMap).forEach(k => stats.push(agg(increaseMap[k], k)));
  Object.keys(decreaseMap).forEach(k => stats.push(agg(decreaseMap[k], k)));

  return stats;
};

// Generate Sample Data
export const generateSampleData = (): WellRow[] => {
  const wells = Array.from({ length: 50 }, (_, i) => `井${String(i + 1).padStart(3, '0')}`);
  const stations = ['计量站1', '计量站2', '计量站3', '计量站4'];
  const blocks = ['区块A', '区块B', '区块C'];
  const notesList = ['', '', '', '转抽开', '注窜', '检泵', '捞油', '含水上升', '转注'];

  const data: WellRow[] = [];
  const startDate = new Date(2025, 0, 1);

  wells.forEach((well) => {
    const station = stations[Math.floor(Math.random() * stations.length)];
    const block = blocks[Math.floor(Math.random() * blocks.length)];
    let currentOil = Math.max(0, 10 + Math.random() * 5);
    let currentWater = Math.min(100, Math.max(0, 80 + Math.random() * 10));
    let currentLiquid = Math.max(0, 50 + Math.random() * 20);

    for (let day = 0; day < 120; day++) {
      const date = new Date(startDate);
      date.setDate(startDate.getDate() + day);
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
