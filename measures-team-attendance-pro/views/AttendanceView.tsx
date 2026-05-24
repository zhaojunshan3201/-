
import React, { useState } from 'react';
import { Member, AttendanceRecord, AttendanceStatus } from '../types';
import { formatDate } from '../utils/dateUtils';

interface AttendanceViewProps {
  members: Member[];
  attendances: AttendanceRecord[];
  onSave: (record: AttendanceRecord) => void;
}

const AttendanceView: React.FC<AttendanceViewProps> = ({ members, attendances, onSave }) => {
  // 修复：使用本地时间格式化，防止 UTC 导致的日期偏移
  const [selectedDate, setSelectedDate] = useState(formatDate(new Date()));

  const getStatus = (memberId: string) => {
    return attendances.find(a => a.memberId === memberId && a.date === selectedDate)?.status;
  };

  const handleStatusChange = (memberId: string, status: AttendanceStatus) => {
    onSave({
      id: `${memberId}-${selectedDate}`,
      memberId,
      date: selectedDate,
      status
    });
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-800 tracking-tight">班前会签到</h2>
          <p className="text-slate-500 font-medium">每日早间安全生产会出勤统计</p>
        </div>
        <div className="bg-white p-2 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-3">
          <i className="fas fa-calendar-day text-[#E60012] ml-2"></i>
          <input 
            type="date" 
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="outline-none font-black text-slate-700 bg-transparent pr-2"
          />
        </div>
      </div>

      <div className="bg-white rounded-[32px] border border-slate-200/60 overflow-hidden shadow-sm">
        <table className="w-full text-left">
          <thead className="bg-slate-50/50 border-b border-slate-100">
            <tr>
              <th className="px-8 py-5 font-black text-slate-400 text-[10px] uppercase tracking-widest">姓名</th>
              <th className="px-6 py-5 font-black text-slate-400 text-[10px] uppercase tracking-widest">当前岗位</th>
              <th className="px-8 py-5 font-black text-slate-400 text-[10px] uppercase tracking-widest text-center">签到操作</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {members.map(member => {
              const currentStatus = getStatus(member.id);
              return (
                <tr key={member.id} className="hover:bg-slate-50/50 transition-colors group">
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center font-black text-slate-400 text-xs">{member.name.charAt(0)}</div>
                      <span className="font-black text-slate-800">{member.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-5">
                    <span className="text-xs font-bold text-slate-400 bg-slate-50 px-2.5 py-1 rounded-md border border-slate-100">{member.position}</span>
                  </td>
                  <td className="px-8 py-5">
                    <div className="flex gap-2 justify-center">
                      {Object.values(AttendanceStatus).map(status => (
                        <button
                          key={status}
                          onClick={() => handleStatusChange(member.id, status)}
                          className={`px-4 py-2 rounded-xl text-xs font-black transition-all ${
                            currentStatus === status
                              ? status === AttendanceStatus.PRESENT 
                                ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20'
                                : status === AttendanceStatus.ABSENT
                                ? 'bg-[#E60012] text-white shadow-lg shadow-red-500/20'
                                : 'bg-[#FDCF00] text-slate-900 shadow-lg shadow-yellow-500/20'
                              : 'bg-slate-100 text-slate-400 hover:bg-slate-200'
                          }`}
                        >
                          {status}
                        </button>
                      ))}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      
      <div className="bg-slate-900 p-6 rounded-[32px] text-white flex items-start gap-5 shadow-xl">
        <div className="w-12 h-12 bg-[#E60012] rounded-2xl flex items-center justify-center shrink-0">
          <i className="fas fa-bullhorn text-[#FDCF00]"></i>
        </div>
        <div>
          <p className="font-black text-[#FDCF00] text-sm mb-1 uppercase tracking-widest">签到制度指引</p>
          <p className="text-xs text-slate-400 font-medium leading-relaxed">
            1. 每日 08:00 前完成签到；<br/>
            2. 签到状态直接影响“运行仪表盘”实时人数统计及月度“汇总分析”中的签到率得分；<br/>
            3. 请假人员无需手动签到，系统将根据“请假记录”自动对冲。
          </p>
        </div>
      </div>
    </div>
  );
};

export default AttendanceView;
