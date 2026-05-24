
import React from 'react';
import { PhaseInfo } from '../types';

interface Props {
  phaseInfo: PhaseInfo;
}

const InfoSection: React.FC<Props> = ({ phaseInfo }) => {
  return (
    <div className="p-6 bg-slate-800 rounded-xl border border-slate-700 h-full flex flex-col shadow-lg">
      <h3 className="text-2xl font-bold text-blue-400 mb-2">{phaseInfo.title}</h3>
      <p className="text-slate-300 mb-6 italic">{phaseInfo.description}</p>
      
      <div className="space-y-4 flex-grow">
        <h4 className="text-lg font-semibold text-slate-100 flex items-center gap-2">
          <span className="w-2 h-6 bg-blue-500 rounded-full"></span>
          核心机理
        </h4>
        <ul className="space-y-3">
          {phaseInfo.benefits.map((benefit, index) => (
            <li key={index} className="flex items-start gap-3 text-slate-300 leading-relaxed">
              <span className="text-blue-500 font-bold mt-1">✓</span>
              {benefit}
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-8 pt-6 border-t border-slate-700 text-sm text-slate-400">
        注氮气技术不仅能通过增压提高驱油效率，更能在蒸汽吞吐的中后期有效抑制水锥和热量扩散，提高周期产油量。
      </div>
    </div>
  );
};

export default InfoSection;
