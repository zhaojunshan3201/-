
import React, { useMemo } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer,
  LineChart, Line, ComposedChart, ScatterChart, Scatter, ZAxis, Cell, LabelList
} from 'recharts';
import { DataSet } from '../types';
import { Activity, Layers, Thermometer, Database } from 'lucide-react';

interface AnalysisDashboardProps {
  dataSet: DataSet;
}

// --- 1. 优化图表颜色 (PetroChina Palette) ---
const PETRO_PALETTE = {
  red: '#C8102E',      // 中石油红 (Primary)
  yellow: '#FFC72C',   // 中石油黄 (Secondary)
  blue: '#004d99',     // 科技蓝 (Injection/Water)
  green: '#006B3E',    // 环保绿 (Safe/Stable)
  cyan: '#00A3E0',     // 流体/液 (Fluid)
  dark: '#333333',     // 深灰文本
  grid: '#e5e7eb',     // 网格线
  // 专门用于堆叠图或多分类的配色序列
  charts: ['#C8102E', '#004d99', '#FFC72C', '#006B3E', '#FF8200', '#6f42c1', '#20c997', '#adb5bd']
};

// --- 2. 优化互动性 (Enhanced Tooltip) ---
const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    // 按数值大小降序排列，方便快速查看重点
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
             // 过滤掉值为0的条目，保持界面整洁 (特别是针对拆分的条形图)
            if ((entry.name === '生产/焖井数' || entry.name === '正注/转注数') && entry.value === 0) return null;

            return (
              <div key={index} className="flex items-center justify-between gap-4">
                <span className="flex items-center text-gray-600 font-medium">
                  <span 
                    className="w-2.5 h-2.5 rounded-full mr-2" 
                    style={{ backgroundColor: entry.color }}
                  />
                  {entry.name}
                </span>
                <span className="font-bold font-mono text-gray-800">
                  {typeof entry.value === 'number' ? entry.value.toLocaleString(undefined, { maximumFractionDigits: 2 }) : entry.value}
                  <span className="text-xs text-gray-400 ml-1 scale-90 inline-block origin-left">{entry.unit || ''}</span>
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

// --- Custom Label Renderers ---
const renderBarLabel = (props: any) => {
  const { x, y, width, value } = props;
  if (!value || value === 0) return null;
  return (
    <text x={x + width / 2} y={y} dy={-6} fill="#333" fontSize={11} textAnchor="middle" fontWeight="bold">
      {value}
    </text>
  );
};

const renderLineLabel = (props: any) => {
  const { x, y, value, stroke } = props;
  if (!value && value !== 0) return null;
  return (
    <text x={x} y={y} dy={-10} fill={stroke} fontSize={11} textAnchor="middle" fontWeight="bold" stroke="#fff" strokeWidth={3} paintOrder="stroke">
      {value}
    </text>
  );
};

const renderStackedLabel = (props: any) => {
    const { x, y, width, height, value } = props;
    if (!value || height < 18) return null; // 空间太小不显示
    return (
        <text x={x + width / 2} y={y + height / 2} dy={4} fill="#fff" fontSize={10} textAnchor="middle" fontWeight="bold" style={{textShadow: '0px 0px 2px rgba(0,0,0,0.6)'}}>
            {value}
        </text>
    );
}

const AnalysisDashboard: React.FC<AnalysisDashboardProps> = ({ dataSet }) => {

  // --- CHART 1: Well Status Analysis ---
  const chart1Data = useMemo(() => {
    const targetStatuses = ['生产', '焖井', '正注', '转注'];
    const agg: Record<string, { 
      count: number; 
      totalFluid: number; fluidCount: number; 
      totalOil: number; oilCount: number; 
    }> = {};
    
    targetStatuses.forEach(s => agg[s] = { count: 0, totalFluid: 0, fluidCount: 0, totalOil: 0, oilCount: 0 });

    // Column Detection logic (same as before)
    let statusCol = dataSet.headers.find(h => h === '目前状态' || h === '状态' || h.includes('Status'));
    if (!statusCol && dataSet.headers.length > 3) statusCol = dataSet.headers[3];
    if (!statusCol) {
       // ... fallback scan logic
       const sampleLimit = Math.min(dataSet.data.length, 100);
       for (const header of dataSet.headers) {
         let matchCount = 0;
         for(let i=0; i<sampleLimit; i++) {
           const val = String(dataSet.data[i][header]).trim();
           if (targetStatuses.includes(val)) matchCount++;
         }
         if (matchCount > 0) { statusCol = header; break; }
       }
    }

    const fluidCol = dataSet.headers.find(h => h === '措前产液' || h.includes('措前产液') || h.includes('产液'));
    const oilCol = dataSet.headers.find(h => h === '措前产油' || h.includes('措前产油') || h.includes('产油'));

    if (!statusCol) return [];

    dataSet.data.forEach(row => {
      const rawStatus = row[statusCol];
      const status = rawStatus !== undefined && rawStatus !== null ? String(rawStatus).trim() : '';
      
      if (targetStatuses.includes(status)) {
        agg[status].count += 1;

        // --- 优化数据准确性: 过滤无效数值，避免拉低平均值 ---
        const fluidVal = fluidCol ? parseFloat(String(row[fluidCol])) : NaN;
        const oilVal = oilCol ? parseFloat(String(row[oilCol])) : NaN;

        if (!isNaN(fluidVal)) {
          agg[status].totalFluid += fluidVal;
          agg[status].fluidCount += 1;
        }

        if (!isNaN(oilVal)) {
          agg[status].totalOil += oilVal;
          agg[status].oilCount += 1;
        }
      }
    });

    return targetStatuses.map(status => {
      const isInjection = ['正注', '转注'].includes(status);
      const count = agg[status].count;
      
      return {
        name: status,
        // 分离数据以便配色
        productionCount: !isInjection ? count : 0,
        injectionCount: isInjection ? count : 0,
        // 精确平均值计算
        avgFluid: agg[status].fluidCount ? Number((agg[status].totalFluid / agg[status].fluidCount).toFixed(2)) : 0,
        avgOil: agg[status].oilCount ? Number((agg[status].totalOil / agg[status].oilCount).toFixed(2)) : 0
      };
    });
  }, [dataSet]);

  // --- CHART 2: Block vs Measure Type ---
  const chart2Data = useMemo(() => {
    const blockData: Record<string, { counts: Record<string, number>; totalThickness: number; thicknessCount: number }> = {};
    const measureTypes = new Set<string>();

    const blockCol = dataSet.headers.find(h => h === '区块' || h.includes('Block'));
    const measureCol = dataSet.headers.find(h => h === '措施类型' || h.includes('措施'));
    const thickCol = dataSet.headers.find(h => h === '空白注汽厚度' || h.includes('厚度'));

    if (!blockCol) return { data: [], types: [] };

    dataSet.data.forEach(row => {
      const block = String(row[blockCol] || '未知');
      const measure = row[measureCol] ? String(row[measureCol]) : '其他';
      const thickness = parseFloat(String(row[thickCol]));

      if (!blockData[block]) blockData[block] = { counts: {}, totalThickness: 0, thicknessCount: 0 };
      
      blockData[block].counts[measure] = (blockData[block].counts[measure] || 0) + 1;
      measureTypes.add(measure);

      if (!isNaN(thickness) && thickness > 0) {
        blockData[block].totalThickness += thickness;
        blockData[block].thicknessCount += 1;
      }
    });

    const processed = Object.entries(blockData).map(([name, val]) => {
      const entry: any = { name, avgThickness: val.thicknessCount ? Number((val.totalThickness / val.thicknessCount).toFixed(2)) : 0 };
      Object.entries(val.counts).forEach(([mType, count]) => {
        entry[mType] = count;
      });
      return entry;
    });

    return { data: processed, types: Array.from(measureTypes) };
  }, [dataSet]);

  // --- CHART 3: Boiler ID Count vs Pressure ---
  const chart3Data = useMemo(() => {
    const boilerData: Record<string, { count: number; totalPressure: number; validPressureCount: number }> = {};
    
    const boilerCol = dataSet.headers.find(h => h === '锅炉编号' || h.includes('锅炉'));
    const pressureCol = dataSet.headers.find(h => h === '压力' || h.includes('Pressure'));

    if (!boilerCol) return [];

    dataSet.data.forEach(row => {
      const boiler = String(row[boilerCol] || '未知');
      const pressure = parseFloat(String(row[pressureCol]));

      if (!boilerData[boiler]) boilerData[boiler] = { count: 0, totalPressure: 0, validPressureCount: 0 };
      
      boilerData[boiler].count += 1;
      if (!isNaN(pressure) && pressure > 0) {
        boilerData[boiler].totalPressure += pressure;
        boilerData[boiler].validPressureCount += 1;
      }
    });

    return Object.entries(boilerData).map(([name, val]) => ({
      name,
      count: val.count,
      avgPressure: val.validPressureCount ? Number((val.totalPressure / val.validPressureCount).toFixed(2)) : 0
    })).sort((a, b) => b.count - a.count);
  }, [dataSet]);

  // --- CHART 4: Block Well Count vs Soak Time ---
  const chart4Data = useMemo(() => {
    const agg: Record<string, { count: number; totalSoak: number; totalDrain: number; soakCount: number; drainCount: number }> = {};
    
    const blockCol = dataSet.headers.find(h => h === '区块');
    const soakCol = dataSet.headers.find(h => h === '焖井时间' || h.includes('焖井'));
    const drainCol = dataSet.headers.find(h => h === '排水期' || h.includes('排水'));

    if (!blockCol || !soakCol || !drainCol) return [];

    dataSet.data.forEach(row => {
      const block = String(row[blockCol]);
      const soak = parseFloat(String(row[soakCol]));
      const drain = parseFloat(String(row[drainCol]));

      if (!agg[block]) agg[block] = { count: 0, totalSoak: 0, totalDrain: 0, soakCount: 0, drainCount: 0 };
      
      agg[block].count++;
      if(!isNaN(soak)) { agg[block].totalSoak += soak; agg[block].soakCount++; }
      if(!isNaN(drain)) { agg[block].totalDrain += drain; agg[block].drainCount++; }
    });

    return Object.entries(agg).map(([block, val]) => ({
      name: block,
      wellCount: val.count,
      avgSoak: val.soakCount ? Number((val.totalSoak / val.soakCount).toFixed(1)) : 0,
      avgDrain: val.drainCount ? Number((val.totalDrain / val.drainCount).toFixed(1)) : 0,
    }));
  }, [dataSet]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 pt-6">
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* CHART 1: 状态分析 */}
        <div className="bg-white p-6 rounded-lg shadow-lg border-t-4 border-petro-red transition-all hover:shadow-xl">
          <h3 className="text-lg font-bold mb-6 text-gray-800 flex items-center border-b pb-2">
            <Activity className="w-5 h-5 mr-2 text-petro-red" />
            各状态井数及措前产液/产油对比
          </h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={chart1Data} barGap={0}>
                <CartesianGrid stroke={PETRO_PALETTE.grid} strokeDasharray="3 3" vertical={false} />
                <XAxis 
                  dataKey="name" 
                  tick={{fontSize: 12, fontWeight: 'bold', fill: PETRO_PALETTE.dark}} 
                  axisLine={{stroke: '#ccc'}} 
                  tickLine={false} 
                />
                <YAxis 
                  yAxisId="left" 
                  label={{ value: '井数 (口)', angle: -90, position: 'insideLeft', offset: 10, fill: '#666' }} 
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis 
                  yAxisId="right" 
                  orientation="right" 
                  label={{ value: '平均产量 (吨)', angle: 90, position: 'insideRight', offset: 10, fill: '#666' }} 
                  axisLine={false}
                  tickLine={false}
                />
                <RechartsTooltip content={<CustomTooltip />} cursor={{fill: '#f3f4f6'}} />
                <Legend wrapperStyle={{paddingTop: '10px'}} />
                
                {/* 生产类井数 - Red */}
                <Bar 
                  yAxisId="left" 
                  stackId="a" 
                  dataKey="productionCount" 
                  name="生产/焖井数" 
                  fill={PETRO_PALETTE.red} 
                  barSize={40} 
                  radius={[4, 4, 0, 0]} 
                  animationDuration={1000} 
                  label={renderBarLabel} // Add Label
                />
                {/* 注水类井数 - Blue (Distinctive) */}
                <Bar 
                  yAxisId="left" 
                  stackId="a" 
                  dataKey="injectionCount" 
                  name="正注/转注数" 
                  fill={PETRO_PALETTE.blue} 
                  barSize={40} 
                  radius={[4, 4, 0, 0]} 
                  animationDuration={1000} 
                  label={renderBarLabel} // Add Label
                />
                
                {/* 产液 - Cyan/Light Blue */}
                <Line 
                  yAxisId="right" 
                  type="monotone" 
                  dataKey="avgFluid" 
                  name="平均措前产液" 
                  unit="t" 
                  stroke={PETRO_PALETTE.cyan} 
                  strokeWidth={3} 
                  dot={{r:4, fill: '#fff', strokeWidth: 2}} 
                  activeDot={{r: 6}} 
                  label={renderLineLabel} // Add Label
                />
                {/* 产油 - Yellow */}
                <Line 
                  yAxisId="right" 
                  type="monotone" 
                  dataKey="avgOil" 
                  name="平均措前产油" 
                  unit="t" 
                  stroke={PETRO_PALETTE.yellow} 
                  strokeWidth={3} 
                  dot={{r:4, fill: '#fff', strokeWidth: 2}} 
                  activeDot={{r: 6}} 
                  label={renderLineLabel} // Add Label
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* CHART 2: 措施类型 */}
        <div className="bg-white p-6 rounded-lg shadow-lg border-t-4 border-petro-yellow transition-all hover:shadow-xl">
          <h3 className="text-lg font-bold mb-6 text-gray-800 flex items-center border-b pb-2">
            <Layers className="w-5 h-5 mr-2 text-petro-yellow" />
            区块措施类型分布与空白注汽厚度
          </h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={chart2Data.data}>
                <CartesianGrid stroke={PETRO_PALETTE.grid} strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" tick={{fontSize: 12, fill: PETRO_PALETTE.dark}} axisLine={{stroke: '#ccc'}} tickLine={false} />
                <YAxis yAxisId="left" label={{ value: '措施次数', angle: -90, position: 'insideLeft', fill: '#666' }} axisLine={false} tickLine={false} />
                <YAxis yAxisId="right" orientation="right" label={{ value: '平均厚度(m)', angle: 90, position: 'insideRight', fill: '#666' }} axisLine={false} tickLine={false} />
                <RechartsTooltip content={<CustomTooltip />} cursor={{fill: '#f3f4f6'}} />
                <Legend wrapperStyle={{paddingTop: '10px'}} />
                
                {chart2Data.types.map((type, idx) => (
                  <Bar 
                    key={type} 
                    yAxisId="left" 
                    stackId="a" 
                    dataKey={type} 
                    fill={PETRO_PALETTE.charts[idx % PETRO_PALETTE.charts.length]} 
                    animationDuration={1500}
                    label={renderStackedLabel} // Add Stacked Label
                  />
                ))}
                
                <Line 
                  yAxisId="right" 
                  type="monotone" 
                  dataKey="avgThickness" 
                  name="平均空白注汽厚度" 
                  unit="m" 
                  stroke="#333" 
                  strokeDasharray="5 5" 
                  strokeWidth={2} 
                  dot={{r:4, fill: '#333'}} 
                  label={renderLineLabel} // Add Label
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* CHART 3: 锅炉压力 */}
        <div className="bg-white p-6 rounded-lg shadow-lg border-t-4 border-petro-red transition-all hover:shadow-xl">
          <h3 className="text-lg font-bold mb-6 text-gray-800 flex items-center border-b pb-2">
            <Thermometer className="w-5 h-5 mr-2 text-petro-red" />
            锅炉运行频次与压力关系
          </h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={chart3Data}>
                <CartesianGrid stroke={PETRO_PALETTE.grid} strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" tick={{fontSize: 12, fill: PETRO_PALETTE.dark}} axisLine={{stroke: '#ccc'}} tickLine={false} />
                <YAxis yAxisId="left" label={{ value: '记录频次', angle: -90, position: 'insideLeft', fill: '#666' }} axisLine={false} tickLine={false} />
                <YAxis yAxisId="right" orientation="right" domain={['auto', 'auto']} label={{ value: '平均压力(MPa)', angle: 90, position: 'insideRight', fill: '#666' }} axisLine={false} tickLine={false} />
                <RechartsTooltip content={<CustomTooltip />} cursor={{fill: '#f3f4f6'}} />
                <Legend wrapperStyle={{paddingTop: '10px'}} />
                
                <Bar 
                  yAxisId="left" 
                  dataKey="count" 
                  name="运行记录数" 
                  fill={PETRO_PALETTE.blue} 
                  barSize={32} 
                  radius={[4, 4, 0, 0]} 
                  label={renderBarLabel} // Add Label
                />
                <Line 
                  yAxisId="right" 
                  type="monotone" 
                  dataKey="avgPressure" 
                  name="平均压力" 
                  unit="MPa" 
                  stroke={PETRO_PALETTE.red} 
                  strokeWidth={3} 
                  dot={{r:4, fill: '#fff', strokeWidth: 2}} 
                  label={renderLineLabel} // Add Label
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* CHART 4: 焖井排水散点图 */}
        <div className="bg-white p-6 rounded-lg shadow-lg border-t-4 border-petro-yellow transition-all hover:shadow-xl">
          <h3 className="text-lg font-bold mb-6 text-gray-800 flex items-center border-b pb-2">
            <Database className="w-5 h-5 mr-2 text-petro-yellow" />
            区块焖井与排水期关系 (气泡大小=井数)
          </h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                <CartesianGrid stroke={PETRO_PALETTE.grid} strokeDasharray="3 3" />
                <XAxis type="number" dataKey="avgSoak" name="平均焖井时间" unit="天" label={{ value: '平均焖井时间 (天)', position: 'bottom', offset: 0, fill: '#666' }} tickLine={false} />
                <YAxis type="number" dataKey="avgDrain" name="平均排水期" unit="天" label={{ value: '平均排水期 (天)', angle: -90, position: 'insideLeft', fill: '#666' }} tickLine={false} />
                <ZAxis type="number" dataKey="wellCount" range={[100, 1000]} name="井数" unit="口" />
                <RechartsTooltip cursor={{ strokeDasharray: '3 3' }} content={<CustomTooltip />} />
                <Legend wrapperStyle={{paddingTop: '10px'}} />
                <Scatter name="各区块分布" data={chart4Data} fill="#8884d8">
                  <LabelList dataKey="name" position="top" style={{ fill: '#333', fontSize: 11, fontWeight: 'bold' }} />
                  {chart4Data.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={PETRO_PALETTE.charts[index % PETRO_PALETTE.charts.length]} fillOpacity={0.7} stroke="#fff" strokeWidth={2} />
                  ))}
                </Scatter>
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>
    </div>
  );
};

export default AnalysisDashboard;
