import React, { useState, useMemo } from 'react';
import { Member, AttendanceRecord, LeaveRecord, WellDutyRecord, AttendanceStatus } from '../types';
import { normalizeDate, formatDate } from '../utils/dateUtils';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Users, Calendar, Briefcase, Award, AlertCircle } from 'lucide-react';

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

  const today = formatDate(new Date());

  const filteredLeaves = useMemo(() => leaves.filter(l => {
    const d = new Date(l.date);
    return d.getFullYear() === viewYear && d.getMonth() === viewMonth;
  }), [leaves, viewYear, viewMonth]);

  const filteredWellDuties = useMemo(() => wellDuties.filter(wd => {
    const d = new Date(wd.date);
    return d.getFullYear() === viewYear && d.getMonth() === viewMonth;
  }), [wellDuties, viewYear, viewMonth]);

  const todayAttendance = useMemo(() => {
    const daily = attendances.filter(a => normalizeDate(a.date) === today);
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
      const total = filteredLeaves.filter(l => l.memberId === m.id).reduce((sum, l) => sum + Number(l.duration), 0);
      return { name: m.name, days: total };
    });
  }, [members, filteredLeaves]);

  // 计算本月请假总天数
  const monthlyLeaveDays = useMemo(() => {
    return filteredLeaves.reduce((sum, l) => sum + Number(l.duration), 0);
  }, [filteredLeaves]);

  // 计算合规评价得分（基于出勤率和上井完成情况）
  const complianceScore = useMemo(() => {
    if (members.length === 0) return 100;
    // 基础分100分
    let score = 100;
    // 每天请假扣1分（最多扣10分）
    score -= Math.min(monthlyLeaveDays * 1, 10);
    // 如果有上井记录，加分（最多加5分）
    const wellDutyBonus = Math.min(filteredWellDuties.length * 0.5, 5);
    score += wellDutyBonus;
    return Math.round(score * 10) / 10;
  }, [members, monthlyLeaveDays, filteredWellDuties]);

  const cards = [
    { label: '今日班前会', val: todayAttendance.present, sub: `/ ${todayAttendance.total} 人`, icon: Users, color: 'bg-red-50 text-red-700' },
    { label: `${viewMonth + 1}月请假累计`, val: monthlyLeaveDays, sub: '天', icon: Calendar, color: 'bg-orange-50 text-orange-700' },
    { label: `${viewMonth + 1}月上井总计`, val: filteredWellDuties.length, sub: '次', icon: Briefcase, color: 'bg-blue-50 text-blue-700' },
    { label: '合规评价得分', val: complianceScore, sub: '分', icon: Award, color: 'bg-green-50 text-green-700' }
  ];

  // 如果没有成员数据，显示空状态提示
  if (members.length === 0) {
    return (
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">管理运行概览</h2>
            <p className="text-gray-500 text-sm">采油作业三区 · 措施作业班</p>
          </div>
        </div>
        <div className="bg-white p-12 rounded-lg border border-gray-200 shadow-sm text-center">
          <div className="w-16 h-16 mx-auto mb-4 bg-yellow-50 rounded-full flex items-center justify-center">
            <AlertCircle size={32} className="text-yellow-500" />
          </div>
          <h3 className="text-lg font-bold text-gray-600 mb-2">暂无数据</h3>
          <p className="text-gray-400 text-sm">请先在"班组人员"模块添加班组成员，然后录入考勤数据</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">管理运行概览</h2>
          <p className="text-gray-500 text-sm">采油作业三区 · 措施作业班 · {selectedMonth}</p>
        </div>
        <div className="flex items-center gap-3">
          <input 
            type="month" 
            value={selectedMonth} 
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium outline-none focus:border-red-500"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((card, i) => {
          const Icon = card.icon;
          return (
            <div key={i} className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex justify-between items-start mb-4">
                <div className={`w-12 h-12 ${card.color} rounded-xl flex items-center justify-center`}>
                  <Icon size={24} />
                </div>
              </div>
              <p className="text-gray-500 text-xs font-medium uppercase tracking-wide">{card.label}</p>
              <div className="flex items-baseline gap-2 mt-1">
                <h4 className="text-3xl font-bold text-gray-800">{card.val}</h4>
                <p className="text-gray-400 text-sm">{card.sub}</p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
              <span className="w-1 h-6 bg-red-700 rounded-full"></span>
              {viewMonth + 1}月上井负荷
            </h3>
            <span className="text-xs text-gray-400">{viewYear}年度</span>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={wellDutyChartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#666', fontSize: 12}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#999', fontSize: 11}} />
                <Tooltip 
                  cursor={{fill: '#f8f8f8'}}
                  contentStyle={{borderRadius: '8px', border: '1px solid #eee', boxShadow: '0 4px 12px rgba(0,0,0,0.1)'}}
                />
                <Bar dataKey="count" radius={[4, 4, 0, 0]} barSize={32}>
                  {wellDutyChartData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={index % 2 === 0 ? '#B91C1C' : '#FBBF24'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
              <span className="w-1 h-6 bg-orange-500 rounded-full"></span>
              {viewMonth + 1}月休假平衡
            </h3>
            <span className="text-xs text-gray-400">{viewYear}年度</span>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={leaveChartData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f0f0f0" />
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{fill: '#666', fontSize: 12}} width={60} />
                <Tooltip 
                  cursor={{fill: '#f8f8f8'}}
                  contentStyle={{borderRadius: '8px', border: '1px solid #eee', boxShadow: '0 4px 12px rgba(0,0,0,0.1)'}}
                />
                <Bar dataKey="days" fill="#F97316" radius={[0, 4, 4, 0]} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardView;
