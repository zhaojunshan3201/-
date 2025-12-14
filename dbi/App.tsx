import React, { useState, useEffect, useRef } from 'react';
import { WellRow, ComparisonConfig, ComparisonResult, SummaryStats } from './types';
import { generateSampleData } from './utils/helpers';
import ControlPanel from './components/ControlPanel';
import DataTables from './components/DataTables';
import Charts from './components/Charts';
import OracleModal, { OracleConfig } from './components/OracleModal';
import * as XLSX from 'xlsx';

// ----------------------------------------------------------------------
// WORKER 1: EXCEL PARSING
// ----------------------------------------------------------------------
const EXCEL_WORKER_CODE = `
self.importScripts('https://cdn.sheetjs.com/xlsx-0.18.5/package/dist/xlsx.full.min.js');

self.onmessage = function(e) {
  try {
    const data = e.data;
    const wb = XLSX.read(data, { type: 'array', cellDates: true });
    const wsname = wb.SheetNames[0];
    const ws = wb.Sheets[wsname];
    const jsonData = XLSX.utils.sheet_to_json(ws);

    const parseNum = (val) => {
      if (typeof val === 'number') return val;
      if (!val) return 0;
      const str = String(val).replace(/,/g, '').replace(/\\s/g, '');
      const num = parseFloat(str);
      return isNaN(num) ? 0 : num;
    };

    const mappedData = jsonData.map((row, idx) => {
      let dateVal = row['RQ'] || row['生产日期'] || '';
      if (dateVal instanceof Date) {
         const y = dateVal.getFullYear();
         const m = String(dateVal.getMonth() + 1).padStart(2, '0');
         const d = String(dateVal.getDate()).padStart(2, '0');
         dateVal = \`\${y}/\${m}/\${d}\`;
      } else {
         dateVal = String(dateVal).replace(/-/g, '/');
      }

      return {
        id: 'row-' + idx,
        wellName: String(row['JH'] || row['井号'] || ''),
        date: dateVal,
        liquid: parseNum(row['液（含掺油）'] || row['日产液']),
        oil: parseNum(row['油'] || row['日产油']),
        mixOil: parseNum(row['掺油'] || row['日掺油']),
        waterContent: parseNum(row['含水']),
        gas: parseNum(row['气'] || row['日产气']),
        station: String(row['JLZH'] || row['计量站'] || ''),
        block: String(row['QKDY'] || row['区块'] || ''),
        note: String(row['备注'] || '')
      };
    });

    self.postMessage({ success: true, data: mappedData });
  } catch (error) {
    self.postMessage({ success: false, error: error.message });
  }
};
`;

