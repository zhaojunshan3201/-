import React from 'react';
import { ZoneData } from './types';
import { Thermometer, Zap, Info } from 'lucide-react';

interface Props {
  zone: ZoneData;
  isActive: boolean;
}

const FireFloodZoneCard: React.FC<Props> = ({ zone, isActive }) => {
  return (
    <div 
      className={`group relative p-4 rounded-lg transition-all duration-300 border h-full flex flex-col ${
        isActive 
          ? 'bg-red-50 border-red-300 shadow-md' 
          : 'bg-white border-gray-200 hover:border-gray-300 hover:shadow-sm'
      }`}
    >
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <div 
            className={`w-3 h-3 rounded-full ${isActive ? 'ring-2 ring-red-300' : ''}`} 
            style={{ backgroundColor: zone.color }} 
          />
          <h4 className={`text-sm font-bold transition-colors duration-300 ${isActive ? 'text-red-700' : 'text-gray-800'}`}>
            {zone.name}
          </h4>
        </div>
        <Info size={14} className={`transition-opacity duration-300 ${isActive ? 'opacity-100 text-red-600' : 'opacity-30 text-gray-400'}`} />
      </div>
      
      <p className={`text-xs mb-3 leading-relaxed transition-colors duration-300 flex-grow ${isActive ? 'text-gray-700' : 'text-gray-500'}`}>
        {zone.description}
      </p>
      
      <div className="grid grid-cols-2 gap-2 mt-auto">
        <div className={`flex items-center gap-1.5 text-[10px] p-2 rounded transition-colors duration-300 font-medium ${
          isActive ? 'text-yellow-700 bg-yellow-50 border border-yellow-200' : 'text-gray-500 bg-gray-50 border border-gray-100'
        }`}>
          <Thermometer size={12} />
          <span>{zone.temperature}</span>
        </div>
        <div className={`flex items-center gap-1.5 text-[10px] p-2 rounded transition-colors duration-300 font-medium ${
          isActive ? 'text-red-700 bg-red-50 border border-red-200' : 'text-gray-500 bg-gray-50 border border-gray-100'
        }`}>
          <Zap size={12} />
          <span className="truncate">{zone.chemicalProcess}</span>
        </div>
      </div>
    </div>
  );
};

export default FireFloodZoneCard;
