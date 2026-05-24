
import React, { useState, useMemo } from 'react';
import { Member, AttendanceRecord, LeaveRecord, WellDutyRecord, AttendanceStatus } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface DashboardViewProps {
  members: Member[];
  attendances: AttendanceRecord[];
  leaves: LeaveRecord[];
  wellDuties: WellDutyRecord[];
}

const DashboardView: React.FC<DashboardViewProps> = ({ members, attendances, leaves, wellDuties }) => {
  const [selectedMonth, setSelectedMonth] = useState(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  });

  const [viewYear, viewMonth] = useMemo(() => {
    const [y, m] = selectedMonth.split('-').map(Number);
    return [y, m - 1];
  }, [selectedMonth]);

  const today = new Date().toISOString().split('T')[0];

  // 过滤出选中月份的数据
  const filteredLeaves = useMemo(() => leaves.filter(l => {
    const d = new Date(l.date);
    return d.getFullYear() === viewYear && d.getMonth() === viewMonth;
  }), [leaves, viewYear, viewMonth]);

  const filteredWellDuties = useMemo(() => wellDuties.filter(wd => {
    const d = new Date(wd.date);
    return d.getFullYear() === viewYear && d.getMonth() === viewMonth;
  }), [wellDuties, viewYear, viewMonth]);

  const todayAttendance = useMemo(() => {
    const daily = attendances.filter(a => a.date === today);
    return {
      present: daily.filter(d => d.status === AttendanceStatus.PRESENT).length,
      absent: daily.filter(d => d.status === AttendanceStatus.ABSENT).length,
      total: members.length
    };
  }, [attendances, today, members]);

  const wellDutyChartData = useMemo(() => {
    return members.map(m => ({
      name: m.name,
      count: filteredWellDuties.filter(wd => wd.memberId === m.id).length
    }));
  }, [members, filteredWellDuties]);

  const leaveChartData = useMemo(() => {
    return members.map(m => {
      const total = filteredLeaves.filter(l => l.memberId === m.id).reduce((sum, l) => sum + l.duration, 0);
      return { name: m.name, days: total };
    });
  }, [members, filteredLeaves]);

  return (
    <div className="space-y-10 animate-fadeIn">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="space-y-1">
          <h2 className="text-4xl font-black text-slate-900 tracking-tight">管理运行概览</h2>
          <p className="text-slate-500 font-bold flex items-center gap-2">
            <i className="fas fa-map-marker-alt text-[#E60012]"></i>
            采油作业三区 · 措施作业班 · <span className="text-slate-900">{selectedMonth}</span>
          </p>
        </div>
        <div className="flex items-center gap-4">
          <div className="bg-white p-2 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-3">
             <i className="fas fa-filter text-slate-400 ml-2"></i>
             <input 
               type="month" 
               value={selectedMonth} 
               onChange={(e) => setSelectedMonth(e.target.value)}
               className="outline-none font-black text-slate-700 bg-transparent pr-2"
             />
          </div>
          <div className="hidden lg:flex px-6 py-3 bg-white rounded-3xl border border-slate-200/60 shadow-sm items-center gap-3">
            <div className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse"></div>
            <span className="text-xs font-black text-slate-700">实时运行中</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {[
          { 
            label: '今日班前会', 
            val: todayAttendance.present, 
            sub: `/ ${todayAttendance.total} 人`, 
            icon: 'fa-users-check', 
            color: '#E60012', 
            bg: 'bg-red-50' 
          },
          { 
            label: `${viewMonth + 1}月请假累计`, 
            val: filteredLeaves.reduce((sum, l) => sum + l.duration, 0), 
            sub: '天', 
            icon: 'fa-umbrella-beach', 
            color: '#F97316', 
            bg: 'bg-orange-50' 
          },
          { 
            label: `${viewMonth + 1}月上井总计`, 
            val: filteredWellDuties.length, 
            sub: '次', 
            icon: 'fa-oil-well', 
            color: '#0284C7', 
            bg: 'bg-sky-50' 
          },
          { 
            label: '合规评价得分', 
            val: 98.5, 
            sub: '分', 
            icon: 'fa-award', 
            color: '#059669', 
            bg: 'bg-emerald-50' 
          }
        ].map((card, i) => (
          <div key={i} className="bg-white p-8 rounded-[40px] border border-slate-200/60 shadow-sm hover-lift group">
            <div className="flex justify-between items-start mb-8">
              <div className={`w-16 h-16 ${card.bg} rounded-[24px] flex items-center justify-center transition-all duration-300 group-hover:scale-110`}>
                <i className={`fas ${card.icon} text-2xl`} style={{ color: card.color }}></i>
              </div>
              <div className="p-2 bg-slate-50 rounded-xl">
                 <i className="fas fa-chart-line text-emerald-500 text-xs"></i>
              </div>
            </div>
            <p className="text-slate-400 text-[11px] font-black uppercase tracking-[0.2em]">{card.label}</p>
            <div className="flex items-baseline gap-2 mt-2">
              <h4 className="text-4xl font-black text-slate-900 tracking-tighter">{card.val}</h4>
              <p className="text-slate-400 font-bold text-xs">{card.sub}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        <div className="bg-white p-10 rounded-[48px] border border-slate-200/60 shadow-sm">
          <div className="flex items-center justify-between mb-10">
            <h3 className="text-xl font-black text-slate-800 flex items-center gap-4">
              <span className="w-2.5 h-8 bg-[#E60012] rounded-full shadow-lg shadow-red-500/20"></span>
              {viewMonth + 1}月上井负荷
            </h3>
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest bg-slate-50 px-4 py-2 rounded-full">{viewYear}年度</span>
          </div>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={wellDutyChartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748B', fontSize: 12, fontWeight: '900'}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94A3B8', fontSize: 11, fontWeight: '700'}} />
                <Tooltip 
                  cursor={{fill: '#F8FAFC'}}
                  contentStyle={{borderRadius: '24px', border: 'none', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.15)', padding: '16px'}}
                />
                <Bar dataKey="count" radius={[14, 14, 14, 14]} barSize={36}>
                  {wellDutyChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={index % 2 === 0 ? '#E60012' : '#FDCF00'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-10 rounded-[48px] border border-slate-200/60 shadow-sm">
          <div className="flex items-center justify-between mb-10">
            <h3 className="text-xl font-black text-slate-800 flex items-center gap-4">
              <span className="w-2.5 h-8 bg-orange-500 rounded-full shadow-lg shadow-orange-500/20"></span>
              {viewMonth + 1}月休假平衡
            </h3>
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest bg-slate-50 px-4 py-2 rounded-full">{viewYear}年度</span>
          </div>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={leaveChartData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#F1F5F9" />
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{fill: '#475569', fontSize: 13, fontWeight: '900'}} width={80} />
                <Tooltip 
                  cursor={{fill: '#F8FAFC'}}
                  contentStyle={{borderRadius: '24px', border: 'none', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.15)', padding: '16px'}}
                />
                <Bar dataKey="days" fill="#F97316" radius={[14, 14, 14, 14]} barSize={28} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardView;
