import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Users, BarChart3, Activity, AlertCircle, 
  MessageSquare, Download, ChevronRight,
  Calendar as CalendarIcon, Clock, Shield, CloudSun, Wind, Eye
} from 'lucide-react';
import { api, getFullUrl } from '../api';

// Enhanced Card Component
const MenuCard: React.FC<{
  title: string;
  icon: React.ReactNode;
  description?: string;
  onClick: () => void;
  className?: string;
}> = ({ title, icon, description, onClick, className = "" }) => (
  <div 
    onClick={onClick}
    className={`bg-white border-l-4 border-red-700 rounded-sm shadow-sm hover:shadow-xl cursor-pointer transition-all duration-300 p-4 flex items-center justify-between group border-y border-r border-gray-100 ${className}`}
  >
    <div className="flex items-center gap-4">
      <div className="w-12 h-12 bg-red-50 rounded-full flex items-center justify-center text-red-700 group-hover:bg-red-700 group-hover:text-white transition-colors duration-300">
        {icon}
      </div>
      <div>
        <h3 className="text-lg font-bold text-gray-800 group-hover:text-red-700 transition-colors">{title}</h3>
        {description && <p className="text-xs text-gray-500 mt-0.5">{description}</p>}
      </div>
    </div>
    <div className="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center group-hover:bg-red-50 transition-colors">
       <ChevronRight className="text-gray-400 group-hover:text-red-600 transition-colors" size={18} />
    </div>
  </div>
);

// Weather Component
const WeatherWidget: React.FC = () => {
  const [weather, setWeather] = useState<{temp: number, desc: string, wind: number} | null>(null);
  const [loading, setLoading] = useState(true);

  // WMO Weather interpretation codes
  const getWeatherDescription = (code: number) => {
    if (code === 0) return '晴';
    if (code >= 1 && code <= 3) return '多云';
    if (code === 45 || code === 48) return '雾';
    if (code >= 51 && code <= 55) return '毛毛雨';
    if (code >= 61 && code <= 65) return '雨';
    if (code >= 71 && code <= 77) return '雪';
    if (code >= 80 && code <= 82) return '阵雨';
    if (code >= 95) return '雷雨';
    return '多云';
  };

  useEffect(() => {
    // Fetch weather for Panjin, Liaoning (Lat: 41.13, Long: 122.07)
    const fetchWeather = async () => {
      try {
        const res = await fetch('https://api.open-meteo.com/v1/forecast?latitude=41.137&longitude=122.071&current_weather=true&windspeed_unit=ms');
        const data = await res.json();
        if (data.current_weather) {
          setWeather({
            temp: data.current_weather.temperature,
            desc: getWeatherDescription(data.current_weather.weathercode),
            wind: data.current_weather.windspeed
          });
        }
      } catch (error) {
        console.error("Failed to fetch weather data", error);
      } finally {
        setLoading(false);
      }
    };

    fetchWeather();
  }, []);

  return (
    <div className="bg-gradient-to-br from-blue-600 to-blue-800 rounded-sm shadow p-4 text-white relative overflow-hidden">
      {/* Decorative background circle */}
      <div className="absolute -top-6 -right-6 w-24 h-24 bg-white opacity-10 rounded-full"></div>
      
      <div className="flex items-center justify-between border-b border-blue-400/50 pb-2 mb-3">
        <h4 className="font-bold text-sm flex items-center gap-2">
           <CloudSun size={16} /> 油区气象 (盘锦)
        </h4>
        <span className="text-[10px] bg-blue-900/30 px-1.5 py-0.5 rounded border border-blue-400/30">实时</span>
      </div>
      
      {loading ? (
        <div className="animate-pulse flex space-x-4">
          <div className="flex-1 space-y-2 py-1">
            <div className="h-4 bg-blue-400/50 rounded w-3/4"></div>
            <div className="h-8 bg-blue-400/50 rounded"></div>
          </div>
        </div>
      ) : weather ? (
        <div className="flex items-center justify-between">
          <div>
            <span className="text-4xl font-bold tracking-tighter">{Math.round(weather.temp)}°C</span>
            <p className="text-xs opacity-90 mt-1 font-medium">{weather.desc} / {weather.wind}m/s</p>
          </div>
          <div className="text-right text-xs space-y-1">
            <p className="flex items-center justify-end gap-1 opacity-80">
              <Wind size={12}/> 东南风3级
            </p>
            <p className="bg-green-500/80 px-2 py-0.5 rounded inline-block shadow-sm">适宜作业</p>
          </div>
        </div>
      ) : (
        <div className="text-sm opacity-80">暂时无法获取数据</div>
      )}
    </div>
  );
};

