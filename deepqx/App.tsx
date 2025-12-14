import React, { useState, useMemo, useEffect } from 'react';
import { Activity, LayoutDashboard, BrainCircuit, AlertCircle, Database, CalendarRange, GitCompare, Bell, AlertTriangle } from 'lucide-react';
import { AppState, LoadingState, MetricConfig, DataPoint } from './types';
import { parseExcelFile, getAvailableMetrics, guessXAxisKey, CHART_PALETTE, getRandomColor } from './utils/excel';
import { analyzeData } from './services/geminiService';

import FileUpload from './components/FileUpload';
import TrendChart from './components/TrendChart';
import AnalysisPanel from './components/AnalysisPanel';
import ThresholdSettings from './components/ThresholdSettings';
import Button from './components/Button';

type ViewMode = 'sequential' | 'yoy';

interface AlertItem {
  metric: string;
  date: string;
  value: number;
  type: 'high' | 'low';
  limit: number;
}

const App: React.FC = () => {
  const [state, setState] = useState<AppState>({
    data: [],
    metrics: [],
    xAxisKey: '',
    analysis: null,
    loadingState: LoadingState.IDLE,
    errorMessage: undefined,
  });

  const [viewMode, setViewMode] = useState<ViewMode>('sequential');

  // Helper to find a key containing a substring in a data row
  const findKey = (row: DataPoint, substring: string) => {
    return Object.keys(row).find(k => k.indexOf(substring) !== -1);
  };

  // Centralized data processing logic
  const processRawData = (rawData: DataPoint[]) => {
    // Augment data with calculated difference metrics for stability analysis
    const data = rawData.map(row => {
      const newRow = { ...row };
      
      // Calculate '井口油' - '盘库'
      const k_oil = findKey(row, '井口油');
      const k_stock = findKey(row, '盘库');
      if (k_oil && k_stock) {
          const valOil = typeof row[k_oil] === 'number' ? row[k_oil] as number : 0;
          const valStock = typeof row[k_stock] === 'number' ? row[k_stock] as number : 0;
          newRow['井口油-盘库差值'] = Number((valOil - valStock).toFixed(2));
      }

      // Calculate '净外输' - '井口液'
      const k_export = findKey(row, '净外输');
      const k_liquid = findKey(row, '井口液');
      if (k_export && k_liquid) {
          const valExport = typeof row[k_export] === 'number' ? row[k_export] as number : 0;
          const valLiquid = typeof row[k_liquid] === 'number' ? row[k_liquid] as number : 0;
          newRow['净外输-井口液差值'] = Number((valExport - valLiquid).toFixed(2));
      }

      return newRow;
    });

    const metricKeys = getAvailableMetrics(data);
    let xAxisKey = guessXAxisKey(data);

    // Fallback if no obvious date key found
    if (!xAxisKey && data.length > 0) {
        if ('旬度' in data[0]) xAxisKey = '旬度';
        else if (Object.keys(data[0]).length > 0) xAxisKey = Object.keys(data[0])[0];
    }

    const metrics: MetricConfig[] = metricKeys.map((key, index) => ({
      key,
      color: CHART_PALETTE[index % CHART_PALETTE.length] || getRandomColor(),
      enabled: true,
      minThreshold: undefined,
      maxThreshold: undefined
    }));

    setState(prev => ({
      ...prev,
      data,
      metrics,
      xAxisKey,
      analysis: null, // Reset analysis on new data
      loadingState: LoadingState.SUCCESS
    }));
  };

  // Generate Demo Data for initial view
  const generateDemoData = (): DataPoint[] => {
    const data: DataPoint[] = [];
    const now = new Date();
    const currentYear = now.getFullYear();
    
    // Generate data for the last few months
    for (let i = 0; i < 9; i++) {
        const month = Math.floor(i / 3) + 1;
        const periodIdx = i % 3;
        const periodStr = periodIdx === 0 ? '上旬' : periodIdx === 1 ? '中旬' : '下旬';
        const label = `${currentYear}年${month}月${periodStr}`;

        data.push({
            '旬度': label,
            '盘库': parseFloat((145 + Math.random() * 10).toFixed(1)),
            '井口油': parseFloat((148 + Math.random() * 10).toFixed(1)),
            '掺油': parseFloat((30 + Math.random() * 5).toFixed(1)),
            '净外输': parseFloat((140 + Math.random() * 10).toFixed(1)),
            '井口液': parseFloat((800 + Math.random() * 50).toFixed(1)),
            '开井数': 42 + Math.floor(Math.random() * 3),
            '注汽占产井次': Math.floor(Math.random() * 4),
            '检泵占产井次': Math.floor(Math.random() * 3),
            '注窜占产井次': Math.floor(Math.random() * 2),
            '注汽占产油量': parseFloat((15 + Math.random() * 5).toFixed(1)),
            '检泵占产油量': parseFloat((8 + Math.random() * 3).toFixed(1)),
            '注窜占产油量': parseFloat((3 + Math.random() * 2).toFixed(1)),
            '总占产井次': 10 + Math.floor(Math.random() * 5),
            '总占产油量': parseFloat((30 + Math.random() * 10).toFixed(1)),
        });
    }
    return data;
  };

  // Initialize with Demo Data
  useEffect(() => {
    const demoData = generateDemoData();
    processRawData(demoData);
  }, []);

  // Handle file selection
  const handleFileSelect = async (file: File) => {
    setState(prev => ({ ...prev, loadingState: LoadingState.PARSING, errorMessage: undefined }));
    try {
      const rawData = await parseExcelFile(file);
      processRawData(rawData);
    } catch (error: any) {
      setState(prev => ({
        ...prev,
        loadingState: LoadingState.ERROR,
        errorMessage: error.message || "文件解析失败"
      }));
    }
  };

  // Handle Metric Update (visibility, thresholds)
  const handleUpdateMetric = (key: string, updates: Partial<MetricConfig>) => {
    setState(prev => ({
      ...prev,
      metrics: prev.metrics.map(m => m.key === key ? { ...m, ...updates } : m)
    }));
  };

  // Handle clicking a metric in the chart Legend
  const handleMetricToggle = (key: string) => {
    // 1. Try to find exact match in original metrics
    const exactMatch = state.metrics.find(m => m.key === key);
    if (exactMatch) {
        handleUpdateMetric(key, { enabled: !exactMatch.enabled });
        return;
    }

    // 2. If using YoY view, the key might be "Metric (2024)".
    const baseKey = key.replace(/\s\(\d{4}\)$/, '');
    const baseMatch = state.metrics.find(m => m.key === baseKey);
    
    if (baseMatch) {
        handleUpdateMetric(baseKey, { enabled: !baseMatch.enabled });
    }
  };

  // Handle AI Analysis
  const handleAnalyze = async () => {
    if (state.data.length === 0) return;
    
    setState(prev => ({ ...prev, loadingState: LoadingState.ANALYZING }));
    
    try {
      const analysis = await analyzeData(state.data, state.metrics, state.xAxisKey);
      setState(prev => ({
        ...prev,
        analysis,
        loadingState: LoadingState.SUCCESS
      }));
    } catch (error: any) {
       setState(prev => ({
        ...prev,
        loadingState: LoadingState.ERROR,
        errorMessage: error.message || "分析失败"
      }));
    }
  };

  // --- YoY Transformation Logic ---
  const transformedDataAndMetrics = useMemo(() => {
    if (viewMode === 'sequential' || state.data.length === 0) {
      return { data: state.data, metrics: state.metrics };
    }

    // 1. Group data by "Period" (removing Year)
    const periodMap = new Map<string, DataPoint>();
    const yearsFound = new Set<string>();
    const originalMetricKeys = state.metrics.map(m => m.key);

    state.data.forEach(row => {
        const timeVal = String(row[state.xAxisKey]);
        const yearMatch = timeVal.match(/(\d{4})/);
        const year = yearMatch ? yearMatch[1] : '';
        
        let period = timeVal.replace(year, '').replace(/^[年\/\-\.]/, '').trim();
        if (!period) period = timeVal;

        if (year) yearsFound.add(year);

        if (!periodMap.has(period)) {
            periodMap.set(period, { [state.xAxisKey]: period });
        }
        
        const mergedRow = periodMap.get(period)!;
        originalMetricKeys.forEach(key => {
            if (row[key] !== undefined) {
                mergedRow[`${key} (${year})`] = row[key];
            }
        });
    });

    const transformedData = Array.from(periodMap.values());
    const sortedYears = Array.from(yearsFound).sort();

    const newMetrics: MetricConfig[] = [];
    state.metrics.forEach((m, mIndex) => {
        sortedYears.forEach((year, yIndex) => {
             const newKey = `${m.key} (${year})`;
             const colorIndex = (mIndex + (yIndex * 3)) % CHART_PALETTE.length;
             newMetrics.push({
                 key: newKey,
                 color: CHART_PALETTE[colorIndex] || getRandomColor(),
                 enabled: m.enabled,
                 minThreshold: m.minThreshold,
                 maxThreshold: m.maxThreshold
             });
        });
    });

    return { data: transformedData, metrics: newMetrics };
  }, [state.data, state.metrics, state.xAxisKey, viewMode]);


  // --- Alert Calculation Logic ---
  const activeAlerts = useMemo(() => {
    const alerts: AlertItem[] = [];
    const { data, metrics } = transformedDataAndMetrics;

    data.forEach(row => {
      metrics.forEach(m => {
        if (!m.enabled) return;
        const val = row[m.key];
        const date = row[state.xAxisKey] as string;
        
        if (typeof val === 'number') {
          if (m.maxThreshold !== undefined && val > m.maxThreshold) {
            alerts.push({ metric: m.key, date, value: val, type: 'high', limit: m.maxThreshold });
          }
          if (m.minThreshold !== undefined && val < m.minThreshold) {
            alerts.push({ metric: m.key, date, value: val, type: 'low', limit: m.minThreshold });
          }
        }
      });
    });
    // Return latest alerts first
    return alerts.reverse(); 
  }, [transformedDataAndMetrics, state.xAxisKey]);


  // Helper to find metrics for specific groups
  const getMetricsByNames = (names: string[], metricsSource: MetricConfig[]) => {
    return metricsSource.filter(m => {
        const key = m.key.trim();
        return names.some(n => key === n || key.includes(n));
    });
  };

  // Define the requested groups
  const groupStabilityNames = ['井口油-盘库差值', '净外输-井口液差值'];
  const group1Names = ['盘库', '井口油', '掺油'];
  const group2Names = ['净外输', '井口液', '开井数'];
  const group3Names = ['注汽占产井次', '检泵占产井次', '注窜占产井次'];
  const group4Names = ['注汽占产油量', '检泵占产油量', '注窜占产油量'];
  const group5Names = ['总占产井次', '总占产油量'];

  const currentMetrics = transformedDataAndMetrics.metrics;
  const currentData = transformedDataAndMetrics.data;

  // Filter groups
  const groupStabilityMetrics = getMetricsByNames(groupStabilityNames, currentMetrics);
  const group1Metrics = getMetricsByNames(group1Names, currentMetrics).filter(m => !groupStabilityNames.some(ex => m.key.includes(ex)));
  const group2Metrics = getMetricsByNames(group2Names, currentMetrics).filter(m => !groupStabilityNames.some(ex => m.key.includes(ex)));
  const group3Metrics = getMetricsByNames(group3Names, currentMetrics);
  const group4Metrics = getMetricsByNames(group4Names, currentMetrics);
  const group5Metrics = getMetricsByNames(group5Names, currentMetrics);

  const allGroupedKeys = new Set([
      ...group1Metrics, ...group2Metrics, ...group3Metrics, ...group4Metrics, 
      ...group5Metrics, ...groupStabilityMetrics
  ].map(m => m.key));
  
  const otherMetrics = currentMetrics.filter(m => !allGroupedKeys.has(m.key));

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Navbar */}
      <header className="bg-[#C8102E] border-b border-[#a60d26] sticky top-0 z-10 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {/* Pump Jack Logo */}
            <div className="bg-white p-2 rounded-full border-2 border-yellow-400 overflow-hidden w-12 h-12 flex items-center justify-center shadow-sm">
                <img 
                    src="https://img.icons8.com/color/96/oil-pump-jack.png" 
                    alt="抽油机 Logo" 
                    className="w-full h-full object-contain"
                />
            </div>
            <div className="flex flex-col">
              <h1 className="text-xl font-bold text-white tracking-wide">
                采油作业三区采油指标管理系统
              </h1>
              <span className="text-[10px] text-yellow-300 font-medium tracking-wider uppercase">PetroChina Production Dashboard</span>
            </div>
          </div>
          <div className="flex items-center gap-4">
             <div className="relative">
                 <Bell className="w-6 h-6 text-white cursor-pointer hover:text-yellow-300 transition-colors" />
                 {activeAlerts.length > 0 && (
                     <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-yellow-400 text-[10px] font-bold text-red-900 animate-pulse">
                        {activeAlerts.length > 9 ? '9+' : activeAlerts.length}
                     </span>
                 )}
             </div>
             <div className="flex items-center gap-2 text-white/90 text-sm bg-[#a60d26] px-3 py-1 rounded-full border border-white/10">
                <Database className="w-4 h-4 text-yellow-400" />
                <span className="hidden sm:inline">工业数据管理平台 V2.0</span>
             </div>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Only show upload if NO data and NOT parsing */}
        {state.data.length === 0 && state.loadingState !== LoadingState.SUCCESS && (
          <div className="max-w-xl mx-auto mt-20">
             <FileUpload 
              onFileSelect={handleFileSelect} 
              isLoading={state.loadingState === LoadingState.PARSING} 
            />
            {state.errorMessage && (
              <div className="mt-4 p-4 bg-red-50 text-red-700 rounded-lg flex items-center gap-2 border border-red-200">
                <AlertCircle className="w-5 h-5" />
                {state.errorMessage}
              </div>
            )}
          </div>
        )}

        {/* Dashboard View */}
        {state.data.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* Left Sidebar: Settings */}
            <div className="lg:col-span-3 space-y-6">
               <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-xs font-semibold uppercase text-gray-400 tracking-wider">视图模式</span>
                  </div>
                  
                  {/* View Mode Toggle */}
                  <div className="flex flex-col gap-2 mb-4">
                    <button
                        onClick={() => setViewMode('sequential')}
                        className={`flex items-center gap-2 px-3 py-2 text-sm rounded-lg transition-colors border ${
                            viewMode === 'sequential' 
                            ? 'bg-blue-50 border-blue-200 text-blue-700 font-medium' 
                            : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
                        }`}
                    >
                        <CalendarRange className="w-4 h-4" />
                        时间序列视图 (默认)
                    </button>
                    <button
                        onClick={() => setViewMode('yoy')}
                        className={`flex items-center gap-2 px-3 py-2 text-sm rounded-lg transition-colors border ${
                            viewMode === 'yoy' 
                            ? 'bg-blue-50 border-blue-200 text-blue-700 font-medium' 
                            : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
                        }`}
                    >
                        <GitCompare className="w-4 h-4" />
                        同比分析视图 (2024 vs 2025)
                    </button>
                  </div>

                  <div className="h-px bg-gray-100 mb-4" />

                  <div className="flex justify-between items-center mb-2">
                    <span className="text-xs font-semibold uppercase text-gray-400 tracking-wider">操作面板</span>
                  </div>

                  <div className="flex flex-col gap-2">
                    <Button 
                      variant="primary" 
                      onClick={handleAnalyze} 
                      isLoading={state.loadingState === LoadingState.ANALYZING}
                      className="w-full"
                    >
                      <BrainCircuit className="w-4 h-4" />
                      智能分析
                    </Button>

                    <div className="relative">
                       <input 
                         type="file" 
                         onChange={(e) => e.target.files && handleFileSelect(e.target.files[0])} 
                         accept=".xlsx, .xls, .csv" 
                         className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                       />
                       <Button variant="secondary" className="w-full">
                         上传新文件
                       </Button>
                    </div>
                  </div>
               </div>

               <ThresholdSettings 
                 metrics={state.metrics} 
                 onUpdateMetric={handleUpdateMetric} 
               />
            </div>

            {/* Main Content: Charts & Analysis */}
            <div className="lg:col-span-9 space-y-8">
              
              {/* Alert Banner */}
              {activeAlerts.length > 0 && (
                <div className="bg-red-50 border border-red-200 rounded-xl p-4 animate-in fade-in slide-in-from-top-2">
                  <div className="flex items-center gap-2 text-red-800 font-bold mb-3 border-b border-red-100 pb-2">
                    <AlertTriangle className="w-5 h-5 text-red-600" />
                    <span>检测到 {activeAlerts.length} 项异常报警</span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {activeAlerts.slice(0, 6).map((alert, i) => (
                      <div key={i} className="flex items-center justify-between bg-white px-3 py-2 rounded-lg border border-red-100 shadow-sm text-sm">
                        <div className="flex flex-col">
                            <span className="text-gray-500 text-xs">{alert.date}</span>
                            <span className="font-medium text-gray-800">{alert.metric}</span>
                        </div>
                        <div className={`flex items-center gap-1 font-mono font-bold ${alert.type === 'high' ? 'text-red-600' : 'text-orange-600'}`}>
                           <span>{alert.value}</span>
                           <span>{alert.type === 'high' ? '>' : '<'}</span>
                           <span className="text-gray-400">{alert.limit}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                  {activeAlerts.length > 6 && (
                    <button className="w-full mt-2 text-xs text-red-600 hover:text-red-800 hover:bg-red-100 py-1 rounded transition-colors">
                        查看全部 {activeAlerts.length} 项报警信息...
                    </button>
                  )}
                </div>
              )}

              <section>
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-2 border-l-4 border-[#C8102E] pl-3">
                        <LayoutDashboard className="w-5 h-5 text-gray-500" />
                        <h2 className="text-xl font-bold text-gray-900">
                            {viewMode === 'yoy' ? '生产指标同比分析 (2024 vs 2025)' : '生产数据可视化看板'}
                        </h2>
                    </div>
                </div>
                
                <div className="grid grid-cols-1 gap-6">
                  
                  {group1Metrics.length > 0 && (
                    <TrendChart 
                        title="盘库、井口油与掺油量分析"
                        data={currentData}
                        metrics={group1Metrics}
                        xAxisKey={state.xAxisKey}
                        chartType="line"
                        onToggleMetric={handleMetricToggle}
                    />
                  )}

                  {group2Metrics.length > 0 && (
                    <TrendChart 
                        title="净外输、井口液与开井数综合分析"
                        data={currentData}
                        metrics={group2Metrics}
                        xAxisKey={state.xAxisKey}
                        chartType="mixed"
                        onToggleMetric={handleMetricToggle}
                    />
                  )}

                  {groupStabilityMetrics.length > 0 && (
                    <TrendChart 
                        title="生产稳定性趋势分析 (差值曲线)"
                        data={currentData}
                        metrics={groupStabilityMetrics}
                        xAxisKey={state.xAxisKey}
                        chartType="line"
                        onToggleMetric={handleMetricToggle}
                    />
                  )}

                  {group5Metrics.length > 0 && (
                    <TrendChart 
                        title="总占产井次与产油量概览"
                        data={currentData}
                        metrics={group5Metrics}
                        xAxisKey={state.xAxisKey}
                        chartType="mixed"
                        onToggleMetric={handleMetricToggle}
                    />
                  )}

                  {group3Metrics.length > 0 && (
                    <TrendChart 
                        title="产井次构成分析 (堆积)"
                        data={currentData}
                        metrics={group3Metrics}
                        xAxisKey={state.xAxisKey}
                        chartType="stacked_area"
                        onToggleMetric={handleMetricToggle}
                    />
                  )}

                   {group4Metrics.length > 0 && (
                    <TrendChart 
                        title="产油量构成分析 (堆积)"
                        data={currentData}
                        metrics={group4Metrics}
                        xAxisKey={state.xAxisKey}
                        chartType="stacked_area"
                        onToggleMetric={handleMetricToggle}
                    />
                  )}

                  {otherMetrics.map(metric => (
                    <TrendChart 
                      key={metric.key}
                      title={metric.key}
                      data={currentData}
                      metrics={[metric]}
                      xAxisKey={state.xAxisKey}
                      chartType="line"
                      onToggleMetric={handleMetricToggle}
                    />
                  ))}
                </div>
              </section>

              <section>
                 <AnalysisPanel 
                    analysis={state.analysis} 
                    isAnalyzing={state.loadingState === LoadingState.ANALYZING} 
                 />
              </section>

            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;