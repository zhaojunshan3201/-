import React, { useState } from 'react';
import { Member, AttendanceRecord, AttendanceStatus } from '../types';
import { formatDate, normalizeDate } from '../utils/dateUtils';
import { Calendar, Info } from 'lucide-react';

interface AttendanceViewProps {
  members: Member[];
  attendances: AttendanceRecord[];
  onSave: (record: AttendanceRecord) => void;
  readOnly?: boolean;
}

const AttendanceView: React.FC<AttendanceViewProps> = ({ members, attendances, onSave, readOnly = false }) => {
  const [selectedDate, setSelectedDate] = useState(formatDate(new Date()));

  const getStatus = (memberId: string) => {
    return attendances.find(a => a.memberId === memberId && normalizeDate(a.date) === selectedDate)?.status;
  };

  const handleStatusChange = (memberId: string, status: AttendanceStatus) => {
    // 生成唯一ID
    const recordId = `att-${memberId}-${selectedDate}-${Date.now()}`;
    onSave({
      id: recordId,
      memberId,
      date: selectedDate,
      status
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">班前会签到{readOnly ? '记录' : ''}</h2>
          <p className="text-gray-500 text-sm">{readOnly ? '查看每日早间安全生产会出勤情况' : '每日早间安全生产会出勤统计'}</p>
        </div>
        <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-lg border border-gray-200 shadow-sm">
          <Calendar size={18} className="text-red-700" />
          <input 
            type="date" 
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="outline-none font-bold text-gray-700 bg-transparent"
          />
        </div>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden shadow-sm">
        <table className="w-full text-left">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="px-6 py-4 font-bold text-gray-500 text-xs uppercase">姓名</th>
              <th className="px-4 py-4 font-bold text-gray-500 text-xs uppercase">当前岗位</th>
              <th className="px-6 py-4 font-bold text-gray-500 text-xs uppercase text-center">{readOnly ? '签到状态' : '签到操作'}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {members.map(member => {
              const currentStatus = getStatus(member.id);
              return (
                <tr key={member.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center font-bold text-gray-500 text-sm">{member.name.charAt(0)}</div>
                      <span className="font-bold text-gray-800">{member.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <span className="text-xs font-bold text-gray-500 bg-gray-50 px-2 py-1 rounded border border-gray-100">{member.position}</span>
                  </td>
                  <td className="px-6 py-4">
                    {readOnly ? (
                      // 只读模式：只显示当前状态
                      <div className="flex justify-center">
                        {currentStatus ? (
                          <span className={`px-4 py-2 rounded-lg text-xs font-bold ${
                            currentStatus === AttendanceStatus.PRESENT 
                              ? 'bg-green-100 text-green-700'
                              : currentStatus === AttendanceStatus.ABSENT
                              ? 'bg-red-100 text-red-700'
                              : 'bg-yellow-100 text-yellow-700'
                          }`}>
                            {currentStatus}
                          </span>
                        ) : (
                          <span className="px-4 py-2 rounded-lg text-xs font-bold bg-gray-100 text-gray-400">未签到</span>
                        )}
                      </div>
                    ) : (
                      // 编辑模式：显示操作按钮
                      <div className="flex gap-2 justify-center">
                        {Object.values(AttendanceStatus).map(status => (
                          <button
                            key={status}
                            onClick={() => handleStatusChange(member.id, status)}
                            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                              currentStatus === status
                                ? status === AttendanceStatus.PRESENT 
                                  ? 'bg-green-500 text-white shadow-md'
                                  : status === AttendanceStatus.ABSENT
                                  ? 'bg-red-600 text-white shadow-md'
                                  : 'bg-yellow-400 text-gray-800 shadow-md'
                                : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                            }`}
                          >
                            {status}
                          </button>
                        ))}
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      
      <div className="bg-gray-800 p-5 rounded-lg text-white flex items-start gap-4 shadow-lg">
        <div className="w-10 h-10 bg-red-600 rounded-lg flex items-center justify-center shrink-0">
          <Info size={20} className="text-yellow-400" />
        </div>
        <div>
          <p className="font-bold text-yellow-400 text-sm mb-1">签到制度指引</p>
          <p className="text-xs text-gray-400 leading-relaxed">
            1. 每日 08:00 前完成签到；<br/>
            2. 签到状态直接影响"运行仪表盘"实时人数统计及月度"汇总分析"中的签到率得分；<br/>
            3. 请假人员无需手动签到，系统将根据"请假记录"自动对冲。
          </p>
        </div>
      </div>
    </div>
  );
};

export default AttendanceView;
