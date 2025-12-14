import React, { useState, useMemo, useEffect } from 'react';
import { 
  LayoutDashboard, BrainCircuit, AlertCircle, Database, 
  CalendarRange, GitCompare, Bell, AlertTriangle 
} from 'lucide-react';
import { DataPoint, MetricConfig, LoadingState, AnalysisResult } from '../types';
import { getAvailableMetrics, guessXAxisKey, CHART_PALETTE, getRandomColor } from '../utils/excel';
import { analyzeData } from '../services/geminiService';
import { api } from '../api';

import TrendChart from '../components/curve/TrendChart';
import AnalysisPanel from '../components/curve/AnalysisPanel';
import ThresholdSettings from '../components/curve/ThresholdSettings';

type ViewMode = 'sequential' | 'yoy';

interface AlertItem {
  metric: string;
  date: string;
  value: number;
  type: 'high' | 'low';
  limit: number;
}

const ProductionIndicators: React.FC = () => {
  const [data, setData] = useState<DataPoint[]>([]);
  const [metrics, setMetrics] = useState<MetricConfig[]>([]);
  const [xAxisKey, setXAxisKey] = useState('');
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [loadingState, setLoadingState] = useState<LoadingState>(LoadingState.IDLE);
  const [errorMessage, setErrorMessage] = useState<string | undefined>();
  const [viewMode, setViewMode] = useState<ViewMode>('sequential');

  const findKey = (row: DataPoint, substring: string) => {
    return Object.keys(row).find(k => k.indexOf(substring) !== -1);
  };

  const processRawData = (rawData: DataPoint[]) => {
    const processedData = rawData.map(row => {
      const newRow = { ...row };
      
      const k_oil = findKey(row, '井口油');
      const k_stock = findKey(row, '盘库');
      if (k_oil && k_stock) {
          const valOil = typeof row[k_oil] === 'number' ? row[k_oil] as number : 0;
          const valStock = typeof row[k_stock] === 'number' ? row[k_stock] as number : 0;
          newRow['井口油-盘库差值'] = Number((valOil - valStock).toFixed(2));
      }

      const k_export = findKey(row, '净外输');
      const k_liquid = findKey(row, '井口液');
      if (k_export && k_liquid) {
          const valExport = typeof row[k_export] === 'number' ? row[k_export] as number : 0;
          const valLiquid = typeof row[k_liquid] === 'number' ? row[k_liquid] as number : 0;
          newRow['净外输-井口液差值'] = Number((valExport - valLiquid).toFixed(2));
      }

      return newRow;
    });

    const metricKeys = getAvailableMetrics(processedData);
    let axisKey = guessXAxisKey(processedData);

    if (!axisKey && processedData.length > 0) {
        if ('旬度' in processedData[0]) axisKey = '旬度';
        else if (Object.keys(processedData[0]).length > 0) axisKey = Object.keys(processedData[0])[0];
    }

    const newMetrics: MetricConfig[] = metricKeys.map((key, index) => ({
      key,
      color: CHART_PALETTE[index % CHART_PALETTE.length] || getRandomColor(),
      enabled: true,
      minThreshold: undefined,
      maxThreshold: undefined
    }));

    setData(processedData);
    setMetrics(newMetrics);
    setXAxisKey(axisKey);
    setAnalysis(null);
    setLoadingState(LoadingState.SUCCESS);
  };

  const generateDemoData = (): DataPoint[] => {
    const demoData: DataPoint[] = [];
    const now = new Date();
    const currentYear = now.getFullYear();
    
    for (let i = 0; i < 9; i++) {
        const month = Math.floor(i / 3) + 1;
        const periodIdx = i % 3;
        const periodStr = periodIdx === 0 ? '上旬' : periodIdx === 1 ? '中旬' : '下旬';
        const label = `${currentYear}年${month}月${periodStr}`;

        demoData.push({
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
    return demoData;
  };

  // 尝试从后端加载已上传的数据文件
  useEffect(() => {
    api.getIndicatorExcelData()
      .then((res) => {
        if (res.data && res.data.length > 0) {
          processRawData(res.data);
        } else {
          // 没有数据时使用演示数据
          const demoData = generateDemoData();
          processRawData(demoData);
        }
      })
      .catch(() => {
        // 加载失败时使用演示数据
        const demoData = generateDemoData();
        processRawData(demoData);
      });
  }, []);

  const handleUpdateMetric = (key: string, updates: Partial<MetricConfig>) => {
    setMetrics(prev => prev.map(m => m.key === key ? { ...m, ...updates } : m));
  };

  const handleMetricToggle = (key: string) => {
    const exactMatch = metrics.find(m => m.key === key);
    if (exactMatch) {
        handleUpdateMetric(key, { enabled: !exactMatch.enabled });
        return;
    }

    const baseKey = key.replace(/\s\(\d{4}\)$/, '');
    const baseMatch = metrics.find(m => m.key === baseKey);
    
    if (baseMatch) {
        handleUpdateMetric(baseKey, { enabled: !baseMatch.enabled });
    }
  };

  const handleAnalyze = async () => {
    if (data.length === 0) return;
    
    setLoadingState(LoadingState.ANALYZING);
    
    try {
      const result = await analyzeData(data, metrics, xAxisKey);
      setAnalysis(result);
      setLoadingState(LoadingState.SUCCESS);
    } catch (error: any) {
      setLoadingState(LoadingState.ERROR);
      setErrorMessage(error.message || "分析失败");
    }
  };

  const transformedDataAndMetrics = useMemo(() => {
    if (viewMode === 'sequential' || data.length === 0) {
      return { data, metrics };
    }

    const periodMap = new Map<string, DataPoint>();
    const yearsFound = new Set<string>();
    const originalMetricKeys = metrics.map(m => m.key);

    data.forEach(row => {
        const timeVal = String(row[xAxisKey]);
        const yearMatch = timeVal.match(/(\d{4})/);
        const year = yearMatch ? yearMatch[1] : '';
        
        let period = timeVal.replace(year, '').replace(/^[年\/\-\.]/, '').trim();
        if (!period) period = timeVal;

        if (year) yearsFound.add(year);

        if (!periodMap.has(period)) {
            periodMap.set(period, { [xAxisKey]: period });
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
    metrics.forEach((m, mIndex) => {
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
  }, [data, metrics, xAxisKey, viewMode]);

  const activeAlerts = useMemo(() => {
    const alerts: AlertItem[] = [];
    const { data: currentData, metrics: currentMetrics } = transformedDataAndMetrics;

    currentData.forEach(row => {
      currentMetrics.forEach(m => {
        if (!m.enabled) return;
        const val = row[m.key];
        const date = row[xAxisKey] as string;
        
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
    return alerts.reverse(); 
  }, [transformedDataAndMetrics, xAxisKey]);

  const getMetricsByNames = (names: string[], metricsSource: MetricConfig[]) => {
    return metricsSource.filter(m => {
        const key = m.key.trim();
        return names.some(n => key === n || key.includes(n));
    });
  };

  const groupStabilityNames = ['井口油-盘库差值', '净外输-井口液差值'];
  const group1Names = ['盘库', '井口油', '掺油'];
  const group2Names = ['净外输', '井口液', '开井数'];
  const group3Names = ['注汽占产井次', '检泵占产井次', '注窜占产井次'];
  const group4Names = ['注汽占产油量', '检泵占产油量', '注窜占产油量'];
  const group5Names = ['总占产井次', '总占产油量'];

  const currentMetrics = transformedDataAndMetrics.metrics;
  const currentData = transformedDataAndMetrics.data;

  const groupStabilityMetrics = getMetricsByNames(groupStabilityNames, currentMetrics);
  const group1Metrics = getMetricsByNames(group1Names, currentMetrics).filter(m => !groupStabilityNames.some(ex => m.key.includes(ex)));
  const group2Metrics = getMetricsByNames(group2Names, currentMetrics).filter(m => !groupStabilityNames.some(ex => m.key.includes(ex)));
  const group3Metrics = getMetricsByNames(group3Names, currentMetrics);
  const group4Metrics = getMetricsByNames(group4Names, currentMetrics);
  const group5Metrics = getMetricsByNames(group5Names, currentMetrics);

  return (
    <div className="space-y-6">
      {/* 页面标题 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h2 className="text-2xl font-bold text-gray-800 border-l-8 border-red-700 pl-4">生产指标看板</h2>
          <div className="flex items-center gap-2 text-gray-500 text-sm bg-gray-100 px-3 py-1 rounded-full">
            <Database className="w-4 h-4 text-red-700" />
            <span>工业数据管理平台</span>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="relative">
            <Bell className="w-6 h-6 text-gray-500 cursor-pointer hover:text-red-700 transition-colors" />
            {activeAlerts.length > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-600 text-[10px] font-bold text-white animate-pulse">
                {activeAlerts.length > 9 ? '9+' : activeAlerts.length}
              </span>
            )}
          </div>
          <div className="text-sm text-gray-500">数据更新时间：{new Date().toLocaleDateString()}</div>
        </div>
      </div>

      {/* 主内容区 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* 左侧控制面板 */}
        <div className="lg:col-span-3 space-y-6">
          <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
            <div className="flex justify-between items-center mb-2">
              <span className="text-xs font-semibold uppercase text-gray-400 tracking-wider">视图模式</span>
            </div>
            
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
                同比分析视图
              </button>
            </div>

            <div className="h-px bg-gray-100 mb-4" />

            <div className="flex justify-between items-center mb-2">
              <span className="text-xs font-semibold uppercase text-gray-400 tracking-wider">操作面板</span>
            </div>

            <div className="flex flex-col gap-2">
              <button 
                onClick={handleAnalyze}
                disabled={loadingState === LoadingState.ANALYZING || data.length === 0}
                className="w-full px-4 py-2 rounded-lg font-medium transition-colors duration-200 flex items-center justify-center gap-2 bg-[#C8102E] text-white hover:bg-[#a60d26] disabled:bg-[#f28b9b]"
              >
                {loadingState === LoadingState.ANALYZING && (
                  <svg className="animate-spin h-4 w-4 text-current" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                )}
                <BrainCircuit className="w-4 h-4" />
                智能分析
              </button>

            </div>

            <p className="text-xs text-gray-400 mt-3 text-center">
              数据由管理员在后台"指标图表"中上传
            </p>

            {errorMessage && (
              <div className="mt-4 p-3 bg-red-50 text-red-700 rounded-lg flex items-center gap-2 border border-red-200 text-sm">
                <AlertCircle className="w-4 h-4" />
                {errorMessage}
              </div>
            )}
          </div>

          <ThresholdSettings 
            metrics={metrics} 
            onUpdateMetric={handleUpdateMetric} 
          />
        </div>

        {/* 右侧图表区 */}
        <div className="lg:col-span-9 space-y-6">
          
          {/* 报警横幅 */}
          {activeAlerts.length > 0 && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-4">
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
            </div>
          )}

          {/* 图表区域 */}
          <section>
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2 border-l-4 border-[#C8102E] pl-3">
                <LayoutDashboard className="w-5 h-5 text-gray-500" />
                <h2 className="text-xl font-bold text-gray-900">
                  {viewMode === 'yoy' ? '生产指标同比分析' : '生产数据可视化看板'}
                </h2>
              </div>
            </div>
            
            <div className="grid grid-cols-1 gap-6">
              {group1Metrics.length > 0 && (
                <TrendChart 
                  title="盘库、井口油与掺油量分析"
                  data={currentData}
                  metrics={group1Metrics}
                  xAxisKey={xAxisKey}
                  chartType="line"
                  onToggleMetric={handleMetricToggle}
                />
              )}

              {group2Metrics.length > 0 && (
                <TrendChart 
                  title="净外输、井口液与开井数综合分析"
                  data={currentData}
                  metrics={group2Metrics}
                  xAxisKey={xAxisKey}
                  chartType="mixed"
                  onToggleMetric={handleMetricToggle}
                />
              )}

              {groupStabilityMetrics.length > 0 && (
                <TrendChart 
                  title="生产稳定性趋势分析 (差值曲线)"
                  data={currentData}
                  metrics={groupStabilityMetrics}
                  xAxisKey={xAxisKey}
                  chartType="line"
                  onToggleMetric={handleMetricToggle}
                />
              )}

              {group5Metrics.length > 0 && (
                <TrendChart 
                  title="总占产井次与产油量概览"
                  data={currentData}
                  metrics={group5Metrics}
                  xAxisKey={xAxisKey}
                  chartType="mixed"
                  onToggleMetric={handleMetricToggle}
                />
              )}

              {group3Metrics.length > 0 && (
                <TrendChart 
                  title="产井次构成分析 (堆积)"
                  data={currentData}
                  metrics={group3Metrics}
                  xAxisKey={xAxisKey}
                  chartType="stacked_area"
                  onToggleMetric={handleMetricToggle}
                />
              )}

              {group4Metrics.length > 0 && (
                <TrendChart 
                  title="产油量构成分析 (堆积)"
                  data={currentData}
                  metrics={group4Metrics}
                  xAxisKey={xAxisKey}
                  chartType="stacked_area"
                  onToggleMetric={handleMetricToggle}
                />
              )}
            </div>
          </section>

          {/* AI 分析面板 */}
          <section>
            <AnalysisPanel 
              analysis={analysis} 
              isAnalyzing={loadingState === LoadingState.ANALYZING} 
            />
          </section>
        </div>
      </div>
    </div>
  );
};

export default ProductionIndicators;
