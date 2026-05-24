
import React, { useState, useMemo } from 'react';
import { Member, AttendanceRecord, LeaveRecord, WellDutyRecord, DutyRecord, Holiday, WorkdayShift, AttendanceStatus, LeaveType } from '../types';
import { getWeekendDaysInMonth, getHolidaysInMonth, getShiftsInMonth, isRestDay, getWeekOfMonth, formatDate } from '../utils/dateUtils';
import * as XLSX from 'xlsx';

interface ReportsViewProps {
  members: Member[];
  attendances: AttendanceRecord[];
  leaves: LeaveRecord[];
  wellDuties: WellDutyRecord[];
  duties: DutyRecord[];
  holidays: Holiday[];
  shifts: WorkdayShift[];
}

const ReportsView: React.FC<ReportsViewProps> = ({ members, attendances, leaves, wellDuties, duties, holidays, shifts }) => {
  const [selectedMonth, setSelectedMonth] = useState(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  });

  const currentYear = useMemo(() => parseInt(selectedMonth.split('-')[0]), [selectedMonth]);
  const currentMonth = useMemo(() => parseInt(selectedMonth.split('-')[1]) - 1, [selectedMonth]);

  const standardRestDays = useMemo(() => {
    const weekends = getWeekendDaysInMonth(currentYear, currentMonth);
    const statutory = getHolidaysInMonth(currentYear, currentMonth, holidays);
    const makeupShifts = getShiftsInMonth(currentYear, currentMonth, shifts);
    return weekends + statutory - makeupShifts;
  }, [currentYear, currentMonth, holidays, shifts]);

  const totalDaysInMonth = useMemo(() => new Date(currentYear, currentMonth + 1, 0).getDate(), [currentYear, currentMonth]);
  const totalWorkdays = useMemo(() => totalDaysInMonth - standardRestDays, [totalDaysInMonth, standardRestDays]);

  const stats = useMemo(() => {
    const annualStartDate = new Date(currentYear, 0, 1, 0, 0, 0); 
    const annualEndDate = new Date(currentYear, currentMonth + 1, 0, 23, 59, 59);

    return members.map(m => {
      const memberAttendances = attendances.filter(a => {
        const d = new Date(a.date);
        return a.memberId === m.id && d.getFullYear() === currentYear && d.getMonth() === currentMonth;
      });
      const presentCount = memberAttendances.filter(a => a.status === AttendanceStatus.PRESENT).length;
      const attendanceRate = totalWorkdays > 0 ? (presentCount / totalWorkdays) * 100 : 100;

      const leavesThisMonth = leaves.filter(l => {
        const d = new Date(l.date);
        return l.memberId === m.id && d.getFullYear() === currentYear && d.getMonth() === currentMonth;
      });
      // 不计入年休假的请假（调休消假）
      const monthLeave = leavesThisMonth.filter(l => l.type !== LeaveType.ANNUAL).reduce((sum, l) => sum + l.duration, 0);
      
      const dutiesThisMonth = duties.filter(du => {
        const d = new Date(du.date);
        return du.memberId === m.id && d.getFullYear() === currentYear && d.getMonth() === currentMonth && isRestDay(du.date, holidays, shifts);
      }).length;

      const totalAnnualDuties = duties.filter(du => {
        const d = new Date(du.date);
        return du.memberId === m.id && d >= annualStartDate && d <= annualEndDate && isRestDay(du.date, holidays, shifts);
      }).length;

      const totalAnnualLeaves = leaves.filter(l => {
        const d = new Date(l.date);
        return l.memberId === m.id && d >= annualStartDate && d <= annualEndDate && l.type !== LeaveType.ANNUAL;
      }).reduce((sum, l) => sum + l.duration, 0);

      const annualBalance = totalAnnualDuties - totalAnnualLeaves;

      const memberWellDuties = wellDuties.filter(wd => {
        const d = new Date(wd.date);
        return wd.memberId === m.id && d.getFullYear() === currentYear && d.getMonth() === currentMonth;
      });
      
      const weeklyDist = new Map<number, number>();
      memberWellDuties.forEach(wd => {
        const week = getWeekOfMonth(wd.date);
        weeklyDist.set(week, (weeklyDist.get(week) || 0) + 1);
      });
      const isClustered = memberWellDuties.length >= 4 && (Array.from(weeklyDist.values()).some(count => count >= 3) && weeklyDist.size < 3);

      return {
        ...m,
        attendanceRate,
        monthLeave,
        monthDuty: dutiesThisMonth,
        annualBalance: parseFloat(annualBalance.toFixed(1)),
        wellDutyCount: memberWellDuties.length,
        isClustered
      };
    });
  }, [members, attendances, leaves, wellDuties, duties, currentYear, currentMonth, totalWorkdays, holidays, shifts]);

  const handleExportExcel = () => {
    const exportData = stats.map(s => ({
      '姓名': s.name,
      '本月签到率': s.attendanceRate.toFixed(1) + '%',
      '本月存假(休息日值班)': s.monthDuty,
      '本月消假(非年假请假)': s.monthLeave,
      [`${currentYear}年度银行总结余`]: s.annualBalance,
      '考核状态': s.annualBalance < 0 ? '超休(欠班)' : '结余正常',
      '上井考核': s.wellDutyCount >= 4 ? '达标' : '不达标'
    }));
    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "考勤明细");
    XLSX.writeFile(workbook, `措施班组_考勤结余对账单_${selectedMonth}.xlsx`);
  };

  return (
    <div className="space-y-10 animate-fadeIn pb-12">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-8">
        <div className="space-y-4">
          <div className="flex items-center gap-4">
             <div className="px-5 py-2 bg-[#E60012] text-white rounded-2xl font-black text-xl shadow-lg">
               {currentYear}
             </div>
             <h2 className="text-4xl font-black text-slate-900 tracking-tight">年度调休银行对账单</h2>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="px-6 py-2.5 bg-slate-900 text-[#FDCF00] rounded-[18px] text-xs font-black shadow-xl border border-slate-700">
               <i className="fas fa-university mr-2"></i> 核算起点：{currentYear}-01-01
            </div>
            <div className="px-6 py-2.5 bg-white text-slate-900 rounded-[18px] text-xs font-black shadow-sm border border-slate-200">
               <i className="fas fa-bed text-[#E60012] mr-2"></i> 
               本月法定应休：<span className="text-lg text-[#E60012] ml-1">{standardRestDays}</span> 天
            </div>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-4 bg-white p-3 rounded-[32px] border border-slate-200/60 shadow-sm">
          <input type="month" value={selectedMonth} onChange={(e) => setSelectedMonth(e.target.value)} className="bg-slate-50 px-6 py-3 rounded-2xl border-none font-black text-slate-700 outline-none cursor-pointer" />
          <button onClick={handleExportExcel} className="px-8 py-3 bg-[#E60012] text-white rounded-2xl font-black hover:bg-red-700 shadow-xl flex items-center gap-3 transition-all active:scale-95">
            <i className="fas fa-file-excel"></i>
            <span>导出电子表格</span>
          </button>
        </div>
      </div>

      {/* 核算逻辑公开卡片 */}
      <div className="bg-white rounded-[40px] border border-slate-200/60 shadow-sm p-8 md:p-10 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="space-y-4 border-r border-slate-100 pr-8">
           <div className="flex items-center gap-3 text-slate-800">
              <i className="fas fa-calculator text-[#E60012]"></i>
              <h4 className="font-black">应休基准逻辑</h4>
           </div>
           <p className="text-xs text-slate-500 leading-relaxed">
             系统根据<b>国家法定假</b>自动计算。公式为：<br/>
             <span className="text-slate-900 font-bold bg-slate-50 px-2 py-0.5 rounded">周末天数 + 法定假日 - 补班工作日</span><br/>
             此天数为班组人员每月的标准休息权益。
           </p>
        </div>
        <div className="space-y-4 border-r border-slate-100 pr-8">
           <div className="flex items-center gap-3 text-slate-800">
              <i className="fas fa-piggy-bank text-emerald-500"></i>
              <h4 className="font-black">调休结余算法</h4>
           </div>
           <p className="text-xs text-slate-500 leading-relaxed">
             个人结余体现“存假”与“消假”的平衡：<br/>
             <span className="text-slate-900 font-bold bg-slate-50 px-2 py-0.5 rounded">累计休息日值班 - 累计非年假请假</span><br/>
             <b>年休假</b>不计入此银行，由公司人力资源部另行核销。
           </p>
        </div>
        <div className="space-y-4">
           <div className="flex items-center gap-3 text-slate-800">
              <i className="fas fa-oil-well text-blue-500"></i>
              <h4 className="font-black">上井考核标准</h4>
           </div>
           <p className="text-xs text-slate-500 leading-relaxed">
             重点监控工作负荷的均衡性：<br/>
             1. <b>每周至少 1 次</b>现场作业；<br/>
             2. <b>禁止月初不干、月底扎堆</b>（系统自动识别连续 3 天以上的突击录入为“扎堆异常”）。
           </p>
        </div>
      </div>

      <div className="bg-white rounded-[48px] border border-slate-200/60 overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                <th className="px-8 py-6 font-black text-slate-400 text-[10px] uppercase tracking-widest">施工人员</th>
                <th className="px-6 py-6 font-black text-slate-400 text-[10px] uppercase tracking-widest text-center">本月对账 (存/取)</th>
                <th className="px-6 py-6 font-black text-slate-400 text-[10px] uppercase tracking-widest text-center bg-yellow-50/20">{currentYear}银行总结余</th>
                <th className="px-6 py-6 font-black text-slate-400 text-[10px] uppercase tracking-widest text-center">本月上井量</th>
                <th className="px-8 py-6 font-black text-slate-400 text-[10px] uppercase tracking-widest text-right">考核定性</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {stats.map(s => {
                const monthNet = s.monthDuty - s.monthLeave;
                return (
                  <tr key={s.id} className="hover:bg-slate-50/80 transition-all group">
                    <td className="px-8 py-6">
                      <div className="font-black text-slate-900 text-lg">{s.name}</div>
                      <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{s.position}</div>
                    </td>
                    <td className="px-6 py-6 text-center">
                      <div className="flex flex-col items-center">
                        <div className="flex gap-2 text-[10px] font-black mb-1">
                          <span className="text-emerald-500">存入 +{s.monthDuty}</span>
                          <span className="text-rose-500">支取 -{s.monthLeave}</span>
                        </div>
                        <div className={`px-4 py-1 rounded-full text-[10px] font-black ${monthNet >= 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                          {monthNet > 0 ? `少休 ${monthNet} 天` : monthNet < 0 ? `多休 ${Math.abs(monthNet)} 天` : '平衡'}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-6 text-center bg-yellow-50/10">
                      <div className="flex flex-col items-center">
                        <div className={`text-3xl font-black ${s.annualBalance >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                          {s.annualBalance > 0 ? '+' : ''}{s.annualBalance}
                        </div>
                        <div className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-1">可用调休余额 (天)</div>
                      </div>
                    </td>
                    <td className="px-6 py-6 text-center">
                      <div className="text-xl font-black text-slate-800">{s.wellDutyCount} <span className="text-[10px] font-bold text-slate-400">次</span></div>
                      {s.isClustered && <span className="text-[8px] font-black text-rose-500 bg-rose-50 px-2 py-0.5 rounded animate-pulse">检测到扎堆作业</span>}
                    </td>
                    <td className="px-8 py-6 text-right">
                       <div className="flex flex-col items-end gap-1.5">
                          {s.annualBalance < 0 && <span className="px-3 py-1 bg-rose-50 text-rose-600 text-[9px] font-black rounded-lg border border-rose-100">超额休假(欠班)</span>}
                          {s.annualBalance > 3 && <span className="px-3 py-1 bg-emerald-50 text-emerald-600 text-[9px] font-black rounded-lg border border-emerald-100">贡献突出(存假)</span>}
                          {s.attendanceRate < 95 && <span className="px-3 py-1 bg-rose-50 text-rose-500 text-[9px] font-black rounded-lg border border-rose-100">签到率偏低</span>}
                          {s.wellDutyCount < 4 && <span className="px-3 py-1 bg-orange-50 text-orange-600 text-[9px] font-black rounded-lg border border-orange-100">上井量不足</span>}
                       </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ReportsView;
