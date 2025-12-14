import { WellRow, ComparisonResult, ComparisonConfig, SummaryStats } from '../types';
import { parseDate } from './helpers';

// Helper: 模拟 VBA 的 Format(date, "m.d")，无前导零
const formatDateShort = (date: Date): string => {
  return `${date.getMonth() + 1}.${date.getDate()}`;
};

/**
 * 模拟 VBA 的 Round(val, 2) - Banker's Rounding (四舍六入五成双)
 * 规则：
 * 1. 小数位 > 5 -> 进位
 * 2. 小数位 < 5 -> 舍去
 * 3. 小数位 == 5 (且后面没有非0数字):
 *    - 前一位是偶数 -> 舍去
 *    - 前一位是奇数 -> 进位
 * 
 * 注意：必须先处理浮点数精度问题，否则 2.55 可能被表示为 2.549999999
 */
const bankersRound = (num: number, decimalPlaces: number = 2): number => {
  const m = Math.pow(10, decimalPlaces);
  // 使用 epsilon 修正浮点数微小误差，确保 .5 能够被正确识别
  const epsilon = 1e-12;
  const n = num * m;
  const i = Math.floor(n);
  const f = n - i;

  // 检查小数部分是否极其接近 0.5
  if (Math.abs(f - 0.5) < epsilon) {
    // 恰好是 0.5，执行"偶舍奇入"
    return (i % 2 === 0 ? i : i + 1) / m;
  } else {
    // 正常的四舍五入 (Math.round 实际上是四舍五入，.5 向上取整)
    // 但我们需要处理浮点误差，所以重新基于修正后的值计算
    return Math.round(n) / m;
  }
};

/**
 * 高精度求和函数
 * JavaScript 浮点数直接累加会导致 0.1+0.2 != 0.3 的问题
 * 在大量数据求平均值时，这种误差会影响最终的舍入结果
 * 解决方案：乘以倍数转换为整数求和，再除回倍数
 */
const preciseSumField = (items: WellRow[], field: keyof WellRow): number => {
  const SCALE = 10000; // 放大倍数，足以覆盖常规油田数据的精度
  const sumInt = items.reduce((acc, row) => {
    const val = Number(row[field]) || 0;
    return acc + Math.round(val * SCALE);
  }, 0);
  return sumInt / SCALE;
};

// Helper: Calculate inclusive days between two dates using UTC to avoid DST issues
// Matches VBA: DateDiff("d", start, end) + 1
const calculateDays = (d1: Date, d2: Date): number => {
  const utc1 = Date.UTC(d1.getFullYear(), d1.getMonth(), d1.getDate());
  const utc2 = Date.UTC(d2.getFullYear(), d2.getMonth(), d2.getDate());
  const diffMs = utc2 - utc1;
  const days = Math.floor(diffMs / (1000 * 60 * 60 * 24)) + 1;
  return Math.max(1, days);
};

// Helper to check keywords in notes within a date range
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
    // Strict date comparison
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

const addDays = (date: Date, days: number): Date => {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
};

// Reasoning Logic
const analyzeIncreaseReason = (
  wellName: string,
  endDateB: Date,
  waterDiff: number,
  wellNotesDict: Record<string, Record<string, string>>
): string | null => {

  // 1. Transfer Pumping Open (EndB - 60)
  const transferReason = checkKeywordsInNotes(wellName, ["转抽开", "抽开"], addDays(endDateB, -60), endDateB, wellNotesDict);
  if (transferReason) {
     const datePart = transferReason.split(' ')[0];
     return `${datePart}转抽开增产`;
  }

  // 2. Zhuchuan Open (EndB - 60)
  const zhuchuanReason = checkKeywordsInNotes(wellName, ["注窜开"], addDays(endDateB, -60), endDateB, wellNotesDict);
  if (zhuchuanReason) {
    const datePart = zhuchuanReason.split(' ')[0];
    return `${datePart}注窜开增产`;
  }

  // 3. Pump Inspection Open (EndB - 30)
  const inspectionReason = checkKeywordsInNotes(wellName, ["检泵开", "检泵"], addDays(endDateB, -30), endDateB, wellNotesDict);
  if (inspectionReason) {
    const datePart = inspectionReason.split(' ')[0];
    return `${datePart}检泵开增产`;
  }

  // 4. Water Decrease (EndB - 200)
  if (waterDiff < 0) {
    const hasData = checkDataTimeRange(wellName, addDays(endDateB, -200), endDateB, wellNotesDict);
    if (hasData) {
      return "含水下降增产";
    }
  }

  return null;
};