// New Mini Calendar Component with Safety Days
const MiniCalendar: React.FC = () => {
  const today = new Date();
  const currentDay = today.getDate();
  const currentMonth = today.getMonth();
  const currentYear = today.getFullYear();
  const [dutyInfo, setDutyInfo] = useState<{ name: string; position: string; shiftTime: string } | null>(null);
  const [currentTime, setCurrentTime] = useState(new Date());
  
  // 计算安全生产天数
  const safeDays = Math.floor((today.getTime() - new Date(currentYear, 0, 1).getTime()) / (1000 * 60 * 60 * 24));

  // 实时时间更新
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    api.getTodayDuty().then(res => {
      setDutyInfo({ name: res.name, position: res.position, shiftTime: res.shiftTime });
    }).catch(() => {
      setDutyInfo({ name: '暂无', position: '', shiftTime: '16:30' });
    });
  }, []);

  // Get days in current month
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  // Get start day of the week (0-6)
  const startDay = new Date(currentYear, currentMonth, 1).getDay();

  const days = [];
  // Add empty slots for previous month
  for (let i = 0; i < startDay; i++) {
    days.push(<div key={`empty-${i}`} className="h-7"></div>);
  }
  // Add days
  for (let i = 1; i <= daysInMonth; i++) {
    const isToday = i === currentDay;
    days.push(
      <div 
        key={i} 
        className={`h-7 flex items-center justify-center text-xs font-medium rounded-full cursor-pointer hover:bg-red-50 transition-colors
          ${isToday ? 'bg-red-700 text-white shadow-md font-bold hover:bg-red-800' : 'text-gray-700'}
        `}
      >
        {i}
      </div>
    );
  }

  return (
    <div className="bg-white rounded-sm shadow border border-gray-200 overflow-hidden">
      {/* Header with Date, Time and Safety Days */}
      <div className="bg-gradient-to-r from-red-800 to-red-700 text-white p-3">
        <div className="flex justify-between items-center">
          <div>
            <h3 className="text-3xl font-bold leading-none">{currentDay}</h3>
            <p className="text-xs text-red-200 mt-1">{today.toLocaleDateString('zh-CN', { weekday: 'long' })}</p>
          </div>
          {/* 实时时间显示 */}
          <div className="text-center">
            <p className="text-3xl font-bold tracking-wider">
              {currentTime.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}
            </p>
            <p className="text-xs text-red-200">{currentTime.getSeconds().toString().padStart(2, '0')} 秒</p>
          </div>
          <div className="text-right">
            <p className="text-sm font-medium">{today.toLocaleDateString('zh-CN', { year: 'numeric', month: 'long' })}</p>
            <div className="flex items-center justify-end gap-1 text-xs text-yellow-400 mt-1">
               <CalendarIcon size={12} />
               <span>工作日程</span>
            </div>
          </div>
        </div>
      </div>
      
      {/* Safety Days Banner */}
      <div className="bg-gradient-to-r from-green-600 to-green-500 px-3 py-2 text-white">
        <div className="flex items-center justify-center gap-2">
          <Shield size={16} className="text-green-200" />
          <span className="text-sm">已安全生产</span>
          <span className="text-2xl font-bold">{safeDays}</span>
          <span className="text-sm">天</span>
          <span className="text-xs opacity-80">({currentYear}年度)</span>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="p-3">
        <div className="grid grid-cols-7 gap-1 text-center mb-1">
          {['日', '一', '二', '三', '四', '五', '六'].map(d => (
            <div key={d} className="text-xs text-gray-400 font-bold">{d}</div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1">
          {days}
        </div>
      </div>

      {/* Duty Info Footer */}
      <div className="bg-gray-50 p-3 border-t border-gray-200 text-xs">
        <div className="flex items-center justify-between mb-2">
           <span className="text-gray-500 flex items-center gap-1"><Shield size={12}/> 今日值班:</span>
           <span className="font-bold text-gray-800">{dutyInfo ? `${dutyInfo.name}${dutyInfo.position ? ` (${dutyInfo.position})` : ''}` : '加载中...'}</span>
        </div>
        <div className="flex items-center justify-between">
           <span className="text-gray-500 flex items-center gap-1"><Clock size={12}/> 交接班:</span>
           <span className="font-bold text-gray-800">{dutyInfo?.shiftTime || '16:30'}</span>
        </div>
      </div>
    </div>
  );
};

const Home: React.FC = () => {
  const navigate = useNavigate();
  const [reports, setReports] = useState<{ id: number; title: string; file_url: string }[]>([]);
  const [newsList, setNewsList] = useState<any[]>([]);
  const [currentNewsIndex, setCurrentNewsIndex] = useState(0);
  const [situations, setSituations] = useState<any[]>([]);

  // 根据category返回对应的颜色样式
  const getCategoryStyle = (category: string) => {
    const styles: Record<string, { bg: string; text: string; hover: string }> = {
      '安全预警': { bg: 'bg-red-100', text: 'text-red-700', hover: 'hover:bg-red-50' },
      '会议通知': { bg: 'bg-yellow-100', text: 'text-yellow-700', hover: 'hover:bg-yellow-50' },
      '生产动态': { bg: 'bg-blue-100', text: 'text-blue-700', hover: 'hover:bg-blue-50' },
      '对比分析': { bg: 'bg-purple-100', text: 'text-purple-700', hover: 'hover:bg-purple-50' },
      '降低稀油': { bg: 'bg-green-100', text: 'text-green-700', hover: 'hover:bg-green-50' },
      '含水化验': { bg: 'bg-cyan-100', text: 'text-cyan-700', hover: 'hover:bg-cyan-50' },
      '措施运行': { bg: 'bg-indigo-100', text: 'text-indigo-700', hover: 'hover:bg-indigo-50' },
      '设备维护': { bg: 'bg-orange-100', text: 'text-orange-700', hover: 'hover:bg-orange-50' },
      '人员调配': { bg: 'bg-pink-100', text: 'text-pink-700', hover: 'hover:bg-pink-50' },
      '其他': { bg: 'bg-gray-100', text: 'text-gray-700', hover: 'hover:bg-gray-50' },
    };
    return styles[category] || { bg: 'bg-gray-100', text: 'text-gray-700', hover: 'hover:bg-gray-50' };
  };

  // 格式化日期显示
  const formatDate = (dateStr: string) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    
    if (date.toDateString() === today.toDateString()) {
      return date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
    } else if (date.toDateString() === yesterday.toDateString()) {
      return '昨天';
    } else {
      return date.toLocaleDateString('zh-CN', { month: '2-digit', day: '2-digit' });
    }
  };

  useEffect(() => {
    api.reports().then((res) => {
      setReports(res.items.map((r: any) => ({ id: r.id, title: r.title, file_url: r.file_url })));
    }).catch(() => {
      setReports([]);
    });
    
    api.getNews().then(res => {
      if (res.items && res.items.length > 0) {
        setNewsList(res.items.slice(0, 5));
      }
    }).catch(() => {});

    // 获取重点督办数据
    api.situations().then(res => {
      if (res.items && res.items.length > 0) {
        setSituations(res.items.slice(0, 5)); // 取前5条
      }
    }).catch(() => {
      setSituations([]);
    });
  }, []);

  // 新闻轮播
  useEffect(() => {
    if (newsList.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentNewsIndex(prev => (prev + 1) % newsList.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [newsList.length]);

  const currentNews = newsList[currentNewsIndex];

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-6 pb-8">
      
      {/* Left Column - Quick Actions (3 cols) */}
      <div className="md:col-span-3 flex flex-col gap-4">
        <div className="bg-gradient-to-r from-red-800 to-red-700 p-4 shadow-sm rounded-sm text-white mb-2 relative overflow-hidden">
           <div className="relative z-10">
              <h3 className="font-bold text-lg mb-1">快捷工作台</h3>
              <p className="text-xs text-red-100 opacity-80">Quick Access</p>
           </div>
           <Activity className="absolute right-[-10px] bottom-[-10px] text-red-900 opacity-30" size={80} />
        </div>
        
        <MenuCard 
          title="班组介绍" 
          description="团队架构 / 成员风采"
          icon={<Users size={24} />} 
          onClick={() => navigate('/team')}
        />
        <MenuCard 
          title="生产指标" 
          description="产量 / 能耗 / 注水"
          icon={<BarChart3 size={24} />} 
          onClick={() => navigate('/production')}
        />
        <MenuCard 
          title="日常跟踪" 
          description="单井动态 / 措施井"
          icon={<Activity size={24} />} 
          onClick={() => navigate('/daily')}
        />
         <MenuCard 
          title="技术论坛" 
          description="经验分享 / 技术问答"
          icon={<MessageSquare size={24} />} 
          onClick={() => navigate('/forum')}
        />
        <MenuCard 
          title="稠油视界" 
          description="视频学习 / 技术展示"
          icon={<Eye size={24} />} 
          onClick={() => navigate('/heavy-oil-vision')}
        />
        
        {/* Weather Widget Moved Here */}
        <WeatherWidget />
      </div>

      {/* Center Column - Information Flow (6 cols) */}
      <div className="md:col-span-6 flex flex-col gap-6">
        {/* Hero Carousel */}
        <div className="relative bg-black rounded-sm shadow-md overflow-hidden group h-[320px]">
           <img src={getFullUrl(currentNews?.image_url) || "https://picsum.photos/800/600?random=4"} alt="Site Work" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105 opacity-90" />
           <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent flex flex-col justify-end p-6">
              <div className="flex items-center gap-2 mb-3">
                 <span className="bg-red-600 text-white text-xs font-bold px-2 py-0.5 rounded shadow-sm">新闻头条</span>
                 <span className="text-gray-300 text-xs">{currentNews?.publish_date ? currentNews.publish_date.split('T')[0] : '2024-05-23'}</span>
              </div>
              <h2 className="text-2xl font-bold text-white mb-2 leading-tight drop-shadow-md cursor-pointer hover:text-red-300" onClick={() => currentNews?.id && navigate(`/news/${currentNews.id}`)}>{currentNews?.title || '作业三区标准化现场建设推进会顺利召开'}</h2>
              <p className="text-gray-300 text-sm line-clamp-2">{currentNews?.summary || '为全面提升基础管理水平，夯实安全生产根基，三区组织召开了标准化现场建设现场推进会，厂领导莅临指导...'}</p>
           </div>
           {/* 轮播指示器 */}
           {newsList.length > 1 && (
             <div className="absolute bottom-2 right-4 flex gap-1">
               {newsList.map((_, idx) => (
                 <button key={idx} onClick={() => setCurrentNewsIndex(idx)} className={`w-2 h-2 rounded-full transition-all ${idx === currentNewsIndex ? 'bg-red-500 w-4' : 'bg-white/50'}`} />
               ))}
             </div>
           )}
        </div>

        {/* Key Situations / Alerts */}
        <div className="bg-white rounded-sm shadow-sm border border-gray-200 overflow-hidden">
           <div className="bg-gray-50 px-4 py-3 border-b border-gray-200 flex items-center justify-between">
             <h3 className="font-bold text-gray-800 flex items-center gap-2 border-l-4 border-yellow-500 pl-2 text-sm">
               <AlertCircle size={16} className="text-yellow-600" /> 
               今日重点督办
             </h3>
             <button onClick={() => navigate('/situations')} className="text-xs text-blue-600 hover:text-blue-800 hover:underline">更多 &raquo;</button>
           </div>
           <div className="divide-y divide-gray-100">
             {situations.length > 0 ? situations.map((item) => {
               const style = getCategoryStyle(item.category);
               const getStatusStyle = (status: string) => {
                 const statusStyles: Record<string, string> = {
                   '进行时': 'bg-blue-100 text-blue-700',
                   '完成': 'bg-green-100 text-green-700',
                   '未完成': 'bg-red-100 text-red-700',
                   '暂停': 'bg-gray-100 text-gray-600',
                   '延期': 'bg-orange-100 text-orange-700',
                 };
                 return statusStyles[status] || 'bg-gray-100 text-gray-600';
               };
               return (
                 <div key={item.id} className={`p-4 ${style.hover} transition-colors cursor-pointer group`} onClick={() => navigate('/situations')}>
                    <div className="flex justify-between items-start mb-2">
                       <div className="flex items-center gap-2">
                         <span className={`${style.bg} ${style.text} text-xs px-2 py-0.5 rounded font-bold`}>{item.category}</span>
                         {item.status && (
                           <span className={`${getStatusStyle(item.status)} text-xs px-2 py-0.5 rounded font-medium`}>{item.status}</span>
                         )}
                       </div>
                       <span className="text-xs text-gray-400">{formatDate(item.date)}</span>
                    </div>
                    <div className="flex items-center gap-3 text-sm">
                      <span className="text-gray-800 font-semibold truncate max-w-[120px]" title={item.name}>{item.name}</span>
                      {item.details && (
                        <span className="text-gray-500 truncate flex-1" title={item.details}>{item.details}</span>
                      )}
                      {item.publisher && (
                        <span className="text-gray-500 whitespace-nowrap">【{item.publisher}】</span>
                      )}
                    </div>
                 </div>
               );
             }) : (
               <div className="p-6 text-center text-gray-400 text-sm">
                 暂无重点督办事项
               </div>
             )}
           </div>
        </div>
      </div>

      {/* Right Column - Calendar & Resources (3 cols) */}
      <div className="md:col-span-3 flex flex-col gap-6">
         {/* Calendar Widget */}
         <MiniCalendar />

         {/* Downloads Section */}
         <div className="bg-white shadow-sm rounded-sm border border-gray-200 overflow-hidden">
            <div className="bg-gray-50 px-4 py-3 border-b border-gray-200">
              <h4 className="font-bold text-gray-800 text-sm border-l-4 border-red-700 pl-2">常用资料下载</h4>
            </div>
            <div className="p-2">
               {reports.map((r, idx) => (
                 <a
                   key={r.id || idx}
                   href={getFullUrl(r.file_url)}
                   download={r.title}
                   target="_blank"
                   rel="noreferrer"
                   className="w-full flex items-center justify-between p-3 bg-white hover:bg-gray-50 rounded border border-transparent hover:border-gray-200 transition-all text-sm group"
                 >
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded transition-colors ${
                        idx % 3 === 0 ? 'bg-green-100 text-green-700 group-hover:bg-green-600 group-hover:text-white' :
                        idx % 3 === 1 ? 'bg-blue-100 text-blue-700 group-hover:bg-blue-600 group-hover:text-white' :
                        'bg-red-100 text-red-700 group-hover:bg-red-600 group-hover:text-white'
                      }`}>
                        <Download size={16}/> 
                      </div>
                      <span className="text-gray-700">{r.title}</span>
                    </div>
                 </a>
               ))}
            </div>
         </div>
         
         {/* Weather Placeholder removed from here */}
      </div>
    </div>
  );
};

export default Home;
