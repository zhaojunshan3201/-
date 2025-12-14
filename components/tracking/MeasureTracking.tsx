import React, { useState, useEffect } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, 
  LineChart, Line, PieChart, Pie, Cell, AreaChart, Area, LabelList, Brush
} from 'recharts';
import { MeasureReport } from '../../types';
import { Activity, Droplet, PieChart as PieIcon, BarChart2, Clock, AlertCircle } from 'lucide-react';
import { api } from '../../api';
import { getMockMeasureReport } from '../../utils/measureTracking';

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

const PIE_COLORS: Record<string, string> = {
  'A': COLORS.green, 
  'B': COLORS.blue,  
  'C': COLORS.yellow,
  'D': COLORS.red    
};

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white/95 backdrop-blur-sm p-3 border-l-4 border-red-600 shadow-xl rounded-r text-sm z-50 ring-1 ring-black/5">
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

const MeasureTracking: React.FC = () => {
  const [measureReport, setMeasureReport] = useState<MeasureReport>(getMockMeasureReport());
  const [isLoading, setIsLoading] = useState(true);
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);

  useEffect(() => {
    loadMeasureReport();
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

  const loadMeasureReport = async () => {
    try {
      setIsLoading(true);
      const report = await api.getMeasureReport();
      console.log('Measure report loaded:', report);
      
      // Check if we have real data
      if (report.monthlyStats && report.monthlyStats.length > 0) {
        setMeasureReport(report);
        showNotification('数据加载成功', 'success');
      } else {
        console.warn('No data in report, using mock data');
        setMeasureReport(getMockMeasureReport());
        showNotification('暂无数据，显示示例数据', 'info');
      }
    } catch (error: any) {
      console.error('加载数据失败:', error);
      setMeasureReport(getMockMeasureReport());
      showNotification(`加载失败: ${error.message}`, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const SYNC_ID = "measure-time-series";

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
              <Activity className="text-red-600 w-5 h-5" />
              措施井跟踪数据面板
            </h2>
            <p className="text-xs text-gray-500 mt-1">
              数据状态: {isLoading ? '加载中...' : '已加载'} | 月度数据: {measureReport.monthlyStats.length}
            </p>
          </div>
          
          <div className="flex items-center gap-3">
            <button
              onClick={loadMeasureReport}
              disabled={isLoading}
              className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 disabled:opacity-50 text-sm font-medium transition-colors"
            >
              {isLoading ? '加载中...' : '刷新数据'}
            </button>
            <div className="flex items-center gap-2 px-3 py-2 bg-blue-50 border border-blue-200 rounded text-xs text-blue-700">
              <AlertCircle size={14} />
              <span>数据由管理员在后台管理中上传</span>
            </div>
          </div>
        </div>
      </div>

      {/* Loading State */}
      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-red-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600 font-medium">正在加载数据...</p>
          </div>
        </div>
      ) : (
      <div className="space-y-6">
        
        {/* ROW 1: Pie + Bar */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Chart 1: Measures Efficiency (Pie) */}
          <div className="bg-white p-6 rounded-lg shadow-md border-t-4 border-red-600 hover:shadow-lg transition-shadow">
            <h4 className="font-bold text-gray-700 flex items-center gap-2 mb-4">
              <PieIcon className="w-5 h-5 text-red-600" />
              措施有效率分布
            </h4>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={measureReport.effectiveness}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={2}
                    dataKey="value"
                    label={({name, value, percent}) => `${name}: ${value} (${(percent * 100).toFixed(0)}%)`}
                    labelLine={true}
                  >
                    {measureReport.effectiveness.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={PIE_COLORS[entry.name] || COLORS.red} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                  <Legend verticalAlign="bottom" height={36}/>
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 2: Monthly Well Count (Bar) */}
          <div className="bg-white p-6 rounded-lg shadow-md border-t-4 border-red-600 lg:col-span-2 hover:shadow-lg transition-shadow">
            <h4 className="font-bold text-gray-700 flex items-center gap-2 mb-4">
              <Clock className="w-5 h-5 text-red-600" />
              月度措施井数统计
            </h4>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={measureReport.monthlyStats} margin={{top: 10, right: 30, left: 0, bottom: 0}} syncId={SYNC_ID}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="date" tick={{fontSize: 12}} />
                  <YAxis allowDecimals={false} />
                  <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(200, 16, 46, 0.05)' }} />
                  <Legend verticalAlign="top" height={36}/>
                  <Bar dataKey="wellCount" name="井数" fill={COLORS.red} radius={[4, 4, 0, 0]} label={{ position: 'top', fill: COLORS.darkRed, fontSize: 12 }} />
                  <Brush dataKey="date" height={30} stroke={COLORS.red} fill="#fff" travellerWidth={10} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* ROW 2: Steam & Drainage */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
           
           {/* Chart 3: Avg Steam Injection (Area) */}
           <div className="bg-white p-6 rounded-lg shadow-md border-t-4 border-blue-600 hover:shadow-lg transition-shadow">
             <h4 className="font-bold text-gray-700 flex items-center gap-2 mb-4">
               <Droplet className="w-5 h-5 text-blue-600" />
               月度平均注汽量 (t)
             </h4>
             <div className="h-72 w-full">
               <ResponsiveContainer width="100%" height="100%">
                 <AreaChart data={measureReport.monthlyStats} margin={{top: 10, right: 10, left: 0, bottom: 0}} syncId={SYNC_ID}>
                   <defs>
                     <linearGradient id="colorSteam" x1="0" y1="0" x2="0" y2="1">
                       <stop offset="5%" stopColor={COLORS.blue} stopOpacity={0.8}/>
                       <stop offset="95%" stopColor={COLORS.blue} stopOpacity={0}/>
                     </linearGradient>
                   </defs>
                   <CartesianGrid strokeDasharray="3 3" vertical={false} />
                   <XAxis dataKey="date" tick={{fontSize: 12}} />
                   <YAxis />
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
           <div className="bg-white p-6 rounded-lg shadow-md border-t-4 border-orange-500 hover:shadow-lg transition-shadow">
             <h4 className="font-bold text-gray-700 flex items-center gap-2 mb-4">
               <Activity className="w-5 h-5 text-orange-500" />
               月度平均排水期 (天)
             </h4>
             <div className="h-72 w-full">
               <ResponsiveContainer width="100%" height="100%">
                 <BarChart data={measureReport.monthlyStats} margin={{top: 10, right: 10, left: 0, bottom: 0}} syncId={SYNC_ID}>
                   <CartesianGrid strokeDasharray="3 3" vertical={false} />
                   <XAxis dataKey="date" tick={{fontSize: 12}} />
                   <YAxis />
                   <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(245, 158, 11, 0.1)' }} />
                   <Bar dataKey="avgDrainage" name="平均排水期" fill={COLORS.orange} radius={[4, 4, 0, 0]} label={{ position: 'top', fill: COLORS.orange, fontSize: 12 }} />
                   <Brush dataKey="date" height={30} stroke={COLORS.red} fill="#fff" travellerWidth={10} />
                 </BarChart>
               </ResponsiveContainer>
             </div>
           </div>
        </div>

        {/* ROW 3: Oil Production Comparison */}
        <div className="bg-white p-6 rounded-lg shadow-md border-t-4 border-green-600 hover:shadow-lg transition-shadow">
          <h4 className="font-bold text-gray-700 flex items-center gap-2 mb-4">
             <BarChart2 className="w-5 h-5 text-green-600" />
             月度平均同期产油对比 (本轮 vs 上轮) - 单位: t
          </h4>
          <div className="h-80 w-full">
             <ResponsiveContainer width="100%" height="100%">
               <LineChart data={measureReport.monthlyStats} margin={{ top: 20, right: 30, left: 20, bottom: 5 }} syncId={SYNC_ID}>
                 <CartesianGrid strokeDasharray="3 3" vertical={false} />
                 <XAxis dataKey="date" />
                 <YAxis />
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
           <div className="bg-white p-6 rounded-lg shadow-md border-t-4 border-purple-600 hover:shadow-lg transition-shadow">
             <h4 className="font-bold text-gray-700 flex items-center gap-2 mb-4">
               <Droplet className="w-5 h-5 text-purple-600" />
               月度见油次数
             </h4>
             <div className="h-72 w-full">
               <ResponsiveContainer width="100%" height="100%">
                 <BarChart data={measureReport.monthlyStats} margin={{top: 10, right: 10, left: 0, bottom: 0}} syncId={SYNC_ID}>
                   <CartesianGrid strokeDasharray="3 3" vertical={false} />
                   <XAxis dataKey="date" tick={{fontSize: 12}} />
                   <YAxis allowDecimals={false} />
                   <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(124, 58, 237, 0.1)' }} />
                   <Bar dataKey="oilSightCount" name="见油次数" fill={COLORS.purple} radius={[4, 4, 0, 0]} label={{ position: 'top', fill: COLORS.purple, fontSize: 12 }} />
                   <Brush dataKey="date" height={30} stroke={COLORS.red} fill="#fff" travellerWidth={10} />
                 </BarChart>
               </ResponsiveContainer>
             </div>
           </div>

           {/* Chart 6: Measure Type Counts */}
           <div className="bg-white p-6 rounded-lg shadow-md border-t-4 border-gray-500 lg:col-span-2 hover:shadow-lg transition-shadow">
              <h4 className="font-bold text-gray-700 flex items-center gap-2 mb-4">
                 <Activity className="w-5 h-5 text-gray-600" />
                 措施类型井次对比 (全部数据)
              </h4>
              <div className="h-72 w-full">
                 <ResponsiveContainer width="100%" height="100%">
                   <BarChart data={measureReport.measureTypeStats} margin={{top: 10, right: 30, left: 0, bottom: 0}}>
                     <CartesianGrid strokeDasharray="3 3" vertical={false} />
                     <XAxis dataKey="type" tick={{fontSize: 12}} />
                     <YAxis />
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
        <div className="bg-white p-6 rounded-lg shadow-md border-t-4 border-blue-800 hover:shadow-lg transition-shadow">
           <h4 className="font-bold text-gray-700 flex items-center gap-2 mb-4">
              <Droplet className="w-5 h-5 text-blue-800" />
              措施类型产油量对比 (本轮 vs 上轮) - 单位: t
           </h4>
           <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={measureReport.measureTypeStats} margin={{top: 10, right: 30, left: 0, bottom: 0}}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="type" tick={{fontSize: 12}} />
                  <YAxis />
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
      )}
    </div>
  );
};

export default MeasureTracking;
