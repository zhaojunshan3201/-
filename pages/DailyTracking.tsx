import React, { useEffect, useState } from 'react';
import { SubTabType, ProblemWellDb } from '../types';
import { MOCK_PROBLEM_WELLS, CHART_DATA_1 } from '../constants';
import { LineChart, Line, ResponsiveContainer, XAxis, Tooltip, CartesianGrid } from 'recharts';
import { FileDown, FileText, ChevronRight, GitCompare, AlertTriangle, Droplet, Wrench, Activity, PieChart, TrendingUp, BarChart3, MapPin, Calendar, Target } from 'lucide-react';
import { api, getFullUrl } from '../api';
import ComparisonAnalysis from '../components/comparison/ComparisonAnalysis';
import ZhuchuanWells from '../components/tracking/ZhuchuanWells';
import MeasureTracking from '../components/tracking/MeasureTracking';
import SteamInjectionTracking from '../components/tracking/SteamInjectionTracking';

// 占产井图表配置（默认标题，可被后台覆盖）
const DEFAULT_OCCUPIED_CHARTS = [
  { key: 'occupied1', title: '总占产趋势' },
  { key: 'occupied2', title: '措施占产分析' },
  { key: 'occupied3', title: '注窜占产情况' },
  { key: 'occupied4', title: '检泵占产统计' },
];

