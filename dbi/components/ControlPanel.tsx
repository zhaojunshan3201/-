import React from 'react';
import { ComparisonConfig } from '../types';

interface Props {
  config: ComparisonConfig;
  setConfig: React.Dispatch<React.SetStateAction<ComparisonConfig>>;
  onRefresh: () => void;
  onCompare: () => void;
  onClear: () => void;
  onExport: () => void;
  allStations: string[];
}

const ControlPanel: React.FC<Props> = ({ config, setConfig, onRefresh, onCompare, onClear, onExport, allStations }) => {
  
  const toInputFormat = (dateStr: string) => {
    return dateStr.replace(/\//g, '-');
  };

  const fromInputFormat = (dateStr: string) => {
    return dateStr.replace(/-/g, '/');
  };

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

  return (
    <div className="bg-white rounded shadow-md border-t-4 border-red-600 mb-6 overflow-hidden">
      <div className="bg-gray-50 px-6 py-3 border-b border-gray-200 flex justify-between items-center">
        <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
          <span className="w-1.5 h-6 bg-red-600 inline-block rounded-sm"></span>
          控制面板
        </h2>
        <div className="flex gap-2">
           <button onClick={onRefresh} className="text-xs bg-white border border-gray-300 hover:bg-gray-50 text-gray-600 px-3 py-1.5 rounded-sm transition-all">
            加载示例
          </button>
          <button onClick={onClear} className="text-xs bg-white border border-red-200 hover:bg-red-50 text-red-600 px-3 py-1.5 rounded-sm transition-all">
            清空数据
          </button>
        </div>
      </div>
      
      <div className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
          {/* Phase A */}
          <div className="relative">
            <div className="relative bg-white border border-gray-200 rounded p-5 shadow-sm hover:border-red-300 transition-colors">
              <div className="flex items-center gap-2 mb-4 border-b border-gray-100 pb-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-700">A</span>
                <h3 className="font-bold text-gray-700">基准阶段</h3>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-4 items-center">
                <div className="w-full">
                  <label className="block text-xs font-bold text-gray-500 mb-1.5 ml-1">开始日期</label>
                  <div className="relative">
                    <input 
                      type="date" 
                      name="startA"
                      value={toInputFormat(config.startA)}
                      onChange={handleDateChange}
                      className="block w-full rounded border-gray-300 shadow-sm focus:border-red-500 focus:ring-red-500 sm:text-sm pl-3 pr-2 py-2 border bg-gray-50 hover:bg-white transition-colors cursor-pointer"
                    />
                  </div>
                </div>
                <div className="text-gray-300 hidden sm:block pt-5">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M12.293 5.293a1 1 0 011.414 0l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-2.293-2.293a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="w-full">
                  <label className="block text-xs font-bold text-gray-500 mb-1.5 ml-1">结束日期</label>
                  <div className="relative">
                    <input 
                      type="date" 
                      name="endA"
                      value={toInputFormat(config.endA)}
                      onChange={handleDateChange}
                      className="block w-full rounded border-gray-300 shadow-sm focus:border-red-500 focus:ring-red-500 sm:text-sm pl-3 pr-2 py-2 border bg-gray-50 hover:bg-white transition-colors cursor-pointer"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Phase B */}
          <div className="relative">
            <div className="relative bg-white border border-gray-200 rounded p-5 shadow-sm hover:border-green-300 transition-colors">
              <div className="flex items-center gap-2 mb-4 border-b border-gray-100 pb-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-green-100 text-xs font-bold text-green-700">B</span>
                <h3 className="font-bold text-gray-700">对比阶段</h3>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-4 items-center">
                <div className="w-full">
                  <label className="block text-xs font-bold text-gray-500 mb-1.5 ml-1">开始日期</label>
                  <div className="relative">
                    <input 
                      type="date" 
                      name="startB"
                      value={toInputFormat(config.startB)}
                      onChange={handleDateChange}
                      className="block w-full rounded border-gray-300 shadow-sm focus:border-red-500 focus:ring-red-500 sm:text-sm pl-3 pr-2 py-2 border bg-gray-50 hover:bg-white transition-colors cursor-pointer"
                    />
                  </div>
                </div>
                <div className="text-gray-300 hidden sm:block pt-5">
                   <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M12.293 5.293a1 1 0 011.414 0l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-2.293-2.293a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="w-full">
                  <label className="block text-xs font-bold text-gray-500 mb-1.5 ml-1">结束日期</label>
                  <div className="relative">
                    <input 
                      type="date" 
                      name="endB"
                      value={toInputFormat(config.endB)}
                      onChange={handleDateChange}
                      className="block w-full rounded border-gray-300 shadow-sm focus:border-red-500 focus:ring-red-500 sm:text-sm pl-3 pr-2 py-2 border bg-gray-50 hover:bg-white transition-colors cursor-pointer"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col md:flex-row gap-6 items-end justify-between">
          <div className="flex-1 w-full">
            <label className="block text-sm font-bold text-gray-700 mb-2">计量站筛选 <span className="text-gray-400 font-normal text-xs ml-2">(点击选择)</span></label>
            <div className="bg-gray-50 rounded p-3 border border-gray-200 min-h-[50px] flex flex-wrap gap-2 items-center">
              {allStations.length === 0 && <span className="text-xs text-gray-400 italic">请先上传数据以获取站点列表</span>}
              {allStations.map(station => (
                <button
                  key={station}
                  onClick={() => handleStationToggle(station)}
                  className={`px-3 py-1.5 rounded text-xs font-bold transition-all shadow-sm ${
                    config.selectedStations.includes(station)
                      ? 'bg-red-600 text-white shadow-md'
                      : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-100 hover:text-red-700'
                  }`}
                >
                  {station}
                </button>
              ))}
              {allStations.length > 0 && config.selectedStations.length > 0 && (
                <button 
                  onClick={() => setConfig(p => ({...p, selectedStations: []}))} 
                  className="ml-auto text-xs text-gray-500 hover:text-red-600 underline decoration-dotted transition-colors"
                >
                  清除已选
                </button>
              )}
            </div>
          </div>

          <div className="flex gap-3 w-full md:w-auto">
             <button 
              onClick={onExport} 
              className="flex-1 md:flex-none items-center justify-center gap-2 bg-white hover:bg-gray-50 text-red-700 border border-red-200 px-5 py-2.5 rounded text-sm font-bold shadow-sm transition-all"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              导出结果
            </button>
            <button 
              onClick={onCompare} 
              className="flex-1 md:flex-none items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white px-8 py-2.5 rounded text-sm font-bold shadow-md shadow-red-200 transition-all transform active:scale-95"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
              执行对比分析
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ControlPanel;