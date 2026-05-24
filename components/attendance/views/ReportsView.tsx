import React, { useState, useMemo } from 'react';
import { Member, AttendanceRecord, LeaveRecord, WellDutyRecord, DutyRecord, Holiday, WorkdayShift, AttendanceStatus, LeaveType } from '../types';
import { getWeekendDaysInMonth, getHolidaysInMonth, getShiftsInMonth, isRestDay, getWeekOfMonth, normalizeDate } from '../utils/dateUtils';
import * as XLSX from 'xlsx';
import { Download, AlertTriangle, Award, TrendingUp } from 'lucide-react';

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
      // 只计算工作日请假，排除法定节日和周末
      const monthLeave = leavesThisMonth.filter(l => 
        l.type !== LeaveType.ANNUAL && l.type !== '年休假' && 
        !isRestDay(normalizeDate(l.date), holidays, shifts)
      ).reduce((sum, l) => sum + Number(l.duration), 0);
      
      const dutiesThisMonth = duties.filter(du => {
        const d = new Date(du.date);
        return du.memberId === m.id && d.getFullYear() === currentYear && d.getMonth() === currentMonth && isRestDay(normalizeDate(du.date), holidays, shifts);
      }).length;

      const totalAnnualDuties = duties.filter(du => {
        const d = new Date(du.date);
        return du.memberId === m.id && d >= annualStartDate && d <= annualEndDate && isRestDay(normalizeDate(du.date), holidays, shifts);
      }).length;

      const totalAnnualLeaves = leaves.filter(l => {
        const d = new Date(l.date);
        return l.memberId === m.id && d >= annualStartDate && d <= annualEndDate && 
               l.type !== LeaveType.ANNUAL && l.type !== '年休假' &&
               !isRestDay(normalizeDate(l.date), holidays, shifts); // 排除休息日请假
      }).reduce((sum, l) => sum + Number(l.duration), 0);

      const annualBalance = totalAnnualDuties - totalAnnualLeaves;

      const memberWellDuties = wellDuties.filter(wd => {
        const d = new Date(wd.date);
        return wd.memberId === m.id && d.getFullYear() === currentYear && d.getMonth() === currentMonth;
      });

      // 扎堆检测：检查是否存在月底扎堆作业
      const weeklyDist = new Map<number, number>();
      memberWellDuties.forEach(wd => {
        const week = getWeekOfMonth(normalizeDate(wd.date));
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
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-4">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="px-4 py-1.5 bg-red-700 text-white rounded-lg font-bold text-lg">{currentYear}</div>
            <h2 className="text-2xl font-bold text-gray-800">年度调休银行对账单</h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="px-4 py-2 bg-gray-800 text-yellow-400 rounded-lg text-xs font-bold">
              核算起点：{currentYear}-01-01
            </div>
            <div className="px-4 py-2 bg-white text-gray-800 rounded-lg text-xs font-bold border border-gray-200">
              本月法定应休：<span className="text-lg text-red-700 ml-1">{standardRestDays}</span> 天
            </div>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <input type="month" value={selectedMonth} onChange={(e) => setSelectedMonth(e.target.value)} className="bg-white px-4 py-2 rounded-lg border border-gray-200 font-bold text-gray-700 outline-none" />
          <button onClick={handleExportExcel} className="px-6 py-2 bg-red-700 text-white rounded-lg font-bold hover:bg-red-800 shadow-md flex items-center gap-2 transition-colors">
            <Download size={16} />
            导出电子表格
          </button>
        </div>
      </div>

      {/* 核算逻辑说明 */}
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="space-y-2 border-r border-gray-100 pr-6">
          <h4 className="font-bold text-gray-800 flex items-center gap-2"><TrendingUp size={16} className="text-red-700" />应休基准逻辑</h4>
          <p className="text-xs text-gray-500 leading-relaxed">
            系统根据<b>国家法定假</b>自动计算。公式为：<br/>
            <span className="text-gray-800 font-bold bg-gray-50 px-2 py-0.5 rounded">周末天数 + 法定假日 - 补班工作日</span>
          </p>
        </div>
        <div className="space-y-2 border-r border-gray-100 pr-6">
          <h4 className="font-bold text-gray-800 flex items-center gap-2"><Award size={16} className="text-green-600" />调休结余算法</h4>
          <p className="text-xs text-gray-500 leading-relaxed">
            个人结余体现"存假"与"消假"的平衡：<br/>
            <span className="text-gray-800 font-bold bg-gray-50 px-2 py-0.5 rounded">累计休息日值班 - 累计非年假请假</span>
          </p>
        </div>
        <div className="space-y-2">
          <h4 className="font-bold text-gray-800 flex items-center gap-2"><AlertTriangle size={16} className="text-blue-600" />上井考核标准</h4>
          <p className="text-xs text-gray-500 leading-relaxed">
            1. <b>每周至少 1 次</b>现场作业；<br/>
            2. <b>禁止月初不干、月底扎堆</b>
          </p>
        </div>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="px-6 py-4 font-bold text-gray-500 text-xs uppercase">施工人员</th>
                <th className="px-4 py-4 font-bold text-gray-500 text-xs uppercase text-center">本月对账 (存/取)</th>
                <th className="px-4 py-4 font-bold text-gray-500 text-xs uppercase text-center bg-yellow-50">{currentYear}银行总结余</th>
                <th className="px-4 py-4 font-bold text-gray-500 text-xs uppercase text-center">本月上井量</th>
                <th className="px-6 py-4 font-bold text-gray-500 text-xs uppercase text-right">考核定性</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {stats.map(s => {
                const monthNet = s.monthDuty - s.monthLeave;
                return (
                  <tr key={s.id} className="hover:bg-gray-50 transition-all">
                    <td className="px-6 py-4">
                      <div className="font-bold text-gray-800">{s.name}</div>
                      <div className="text-xs text-gray-400">{s.position}</div>
                    </td>
                    <td className="px-4 py-4 text-center">
                      <div className="flex flex-col items-center">
                        <div className="flex gap-2 text-xs font-bold mb-1">
                          <span className="text-green-600">存入 +{s.monthDuty}</span>
                          <span className="text-red-500">支取 -{s.monthLeave}</span>
                        </div>
                        <div className={`px-3 py-1 rounded-full text-xs font-bold ${monthNet >= 0 ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
                          {monthNet > 0 ? `少休 ${monthNet} 天` : monthNet < 0 ? `多休 ${Math.abs(monthNet)} 天` : '平衡'}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-center bg-yellow-50/30">
                      <div className="flex flex-col items-center">
                        <div className={`text-2xl font-bold ${s.annualBalance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {s.annualBalance > 0 ? '+' : ''}{s.annualBalance}
                        </div>
                        <div className="text-[10px] font-bold text-gray-400 uppercase mt-1">可用调休余额 (天)</div>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-center">
                      <div className="text-xl font-bold text-gray-800">{s.wellDutyCount} <span className="text-xs font-medium text-gray-400">次</span></div>
                      {s.isClustered && <span className="text-[10px] font-bold text-red-500 bg-red-50 px-1.5 py-0.5 rounded animate-pulse">检测到扎堆作业</span>}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex flex-col items-end gap-1">
                        {s.annualBalance < 0 && <span className="px-2 py-1 bg-red-50 text-red-600 text-xs font-bold rounded border border-red-100">超额休假(欠班)</span>}
                        {s.annualBalance > 3 && <span className="px-2 py-1 bg-green-50 text-green-600 text-xs font-bold rounded border border-green-100">贡献突出(存假)</span>}
                        {s.attendanceRate < 95 && <span className="px-2 py-1 bg-red-50 text-red-500 text-xs font-bold rounded border border-red-100">签到率偏低</span>}
                        {s.wellDutyCount < 4 && <span className="px-2 py-1 bg-orange-50 text-orange-600 text-xs font-bold rounded border border-orange-100">上井量不足</span>}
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