// ----------------------------------------------------------------------
// WORKER 2: ANALYSIS LOGIC
// ----------------------------------------------------------------------
const ANALYSIS_WORKER_CODE = `
// Helper: Parse Date
const parseDate = (dateStr) => new Date(dateStr);

// Helper: Short Date Format
const formatDateShort = (date) => \`\${date.getMonth() + 1}.\${date.getDate()}\`;

// Helper: Add Days
const addDays = (date, days) => {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
};

// Helper: Calculate Days Difference
const calculateDays = (d1, d2) => {
  const utc1 = Date.UTC(d1.getFullYear(), d1.getMonth(), d1.getDate());
  const utc2 = Date.UTC(d2.getFullYear(), d2.getMonth(), d2.getDate());
  const diffMs = utc2 - utc1;
  const days = Math.floor(diffMs / (1000 * 60 * 60 * 24)) + 1;
  return Math.max(1, days);
};

// Helper: Banker's Rounding
const bankersRound = (num, decimalPlaces = 2) => {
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

// Helper: Precise Sum
const preciseSumField = (items, field) => {
  const SCALE = 10000;
  const sumInt = items.reduce((acc, row) => {
    const val = Number(row[field]) || 0;
    return acc + Math.round(val * SCALE);
  }, 0);
  return sumInt / SCALE;
};

// Helper: Check Keywords
const checkKeywordsInNotes = (wellName, keywords, startDate, endDate, wellNotesDict) => {
  if (!wellNotesDict[wellName]) return null;
  const dates = Object.keys(wellNotesDict[wellName]);
  for (const dateStr of dates) {
    const date = parseDate(dateStr);
    if (date >= startDate && date <= endDate) {
      const noteText = wellNotesDict[wellName][dateStr];
      for (const keyword of keywords) {
        if (noteText.includes(keyword)) {
          return \`\${formatDateShort(date)} \${noteText}\`;
        }
      }
    }
  }
  return null;
};

// Helper: Check Data Range
const checkDataTimeRange = (wellName, startDate, endDate, wellNotesDict) => {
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

// Analyze Increase
const analyzeIncreaseReason = (wellName, endDateB, waterDiff, wellNotesDict) => {
  const transferReason = checkKeywordsInNotes(wellName, ["转抽开", "抽开"], addDays(endDateB, -60), endDateB, wellNotesDict);
  if (transferReason) return \`\${transferReason.split(' ')[0]}转抽开增产\`;

  const zhuchuanReason = checkKeywordsInNotes(wellName, ["注窜开"], addDays(endDateB, -60), endDateB, wellNotesDict);
  if (zhuchuanReason) return \`\${zhuchuanReason.split(' ')[0]}注窜开增产\`;

  const inspectionReason = checkKeywordsInNotes(wellName, ["检泵开", "检泵"], addDays(endDateB, -30), endDateB, wellNotesDict);
  if (inspectionReason) return \`\${inspectionReason.split(' ')[0]}检泵开增产\`;

  if (waterDiff < 0) {
    if (checkDataTimeRange(wellName, addDays(endDateB, -200), endDateB, wellNotesDict)) return "含水下降增产";
  }
  return null;
};

// Analyze Decrease
const analyzeDecreaseReason = (wellName, endDateB, waterDiff, wellNotesDict) => {
  const transferReason = checkKeywordsInNotes(wellName, ["转注"], addDays(endDateB, -30), endDateB, wellNotesDict);
  if (transferReason) return \`\${transferReason.split(' ')[0]}转注占产减产\`;

  const zhuchuanReason = checkKeywordsInNotes(wellName, ["注窜"], addDays(endDateB, -30), endDateB, wellNotesDict);
  if (zhuchuanReason) return \`\${zhuchuanReason.split(' ')[0]}注窜占产减产\`;

  const pendingReason = checkKeywordsInNotes(wellName, ["待检泵"], addDays(endDateB, -30), endDateB, wellNotesDict);
  if (pendingReason) return \`\${pendingReason.split(' ')[0]}待检泵占产减产\`;

  const transferDecReason = checkKeywordsInNotes(wellName, ["转抽开", "抽开"], addDays(endDateB, -200), endDateB, wellNotesDict);
  if (transferDecReason) return \`\${transferDecReason.split(' ')[0]}转抽开，措施递减减产\`;

  const inspectDecReason = checkKeywordsInNotes(wellName, ["检泵开", "检泵"], addDays(endDateB, -100), endDateB, wellNotesDict);
  if (inspectDecReason) return "检泵递减减产"; 

  if (waterDiff > 0) {
    if (checkDataTimeRange(wellName, addDays(endDateB, -100), endDateB, wellNotesDict)) return "含水上升减产";
  }

  if (checkDataTimeRange(wellName, addDays(endDateB, -200), endDateB, wellNotesDict)) return "老井递减减产";

  return null;
};

// Main Analysis Function (Ported to Worker)
const performComparison = (rawData, config, reportProgress) => {
  const dateStartA = parseDate(config.startA);
  const dateEndA = parseDate(config.endA);
  const dateStartB = parseDate(config.startB);
  const dateEndB = parseDate(config.endB);

  reportProgress(5, "正在过滤与预处理数据...");

  let filteredData = rawData;
  if (config.selectedStations.length > 0) {
    filteredData = rawData.filter(row => config.selectedStations.includes(row.station));
  }

  reportProgress(10, "正在构建备注索引...");
  const notesStartDate = addDays(dateStartB, -300);
  const wellNotesDict = {};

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

  reportProgress(20, "正在计算阶段产量均值...");
  
  const periodA = filteredData.filter(row => {
    const d = parseDate(row.date);
    return d >= dateStartA && d <= dateEndA;
  });
  const periodB = filteredData.filter(row => {
    const d = parseDate(row.date);
    return d >= dateStartB && d <= dateEndB;
  });

  const mapA = {};
  periodA.forEach(r => {
    if (!mapA[r.wellName]) mapA[r.wellName] = [];
    mapA[r.wellName].push(r);
  });
  
  const mapB = {};
  periodB.forEach(r => {
    if (!mapB[r.wellName]) mapB[r.wellName] = [];
    mapB[r.wellName].push(r);
  });

  const daysA = calculateDays(dateStartA, dateEndA);
  const daysB = calculateDays(dateStartB, dateEndB);

  const wellsA = new Set(Object.keys(mapA));
  const wellsB = new Set(Object.keys(mapB));
  const allWellsArray = Array.from(new Set([...wellsA, ...wellsB]));

  const results = [];
  const totalWells = allWellsArray.length;

  // Process all wells (no need for chunking timeout since we are in a worker)
  allWellsArray.forEach((well, index) => {
    // Progress update every ~50 wells or 5%
    if (index % 50 === 0 || index === totalWells - 1) {
       const percent = 30 + Math.floor(((index + 1) / totalWells) * 60);
       const stage = percent > 60 ? "正在分析单井变化原因..." : "正在计算阶段产量均值...";
       reportProgress(percent, stage);
    }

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
        note = note ? \`\${note}；\${laoyouText}\` : laoyouText;
    } else {
        let analysisResult = null;
        if (diffOil > 0) {
            analysisResult = analyzeIncreaseReason(well, dateEndB, diffWater, wellNotesDict);
        } else if (diffOil < 0) {
            analysisResult = analyzeDecreaseReason(well, dateEndB, diffWater, wellNotesDict);
        }
        if (analysisResult) {
            note = note ? \`\${note}；\${analysisResult}\` : analysisResult;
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

  reportProgress(95, "正在生成分类汇总报表...");

  const sorted = results.sort((a, b) => {
    const getScore = (n) => {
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
  
  return sorted;
};

// Generate Summary Function (Ported to Worker)
const generateSummary = (results) => {
  const stats = [];
  const agg = (items, category) => ({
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

  const increaseMap = {};
  const decreaseMap = {};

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

// Worker Listener
self.onmessage = function(e) {
  const { rawData, config } = e.data;
  
  const reportProgress = (percent, stage) => {
     self.postMessage({ type: 'progress', progress: percent, stage });
  };

  try {
     const results = performComparison(rawData, config, reportProgress);
     const summary = generateSummary(results);
     self.postMessage({ type: 'success', results, summary });
  } catch (err) {
     self.postMessage({ type: 'error', error: err.message });
  }
};
`;

