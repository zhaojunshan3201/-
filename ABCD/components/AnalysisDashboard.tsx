import React, { useRef } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, 
  LineChart, Line, PieChart, Pie, Cell, AreaChart, Area, LabelList, Brush
} from 'recharts';
import { Dataset, CnpcReport } from '../types';
import { Upload, Clock, Activity, Droplet, PieChart as PieIcon, RefreshCw, BarChart2 } from 'lucide-react';

interface DashboardProps {
  dataset: Dataset | null;
  cnpcReport: CnpcReport | null;
  onUpload: (file: File) => void;
  resetApp: () => void;
}

// CNPC Colors
const COLORS = {
  red: '#C8102E',
  yellow: '#FFC600',
  darkRed: '#8A0C20',
  blue: '#0066B2',
  green: '#009B3A',
  orange: '#F59E0B',
  purple: '#7C3AED',
  gray: '#F5F5F5'
};

const PIE_COLORS = {
  'A': COLORS.green, 
  'B': COLORS.blue,  
  'C': COLORS.yellow,
  'D': COLORS.red    
};

// Enhanced Tooltip with CNPC Branding
const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white/95 backdrop-blur-sm p-3 border-l-4 border-cnpc-red shadow-xl rounded-r text-sm z-50 ring-1 ring-black/5">
        <p className="font-bold text-gray-800 mb-2 border-b border-gray-100 pb-1">{label}</p>
        {payload.map((entry: any, index: number) => (
          <div key={index} className="flex items-center gap-2 mb-1">
            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }}></div>
            <span className="text-gray-600 font-medium">{entry.name}:</span>
            <span className="font-bold text-gray-900">{entry.value}</span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

export const AnalysisDashboard: React.FC<DashboardProps> = ({ dataset, cnpcReport, onUpload, resetApp }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const triggerUpload = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onUpload(e.target.files[0]);
    }
  };

  if (!cnpcReport || !dataset) return null;

  // Shared syncId allows all time-series charts to zoom/pan/hover together
  const SYNC_ID = "cnpc-time-series";

  return (
    <div className="pb-12 bg-gray-50">
      {/* Control Bar */}
      <div className="bg-white border-b border-gray-200 shadow-sm sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
             <div>
               <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                 <Activity className="text-cnpc-red w-6 h-6" />
                 {dataset.fileName === "演示数据_生产日报.xlsx" ? "演示数据面板" : dataset.fileName}
               </h2>
               <p className="text-sm text-gray-500 mt-1">数据状态: {dataset.fileName === "演示数据_生产日报.xlsx" ? "模拟预览" : "已加载"} | 记录数: {dataset.data.length}</p>
             </div>
             
             <div className="flex items-center gap-3">
               <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleFileChange} 
                  accept=".xlsx,.xls,.csv" 
                  className="hidden" 
               />
               <button 
                 onClick={triggerUpload}
                 className="flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-white bg-cnpc-red hover:bg-red-700 rounded-md shadow-md transition-all transform hover:scale-105"
               >
                 <Upload className="w-4 h-4" />
                 导入Excel数据
               </button>
               {dataset.fileName !== "演示数据_生产日报.xlsx" && (
                 <button 
                   onClick={resetApp}
                   className="flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-gray-600 bg-white border border-gray-300 hover:bg-gray-50 rounded-md transition-colors"
                 >
                   <RefreshCw className="w-4 h-4" />
                   重置演示
                 </button>
               )}
             </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 space-y-8">
        
        {/* ROW 1: Pie + Trend */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Chart 1: Measures Efficiency (Pie) with Labels */}
          <div className="bg-white p-6 rounded-lg shadow-md border-t-4 border-cnpc-red transition-shadow hover:shadow-xl">
            <h4 className="font-bold text-gray-700 flex items-center gap-2 mb-4">
              <PieIcon className="w-5 h-5 text-cnpc-red" />
              措施有效率分布
            </h4>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={cnpcReport.effectiveness}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={2}
                    dataKey="value"
                    label={({name, value, percent}) => `${name}: ${value} (${(percent * 100).toFixed(0)}%)`}
                    labelLine={true}
                  >
                    {cnpcReport.effectiveness.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={PIE_COLORS[entry.name as keyof typeof PIE_COLORS] || COLORS.red} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                  <Legend verticalAlign="bottom" height={36}/>
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 2: Monthly Well Count (Bar) */}
          <div className="bg-white p-6 rounded-lg shadow-md border-t-4 border-cnpc-red lg:col-span-2 transition-shadow hover:shadow-xl">
            <h4 className="font-bold text-gray-700 flex items-center gap-2 mb-4">
              <Clock className="w-5 h-5 text-cnpc-red" />
              月度措施井数统计 (本轮转抽日期)
            </h4>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={cnpcReport.monthlyStats} margin={{top: 10, right: 30, left: 0, bottom: 0}} syncId={SYNC_ID}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="date" tick={{fontSize: 12}} />
                  <YAxis allowDecimals={false} domain={['auto', 'auto']} />
                  <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(200, 16, 46, 0.05)' }} />
                  <Legend verticalAlign="top" height={36}/>
                  <Bar dataKey="wellCount" name="井数" fill={COLORS.red} radius={[4, 4, 0, 0]} barSize={40} label={{ position: 'top', fill: COLORS.darkRed, fontSize: 12 }} />
                  <Brush dataKey="date" height={30} stroke={COLORS.red} fill="#fff" travellerWidth={10} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* ROW 2: Steam & Drainage */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
           
           {/* Chart 3: Avg Steam Injection (Area) */}
           <div className="bg-white p-6 rounded-lg shadow-md border-t-4 border-blue-600 transition-shadow hover:shadow-xl">
             <h4 className="font-bold text-gray-700 flex items-center gap-2 mb-4">
               <Droplet className="w-5 h-5 text-blue-600" />
               月度平均注汽量 (t)
             </h4>
             <div className="h-72 w-full">
               <ResponsiveContainer width="100%" height="100%">
                 <AreaChart data={cnpcReport.monthlyStats} margin={{top: 10, right: 10, left: 0, bottom: 0}} syncId={SYNC_ID}>
                   <defs>
                     <linearGradient id="colorSteam" x1="0" y1="0" x2="0" y2="1">
                       <stop offset="5%" stopColor={COLORS.blue} stopOpacity={0.8}/>
                       <stop offset="95%" stopColor={COLORS.blue} stopOpacity={0}/>
                     </linearGradient>
                   </defs>
                   <CartesianGrid strokeDasharray="3 3" vertical={false} />
                   <XAxis dataKey="date" tick={{fontSize: 12}} />
                   <YAxis domain={['auto', 'auto']} />
                   <Tooltip content={<CustomTooltip />} cursor={{ stroke: COLORS.blue, strokeWidth: 1, strokeDasharray: "5 5" }} />
                   <Area type="monotone" dataKey="avgSteam" name="平均注汽量" stroke={COLORS.blue} fillOpacity={1} fill="url(#colorSteam)">
                      <LabelList dataKey="avgSteam" position="top" offset={10} fill={COLORS.blue} fontSize={10} />
                   </Area>
                   <Brush dataKey="date" height={30} stroke={COLORS.red} fill="#fff" travellerWidth={10} />
                 </AreaChart>
               </ResponsiveContainer>
             </div>
           </div>

           {/* Chart 4: Avg Drainage Period (Bar) */}
           <div className="bg-white p-6 rounded-lg shadow-md border-t-4 border-orange-500 transition-shadow hover:shadow-xl">
             <h4 className="font-bold text-gray-700 flex items-center gap-2 mb-4">
               <Activity className="w-5 h-5 text-orange-500" />
               月度平均排水期 (天)
             </h4>
             <div className="h-72 w-full">
               <ResponsiveContainer width="100%" height="100%">
                 <BarChart data={cnpcReport.monthlyStats} margin={{top: 10, right: 10, left: 0, bottom: 0}} syncId={SYNC_ID}>
                   <CartesianGrid strokeDasharray="3 3" vertical={false} />
                   <XAxis dataKey="date" tick={{fontSize: 12}} />
                   <YAxis domain={['auto', 'auto']} />
                   <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(245, 158, 11, 0.1)' }} />
                   <Bar dataKey="avgDrainage" name="平均排水期" fill={COLORS.orange} radius={[4, 4, 0, 0]} label={{ position: 'top', fill: COLORS.orange, fontSize: 12 }} />
                   <Brush dataKey="date" height={30} stroke={COLORS.red} fill="#fff" travellerWidth={10} />
                 </BarChart>
               </ResponsiveContainer>
             </div>
           </div>
        </div>

        {/* ROW 3: Oil Production Comparison */}
        <div className="bg-white p-6 rounded-lg shadow-md border-t-4 border-green-600 transition-shadow hover:shadow-xl">
          <h4 className="font-bold text-gray-700 flex items-center gap-2 mb-4">
             <BarChart2 className="w-5 h-5 text-green-600" />
             月度平均同期产油对比 (本轮 vs 上轮) - 单位: t
          </h4>
          <div className="h-80 w-full">
             <ResponsiveContainer width="100%" height="100%">
               <LineChart data={cnpcReport.monthlyStats} margin={{ top: 20, right: 30, left: 20, bottom: 5 }} syncId={SYNC_ID}>
                 <CartesianGrid strokeDasharray="3 3" vertical={false} />
                 <XAxis dataKey="date" />
                 <YAxis domain={['auto', 'auto']} />
                 <Tooltip content={<CustomTooltip />} cursor={{ stroke: COLORS.green, strokeWidth: 1, strokeDasharray: "5 5" }} />
                 <Legend verticalAlign="top" height={36}/>
                 <Line type="monotone" dataKey="avgOilCurrent" name="本轮平均产油" stroke={COLORS.red} strokeWidth={3} dot={{r: 4}} activeDot={{r: 8}} label={{ position: 'top', fill: COLORS.red, fontSize: 11, dy: -10 }} />
                 <Line type="monotone" dataKey="avgOilPrev" name="上轮平均产油" stroke={COLORS.blue} strokeWidth={2} strokeDasharray="5 5" dot={{r: 4}} label={{ position: 'top', fill: COLORS.blue, fontSize: 11, dy: 10 }} />
                 <Brush dataKey="date" height={30} stroke={COLORS.red} fill="#fff" travellerWidth={10} />
               </LineChart>
             </ResponsiveContainer>
          </div>
        </div>

        {/* ROW 4: Oil Sightings & Measure Type Details */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
           {/* Chart 5: Oil Sightings (Bar) */}
           <div className="bg-white p-6 rounded-lg shadow-md border-t-4 border-purple-600 transition-shadow hover:shadow-xl">
             <h4 className="font-bold text-gray-700 flex items-center gap-2 mb-4">
               <Droplet className="w-5 h-5 text-purple-600" />
               月度见油次数
             </h4>
             <div className="h-72 w-full">
               <ResponsiveContainer width="100%" height="100%">
                 <BarChart data={cnpcReport.monthlyStats} margin={{top: 10, right: 10, left: 0, bottom: 0}} syncId={SYNC_ID}>
                   <CartesianGrid strokeDasharray="3 3" vertical={false} />
                   <XAxis dataKey="date" tick={{fontSize: 12}} />
                   <YAxis allowDecimals={false} domain={['auto', 'auto']} />
                   <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(124, 58, 237, 0.1)' }} />
                   <Bar dataKey="oilSightCount" name="见油次数" fill={COLORS.purple} radius={[4, 4, 0, 0]} label={{ position: 'top', fill: COLORS.purple, fontSize: 12 }} />
                   <Brush dataKey="date" height={30} stroke={COLORS.red} fill="#fff" travellerWidth={10} />
                 </BarChart>
               </ResponsiveContainer>
             </div>
           </div>

           {/* Chart 6: Measure Type Counts (Existing) */}
           <div className="bg-white p-6 rounded-lg shadow-md border-t-4 border-gray-500 lg:col-span-2 transition-shadow hover:shadow-xl">
              <h4 className="font-bold text-gray-700 flex items-center gap-2 mb-4">
                 <Activity className="w-5 h-5 text-gray-600" />
                 措施类型井次对比 (全部数据)
              </h4>
              <div className="h-72 w-full">
                 <ResponsiveContainer width="100%" height="100%">
                   <BarChart data={cnpcReport.measureTypeStats} margin={{top: 10, right: 30, left: 0, bottom: 0}}>
                     <CartesianGrid strokeDasharray="3 3" vertical={false} />
                     <XAxis dataKey="type" tick={{fontSize: 12}} />
                     <YAxis domain={['auto', 'auto']} />
                     <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(200, 16, 46, 0.05)' }} />
                     <Legend verticalAlign="top" height={36}/>
                     <Bar dataKey="currentCount" name="本轮井数" fill={COLORS.red} radius={[4, 4, 0, 0]} label={{ position: 'top', fill: COLORS.red, fontSize: 12 }} />
                     <Bar dataKey="prevCount" name="上轮井数" fill={COLORS.yellow} radius={[4, 4, 0, 0]} label={{ position: 'top', fill: COLORS.yellow, fontSize: 12 }} />
                     <Brush dataKey="type" height={30} stroke={COLORS.red} fill="#fff" travellerWidth={10} />
                   </BarChart>
                 </ResponsiveContainer>
              </div>
           </div>
        </div>
        
        {/* ROW 5: Measure Type Oil Production Comparison */}
        <div className="bg-white p-6 rounded-lg shadow-md border-t-4 border-blue-800 transition-shadow hover:shadow-xl">
           <h4 className="font-bold text-gray-700 flex items-center gap-2 mb-4">
              <Droplet className="w-5 h-5 text-blue-800" />
              措施类型产油量对比 (本轮 vs 上轮) - 单位: t
           </h4>
           <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={cnpcReport.measureTypeStats} margin={{top: 10, right: 30, left: 0, bottom: 0}}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="type" tick={{fontSize: 12}} />
                  <YAxis domain={['auto', 'auto']} />
                  <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(0, 102, 178, 0.05)' }} />
                  <Legend verticalAlign="top" height={36}/>
                  <Bar dataKey="currentOil" name="本轮产油" fill={COLORS.red} radius={[4, 4, 0, 0]} label={{ position: 'top', fill: COLORS.red, fontSize: 12 }} />
                  <Bar dataKey="prevOil" name="上轮产油" fill={COLORS.blue} radius={[4, 4, 0, 0]} label={{ position: 'top', fill: COLORS.blue, fontSize: 12 }} />
                  <Brush dataKey="type" height={30} stroke={COLORS.blue} fill="#fff" travellerWidth={10} />
                </BarChart>
              </ResponsiveContainer>
           </div>
        </div>

      </div>
    </div>
  );
};