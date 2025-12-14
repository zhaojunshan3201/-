import React, { useState, useMemo, useEffect } from 'react';
import {
  XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer,
  ComposedChart, ScatterChart, Scatter, ZAxis, Cell, LabelList, Bar, Line
} from 'recharts';
import { SteamInjectionDataSet } from '../../types';
import { Activity, Layers, Thermometer, Database, RefreshCw, AlertCircle } from 'lucide-react';
import { generateMockSteamInjectionData, processSteamInjectionData } from '../../utils/steamInjection';
import { api } from '../../api';

const PETRO_PALETTE = {
  red: '#C8102E',
  yellow: '#FFC72C',
  blue: '#004d99',
  green: '#006B3E',
  cyan: '#00A3E0',
  dark: '#333333',
  grid: '#e5e7eb',
  charts: ['#C8102E', '#004d99', '#FFC72C', '#006B3E', '#FF8200', '#6f42c1', '#20c997', '#adb5bd']
};

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    const sortedPayload = [...payload].sort((a, b) => {
      if (typeof a.value === 'number' && typeof b.value === 'number') {
        return b.value - a.value;
      }
      return 0;
    });

    return (
      <div className="bg-white/95 backdrop-blur-sm p-4 border border-gray-100 shadow-xl rounded-lg text-sm z-50">
        <p className="font-bold text-gray-900 mb-2 border-b border-gray-100 pb-1">{label}</p>
        <div className="space-y-1">
          {sortedPayload.map((entry: any, index: number) => {
            if ((entry.name === '生产/焖井数' || entry.name === '正注/转注数') && entry.value === 0) return null;
            return (
              <div key={index} className="flex items-center justify-between gap-4">
                <span className="flex items-center text-gray-600 font-medium">
                  <span className="w-2.5 h-2.5 rounded-full mr-2" style={{ backgroundColor: entry.color }} />
                  {entry.name}
                </span>
                <span className="font-bold font-mono text-gray-800">
                  {typeof entry.value === 'number' ? entry.value.toLocaleString(undefined, { maximumFractionDigits: 2 }) : entry.value}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    );
  }
  return null;
};

const SteamInjectionTracking: React.FC = () => {
  const [dataSet, setDataSet] = useState<SteamInjectionDataSet | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => setNotification(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  const showNotification = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
    setNotification({ message, type });
  };

  const loadData = async () => {
    try {
      setIsLoading(true);
      const response = await api.getSteamInjectionData();
      
      console.log('[SteamInjection] API Response:', JSON.stringify(response, null, 2));
      
      // 检查数据结构 - response.data 可能是 {fileName, headers, data} 或直接是数据数组
      let actualData: any[] = [];
      let headers: string[] = [];
      let fileName = '';
      
      if (response.data) {
        if (Array.isArray(response.data)) {
          // 直接是数据数组
          actualData = response.data;
          headers = actualData.length > 0 ? Object.keys(actualData[0]) : [];
          fileName = response.fileName || '';
        } else if (typeof response.data === 'object') {
          // 嵌套结构 {fileName, headers, data}
          if (response.data.data && Array.isArray(response.data.data)) {
            actualData = response.data.data;
            headers = response.data.headers || (actualData.length > 0 ? Object.keys(actualData[0]) : []);
            fileName = response.data.fileName || response.fileName || '';
          } else {
            // 可能是单个对象，尝试其他字段
            console.log('[SteamInjection] Unexpected data structure:', response.data);
          }
        }
      }
      
      console.log('[SteamInjection] Actual data length:', actualData.length);
      console.log('[SteamInjection] Headers:', headers);
      if (actualData.length > 0) {
        console.log('[SteamInjection] First row keys:', Object.keys(actualData[0]));
        console.log('[SteamInjection] First row values:', actualData[0]);
      }
      
      if (actualData.length > 0) {
        const processed = processSteamInjectionData(actualData);
        console.log('[SteamInjection] Processed data headers:', processed.headers);
        console.log('[SteamInjection] Processed data sample:', processed.data[0]);
        setDataSet(processed);
        showNotification(`数据加载成功 (${fileName}, ${actualData.length}条)`, 'success');
      } else {
        // 使用模拟数据
        setDataSet(generateMockSteamInjectionData());
        showNotification('暂无数据，显示示例数据', 'info');
      }
    } catch (error: any) {
      console.error('加载注汽井数据失败:', error);
      setDataSet(generateMockSteamInjectionData());
      showNotification('加载失败，显示示例数据', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  // 辅助函数：从多个可能的列名中获取值
  const getFieldValue = (row: any, fieldNames: string[], defaultValue: any = '') => {
    for (const name of fieldNames) {
      if (row[name] !== undefined && row[name] !== null && row[name] !== '') {
        return row[name];
      }
    }
    return defaultValue;
  };

  // 处理图表数据
  const chartData = useMemo(() => {
    if (!dataSet) return { statusChart: [], blockChart: [], boilerChart: [], bubbleChart: [], measureTypes: [] };

    console.log('[SteamInjection] Processing chart data, rows:', dataSet.data.length);
    console.log('[SteamInjection] Headers:', dataSet.headers);
    console.log('[SteamInjection] Sample row:', dataSet.data[0]);
    console.log('[SteamInjection] All column names:', dataSet.data[0] ? Object.keys(dataSet.data[0]) : []);

    const statusMap: Record<string, { count: number; preLiquid: number; preOil: number }> = {};
    const blockMap: Record<string, Record<string, number>> = {};
    const boilerMap: Record<string, { count: number; pressure: number }> = {};
    const bubbleData: any[] = [];

    // 动态检测列名 - 找到实际存在的列名（支持模糊匹配）
    const detectColumn = (row: any, possibleNames: string[]): string | null => {
      const rowKeys = Object.keys(row);
      // 精确匹配
      for (const name of possibleNames) {
        if (row.hasOwnProperty(name)) return name;
      }
      // 模糊匹配（包含关键字）- 检查列名是否包含任何可能的名称
      for (const key of rowKeys) {
        for (const name of possibleNames) {
          // 双向包含检查
          if (key.includes(name) || name.includes(key)) {
            return key;
          }
          // 去除空格后比较
          if (key.replace(/\s/g, '').includes(name) || name.includes(key.replace(/\s/g, ''))) {
            return key;
          }
        }
      }
      return null;
    };

    // 在第一行检测实际列名 - 支持更多列名变体
    const firstRow = dataSet.data[0];
    if (!firstRow) {
      console.log('[SteamInjection] No first row found');
      return { statusChart: [], blockChart: [], boilerChart: [], bubbleChart: [], measureTypes: [] };
    }
    
    // 打印所有可用的列名
    const allColumns = Object.keys(firstRow);
    console.log('[SteamInjection] ========== 列名检测开始 ==========');
    console.log('[SteamInjection] Excel中的所有列名:', allColumns);
    console.log('[SteamInjection] 第一行数据:', JSON.stringify(firstRow, null, 2));
    
    const statusCol = detectColumn(firstRow, ['目前状态', '状态', 'status', 'Status', '当前状态', '井状态', '生产状态', '运行状态', '井况', '开井状态']);
    const blockCol = detectColumn(firstRow, ['区块', 'block', 'Block', '区域', '所属区块', '井区', '油藏', '单元', '采油区', '开发单元']);
    const measureTypeCol = detectColumn(firstRow, ['措施类型', '类型', 'measureType', 'type', 'Type', '措施', '工艺类型', '措施名称', '工艺', '注汽方式', '注汽类型', '施工类型']);
    const boilerCol = detectColumn(firstRow, ['锅炉编号', '锅炉', 'boilerId', 'boiler', 'Boiler', '锅炉号', '设备编号', '注汽锅炉', '锅炉车', '注汽设备']);
    const pressureCol = detectColumn(firstRow, ['压力', 'pressure', 'Pressure', '注汽压力', '工作压力', '蒸汽压力', 'MPa', '井口压力', '注入压力']);
    const preLiquidCol = detectColumn(firstRow, ['措前产液', '产液', 'preMeasureLiquid', 'liquid', '日产液', '产液量', '措前日产液', '液量', '日液', '措前液量']);
    const preOilCol = detectColumn(firstRow, ['措前产油', '产油', 'preMeasureOil', 'oil', '日产油', '产油量', '措前日产油', '油量', '日油', '措前油量']);
    const soakTimeCol = detectColumn(firstRow, ['焖井时间', '焖井', 'soakTime', 'soak', '焖井天数', '焖井期', '焖井(天)', '焖井/天', '焖井日期']);
    const drainagePeriodCol = detectColumn(firstRow, ['排水期', '排水', 'drainagePeriod', 'drainage', '排水天数', '排水(天)', '放喷期', '放喷', '排液期']);
    const blankThicknessCol = detectColumn(firstRow, ['空白注汽厚度', '注汽厚度', 'blankThickness', 'thickness', '厚度', '空白厚度', '有效厚度', '油层厚度', '射开厚度', '注汽层厚度']);

    console.log('[SteamInjection] Detected columns:', { statusCol, blockCol, measureTypeCol, boilerCol, pressureCol, preLiquidCol, preOilCol, soakTimeCol, drainagePeriodCol, blankThicknessCol });
    
    // 如果关键列都没检测到，尝试智能选择分类列
    let fallbackStatusCol: string | null = null;
    let fallbackBlockCol: string | null = null;
    let fallbackMeasureCol: string | null = null;
    
    if (!statusCol || !blockCol || !measureTypeCol) {
      // 找出所有字符串类型的列
      const stringCols = allColumns.filter(col => {
        const val = firstRow[col];
        return typeof val === 'string' && val.length > 0 && isNaN(Number(val));
      });
      console.log('[SteamInjection] String columns for fallback:', stringCols);
      
      // 按顺序分配给缺失的分类列
      let idx = 0;
      if (!statusCol && stringCols[idx]) { fallbackStatusCol = stringCols[idx++]; }
      if (!blockCol && stringCols[idx]) { fallbackBlockCol = stringCols[idx++]; }
      if (!measureTypeCol && stringCols[idx]) { fallbackMeasureCol = stringCols[idx++]; }
      
      console.log('[SteamInjection] Fallback columns:', { fallbackStatusCol, fallbackBlockCol, fallbackMeasureCol });
    }

    dataSet.data.forEach((row: any, idx: number) => {
      // 使用检测到的列名获取值，如果没有检测到则使用回退列
      const status = statusCol ? String(row[statusCol] || '未知') : (fallbackStatusCol ? String(row[fallbackStatusCol] || '未知') : '未知');
      const block = blockCol ? String(row[blockCol] || '未知') : (fallbackBlockCol ? String(row[fallbackBlockCol] || '未知') : '未知');
      const measureType = measureTypeCol ? String(row[measureTypeCol] || '未知') : (fallbackMeasureCol ? String(row[fallbackMeasureCol] || '未知') : '未知');
      const boiler = boilerCol ? String(row[boilerCol] || '未知') : '未知';
      const pressure = pressureCol ? (parseFloat(row[pressureCol]) || 0) : 0;
      const preLiquid = preLiquidCol ? (parseFloat(row[preLiquidCol]) || 0) : 0;
      const preOil = preOilCol ? (parseFloat(row[preOilCol]) || 0) : 0;
      const soakTime = soakTimeCol ? (parseFloat(row[soakTimeCol]) || 0) : 0;
      const drainagePeriod = drainagePeriodCol ? (parseFloat(row[drainagePeriodCol]) || 0) : 0;
      const blankThickness = blankThicknessCol ? (parseFloat(row[blankThicknessCol]) || 0) : 0;
      
      // 调试第一行数据
      if (idx === 0) {
        console.log('[SteamInjection] First row parsed values:', { status, block, measureType, boiler, pressure, preLiquid, preOil, soakTime, drainagePeriod, blankThickness });
      }

      // 状态统计
      if (!statusMap[status]) statusMap[status] = { count: 0, preLiquid: 0, preOil: 0 };
      statusMap[status].count++;
      statusMap[status].preLiquid += preLiquid;
      statusMap[status].preOil += preOil;

      // 区块措施类型统计
      if (!blockMap[block]) blockMap[block] = {};
      blockMap[block][measureType] = (blockMap[block][measureType] || 0) + 1;
      blockMap[block]['空白注汽厚度'] = (blockMap[block]['空白注汽厚度'] || 0) + blankThickness;
      blockMap[block]['_count'] = (blockMap[block]['_count'] || 0) + 1;

      // 锅炉统计
      if (!boilerMap[boiler]) boilerMap[boiler] = { count: 0, pressure: 0 };
      boilerMap[boiler].count++;
      boilerMap[boiler].pressure += pressure;

      // 气泡图数据
      if (soakTime > 0 && drainagePeriod > 0) {
        bubbleData.push({ block, soakTime, drainagePeriod, count: 1 });
      }
    });

    // 状态图表数据
    const statusChart = Object.entries(statusMap).map(([name, data]) => ({
      name,
      count: data.count,
      avgLiquid: data.count > 0 ? Math.round(data.preLiquid / data.count * 10) / 10 : 0,
      avgOil: data.count > 0 ? Math.round(data.preOil / data.count * 10) / 10 : 0
    }));

    // 区块图表数据 - 统计所有措施类型并按数量排序，只保留前8个主要类型
    const measureTypeCount: Record<string, number> = {};
    Object.values(blockMap).forEach(types => {
      Object.entries(types).forEach(([t, count]) => {
        if (t !== '空白注汽厚度' && t !== '_count' && t !== '未知') {
          measureTypeCount[t] = (measureTypeCount[t] || 0) + count;
        }
      });
    });
    
    // 按数量排序，取前8个主要措施类型，其余归为"其他"
    const sortedTypes = Object.entries(measureTypeCount)
      .sort((a, b) => b[1] - a[1]);
    const topTypes = sortedTypes.slice(0, 8).map(([t]) => t);
    const otherTypes = sortedTypes.slice(8).map(([t]) => t);
    const measureTypes = new Set<string>(topTypes);
    if (otherTypes.length > 0) {
      measureTypes.add('其他');
    }

    const blockChart = Object.entries(blockMap).map(([block, types]) => {
      const result: any = { block };
      // 添加主要措施类型
      topTypes.forEach(t => { result[t] = types[t] || 0; });
      // 合并其他类型
      if (otherTypes.length > 0) {
        let otherCount = 0;
        otherTypes.forEach(t => { otherCount += types[t] || 0; });
        result['其他'] = otherCount;
      }
      result['avgThickness'] = types['_count'] > 0 ? Math.round(types['空白注汽厚度'] / types['_count'] * 10) / 10 : 0;
      return result;
    });

    // 锅炉图表数据
    const boilerChart = Object.entries(boilerMap).map(([name, data]) => ({
      name,
      count: data.count,
      avgPressure: data.count > 0 ? Math.round(data.pressure / data.count * 10) / 10 : 0
    }));

    // 聚合气泡图数据
    const bubbleAgg: Record<string, { soakTime: number; drainagePeriod: number; count: number }> = {};
    bubbleData.forEach(d => {
      const key = d.block;
      if (!bubbleAgg[key]) bubbleAgg[key] = { soakTime: 0, drainagePeriod: 0, count: 0 };
      bubbleAgg[key].soakTime += d.soakTime;
      bubbleAgg[key].drainagePeriod += d.drainagePeriod;
      bubbleAgg[key].count++;
    });

    const bubbleChart = Object.entries(bubbleAgg).map(([block, data]) => ({
      block,
      avgSoakTime: Math.round(data.soakTime / data.count * 10) / 10,
      avgDrainagePeriod: Math.round(data.drainagePeriod / data.count * 10) / 10,
      count: data.count
    }));

    // 调试输出最终图表数据
    console.log('[SteamInjection] Final chart data:');
    console.log('  statusChart:', statusChart);
    console.log('  blockChart:', blockChart);
    console.log('  measureTypes:', Array.from(measureTypes));
    console.log('  boilerChart:', boilerChart);
    console.log('  bubbleChart:', bubbleChart);

    return { statusChart, blockChart, boilerChart, bubbleChart, measureTypes: Array.from(measureTypes) };
  }, [dataSet]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-red-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 font-medium">正在加载数据...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Notification */}
      {notification && (
        <div className={`fixed top-4 left-1/2 transform -translate-x-1/2 z-50 flex items-center gap-3 px-6 py-3 rounded shadow-xl text-white ${notification.type === 'success' ? 'bg-emerald-600' : notification.type === 'error' ? 'bg-red-600' : 'bg-yellow-600'}`}>
          <span>{notification.message}</span>
          <button onClick={() => setNotification(null)} className="hover:bg-white/20 rounded-full p-1">×</button>
        </div>
      )}

      {/* Control Bar */}
      <div className="bg-white p-4 rounded shadow border-t-4 border-red-600">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          <div>
            <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
              <Thermometer className="text-red-600 w-5 h-5" />
              注汽井跟踪数据面板
            </h2>
            <p className="text-xs text-gray-500 mt-1">
              数据状态: {dataSet ? `已加载 ${dataSet.data.length} 条` : '无数据'}
            </p>
          </div>
          
          <div className="flex items-center gap-3">
            <button
              onClick={loadData}
              disabled={isLoading}
              className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 disabled:opacity-50 text-sm font-medium transition-colors flex items-center gap-2"
            >
              <RefreshCw size={16} className={isLoading ? 'animate-spin' : ''} />
              {isLoading ? '加载中...' : '刷新数据'}
            </button>
            <div className="flex items-center gap-2 px-3 py-2 bg-blue-50 border border-blue-200 rounded text-xs text-blue-700">
              <AlertCircle size={14} />
              <span>数据由管理员在后台管理中上传</span>
            </div>
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      {dataSet && chartData.statusChart.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Chart 1: 各状态井数及措前产液/产油对比 */}
          <div className="bg-white p-6 rounded-lg shadow-md border-t-4 border-red-600">
            <h4 className="font-bold text-gray-700 flex items-center gap-2 mb-4">
              <Activity className="w-5 h-5 text-red-600" />
              各状态井数及措前产液/产油对比
            </h4>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={chartData.statusChart} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis yAxisId="left" />
                  <YAxis yAxisId="right" orientation="right" />
                  <RechartsTooltip content={<CustomTooltip />} />
                  <Legend />
                  <Bar yAxisId="left" dataKey="count" name="井数" fill={PETRO_PALETTE.red} radius={[4, 4, 0, 0]}>
                    <LabelList dataKey="count" position="top" fill={PETRO_PALETTE.dark} fontSize={10} />
                  </Bar>
                  <Line yAxisId="right" type="monotone" dataKey="avgLiquid" name="平均产液" stroke={PETRO_PALETTE.blue} strokeWidth={2} dot={{ r: 4 }} />
                  <Line yAxisId="right" type="monotone" dataKey="avgOil" name="平均产油" stroke={PETRO_PALETTE.green} strokeWidth={2} dot={{ r: 4 }} />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 2: 区块措施类型分布与空白注汽厚度 */}
          <div className="bg-white p-6 rounded-lg shadow-md border-t-4 border-blue-600">
            <h4 className="font-bold text-gray-700 flex items-center gap-2 mb-4">
              <Layers className="w-5 h-5 text-blue-600" />
              区块措施类型分布与空白注汽厚度
            </h4>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={chartData.blockChart} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="block" tick={{ fontSize: 12 }} />
                  <YAxis yAxisId="left" />
                  <YAxis yAxisId="right" orientation="right" />
                  <RechartsTooltip content={<CustomTooltip />} />
                  <Legend />
                  {chartData.measureTypes?.map((type, idx) => (
                    <Bar key={type} yAxisId="left" dataKey={type} name={type} stackId="a" fill={PETRO_PALETTE.charts[idx % PETRO_PALETTE.charts.length]} />
                  ))}
                  <Line yAxisId="right" type="monotone" dataKey="avgThickness" name="平均空白厚度" stroke={PETRO_PALETTE.cyan} strokeWidth={2} dot={{ r: 4 }} />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 3: 锅炉运行频次与压力关系 */}
          <div className="bg-white p-6 rounded-lg shadow-md border-t-4 border-yellow-500">
            <h4 className="font-bold text-gray-700 flex items-center gap-2 mb-4">
              <Thermometer className="w-5 h-5 text-yellow-500" />
              锅炉运行频次与压力关系
            </h4>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={chartData.boilerChart} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis yAxisId="left" />
                  <YAxis yAxisId="right" orientation="right" />
                  <RechartsTooltip content={<CustomTooltip />} />
                  <Legend />
                  <Bar yAxisId="left" dataKey="count" name="运行次数" fill={PETRO_PALETTE.yellow} radius={[4, 4, 0, 0]}>
                    <LabelList dataKey="count" position="top" fill={PETRO_PALETTE.dark} fontSize={10} />
                  </Bar>
                  <Line yAxisId="right" type="monotone" dataKey="avgPressure" name="平均压力" stroke={PETRO_PALETTE.red} strokeWidth={2} dot={{ r: 4 }} />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 4: 区块焖井与排水期关系（气泡图） */}
          <div className="bg-white p-6 rounded-lg shadow-md border-t-4 border-green-600">
            <h4 className="font-bold text-gray-700 flex items-center gap-2 mb-4">
              <Database className="w-5 h-5 text-green-600" />
              区块焖井与排水期关系
            </h4>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ScatterChart margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" dataKey="avgSoakTime" name="平均焖井时间" unit="天" tick={{ fontSize: 12 }} />
                  <YAxis type="number" dataKey="avgDrainagePeriod" name="平均排水期" unit="天" tick={{ fontSize: 12 }} />
                  <ZAxis type="number" dataKey="count" range={[100, 1000]} name="井数" />
                  <RechartsTooltip content={<CustomTooltip />} />
                  <Legend />
                  <Scatter name="区块数据" data={chartData.bubbleChart} fill={PETRO_PALETTE.green}>
                    {chartData.bubbleChart.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={PETRO_PALETTE.charts[index % PETRO_PALETTE.charts.length]} />
                    ))}
                  </Scatter>
                </ScatterChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white p-8 rounded-lg shadow-md text-center">
          <Database className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">暂无数据，请在后台管理中上传Excel数据</p>
        </div>
      )}
    </div>
  );
};

export default SteamInjectionTracking;