// Toast Notification Component
const NotificationToast = ({ message, type, onClose }: { message: string, type: 'success' | 'error' | 'info', onClose: () => void }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

  const bgColors = {
    success: 'bg-emerald-600',
    error: 'bg-red-600',
    info: 'bg-yellow-600'
  };

  return (
    <div className={`fixed top-4 left-1/2 transform -translate-x-1/2 z-[60] flex items-center gap-3 px-6 py-3 rounded-sm shadow-xl text-white ${bgColors[type]} transition-all duration-300 animate-fade-in-down border-l-4 border-white/30`}>
      {type === 'success' && (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
        </svg>
      )}
      {type === 'error' && (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      )}
      <span className="font-medium tracking-wide">{message}</span>
      <button onClick={onClose} className="ml-2 hover:bg-white/20 rounded-full p-1">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
  );
};

export default function App() {
  const [rawData, setRawData] = useState<WellRow[]>([]);
  const [comparisonResults, setComparisonResults] = useState<ComparisonResult[]>([]);
  const [summary, setSummary] = useState<SummaryStats[]>([]);
  const [allStations, setAllStations] = useState<string[]>([]);
  
  const [activeView, setActiveView] = useState<'tables' | 'charts'>('tables');
  const [activeTab, setActiveTab] = useState<'raw' | 'comparison' | 'summary'>('raw');

  // Loading & Notification State
  const [isProcessing, setIsProcessing] = useState(false);
  const [loadingText, setLoadingText] = useState("正在处理...");
  const [progress, setProgress] = useState(0);
  const [notification, setNotification] = useState<{message: string, type: 'success' | 'error' | 'info'} | null>(null);
  
  // Oracle Modal State
  const [isOracleModalOpen, setIsOracleModalOpen] = useState(false);
  
  // Timer ref for simulated progress
  const progressTimer = useRef<ReturnType<typeof setInterval> | null>(null);
  // Analysis Worker ref
  const analysisWorkerRef = useRef<Worker | null>(null);

  const [config, setConfig] = useState<ComparisonConfig>({
    startA: '2025/01/01',
    endA: '2025/01/14',
    startB: '2025/01/15',
    endB: '2025/01/28',
    selectedStations: []
  });

  // Initial Load
  useEffect(() => {
    handleRefresh();
    return () => {
      if (progressTimer.current) clearInterval(progressTimer.current);
      if (analysisWorkerRef.current) analysisWorkerRef.current.terminate();
    };
    // eslint-disable-next-line
  }, []);

  const showNotification = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
    setNotification({ message, type });
  };

  const handleRefresh = () => {
    const data = generateSampleData();
    setRawData(data);
    const stations = Array.from(new Set(data.map(d => d.station))).sort();
    setAllStations(stations);
    setComparisonResults([]);
    setSummary([]);
    setActiveTab('raw');
    showNotification("已加载示例数据", 'info');
  };

  const handleCompare = async () => {
    if (rawData.length === 0) {
      showNotification("请先加载数据！", 'error');
      return;
    }

    setIsProcessing(true);
    setLoadingText("准备开始分析...");
    setProgress(0);

    // Terminate any previous worker
    if (analysisWorkerRef.current) {
        analysisWorkerRef.current.terminate();
    }

    // Create a new Blob worker for Analysis
    const blob = new Blob([ANALYSIS_WORKER_CODE], { type: 'application/javascript' });
    const workerUrl = URL.createObjectURL(blob);
    const worker = new Worker(workerUrl);
    analysisWorkerRef.current = worker;

    worker.onmessage = (event) => {
        const { type, results, summary, progress, stage, error } = event.data;

        if (type === 'progress') {
            setProgress(progress);
            if (stage) setLoadingText(stage);
        } else if (type === 'success') {
            setComparisonResults(results);
            setSummary(summary);
            
            setProgress(100);
            setLoadingText("分析完成！");
            
            setTimeout(() => {
                setIsProcessing(false);
                setActiveView('tables');
                setActiveTab('comparison');
                showNotification(`分析完成！共处理 ${results.length} 口井的数据`, 'success');
                
                // Cleanup
                worker.terminate();
                analysisWorkerRef.current = null;
                URL.revokeObjectURL(workerUrl);
            }, 800);
        } else if (type === 'error') {
            console.error("Analysis Worker Error:", error);
            showNotification("分析过程中发生错误: " + error, 'error');
            setIsProcessing(false);
            worker.terminate();
            analysisWorkerRef.current = null;
            URL.revokeObjectURL(workerUrl);
        }
    };

    worker.onerror = (err) => {
        console.error("Worker Global Error:", err);
        showNotification("分析进程发生系统错误", 'error');
        setIsProcessing(false);
        worker.terminate();
        analysisWorkerRef.current = null;
        URL.revokeObjectURL(workerUrl);
    };

    // Send data to worker to start
    worker.postMessage({ rawData, config });
  };

  const handleClear = () => {
    setComparisonResults([]);
    setSummary([]);
    setRawData([]);
    setAllStations([]);
    setConfig(prev => ({...prev, selectedStations: []}));
    setActiveTab('raw');
    showNotification("数据已清空", 'info');
  };

  const handleExport = () => {
    if (comparisonResults.length === 0) {
      showNotification("没有可导出的结果，请先执行分析。", 'error');
      return;
    }
    
    try {
      // 1. Comparison Sheet
      const ws1 = XLSX.utils.json_to_sheet(comparisonResults);
      // 2. Summary Sheet
      const ws2 = XLSX.utils.json_to_sheet(summary);

      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws1, "Comparison Results");
      XLSX.utils.book_append_sheet(wb, ws2, "Summary");
      
      XLSX.writeFile(wb, "生产分析结果.xlsx");
      showNotification("导出成功！", 'success');
    } catch (e) {
      showNotification("导出失败，请重试", 'error');
    }
  };

  // ---------------- Oracle Connection Logic ----------------
  const handleOracleConnect = async (connConfig: OracleConfig) => {
    setIsProcessing(true);
    setLoadingText(`正在连接数据库 ${connConfig.host}...`);
    setProgress(10);
    
    if (connConfig.useProxy) {
        // --- REAL MODE: Use Fetch to call Proxy ---
        try {
            setLoadingText("正在请求 API 代理...");
            setProgress(30);

            // Send config to middleware
            const response = await fetch(connConfig.proxyUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    host: connConfig.host,
                    port: connConfig.port,
                    serviceName: connConfig.serviceName,
                    user: connConfig.user,
                    pass: connConfig.pass,
                    sql: connConfig.sql
                }),
            });

            if (!response.ok) {
                throw new Error(`API Error: ${response.status} ${response.statusText}`);
            }

            setLoadingText("正在接收数据包...");
            setProgress(70);

            const result = await response.json();
            
            const rows = Array.isArray(result) ? result : (result.data || []);
            
            if (rows.length === 0) {
                throw new Error("查询成功，但未返回任何数据。");
            }

            // Map API/DB fields to Internal WellRow
            const parseNum = (val: any) => {
              if (typeof val === 'number') return val;
              if (!val) return 0;
              const str = String(val).replace(/,/g, '').replace(/\s/g, '');
              const num = parseFloat(str);
              return isNaN(num) ? 0 : num;
            };

            const dbData: WellRow[] = rows.map((r: any, i: number) => {
                 return {
                     id: `oracle-real-${i}`,
                     wellName: String(r['JH'] || r['jh'] || ''),
                     date: String(r['RQ'] || r['rq'] || '').replace(/-/g, '/').split('T')[0],
                     liquid: parseNum(r['液（含掺油）'] || r['日产液']),
                     oil: parseNum(r['油'] || r['日产油']),
                     mixOil: parseNum(r['掺油'] || r['日掺油']),
                     waterContent: parseNum(r['含水']),
                     gas: parseNum(r['气'] || r['日产气']),
                     station: String(r['JLZH'] || r['jlzh'] || r['计量站'] || ''),
                     block: String(r['QKDY'] || r['qkdy'] || r['区块'] || ''),
                     note: String(r['备注'] || r['bz'] || r['BZ'] || '')
                 };
            });
            
            setRawData(dbData);
            const stations = Array.from(new Set(dbData.map(d => d.station))).sort();
            setAllStations(stations);
            setComparisonResults([]);
            setSummary([]);
            setActiveTab('raw');
             
            setProgress(100);
            setLoadingText("数据加载完成");
            
            setTimeout(() => {
                 setIsProcessing(false);
                 setIsOracleModalOpen(false);
                 showNotification(`成功从数据库获取 ${dbData.length} 条记录`, 'success');
            }, 500);

        } catch (error: any) {
            console.error("Oracle Connect Error:", error);
            setIsProcessing(false);
            showNotification(`连接失败: ${error.message}`, 'error');
        }

    } else {
        // --- SIMULATION MODE ---
        setTimeout(() => {
            setLoadingText("执行 SQL 查询 (模拟)...");
            setProgress(40);
            
            setTimeout(() => {
                 setLoadingText("正在传输数据包...");
                 setProgress(70);
                 
                 const mockRaw = generateSampleData();
                 
                 const dbData: WellRow[] = mockRaw.map((r, i) => {
                     return {
                         id: `oracle-sim-${i}`,
                         wellName: r.wellName, 
                         date: r.date,         
                         liquid: r.liquid,     
                         oil: r.oil,           
                         mixOil: r.mixOil,     
                         waterContent: r.waterContent, 
                         gas: r.gas,           
                         station: r.station,   
                         block: r.block,       
                         note: r.note          
                     };
                 });

                 setRawData(dbData);
                 const stations = Array.from(new Set(dbData.map(d => d.station))).sort();
                 setAllStations(stations);
                 setComparisonResults([]);
                 setSummary([]);
                 setActiveTab('raw');
                 
                 setProgress(100);
                 setLoadingText("数据加载完成");
                 
                 setTimeout(() => {
                     setIsProcessing(false);
                     setIsOracleModalOpen(false);
                     showNotification(`[模拟] 成功从 Oracle (a2) 获取 ${dbData.length} 条记录`, 'success');
                 }, 500);
                 
            }, 1500);

        }, 1500);
    }
  };
  // ---------------------------------------------------------

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    setIsProcessing(true);
    setLoadingText("正在解析 Excel 数据...");
    setProgress(0); 

    if (progressTimer.current) clearInterval(progressTimer.current);
    progressTimer.current = setInterval(() => {
       setProgress(prev => {
          if (prev >= 90) return prev;
          return prev + 5;
       });
    }, 100);

    const reader = new FileReader();
    reader.onload = (evt) => {
        const arrayBuffer = evt.target?.result;
        if (!arrayBuffer) {
            setIsProcessing(false);
            if (progressTimer.current) clearInterval(progressTimer.current);
            return;
        }

        const blob = new Blob([EXCEL_WORKER_CODE], { type: 'application/javascript' });
        const workerUrl = URL.createObjectURL(blob);
        const worker = new Worker(workerUrl);

        worker.onmessage = (event) => {
            if (progressTimer.current) clearInterval(progressTimer.current);
            setProgress(100);
            
            if (event.data.success) {
                const mappedData = event.data.data;
                setRawData(mappedData);
                const stations = Array.from(new Set(mappedData.map((d: any) => d.station))).sort() as string[];
                setAllStations(stations);
                setComparisonResults([]);
                setSummary([]);
                setActiveTab('raw');
                
                setTimeout(() => {
                  setIsProcessing(false);
                  showNotification(`成功加载 ${mappedData.length} 条数据`, 'success');
                }, 500);
            } else {
                setIsProcessing(false);
                showNotification("解析失败: " + event.data.error, 'error');
                console.error(event.data.error);
            }
            
            worker.terminate();
            URL.revokeObjectURL(workerUrl);
            e.target.value = '';
        };

        worker.onerror = (err) => {
            if (progressTimer.current) clearInterval(progressTimer.current);
            console.error(err);
            showNotification("文件处理发生错误", 'error');
            setIsProcessing(false);
            worker.terminate();
            URL.revokeObjectURL(workerUrl);
            e.target.value = '';
        };

        worker.postMessage(arrayBuffer);
    };

    reader.readAsArrayBuffer(file);
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-100 relative font-sans text-gray-900">
      
      {/* Oracle Connection Modal */}
      <OracleModal 
        isOpen={isOracleModalOpen} 
        onClose={() => setIsOracleModalOpen(false)} 
        onConnect={handleOracleConnect}
        isLoading={isProcessing && loadingText.includes('数据库')}
      />

      {/* Toast Notification */}
      {notification && (
        <NotificationToast 
          message={notification.message} 
          type={notification.type} 
          onClose={() => setNotification(null)} 
        />
      )}

      {/* Loading & Progress Overlay */}
      {isProcessing && (
        <div className="fixed inset-0 z-50 bg-gray-900/70 flex items-center justify-center backdrop-blur-sm transition-all duration-300">
          <div className="bg-white p-8 rounded shadow-2xl flex flex-col items-center max-w-sm w-full mx-4 border-t-4 border-red-600">
            
            {loadingText === "分析完成！" || loadingText === "数据加载完成" ? (
              <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mb-4 animate-bounce">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                </svg>
              </div>
            ) : (
              <div className="w-16 h-16 border-4 border-yellow-100 border-t-red-600 rounded-full animate-spin mb-4"></div>
            )}
            
            <h3 className="text-xl font-bold text-gray-800 mb-2">{loadingText}</h3>
            
            <div className="w-full mt-2">
                <div className="flex justify-between text-xs text-gray-500 mb-1">
                  <span>进度</span>
                  <span>{progress > 0 ? `${progress}%` : ''}</span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-3 overflow-hidden border border-gray-200 relative">
                  {progress === 0 ? (
                     <div className="absolute inset-0 bg-red-100 animate-pulse"></div>
                  ) : (
                     <div 
                       className={`h-full rounded-full transition-all duration-300 ${progress === 100 ? 'bg-green-500' : 'bg-red-600'}`} 
                       style={{ width: `${progress}%` }}
                     >
                       <div className="w-full h-full opacity-30 bg-[linear-gradient(45deg,rgba(255,255,255,.15)_25%,transparent_25%,transparent_50%,rgba(255,255,255,.15)_50%,rgba(255,255,255,.15)_75%,transparent_75%,transparent)] bg-[length:1rem_1rem] animate-[spin_1s_linear_infinite]" style={{animationDirection: 'reverse'}}></div>
                     </div>
                  )}
                </div>
                <p className="text-xs text-center text-gray-400 mt-2">
                  {progress === 100 ? "即将跳转..." : (progress === 0 ? "大文件解析可能需要几秒钟..." : "请勿关闭浏览器")}
                </p>
            </div>
          </div>
        </div>
      )}

      {/* Header - PetroChina Style (Red Background, Yellow Accents) */}
      <header className="bg-red-700 border-b-4 border-yellow-400 px-6 py-4 shadow-md flex justify-between items-center z-10 sticky top-0">
        <div className="flex items-center gap-3">
          {/* Logo Icon mimicking the Sun logo colors */}
          <div className="bg-white p-2 rounded-full shadow-md border-2 border-yellow-400">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <div>
            <h1 className="text-xl font-bold text-white tracking-wide">油井生产数据对比分析系统</h1>
            <p className="text-xs text-yellow-100 font-medium opacity-90">中石油风格 • 智能生产分析</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button 
             onClick={() => setIsOracleModalOpen(true)}
             disabled={isProcessing}
             className={`group flex items-center gap-2 cursor-pointer bg-red-800/80 hover:bg-red-900 text-yellow-50 border border-red-500 px-4 py-2 rounded-sm transition-all shadow-sm ${isProcessing ? 'opacity-50 pointer-events-none' : ''}`}
          >
             <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-yellow-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4" />
             </svg>
             <span className="text-sm font-bold">数据链接</span>
          </button>
          
          <label className={`group flex items-center gap-2 cursor-pointer bg-yellow-400 hover:bg-yellow-300 text-red-900 border border-yellow-500 px-4 py-2 rounded-sm transition-all shadow-sm ${isProcessing ? 'opacity-50 pointer-events-none' : ''}`}>
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-red-800" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
            </svg>
            <span className="text-sm font-bold">上传 Excel</span>
            <input type="file" accept=".xlsx, .xls" onChange={handleFileUpload} className="hidden" disabled={isProcessing} />
          </label>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 space-y-6">
        
        <ControlPanel 
          config={config} 
          setConfig={setConfig} 
          onRefresh={handleRefresh} 
          onCompare={handleCompare} 
          onClear={handleClear}
          onExport={handleExport}
          allStations={allStations}
        />

        {/* View Toggles */}
        <div className="bg-white p-1 rounded-sm inline-flex shadow border border-gray-200">
          <button 
            onClick={() => setActiveView('tables')}
            className={`px-6 py-2 rounded-sm font-bold text-sm transition-all duration-200 ${activeView === 'tables' ? 'bg-red-600 text-white shadow-sm' : 'text-gray-600 hover:text-red-700 hover:bg-gray-50'}`}
          >
            数据列表 & 汇总
          </button>
          <button 
            onClick={() => setActiveView('charts')}
            className={`px-6 py-2 rounded-sm font-bold text-sm transition-all duration-200 ${activeView === 'charts' ? 'bg-red-600 text-white shadow-sm' : 'text-gray-600 hover:text-red-700 hover:bg-gray-50'}`}
          >
            图表分析
          </button>
        </div>

        {activeView === 'tables' ? (
          <DataTables 
            rawData={rawData} 
            comparisonResults={comparisonResults} 
            summary={summary}
            activeTab={activeTab}
            setActiveTab={setActiveTab}
          />
        ) : (
          <Charts 
            results={comparisonResults} 
            summary={summary} 
          />
        )}
      </main>
    </div>
  );
}