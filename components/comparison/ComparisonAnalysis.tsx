import React, { useState, useEffect, useMemo } from 'react';
import { WellRow, ComparisonResult, ComparisonConfig, SummaryStats } from '../../types';
import { performComparison, generateSummary, generateSampleData, binData } from '../../utils/comparison';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, ScatterChart, Scatter
} from 'recharts';
import { Download, RefreshCw, Play, Trash2, Database, Calendar, AlertCircle } from 'lucide-react';
import * as XLSX from 'xlsx';
import { api } from '../../api';
import { useComparisonData } from '../../context/ComparisonDataContext';

const COLORS = ['#D71920', '#F2C02D', '#2E8B57', '#FF8042', '#8884d8', '#82ca9d'];
const PAGE_SIZE = 50;

const ComparisonAnalysis: React.FC = () => {
  // 使用 Context 保存数据，页面切换时不丢失
  const {
    rawData, setRawData,
    comparisonResults, setComparisonResults,
    summary, setSummary,
    allStations, setAllStations,
    dataUpdateTime, setDataUpdateTime,
    dataFileName, setDataFileName,
    serverDataTotal, setServerDataTotal,
    dataLoaded, setDataLoaded,
    config, setConfig,
    clearAllData
  } = useComparisonData();
  
  const [activeView, setActiveView] = useState<'tables' | 'charts'>('tables');
  const [activeTab, setActiveTab] = useState<'raw' | 'comparison' | 'summary'>('raw');
  
  const [isProcessing, setIsProcessing] = useState(false);
  const [loadingText, setLoadingText] = useState("正在处理...");
  const [progress, setProgress] = useState(0);
  const [notification, setNotification] = useState<{message: string, type: 'success' | 'error' | 'info'} | null>(null);
  
  const [rawPage, setRawPage] = useState(1);
  const [compPage, setCompPage] = useState(1);
  
  const [pendingCompare, setPendingCompare] = useState(false);

  // 进入页面只加载元数据，不自动加载大数据
  useEffect(() => {
    loadMetaOnly();
  }, []);

  // 数据加载完成后，如果有待执行的分析，自动执行
  useEffect(() => {
    if (pendingCompare && rawData.length > 0) {
      setPendingCompare(false);
      executeCompare(rawData);
    }
  }, [rawData, pendingCompare]);

  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => setNotification(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  const showNotification = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
    setNotification({ message, type });
  };

  // 解析日期字符串为Date对象，支持多种格式
  const parseDateStr = (dateStr: string): Date => {
    if (!dateStr) return new Date(NaN);
    let str = String(dateStr).trim();
    
    // 处理 ISO 格式: 2025/03/15T00:00:00.000Z
    if (str.includes('T')) {
      str = str.split('T')[0];
    }
    
    const normalized = str.replace(/[\/\.]/g, '-');
    const parts = normalized.split('-');
    if (parts.length === 3) {
      const year = parseInt(parts[0], 10);
      const month = parseInt(parts[1], 10) - 1;
      const day = parseInt(parts[2], 10);
      if (!isNaN(year) && !isNaN(month) && !isNaN(day)) {
        return new Date(year, month, day);
      }
    }
    return new Date(dateStr);
  };

  // 自动检测数据日期范围并设置默认配置
  const autoDetectDateRange = (data: WellRow[]) => {
    if (data.length === 0) return;
    
    // 解析所有日期并过滤无效日期
    const parsedDates = data
      .map(d => ({ original: d.date, parsed: parseDateStr(d.date) }))
      .filter(d => d.original && !isNaN(d.parsed.getTime()));
    
    if (parsedDates.length === 0) {
      console.log('[对比分析] 没有有效的日期数据');
      return;
    }
    
    // 按日期排序
    parsedDates.sort((a, b) => a.parsed.getTime() - b.parsed.getTime());
    
    const minD = parsedDates[0].parsed;
    const maxD = parsedDates[parsedDates.length - 1].parsed;
    
    const safeDateStr = (d: Date) => `${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()}`;
    console.log('[对比分析] 检测到数据日期范围:', parsedDates[0].original, '至', parsedDates[parsedDates.length - 1].original);
    console.log('[对比分析] 解析后日期范围:', safeDateStr(minD), '至', safeDateStr(maxD));
    
    const totalDays = Math.floor((maxD.getTime() - minD.getTime()) / (1000 * 60 * 60 * 24));
    console.log('[对比分析] 数据跨度天数:', totalDays);
    
    if (totalDays >= 14) {
      // 取最近的28天数据，分成两个14天阶段
      const endB = new Date(maxD);
      const startB = new Date(endB);
      startB.setDate(startB.getDate() - 13);
      const endA = new Date(startB);
      endA.setDate(endA.getDate() - 1);
      const startA = new Date(endA);
      startA.setDate(startA.getDate() - 13);
      
      const formatD = (d: Date) => {
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${y}/${m}/${day}`;
      };
      
      setConfig(prev => ({
        ...prev,
        startA: formatD(startA),
        endA: formatD(endA),
        startB: formatD(startB),
        endB: formatD(endB)
      }));
      
      console.log('[对比分析] 自动设置日期范围 A:', formatD(startA), '至', formatD(endA));
      console.log('[对比分析] 自动设置日期范围 B:', formatD(startB), '至', formatD(endB));
    }
  };

  // 只加载元数据（不加载实际数据）
  const loadMetaOnly = async () => {
    try {
      const meta = await api.getComparisonMeta();
      if (meta.fileName) {
        setDataUpdateTime(meta.uploadedAt);
        setDataFileName(meta.fileName);
        setServerDataTotal(meta.total);
      }
    } catch (error) {
      console.error('加载元数据失败:', error);
    }
  };

  // 从服务器加载数据
  const loadDataFromServer = async () => {
    setIsProcessing(true);
    setLoadingText("正在从服务器加载数据...");
    setProgress(0);
    try {
      // 先获取元数据
      const meta = await api.getComparisonMeta();
      if (!meta.fileName) {
        showNotification('服务器暂无数据，请联系管理员上传', 'info');
        setIsProcessing(false);
        return;
      }

      setDataUpdateTime(meta.uploadedAt);
      setDataFileName(meta.fileName);
      setServerDataTotal(meta.total);

      // 如果数据量大，分页加载
      if (meta.total > 50000) {
        setLoadingText(`数据量较大 (${meta.total.toLocaleString()}条)，正在分批加载...`);
        
        const pageSize = 20000;
        const totalPages = Math.ceil(meta.total / pageSize);
        let allData: WellRow[] = [];

        for (let page = 1; page <= totalPages; page++) {
          setProgress(Math.round((page - 1) / totalPages * 100));
          setLoadingText(`正在加载第 ${page}/${totalPages} 批数据...`);
          
          const response = await api.getComparisonData(page, pageSize);
          if (response.data && Array.isArray(response.data)) {
            const mappedData = mapServerDataToWellRows(response.data);
            allData = allData.concat(mappedData);
          }
        }

        setRawData(allData);
        const stations = Array.from(new Set(allData.map(d => d.station))).sort();
        setAllStations(stations);
        setComparisonResults([]);
        setSummary([]);
        setActiveTab('raw');
        setDataLoaded(true);
        autoDetectDateRange(allData);
        showNotification(`已加载服务器数据 (${allData.length.toLocaleString()}条)`, 'success');
      } else {
        // 数据量不大，一次性加载
        const response = await api.getComparisonData(1, 50000, true);
        if (response.data && Array.isArray(response.data) && response.data.length > 0) {
          const mappedData = mapServerDataToWellRows(response.data);
          setRawData(mappedData);
          const stations = Array.from(new Set(mappedData.map(d => d.station))).sort();
          setAllStations(stations);
          setComparisonResults([]);
          setSummary([]);
          setActiveTab('raw');
          setDataLoaded(true);
          autoDetectDateRange(mappedData);
          showNotification(`已加载服务器数据 (${mappedData.length.toLocaleString()}条)`, 'success');
        } else {
          showNotification('服务器暂无数据', 'info');
        }
      }
    } catch (error: any) {
      console.error('加载服务器数据失败:', error);
      showNotification('加载失败: ' + error.message, 'error');
    } finally {
      setIsProcessing(false);
      setProgress(100);
    }
  };

  // 将服务器数据映射为WellRow格式
  const mapServerDataToWellRows = (data: any[]): WellRow[] => {
    const parseNum = (val: any) => {
      if (typeof val === 'number') return val;
      if (!val) return 0;
      const str = String(val).replace(/,/g, '').replace(/\s/g, '');
      const num = parseFloat(str);
      return isNaN(num) ? 0 : num;
    };

    return data.map((row: any, idx: number) => {
      let dateVal = row['RQ'] || row['生产日期'] || '';
      if (dateVal instanceof Date) {
        const y = dateVal.getFullYear();
        const m = String(dateVal.getMonth() + 1).padStart(2, '0');
        const d = String(dateVal.getDate()).padStart(2, '0');
        dateVal = `${y}/${m}/${d}`;
      } else {
        // 处理 ISO 格式: 2025/03/15T00:00:00.000Z 或 2025-03-15T00:00:00.000Z
        let str = String(dateVal);
        if (str.includes('T')) {
          str = str.split('T')[0]; // 只取日期部分
        }
        dateVal = str.replace(/-/g, '/');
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
  };

  const handleRefresh = () => {
    const data = generateSampleData();
    setRawData(data);
    const stations = Array.from(new Set(data.map(d => d.station))).sort();
    setAllStations(stations);
    setComparisonResults([]);
    setSummary([]);
    setActiveTab('raw');
    setDataUpdateTime(null);
    setDataFileName(null);
    setDataLoaded(true);
    showNotification("已加载示例数据", 'info');
  };

  const handleCompare = async () => {
    // 检查是否有服务器数据但未加载
    if (rawData.length === 0 && serverDataTotal > 0) {
      const confirmLoad = window.confirm(
        `检测到服务器有 ${serverDataTotal.toLocaleString()} 条数据尚未加载。\n\n` +
        `数据更新时间: ${dataUpdateTime ? new Date(dataUpdateTime).toLocaleString('zh-CN') : '未知'}\n\n` +
        `是否现在加载数据？\n（点击"取消"可先点击"刷新数据"按钮手动加载）`
      );
      if (confirmLoad) {
        // 加载数据，加载完成后会自动触发分析（通过pendingCompare标志）
        setPendingCompare(true);
        await loadDataFromServer();
        return; // 分析会在useEffect中触发
      } else {
        return;
      }
    }
    
    if (rawData.length === 0) {
      showNotification('请先点击"刷新数据"加载数据！', 'error');
      return;
    }
    
    executeCompare(rawData);
  };
  
  // 实际执行对比分析
  const executeCompare = async (data: WellRow[]) => {
    if (data.length === 0) {
      showNotification('没有数据可供分析', 'error');
      return;
    }
    
    setIsProcessing(true);
    setLoadingText("准备开始分析...");
    setProgress(0);

    try {
      // 调试：检查数据日期范围
      const dates = data.map(d => d.date).filter(d => d);
      const sortedDates = dates.sort();
      console.log('[对比分析] 数据日期范围:', sortedDates[0], '至', sortedDates[sortedDates.length - 1]);
      console.log('[对比分析] 配置日期范围 A:', config.startA, '至', config.endA);
      console.log('[对比分析] 配置日期范围 B:', config.startB, '至', config.endB);
      console.log('[对比分析] 数据样本:', data.slice(0, 3));
      
      const results = await performComparison(data, config, (p, s) => {
        setProgress(p);
        setLoadingText(s);
      });
      const summaryData = generateSummary(results);
      setComparisonResults(results);
      setSummary(summaryData);
      setActiveView('tables');
      setActiveTab('comparison');
      
      if (results.length === 0) {
        showNotification(`分析完成，但没有匹配的数据。请检查日期范围是否与数据匹配。`, 'info');
      } else {
        showNotification(`分析完成！共处理 ${results.length} 口井的数据`, 'success');
      }
    } catch (error: any) {
      showNotification("分析过程中发生错误: " + error.message, 'error');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleClear = () => {
    clearAllData();
    setActiveTab('raw');
    showNotification("数据已清空", 'info');
  };

  const handleExport = () => {
    if (comparisonResults.length === 0) {
      showNotification("没有可导出的结果，请先执行分析。", 'error');
      return;
    }
    try {
      const ws1 = XLSX.utils.json_to_sheet(comparisonResults);
      const ws2 = XLSX.utils.json_to_sheet(summary);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws1, "对比结果");
      XLSX.utils.book_append_sheet(wb, ws2, "分类汇总");
      XLSX.writeFile(wb, "生产分析结果.xlsx");
      showNotification("导出成功！", 'success');
    } catch {
      showNotification("导出失败，请重试", 'error');
    }
  };

  const toInputFormat = (dateStr: string) => dateStr.replace(/\//g, '-');
  const fromInputFormat = (dateStr: string) => dateStr.replace(/-/g, '/');
  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setConfig(prev => ({ ...prev, [name]: fromInputFormat(value) }));
  };
  const handleStationToggle = (station: string) => {
    setConfig(prev => {
      const exists = prev.selectedStations.includes(station);
      if (exists) {
        return { ...prev, selectedStations: prev.selectedStations.filter(s => s !== station) };
      } else {
        return { ...prev, selectedStations: [...prev.selectedStations, station] };
      }
    });
  };

  // Pagination
  const rawDataPage = useMemo(() => {
    const start = (rawPage - 1) * PAGE_SIZE;
    return rawData.slice(start, start + PAGE_SIZE);
  }, [rawData, rawPage]);

  const comparisonDataPage = useMemo(() => {
    const start = (compPage - 1) * PAGE_SIZE;
    return comparisonResults.slice(start, start + PAGE_SIZE);
  }, [comparisonResults, compPage]);

  const rawTotalPages = Math.ceil(rawData.length / PAGE_SIZE);
  const compTotalPages = Math.ceil(comparisonResults.length / PAGE_SIZE);

  // Chart Data
  const oilBins = useMemo(() => binData(comparisonResults.map(r => r.diffOil), 15), [comparisonResults]);
  const pieData = useMemo(() => [
    { name: '增产', value: comparisonResults.filter(r => r.diffOil > 0).length },
    { name: '减产', value: comparisonResults.filter(r => r.diffOil < 0).length },
    { name: '稳定', value: comparisonResults.filter(r => r.diffOil === 0).length },
  ], [comparisonResults]);
  const scatterData = useMemo(() => comparisonResults.map(r => ({ x: r.diffWater, y: r.diffOil, name: r.wellName })), [comparisonResults]);

  const PaginationControls = ({ currentPage, totalPages, setPage }: { currentPage: number, totalPages: number, setPage: (p: number) => void }) => {
    if (totalPages <= 1) return null;
    return (
      <div className="flex items-center justify-between px-4 py-3 bg-white border-t border-gray-200">
        <p className="text-sm text-gray-700">第 {currentPage} / {totalPages} 页</p>
        <div className="flex gap-2">
          <button onClick={() => setPage(Math.max(1, currentPage - 1))} disabled={currentPage === 1} className="px-3 py-1 border rounded text-sm disabled:opacity-50">上一页</button>
          <button onClick={() => setPage(Math.min(totalPages, currentPage + 1))} disabled={currentPage === totalPages} className="px-3 py-1 border rounded text-sm disabled:opacity-50">下一页</button>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Notification */}
      {notification && (
        <div className={`fixed top-4 left-1/2 transform -translate-x-1/2 z-50 flex items-center gap-3 px-6 py-3 rounded shadow-xl text-white ${notification.type === 'success' ? 'bg-emerald-600' : notification.type === 'error' ? 'bg-red-600' : 'bg-yellow-600'}`}>
          <span>{notification.message}</span>
          <button onClick={() => setNotification(null)} className="hover:bg-white/20 rounded-full p-1">×</button>
        </div>
      )}

      {/* Loading Overlay */}
      {isProcessing && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center">
          <div className="bg-white rounded-lg p-8 shadow-xl text-center">
            <div className="w-16 h-16 border-4 border-red-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-700 font-medium">{loadingText}</p>
            <div className="w-64 h-2 bg-gray-200 rounded-full mt-4">
              <div className="h-full bg-red-600 rounded-full transition-all" style={{ width: `${progress}%` }}></div>
            </div>
            <p className="text-sm text-gray-500 mt-2">{progress}%</p>
          </div>
        </div>
      )}

      {/* Control Panel */}
      <div className="bg-white rounded shadow-md border-t-4 border-red-600 overflow-hidden">
        <div className="bg-gray-50 px-6 py-3 border-b border-gray-200 flex justify-between items-center">
          <div>
            <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
              <span className="w-1.5 h-6 bg-red-600 inline-block rounded-sm"></span>
              控制面板
            </h2>
            {dataUpdateTime && (
              <div className="flex items-center gap-2 mt-1 text-xs text-gray-500">
                <Calendar size={12} />
                <span>服务器数据: {serverDataTotal.toLocaleString()}条</span>
                <span>| 更新时间: {new Date(dataUpdateTime).toLocaleString('zh-CN')}</span>
                {!dataLoaded && rawData.length === 0 && (
                  <span className="text-orange-600 font-medium">| 未加载</span>
                )}
                {dataLoaded && rawData.length > 0 && (
                  <span className="text-green-600 font-medium">| 已加载 {rawData.length.toLocaleString()}条</span>
                )}
              </div>
            )}
          </div>
          <div className="flex gap-2">
            <button onClick={loadDataFromServer} className="text-xs bg-white border border-gray-300 hover:bg-gray-50 text-gray-600 px-3 py-1.5 rounded flex items-center gap-1">
              <RefreshCw size={14} />
              刷新数据
            </button>
            <button onClick={handleRefresh} className="text-xs bg-white border border-gray-300 hover:bg-gray-50 text-gray-600 px-3 py-1.5 rounded flex items-center gap-1">
              <Database size={14} />
              加载示例
            </button>
            <button onClick={handleClear} className="text-xs bg-white border border-red-200 hover:bg-red-50 text-red-600 px-3 py-1.5 rounded flex items-center gap-1">
              <Trash2 size={14} />
              清空数据
            </button>
            <div className="flex items-center gap-2 px-3 py-1.5 bg-blue-50 border border-blue-200 rounded text-xs text-blue-700">
              <AlertCircle size={12} />
              <span>数据由管理员在后台上传</span>
            </div>
          </div>
        </div>

        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            {/* Phase A */}
            <div className="bg-white border border-gray-200 rounded p-4 shadow-sm">
              <div className="flex items-center gap-2 mb-3 border-b border-gray-100 pb-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-700">A</span>
                <h3 className="font-bold text-gray-700">基准阶段</h3>
              </div>
              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="block text-xs font-bold text-gray-500 mb-1">开始日期</label>
                  <input type="date" name="startA" value={toInputFormat(config.startA)} onChange={handleDateChange} className="w-full border border-gray-300 rounded px-3 py-2 text-sm" />
                </div>
                <div className="flex-1">
                  <label className="block text-xs font-bold text-gray-500 mb-1">结束日期</label>
                  <input type="date" name="endA" value={toInputFormat(config.endA)} onChange={handleDateChange} className="w-full border border-gray-300 rounded px-3 py-2 text-sm" />
                </div>
              </div>
            </div>

            {/* Phase B */}
            <div className="bg-white border border-gray-200 rounded p-4 shadow-sm">
              <div className="flex items-center gap-2 mb-3 border-b border-gray-100 pb-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-green-100 text-xs font-bold text-green-700">B</span>
                <h3 className="font-bold text-gray-700">对比阶段</h3>
              </div>
              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="block text-xs font-bold text-gray-500 mb-1">开始日期</label>
                  <input type="date" name="startB" value={toInputFormat(config.startB)} onChange={handleDateChange} className="w-full border border-gray-300 rounded px-3 py-2 text-sm" />
                </div>
                <div className="flex-1">
                  <label className="block text-xs font-bold text-gray-500 mb-1">结束日期</label>
                  <input type="date" name="endB" value={toInputFormat(config.endB)} onChange={handleDateChange} className="w-full border border-gray-300 rounded px-3 py-2 text-sm" />
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col md:flex-row gap-4 items-end justify-between">
            <div className="flex-1 w-full">
              <label className="block text-sm font-bold text-gray-700 mb-2">计量站筛选 <span className="text-gray-400 font-normal text-xs">(点击选择)</span></label>
              <div className="bg-gray-50 rounded p-3 border border-gray-200 min-h-[40px] flex flex-wrap gap-2 items-center">
                {allStations.length === 0 && <span className="text-xs text-gray-400 italic">请先上传数据以获取站点列表</span>}
                {allStations.map(station => (
                  <button key={station} onClick={() => handleStationToggle(station)}
                    className={`px-3 py-1 rounded text-xs font-bold transition-all ${config.selectedStations.includes(station) ? 'bg-red-600 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-100'}`}>
                    {station}
                  </button>
                ))}
                {allStations.length > 0 && config.selectedStations.length > 0 && (
                  <button onClick={() => setConfig(p => ({...p, selectedStations: []}))} className="ml-auto text-xs text-gray-500 hover:text-red-600 underline">清除已选</button>
                )}
              </div>
            </div>

            <div className="flex gap-3">
              <button onClick={handleExport} className="flex items-center gap-2 bg-white hover:bg-gray-50 text-red-700 border border-red-200 px-4 py-2 rounded text-sm font-bold">
                <Download size={16} />
                导出结果
              </button>
              <button onClick={handleCompare} className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded text-sm font-bold shadow-md">
                <Play size={16} />
                执行对比分析
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* View Toggle */}
      <div className="flex gap-2">
        <button onClick={() => setActiveView('tables')} className={`px-4 py-2 rounded text-sm font-medium ${activeView === 'tables' ? 'bg-red-600 text-white' : 'bg-white text-gray-600 border'}`}>
          数据表格
        </button>
        <button onClick={() => setActiveView('charts')} className={`px-4 py-2 rounded text-sm font-medium ${activeView === 'charts' ? 'bg-red-600 text-white' : 'bg-white text-gray-600 border'}`}>
          可视化图表
        </button>
      </div>

      {/* Tables View */}
      {activeView === 'tables' && (
        <div className="bg-white rounded shadow-md overflow-hidden border-t-4 border-red-600">
          <div className="flex border-b bg-gray-50">
            <button onClick={() => setActiveTab('raw')} className={`flex-1 py-3 text-sm font-bold ${activeTab === 'raw' ? 'bg-white text-red-700 border-t-2 border-red-600' : 'text-gray-500 hover:text-red-600'}`}>
              原始数据 ({rawData.length})
            </button>
            <button onClick={() => setActiveTab('comparison')} className={`flex-1 py-3 text-sm font-bold ${activeTab === 'comparison' ? 'bg-white text-red-700 border-t-2 border-red-600' : 'text-gray-500 hover:text-red-600'}`}>
              对比结果 ({comparisonResults.length})
            </button>
            <button onClick={() => setActiveTab('summary')} className={`flex-1 py-3 text-sm font-bold ${activeTab === 'summary' ? 'bg-white text-red-700 border-t-2 border-red-600' : 'text-gray-500 hover:text-red-600'}`}>
              分类汇总
            </button>
          </div>

          <div className="p-4 overflow-auto max-h-[500px]">
            {activeTab === 'raw' && (
              <>
                <table className="min-w-full divide-y divide-gray-200 text-xs border">
                  <thead className="bg-gray-100 sticky top-0">
                    <tr>
                      {['井号', '生产日期', '日产液', '日产油', '日掺油', '含水', '日产气', '计量站', '区块', '备注'].map(h => (
                        <th key={h} className="px-3 py-2 text-left font-bold text-gray-600 border-b">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {rawDataPage.map((row) => (
                      <tr key={row.id} className="hover:bg-yellow-50/50">
                        <td className="px-3 py-2 font-bold text-gray-900">{row.wellName}</td>
                        <td className="px-3 py-2 text-gray-500">{row.date}</td>
                        <td className="px-3 py-2">{row.liquid}</td>
                        <td className="px-3 py-2">{row.oil}</td>
                        <td className="px-3 py-2">{row.mixOil}</td>
                        <td className="px-3 py-2">{row.waterContent}</td>
                        <td className="px-3 py-2">{row.gas}</td>
                        <td className="px-3 py-2">{row.station}</td>
                        <td className="px-3 py-2">{row.block}</td>
                        <td className="px-3 py-2 max-w-[100px] truncate">{row.note}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <PaginationControls currentPage={rawPage} totalPages={rawTotalPages} setPage={setRawPage} />
              </>
            )}

            {activeTab === 'comparison' && (
              comparisonResults.length === 0 ? <p className="text-gray-500 text-center py-10">尚未执行分析。</p> : (
                <>
                  <table className="min-w-full divide-y divide-gray-200 text-xs border">
                    <thead className="bg-gray-100 sticky top-0">
                      <tr>
                        {['井号', '日产液差值', '日产油差值', '日掺油差值', '含水差值', '日产气差值', '分析备注', '计量站', '区块'].map(h => (
                          <th key={h} className="px-3 py-2 text-left font-bold text-gray-600 border-b">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {comparisonDataPage.map((row) => (
                        <tr key={row.wellName} className="hover:bg-yellow-50/50">
                          <td className="px-3 py-2 font-bold text-gray-900">{row.wellName}</td>
                          <td className={`px-3 py-2 ${row.diffLiquid > 0 ? 'text-red-600 font-bold' : 'text-green-600'}`}>{row.diffLiquid}</td>
                          <td className={`px-3 py-2 font-semibold ${row.diffOil > 0 ? 'text-red-600' : 'text-green-600'}`}>{row.diffOil}</td>
                          <td className="px-3 py-2">{row.diffMixOil}</td>
                          <td className={`px-3 py-2 ${row.diffWater > 0 ? 'text-blue-600' : 'text-orange-600'}`}>{row.diffWater}</td>
                          <td className="px-3 py-2">{row.diffGas}</td>
                          <td className="px-3 py-2 text-gray-700 bg-gray-50">{row.note}</td>
                          <td className="px-3 py-2">{row.station}</td>
                          <td className="px-3 py-2">{row.block}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <PaginationControls currentPage={compPage} totalPages={compTotalPages} setPage={setCompPage} />
                </>
              )
            )}

            {activeTab === 'summary' && (
              comparisonResults.length === 0 ? <p className="text-gray-500 text-center py-10">尚未执行分析。</p> : (
                <table className="min-w-full divide-y divide-gray-200 text-sm border">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="px-4 py-3 text-left font-bold text-gray-600 border-b">分类</th>
                      <th className="px-4 py-3 text-left font-bold text-gray-600 border-b">井数</th>
                      <th className="px-4 py-3 text-left font-bold text-gray-600 border-b">日产液差</th>
                      <th className="px-4 py-3 text-left font-bold text-gray-600 border-b">日产油差</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {summary.map((row, idx) => (
                      <tr key={idx} className={row.category.includes('总计') ? 'bg-yellow-50 font-bold' : 'hover:bg-gray-50'}>
                        <td className="px-4 py-3 text-gray-900">{row.category}</td>
                        <td className="px-4 py-3">{row.count}</td>
                        <td className="px-4 py-3">{row.diffLiquid}</td>
                        <td className={`px-4 py-3 ${row.diffOil > 0 ? 'text-red-600' : row.diffOil < 0 ? 'text-green-600' : ''}`}>{row.diffOil}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )
            )}
          </div>
        </div>
      )}

      {/* Charts View */}
      {activeView === 'charts' && (
        comparisonResults.length === 0 ? (
          <div className="bg-white p-10 rounded shadow text-center text-gray-500">请先执行分析以查看图表</div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white p-4 rounded shadow-md border-t-2 border-red-600">
              <h3 className="text-md font-bold mb-4 text-gray-800 text-center">日产油差值分布</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={oilBins}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" tick={{fontSize: 10}} />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="count" fill="#D71920" name="井数" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-white p-4 rounded shadow-md border-t-2 border-red-600">
              <h3 className="text-md font-bold mb-4 text-gray-800 text-center">油井产量状态分布</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={pieData} cx="50%" cy="50%" labelLine={false} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} outerRadius={80} dataKey="value">
                      {pieData.map((_, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-white p-4 rounded shadow-md border-t-2 border-red-600 lg:col-span-2">
              <h3 className="text-md font-bold mb-4 text-gray-800 text-center">含水差值 vs 日产油差值</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <ScatterChart>
                    <CartesianGrid />
                    <XAxis type="number" dataKey="x" name="含水差值" unit="%" />
                    <YAxis type="number" dataKey="y" name="油差值" unit="t" />
                    <Tooltip cursor={{ strokeDasharray: '3 3' }} />
                    <Scatter name="井" data={scatterData} fill="#D71920" />
                  </ScatterChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )
      )}
    </div>
  );
};

export default ComparisonAnalysis;