const DailyTracking: React.FC = () => {
  const [activeTab, setActiveTab] = useState<SubTabType>('measure-tracking');
  const [problemWells, setProblemWells] = useState(MOCK_PROBLEM_WELLS);
  const [occupiedCharts, setOccupiedCharts] = useState<Record<string, { url: string; title: string }>>({});
  const [productionStatusCharts, setProductionStatusCharts] = useState<Record<string, { url: string; title: string }>>({});
  const [abcdCharts, setAbcdCharts] = useState<Record<string, { url: string; title: string }>>({});
  const [blockMeasureCharts, setBlockMeasureCharts] = useState<Record<string, { url: string; title: string }>>({});
  const [monthlyMeasureCharts, setMonthlyMeasureCharts] = useState<Record<string, { url: string; title: string }>>({});
  const [measureForecastCharts, setMeasureForecastCharts] = useState<Record<string, { url: string; title: string }>>({});
  const [monthlyReports, setMonthlyReports] = useState<any[]>([]);

  const tabs: { id: SubTabType; label: string; icon?: React.ReactNode }[] = [
    { id: 'measure-tracking', label: '措施井跟踪', icon: <Wrench size={14} /> },
    { id: 'steam-injection', label: '注汽井跟踪', icon: <Droplet size={14} /> },
    { id: 'occupied-wells', label: '占产井管理', icon: <Activity size={14} /> },
    { id: 'production-status', label: '产量现状跟踪', icon: <TrendingUp size={14} /> },
    { id: 'abcd-classification', label: 'ABCD分类管理', icon: <PieChart size={14} /> },
    { id: 'block-measure', label: '区块措施跟踪', icon: <MapPin size={14} /> },
    { id: 'monthly-measure', label: '月度措施跟踪', icon: <Calendar size={14} /> },
    { id: 'measure-forecast', label: '措施预测跟踪', icon: <Target size={14} /> },
    { id: 'problem-wells', label: '问题井跟踪', icon: <AlertTriangle size={14} /> },
    { id: 'zhuchuan-wells', label: '注窜井管理', icon: <BarChart3 size={14} /> },
    { id: 'comparison-analysis', label: '对比分析', icon: <GitCompare size={14} /> },
  ];

  useEffect(() => {
    api.problemWells().then((res) => {
      const mapped = res.items.map((w: ProblemWellDb) => ({
        id: w.id, wellNo: w.well_no, block: w.block, date: w.date, reason: w.reason as any,
        liquid: w.liquid, oil: w.oil, advice: w.advice, predictedGain: w.predicted_gain,
        normalDynagraph: w.normal_dynagraph_url, currentDynagraph: w.current_dynagraph_url,
      }));
      setProblemWells(mapped);
    }).catch((error) => {
      // 区分不同类型的错误
      if (error.message && error.message.includes('超时')) {
        console.error('问题井数据加载超时:', error);
      } else if (error.message && error.message.includes('Failed to fetch')) {
        console.error('无法连接到服务器加载问题井数据:', error);
      } else {
        console.error('加载问题井数据时发生未知错误:', error);
      }
      // 使用模拟数据作为后备
      setProblemWells(MOCK_PROBLEM_WELLS);
    });

    // 加载占产井图表
    api.getTrackingCharts('occupied').then(res => {
      const charts: Record<string, { url: string; title: string }> = {};
      res.items.forEach((c: any) => { 
        if (c.image_url) {
          charts[c.chart_key] = { 
            url: getFullUrl(c.image_url), 
            title: c.title || '' 
          }; 
        }
      });
      setOccupiedCharts(charts);
    }).catch(() => {});

    // 加载产量现状跟踪图表
    api.getTrackingCharts('production-status').then(res => {
      const charts: Record<string, { url: string; title: string }> = {};
      res.items.forEach((c: any) => { 
        if (c.image_url) {
          charts[c.chart_key] = { 
            url: getFullUrl(c.image_url), 
            title: c.title || '' 
          }; 
        }
      });
      setProductionStatusCharts(charts);
    }).catch(() => {});

    // 加载ABCD分类管理图表
    api.getTrackingCharts('abcd').then(res => {
      const charts: Record<string, { url: string; title: string }> = {};
      res.items.forEach((c: any) => { 
        if (c.image_url) {
          charts[c.chart_key] = { 
            url: getFullUrl(c.image_url), 
            title: c.title || '' 
          }; 
        }
      });
      setAbcdCharts(charts);
    }).catch(() => {});

    // 加载区块措施跟踪图表
    api.getTrackingCharts('block-measure').then(res => {
      const charts: Record<string, { url: string; title: string }> = {};
      res.items.forEach((c: any) => { 
        if (c.image_url) {
          charts[c.chart_key] = { 
            url: getFullUrl(c.image_url), 
            title: c.title || '' 
          }; 
        }
      });
      setBlockMeasureCharts(charts);
    }).catch(() => {});

    // 加载月度措施跟踪图表
    api.getTrackingCharts('monthly-measure').then(res => {
      const charts: Record<string, { url: string; title: string }> = {};
      res.items.forEach((c: any) => { 
        if (c.image_url) {
          charts[c.chart_key] = { 
            url: getFullUrl(c.image_url), 
            title: c.title || '' 
          }; 
        }
      });
      setMonthlyMeasureCharts(charts);
    }).catch(() => {});

    // 加载措施预测跟踪图表
    api.getTrackingCharts('measure-forecast').then(res => {
      const charts: Record<string, { url: string; title: string }> = {};
      res.items.forEach((c: any) => { 
        if (c.image_url) {
          charts[c.chart_key] = { 
            url: getFullUrl(c.image_url), 
            title: c.title || '' 
          }; 
        }
      });
      setMeasureForecastCharts(charts);
    }).catch(() => {});

    api.getMonthlyReports('occupied').then(res => setMonthlyReports(res.items)).catch((error) => {
          console.error('加载月度报表数据失败:', error);
        });
  }, []);

  // Reusable mini chart container - 图片自适应充满显示
  const MiniChart: React.FC<{title: string; imageUrl?: string; children: React.ReactNode}> = ({title, imageUrl, children}) => (
    <div className="bg-white p-4 rounded shadow border border-gray-200 flex flex-col">
       <h4 className="text-center font-bold text-gray-800 mb-3 text-sm border-b pb-2">{title}</h4>
       <div className="flex-grow w-full">
         {imageUrl ? (
           <img src={imageUrl} alt={title} className="w-full h-auto object-cover" />
         ) : (
           <div className="h-48">{children}</div>
         )}
       </div>
    </div>
  );

  // 长方形图表容器 - 宽度大于高度，图片自适应完整显示
  const RectangleChart: React.FC<{title: string; imageUrl?: string; children: React.ReactNode}> = ({title, imageUrl, children}) => (
    <div className="bg-white p-4 rounded shadow border border-gray-200 flex flex-col">
       <h4 className="text-center font-bold text-gray-800 mb-3 text-sm border-b pb-2">{title}</h4>
       <div className="w-full flex items-center justify-center bg-gray-50 rounded" style={{aspectRatio: '16/9'}}>
         {imageUrl ? (
           <img src={imageUrl} alt={title} className="max-w-full max-h-full object-contain" />
         ) : (
           <div className="w-full h-full">{children}</div>
         )}
       </div>
    </div>
  );

  const renderContent = () => {
    switch (activeTab) {
      case 'measure-tracking':
        return <MeasureTracking />;
      case 'steam-injection':
        return <SteamInjectionTracking />;
      case 'occupied-wells':
        return (
          <div className="space-y-6">
            {/* Charts Section - 2x2 Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {DEFAULT_OCCUPIED_CHARTS.map((cfg) => {
                const chartData = occupiedCharts[cfg.key];
                const displayTitle = chartData?.title || cfg.title;
                return (
                <RectangleChart key={cfg.key} title={displayTitle} imageUrl={chartData?.url}>
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={CHART_DATA_1}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
                      <XAxis dataKey="name" hide />
                      <Tooltip />
                      <Line type="monotone" dataKey="value" stroke="#c8102e" strokeWidth={2} dot={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </RectangleChart>
              );
              })}
            </div>
            
            {/* Download Section - 放在底部 */}
            <div className="bg-white p-5 rounded-lg shadow-md border-t-4 border-red-700">
              <div className="flex items-center justify-between mb-6 border-b pb-3">
                <h3 className="font-bold text-gray-800 text-lg">报表下载中心</h3>
                <FileDown className="text-red-700" size={24} />
              </div>
              <p className="text-sm text-gray-500 mb-4">请选择月份下载占产井详细数据表：</p>
              <div className="grid grid-cols-4 md:grid-cols-6 lg:grid-cols-12 gap-3">
                {Array.from({length: 12}).map((_, i) => {
                  const report = monthlyReports.find(r => r.month === i + 1);
                  return report ? (
                    <a key={i} href={getFullUrl(report.file_url)} target="_blank" rel="noreferrer" className="group flex items-center justify-center gap-1 py-2 px-2 border border-green-500 rounded bg-green-50 hover:bg-green-600 hover:text-white transition-all text-sm text-green-700">
                      <FileText size={14} />
                      {i + 1}月 ✓
                    </a>
                  ) : (
                    <button key={i} disabled className="flex items-center justify-center gap-1 py-2 px-2 border border-gray-200 rounded bg-gray-50 text-gray-400 text-sm cursor-not-allowed">
                      <FileText size={14} />
                      {i + 1}月
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        );
      case 'problem-wells':
        return (
           <div className="bg-white rounded shadow-md overflow-hidden border border-gray-200">
             <div className="overflow-x-auto">
               <table className="w-full text-sm text-left text-gray-700">
                 <thead className="bg-red-50 border-b-2 border-red-700 text-red-900">
                   <tr>
                     <th className="p-3 font-bold">序号</th>
                     <th className="p-3 font-bold">井号</th>
                     <th className="p-3 font-bold">区块</th>
                     <th className="p-3 font-bold">日期</th>
                     <th className="p-3 font-bold">原因</th>
                     <th className="p-3 font-bold">液量(t)</th>
                     <th className="p-3 font-bold">油量(t)</th>
                     <th className="p-3 font-bold text-center">正常功图</th>
                     <th className="p-3 font-bold text-center">目前功图</th>
                     <th className="p-3 font-bold">建议措施</th>
                     <th className="p-3 font-bold">预计增油</th>
                   </tr>
                 </thead>
                 <tbody className="divide-y divide-gray-100">
                  {problemWells.map((well, index) => (
                     <tr key={well.id} className="hover:bg-red-50 transition-colors">
                       <td className="p-3 text-center text-gray-500">{index + 1}</td>
                       <td className="p-3 font-bold text-gray-800">{well.wellNo}</td>
                       <td className="p-3">{well.block}</td>
                       <td className="p-3 whitespace-nowrap text-gray-500">{well.date ? well.date.split('T')[0] : ''}</td>
                       <td className="p-3">
                         <span className={`px-2 py-1 rounded text-xs font-medium border
                           ${well.reason === '泵漏' ? 'bg-red-50 text-red-700 border-red-200' : 
                             well.reason === '管漏' ? 'bg-orange-50 text-orange-700 border-orange-200' : 
                             well.reason === '出砂' ? 'bg-yellow-50 text-yellow-700 border-yellow-200' : 'bg-gray-100 text-gray-600'}`}>
                           {well.reason}
                         </span>
                       </td>
                       <td className="p-3">{well.liquid}</td>
                       <td className="p-3 font-medium">{well.oil}</td>
                       <td className="p-3 text-center">
                         {well.normalDynagraph ? (
                           <img src={getFullUrl(well.normalDynagraph)} alt="正常功图" className="w-20 h-12 object-cover mx-auto border border-gray-300 rounded cursor-pointer hover:scale-150 transition-transform" />
                         ) : (
                           <div className="w-20 h-12 bg-gray-100 border border-gray-300 mx-auto flex items-center justify-center text-xs text-gray-400">暂无</div>
                         )}
                       </td>
                       <td className="p-3 text-center">
                         {well.currentDynagraph ? (
                           <img src={getFullUrl(well.currentDynagraph)} alt="目前功图" className="w-20 h-12 object-cover mx-auto border border-gray-300 rounded cursor-pointer hover:scale-150 transition-transform" />
                         ) : (
                           <div className="w-20 h-12 bg-gray-100 border border-gray-300 mx-auto flex items-center justify-center text-xs text-gray-400">暂无</div>
                         )}
                       </td>
                       <td className="p-3 text-blue-700 font-medium underline cursor-pointer">{well.advice}</td>
                       <td className="p-3 font-bold text-red-700">+{well.predictedGain}</td>
                     </tr>
                   ))}
                 </tbody>
               </table>
             </div>
             <div className="p-3 bg-gray-50 border-t border-gray-200 text-right text-xs text-gray-500">
               注：点击建议措施可查看详细施工设计方案
             </div>
           </div>
        );
      case 'production-status':
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {['status1', 'status2', 'status3', 'status4'].map((key) => {
              const chartData = productionStatusCharts[key];
              const displayTitle = chartData?.title || `图表${key.slice(-1)}`;
              return (
                <RectangleChart key={key} title={displayTitle} imageUrl={chartData?.url}>
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={CHART_DATA_1}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
                      <XAxis dataKey="name" hide />
                      <Tooltip />
                      <Line type="monotone" dataKey="value" stroke="#c8102e" strokeWidth={2} dot={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </RectangleChart>
              );
            })}
          </div>
        );
      case 'abcd-classification':
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {['abcd1', 'abcd2', 'abcd3', 'abcd4'].map((key) => {
              const chartData = abcdCharts[key];
              const displayTitle = chartData?.title || `图表${key.slice(-1)}`;
              return (
                <RectangleChart key={key} title={displayTitle} imageUrl={chartData?.url}>
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={CHART_DATA_1}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
                      <XAxis dataKey="name" hide />
                      <Tooltip />
                      <Line type="monotone" dataKey="value" stroke="#c8102e" strokeWidth={2} dot={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </RectangleChart>
              );
            })}
          </div>
        );
      case 'block-measure':
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {['block1', 'block2', 'block3', 'block4', 'block5', 'block6'].map((key) => {
              const chartData = blockMeasureCharts[key];
              const displayTitle = chartData?.title || `图表${key.slice(-1)}`;
              return (
                <RectangleChart key={key} title={displayTitle} imageUrl={chartData?.url}>
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={CHART_DATA_1}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
                      <XAxis dataKey="name" hide />
                      <Tooltip />
                      <Line type="monotone" dataKey="value" stroke="#c8102e" strokeWidth={2} dot={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </RectangleChart>
              );
            })}
          </div>
        );
      case 'monthly-measure':
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {['month1', 'month2', 'month3', 'month4', 'month5', 'month6', 'month7', 'month8', 'month9', 'month10', 'month11', 'month12'].map((key) => {
              const chartData = monthlyMeasureCharts[key];
              const displayTitle = chartData?.title || `${key.replace('month', '')}月`;
              return (
                <RectangleChart key={key} title={displayTitle} imageUrl={chartData?.url}>
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={CHART_DATA_1}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
                      <XAxis dataKey="name" hide />
                      <Tooltip />
                      <Line type="monotone" dataKey="value" stroke="#c8102e" strokeWidth={2} dot={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </RectangleChart>
              );
            })}
          </div>
        );
      case 'measure-forecast':
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {['forecast1', 'forecast2', 'forecast3', 'forecast4'].map((key) => {
              const chartData = measureForecastCharts[key];
              const displayTitle = chartData?.title || `预测图表${key.slice(-1)}`;
              return (
                <RectangleChart key={key} title={displayTitle} imageUrl={chartData?.url}>
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={CHART_DATA_1}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
                      <XAxis dataKey="name" hide />
                      <Tooltip />
                      <Line type="monotone" dataKey="value" stroke="#c8102e" strokeWidth={2} dot={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </RectangleChart>
              );
            })}
          </div>
        );
      case 'zhuchuan-wells':
        return <ZhuchuanWells />;
      case 'comparison-analysis':
        return <ComparisonAnalysis />;
    }
  };

  return (
    <div className="flex flex-col md:flex-row gap-6">
      {/* Sidebar Navigation */}
      <div className="w-full md:w-56 flex-shrink-0">
        <div className="bg-white rounded shadow-sm border border-gray-200 overflow-hidden">
          <div className="bg-red-800 text-white font-bold p-4 text-center text-lg">
            日常跟踪
          </div>
          <div className="flex flex-col p-2 space-y-1 bg-gray-50 min-h-[300px]">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center justify-between w-full text-left px-4 py-3 text-sm font-medium transition-all rounded
                  ${activeTab === tab.id 
                    ? 'bg-red-700 text-white shadow-md' 
                    : 'text-gray-700 hover:bg-white hover:shadow-sm'
                  }
                `}
              >
                <span className="flex items-center gap-2">
                  {tab.icon}
                  {tab.label}
                </span>
                {activeTab === tab.id && <ChevronRight size={16} />}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-grow">
        <div className="bg-white p-4 mb-4 border-l-4 border-yellow-500 shadow-sm rounded-sm flex justify-between items-center">
           <h2 className="text-xl font-bold text-gray-800">{tabs.find(t => t.id === activeTab)?.label}</h2>
           <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">数据实时同步中</span>
        </div>
        {renderContent()}
      </div>
    </div>
  );
};

export default DailyTracking;