const analyzeDecreaseReason = (
  wellName: string,
  endDateB: Date,
  waterDiff: number,
  wellNotesDict: Record<string, Record<string, string>>
): string | null => {

  // 1. Transfer Injection (EndB - 30)
  const transferReason = checkKeywordsInNotes(wellName, ["转注"], addDays(endDateB, -30), endDateB, wellNotesDict);
  if (transferReason) {
    const datePart = transferReason.split(' ')[0];
    return `${datePart}转注占产减产`;
  }

  // 2. Zhuchuan (EndB - 30)
  const zhuchuanReason = checkKeywordsInNotes(wellName, ["注窜"], addDays(endDateB, -30), endDateB, wellNotesDict);
  if (zhuchuanReason) {
    const datePart = zhuchuanReason.split(' ')[0];
    return `${datePart}注窜占产减产`;
  }

  // 3. Pending Pump Inspection (EndB - 30)
  const pendingReason = checkKeywordsInNotes(wellName, ["待检泵"], addDays(endDateB, -30), endDateB, wellNotesDict);
  if (pendingReason) {
    const datePart = pendingReason.split(' ')[0];
    return `${datePart}待检泵占产减产`;
  }

  // 4. Transfer Open Decrease (EndB - 200)
  const transferDecReason = checkKeywordsInNotes(wellName, ["转抽开", "抽开"], addDays(endDateB, -200), endDateB, wellNotesDict);
  if (transferDecReason) {
    const datePart = transferDecReason.split(' ')[0];
    return `${datePart}转抽开，措施递减减产`;
  }

  // 5. Pump Inspection Decrease (EndB - 100)
  const inspectDecReason = checkKeywordsInNotes(wellName, ["检泵开", "检泵"], addDays(endDateB, -100), endDateB, wellNotesDict);
  if (inspectDecReason) {
    return "检泵递减减产"; 
  }

  // 6. Water Increase (EndB - 100)
  if (waterDiff > 0) {
    const hasData = checkDataTimeRange(wellName, addDays(endDateB, -100), endDateB, wellNotesDict);
    if (hasData) {
      return "含水上升减产";
    }
  }

  // 7. Old Well Decline
  const hasOldData = checkDataTimeRange(wellName, addDays(endDateB, -200), endDateB, wellNotesDict);
  if (hasOldData) {
    return "老井递减减产";
  }

  return null;
};

export const performComparison = async (
  rawData: WellRow[],
  config: ComparisonConfig,
  onProgress?: (progress: number, stage: string) => void
): Promise<ComparisonResult[]> => {
  const dateStartA = parseDate(config.startA);
  const dateEndA = parseDate(config.endA);
  const dateStartB = parseDate(config.startB);
  const dateEndB = parseDate(config.endB);

  if (onProgress) onProgress(5, "正在过滤与预处理数据...");

  // 1. Filter by Station
  let filteredData = rawData;
  if (config.selectedStations.length > 0) {
    filteredData = rawData.filter(row => config.selectedStations.includes(row.station));
  }
  
  await new Promise(r => setTimeout(r, 0));
  if (onProgress) onProgress(10, "正在构建备注索引...");

  // 2. Build Notes Dictionary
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
    // Also mark existence
    if (!wellNotesDict[row.wellName]) wellNotesDict[row.wellName] = {};
    if (!wellNotesDict[row.wellName][row.date]) wellNotesDict[row.wellName][row.date] = "";
  });

  await new Promise(r => setTimeout(r, 0));
  if (onProgress) onProgress(20, "正在计算阶段产量均值...");

  // 3. Separate Periods
  const periodA = filteredData.filter(row => {
    const d = parseDate(row.date);
    return d >= dateStartA && d <= dateEndA;
  });
  const periodB = filteredData.filter(row => {
    const d = parseDate(row.date);
    return d >= dateStartB && d <= dateEndB;
  });

  // OPTIMIZATION: Index rows by wellName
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

  // Calculate inclusive days count: (End - Start) + 1 day
  // Uses UTC to ensure DST doesn't cause floating point day counts (e.g. 13.9 days)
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

        // Calc A - Average = PreciseSum / Period Days -> Banker's Round
        // 关键逻辑：先精确求和，除以天数，然后立即进行 Banker's Round
        // 这与 VBA 的 aAvg(1) = Round(aData(0) / daysA, 2) 逻辑一致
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

        // Calc B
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

        // Diff Calculation: Subtract the ALREADY ROUNDED values, then Round again.
        // VBA: diff(j) = Round(bAvg(j) - aAvg(j), 2)
        const diffLiquid = bankersRound(lB - lA);
        const diffOil = bankersRound(oB - oA);
        const diffMixOil = bankersRound(mB - mA);
        const diffWater = bankersRound(wB - wA);
        const diffGas = bankersRound(gB - gA);

        // Reason Analysis Logic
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
            wellName: well,
            diffLiquid,
            diffOil,
            diffMixOil,
            diffWater,
            diffGas,
            note,
            station,
            block,
            liquidA: lA,
            oilA: oA,
            waterA: wA,
            liquidB: lB,
            oilB: oB,
            waterB: wB,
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
    diffLiquid: bankersRound(results.reduce((s,r) => s + r.diffLiquid, 0)),
    diffOil: bankersRound(results.reduce((s,r) => s + r.diffOil, 0))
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