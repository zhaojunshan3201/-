import React from 'react';
import { BarChart3, Database } from 'lucide-react';

export const Header: React.FC = () => {
  return (
    <header className="w-full bg-cnpc-red shadow-lg border-b-4 border-cnpc-yellow text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20 items-center">
          <div className="flex items-center gap-3">
            <div className="bg-white p-2 rounded-full text-cnpc-red">
               <Database className="h-8 w-8" />
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-2xl tracking-wider">中国石油</span>
              <span className="text-xs text-red-100 uppercase tracking-widest opacity-80">Data Analysis System</span>
            </div>
          </div>
          <div className="hidden md:flex items-center space-x-6 text-sm font-medium">
             <span className="flex items-center gap-2 opacity-90 hover:opacity-100 cursor-pointer">
                <BarChart3 className="w-4 h-4" />
                数据看板
             </span>
             <span className="bg-white/10 px-4 py-1.5 rounded-full border border-white/20">
                系统状态: 在线
             </span>
          </div>
        </div>
      </div>
    </header>
  );
};