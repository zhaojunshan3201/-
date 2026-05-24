
import React from 'react';
import { ZoneData } from '../types';
import { Thermometer, Zap, Info } from 'lucide-react';

interface Props {
  zone: ZoneData;
  isActive: boolean;
}

const ZoneCard: React.FC<Props> = ({ zone, isActive }) => {
  return (
    <div 
      className={`group relative p-6 rounded-sm transition-all duration-500 border-l-4 h-full flex flex-col ${
        isActive 
          ? 'bg-[#1a1a1a] border-[#E60012] shadow-2xl scale-[1.02] z-10' 
          : 'bg-[#111] border-transparent opacity-60 hover:opacity-100 hover:bg-[#1a1a1a] hover:border-[#333]'
      }`}
    >
      {/* Tooltip Overlay */}
      <div className="absolute inset-0 z-20 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300">
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-4 w-80 p-5 bg-[#222] border border-[#333] rounded-sm shadow-2xl backdrop-blur-xl">
          <div className="flex items-center gap-3 mb-3 border-b border-white/10 pb-3">
            <Info size={16} className="text-[#E60012]" />
            <span className="text-xs font-black uppercase tracking-widest text-[#FFD100]">专业技术参数详情</span>
          </div>
          <div className="space-y-4">
            <div>
              <p className="text-[10px] text-gray-500 uppercase font-black mb-1.5">物理特性描述</p>
              <p className="text-xs text-gray-300 leading-relaxed font-medium">{zone.description}</p>
            </div>
            <div>
              <p className="text-[10px] text-gray-500 uppercase font-black mb-1.5">关键化学/动力学过程</p>
              <p className="text-xs text-[#FFD100] font-bold">"{zone.chemicalProcess}"</p>
            </div>
          </div>
          <div className="absolute top-full left-1/2 -translate-x-1/2 w-4 h-4 bg-[#222] border-b border-r border-[#333] rotate-45 -mt-2"></div>
        </div>
      </div>

      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-4">
          <div 
            className={`w-4 h-4 rounded-full ${isActive ? 'ring-4 ring-[#E60012]/30' : ''}`} 
            style={{ backgroundColor: zone.color }} 
          />
          <h4 className={`text-base font-black transition-colors duration-300 ${isActive ? 'text-[#FFD100]' : 'text-white'}`}>
            {zone.name}
          </h4>
        </div>
        <Info size={16} className={`transition-opacity duration-300 ${isActive ? 'opacity-100 text-[#E60012]' : 'opacity-20 text-gray-500'}`} />
      </div>
      
      <p className={`text-sm mb-6 leading-relaxed transition-colors duration-300 flex-grow font-medium ${isActive ? 'text-gray-200' : 'text-gray-500'}`}>
        {zone.description}
      </p>
      
      <div className="grid grid-cols-2 gap-3 mt-auto">
        <div className={`flex items-center gap-3 text-xs p-3 rounded-sm transition-colors duration-300 font-bold ${
          isActive ? 'text-[#FFD100] bg-black/40' : 'text-gray-500 bg-white/5'
        }`}>
          <Thermometer size={16} />
          <span>{zone.temperature}</span>
        </div>
        <div className={`flex items-center gap-3 text-xs p-3 rounded-sm transition-colors duration-300 font-bold ${
          isActive ? 'text-[#E60012] bg-black/40' : 'text-gray-500 bg-white/5'
        }`}>
          <Zap size={16} />
          <span className="truncate">{zone.chemicalProcess}</span>
        </div>
      </div>
    </div>
  );
};

export default ZoneCard;
