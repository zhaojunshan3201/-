import React, { useState, useEffect, useCallback } from 'react';
import { 
  BarChart3, Users, Calendar, FileText, 
  ClipboardList, Clock, Briefcase, Settings, ArrowLeft 
} from 'lucide-react';
import { 
  Member, 
  AttendanceRecord, 
  LeaveRecord, 
  WellDutyRecord, 
  DutyRecord,
  Holiday,
  WorkdayShift,
} from './types';
import { api } from '../../api';
import { normalizeDate } from './utils/dateUtils';
import AttendanceView from './views/AttendanceView';
import LeaveView from './views/LeaveView';
import WellDutyView from './views/WellDutyView';
import DutyView from './views/DutyView';
import DashboardView from './views/DashboardView';
import ReportsView from './views/ReportsView';
import MembersView from './views/MembersView';

// 考勤系统内部导航菜单配置
const menuItems = [
  { id: 'dashboard', label: '运行仪表盘', icon: BarChart3 },
  { id: 'members', label: '班组人员', icon: Users },
  { id: 'attendance', label: '班前会签到', icon: Calendar },
  { id: 'leave', label: '请假查询', icon: FileText },
  { id: 'duty', label: '值班安排', icon: Clock },
  { id: 'wellduty', label: '上井考核', icon: Briefcase },
  { id: 'reports', label: '汇总分析', icon: ClipboardList },
];

interface AttendanceSystemProps {
  isAdmin?: boolean;
}

const AttendanceSystem: React.FC<AttendanceSystemProps> = ({ isAdmin = false }) => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isAdminMode, setIsAdminMode] = useState(false);
  const [members, setMembers] = useState<Member[]>([]);
  const [attendances, setAttendances] = useState<AttendanceRecord[]>([]);
  const [leaves, setLeaves] = useState<LeaveRecord[]>([]);
  const [wellDuties, setWellDuties] = useState<WellDutyRecord[]>([]);
  const [duties, setDuties] = useState<DutyRecord[]>([]);
  const [holidays, setHolidays] = useState<Holiday[]>([]);
  const [workdayShifts, setWorkdayShifts] = useState<WorkdayShift[]>([]);
  const [rotationOrder, setRotationOrder] = useState<string[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [useServerStorage, setUseServerStorage] = useState(true);

  // 从服务器加载数据（使用合并API，一次请求获取所有数据）
  const loadFromServer = useCallback(async () => {
    try {
      // 使用合并API，减少请求次数，提高加载速度
      const data = await api.getAttendanceAll();

      // 服务器连接成功，使用服务器数据（即使为空也不加载模拟数据）
      setMembers(data.members?.items || []);
      setAttendances(data.records?.items || []);
      setLeaves(data.leaves?.items || []);
      setWellDuties(data.wellDuties?.items || []);
      setDuties(data.duties?.items || []);
      setHolidays(data.holidays?.items || []);
      setWorkdayShifts(data.shifts?.items || []);
      setRotationOrder(data.rotationOrder?.order || []);
      setUseServerStorage(true);
      return true;
    } catch (err) {
      console.warn('服务器加载失败，使用本地存储:', err);
      return false;
    }
  }, []);

  // 从localStorage加载数据（仅当服务器不可用时作为备用）
  const loadFromLocalStorage = useCallback(() => {
    try {
      const savedMembers = localStorage.getItem('attendance_members');
      const savedAttendances = localStorage.getItem('attendance_records');
      const savedLeaves = localStorage.getItem('attendance_leaves');
      const savedWellDuties = localStorage.getItem('attendance_wellDuties');
      const savedDuties = localStorage.getItem('attendance_duties');
      const savedHolidays = localStorage.getItem('attendance_holidays');
      const savedShifts = localStorage.getItem('attendance_workdayShifts');
      const savedRotation = localStorage.getItem('attendance_rotationOrder');

      // 只从localStorage加载已保存的数据，不加载模拟数据
      const currentMembers: Member[] = savedMembers ? JSON.parse(savedMembers) : [];
      setMembers(currentMembers);
      if (savedAttendances) setAttendances(JSON.parse(savedAttendances));
      if (savedLeaves) setLeaves(JSON.parse(savedLeaves));
      if (savedWellDuties) setWellDuties(JSON.parse(savedWellDuties));
      if (savedDuties) setDuties(JSON.parse(savedDuties));
      if (savedHolidays) setHolidays(JSON.parse(savedHolidays));
      if (savedShifts) setWorkdayShifts(JSON.parse(savedShifts));
      
      const dutyRequiredIds = currentMembers.filter(m => m.isDutyRequired).map(m => m.id);
      let order: string[] = savedRotation ? JSON.parse(savedRotation) : [];
      order = order.filter(id => dutyRequiredIds.includes(id));
      dutyRequiredIds.forEach(id => {
        if (!order.includes(id)) order.push(id);
      });
      setRotationOrder(order);
      setUseServerStorage(false);
    } catch (e) {
      console.error("本地数据加载失败:", e);
      // 出错时设置为空数组，不加载模拟数据
      setMembers([]);
    }
  }, []);

  // 初始化加载
  useEffect(() => {
    const init = async () => {
      const serverLoaded = await loadFromServer();
      if (!serverLoaded) {
        loadFromLocalStorage();
      }
      setIsLoaded(true);
    };
    init();
  }, [loadFromServer, loadFromLocalStorage]);

  // 成员操作
  const addMember = async (m: Member) => {
    if (useServerStorage) {
      try {
        await api.createAttendanceMember(m);
        if (m.isDutyRequired) {
          const newOrder = [...rotationOrder, m.id];
          await api.saveAttendanceRotationOrder(newOrder);
          setRotationOrder(newOrder);
        }
        console.log('成员保存成功');
      } catch (err) {
        console.error('保存成员失败:', err);
        alert('保存成员失败，请检查网络连接或重新登录');
        return;
      }
    }
    setMembers(prev => [...prev, m]);
    if (m.isDutyRequired && !useServerStorage) {
      setRotationOrder(prev => [...prev, m.id]);
    }
  };

  const updateMember = async (m: Member) => {
    if (useServerStorage) {
      try {
        await api.updateAttendanceMember(m.id, m);
        console.log('成员更新成功');
      } catch (err) {
        console.error('更新成员失败:', err);
        alert('更新成员失败，请检查网络连接或重新登录');
        return;
      }
    }
    setMembers(prev => prev.map(item => item.id === m.id ? m : item));
    setRotationOrder(prev => {
      const exists = prev.includes(m.id);
      if (m.isDutyRequired && !exists) return [...prev, m.id];
      if (!m.isDutyRequired && exists) return prev.filter(id => id !== m.id);
      return prev;
    });
  };

  const removeMember = async (id: string) => {
    if (!confirm('确定要从系统中彻底移除该成员及其所有关联考勤、上井、值班数据吗？')) return;
    if (useServerStorage) {
      try {
        await api.deleteAttendanceMember(id);
        console.log('成员删除成功');
      } catch (err) {
        console.error('删除成员失败:', err);
        alert('删除成员失败，请检查网络连接或重新登录');
        return;
      }
    }
    setMembers(prev => prev.filter(m => m.id !== id));
    setRotationOrder(prev => prev.filter(mid => mid !== id));
    setAttendances(prev => prev.filter(a => a.memberId !== id));
    setLeaves(prev => prev.filter(l => l.memberId !== id));
    setWellDuties(prev => prev.filter(wd => wd.memberId !== id));
    setDuties(prev => prev.filter(d => d.memberId !== id));
  };

  // 签到操作 - 使用UUID确保唯一性
  const addAttendance = async (record: AttendanceRecord) => {
    // 生成唯一ID
    const recordWithId = {
      ...record,
      id: record.id || `att-${record.memberId}-${record.date}-${Date.now()}`
    };
    
    if (useServerStorage) {
      try {
        const result = await api.saveAttendanceRecord(recordWithId);
        console.log('签到保存成功:', result);
      } catch (err) {
        console.error('保存签到失败:', err);
        alert('保存签到失败，请检查网络连接或重新登录');
        return; // 保存失败时不更新本地状态
      }
    }
    setAttendances(prev => {
      const filtered = prev.filter(r => !(r.memberId === recordWithId.memberId && normalizeDate(r.date) === normalizeDate(recordWithId.date)));
      return [...filtered, recordWithId];
    });
  };

  // 请假操作
  const addLeave = async (record: LeaveRecord) => {
    if (useServerStorage) {
      try {
        await api.saveAttendanceLeave(record);
        console.log('请假保存成功');
      } catch (err) {
        console.error('保存请假失败:', err);
        alert('保存请假失败，请检查网络连接或重新登录');
        return; // 保存失败时不更新本地状态
      }
    }
    setLeaves(prev => [...prev, record]);
  };

  const deleteLeave = async (id: string) => {
    if (useServerStorage) {
      try {
        await api.deleteAttendanceLeave(id);
        console.log('删除请假成功');
      } catch (err) {
        console.error('删除请假失败:', err);
        alert('删除请假失败，请检查网络连接或重新登录');
        return; // 删除失败时不更新本地状态
      }
    }
    setLeaves(prev => prev.filter(l => l.id !== id));
  };

  // 上井考核操作
  const addWellDuty = async (record: WellDutyRecord) => {
    if (useServerStorage) {
      try {
        await api.saveAttendanceWellDuty(record);
        console.log('上井记录保存成功');
      } catch (err) {
        console.error('保存上井记录失败:', err);
        alert('保存上井记录失败，请检查网络连接或重新登录');
        return; // 保存失败时不更新本地状态
      }
    }
    setWellDuties(prev => [...prev, record]);
  };

  const deleteWellDuty = async (id: string) => {
    if (useServerStorage) {
      try {
        await api.deleteAttendanceWellDuty(id);
        console.log('删除上井记录成功');
      } catch (err) {
        console.error('删除上井记录失败:', err);
        alert('删除上井记录失败，请检查网络连接或重新登录');
        return; // 删除失败时不更新本地状态
      }
    }
    setWellDuties(prev => prev.filter(w => w.id !== id));
  };

  // 值班操作 - 支持一天多人值班
  const addDuty = async (record: DutyRecord) => {
    if (useServerStorage) {
      try {
        const result = await api.saveAttendanceDuty(record);
        console.log('值班保存成功:', result);
      } catch (err) {
        console.error('保存值班失败:', err);
        alert('保存值班失败，请检查网络连接或重新登录');
        return; // 保存失败时不更新本地状态
      }
    }
    setDuties(prev => {
      // 检查是否已存在同一天同一人的记录
      const existingIndex = prev.findIndex(d => normalizeDate(d.date) === normalizeDate(record.date) && d.memberId === record.memberId);
      if (existingIndex >= 0) {
        // 更新现有记录
        const updated = [...prev];
        updated[existingIndex] = record;
        return updated;
      }
      // 添加新记录
      return [...prev, record];
    });
  };

  const batchAddDuties = async (newDuties: DutyRecord[]) => {
    if (useServerStorage) {
      try {
        await api.batchSaveAttendanceDuties(newDuties);
        console.log('批量保存值班成功');
      } catch (err) {
        console.error('批量保存值班失败:', err);
        alert('批量保存值班失败，请检查网络连接或重新登录');
        return; // 保存失败时不更新本地状态
      }
    }
    // 按日期和成员ID去重
    const newKeys = new Set(newDuties.map(d => `${normalizeDate(d.date)}-${d.memberId}`));
    setDuties(prev => [...prev.filter(d => !newKeys.has(`${normalizeDate(d.date)}-${d.memberId}`)), ...newDuties]);
  };

  const deleteDuty = async (id: string) => {
    if (useServerStorage) {
      try {
        await api.deleteAttendanceDuty(id);
        console.log('删除值班成功:', id);
      } catch (err) {
        console.error('删除值班失败:', err);
        alert('删除值班失败，请检查网络连接或重新登录');
        return; // 删除失败时不更新本地状态
      }
    }
    setDuties(prev => prev.filter(d => d.id !== id));
  };

  // 假日操作
  const addHoliday = async (holiday: Holiday) => {
    if (useServerStorage) {
      try {
        await api.saveAttendanceHoliday(holiday);
        console.log('假日保存成功');
      } catch (err) {
        console.error('保存假日失败:', err);
        alert('保存假日失败，请检查网络连接或重新登录');
        return;
      }
    }
    setHolidays(prev => [...prev.filter(h => normalizeDate(h.date) !== normalizeDate(holiday.date)), holiday]);
  };

  const deleteHoliday = async (id: string) => {
    if (useServerStorage) {
      try {
        await api.deleteAttendanceHoliday(id);
        console.log('删除假日成功');
      } catch (err) {
        console.error('删除假日失败:', err);
        alert('删除假日失败，请检查网络连接或重新登录');
        return;
      }
    }
    setHolidays(prev => prev.filter(h => h.id !== id));
  };

  // 调休补班操作
  const addWorkdayShift = async (shift: WorkdayShift) => {
    if (useServerStorage) {
      try {
        await api.saveAttendanceShift(shift);
        console.log('调休补班保存成功');
      } catch (err) {
        console.error('保存调休补班失败:', err);
        alert('保存调休补班失败，请检查网络连接或重新登录');
        return;
      }
    }
    setWorkdayShifts(prev => [...prev.filter(s => normalizeDate(s.date) !== normalizeDate(shift.date)), shift]);
  };

  const deleteShift = async (id: string) => {
    if (useServerStorage) {
      try {
        await api.deleteAttendanceShift(id);
        console.log('删除调休补班成功');
      } catch (err) {
        console.error('删除调休补班失败:', err);
        alert('删除调休补班失败，请检查网络连接或重新登录');
        return;
      }
    }
    setWorkdayShifts(prev => prev.filter(s => s.id !== id));
  };

  // 同步假日
  const handleSyncHolidays = async (h: Holiday[], s: WorkdayShift[]) => {
    if (useServerStorage) {
      try {
        await api.batchSaveAttendanceHolidays(h);
        await api.batchSaveAttendanceShifts(s);
        console.log('同步假日成功');
      } catch (err) {
        console.error('同步假日失败:', err);
        alert('同步假日失败，请检查网络连接或重新登录');
        return;
      }
    }
    setHolidays(prev => {
      const newDates = new Set(h.map(i => normalizeDate(i.date)));
      return [...prev.filter(i => !newDates.has(normalizeDate(i.date))), ...h];
    });
    setWorkdayShifts(prev => {
      const newDates = new Set(s.map(i => normalizeDate(i.date)));
      return [...prev.filter(i => !newDates.has(normalizeDate(i.date))), ...s];
    });
  };

  // 更新轮换顺序
  const handleSetRotationOrder = async (newOrder: string[]) => {
    if (useServerStorage) {
      try {
        await api.saveAttendanceRotationOrder(newOrder);
        console.log('轮换顺序保存成功');
      } catch (err) {
        console.error('保存轮换顺序失败:', err);
        alert('保存轮换顺序失败，请检查网络连接或重新登录');
        return;
      }
    }
    setRotationOrder(newOrder);
  };

  // 本地存储备份（当服务器不可用时）
  useEffect(() => {
    if (!isLoaded || useServerStorage) return;
    try {
      localStorage.setItem('attendance_members', JSON.stringify(members));
      localStorage.setItem('attendance_records', JSON.stringify(attendances));
      localStorage.setItem('attendance_leaves', JSON.stringify(leaves));
      localStorage.setItem('attendance_wellDuties', JSON.stringify(wellDuties));
      localStorage.setItem('attendance_duties', JSON.stringify(duties));
      localStorage.setItem('attendance_holidays', JSON.stringify(holidays));
      localStorage.setItem('attendance_workdayShifts', JSON.stringify(workdayShifts));
      localStorage.setItem('attendance_rotationOrder', JSON.stringify(rotationOrder));
    } catch (e) {
      if (e instanceof Error && e.name === 'QuotaExceededError') {
        alert('浏览器存储空间已满！');
      }
    }
  }, [members, attendances, leaves, wellDuties, duties, holidays, workdayShifts, rotationOrder, isLoaded, useServerStorage]);

  if (!isLoaded) {
    return (
      <div className="min-h-[400px] flex items-center justify-center bg-gray-50 rounded-sm">
        <div className="text-gray-400 font-bold animate-pulse">考勤系统初始化中...</div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-sm shadow-md border border-gray-200 overflow-hidden">
      {/* 顶部标题栏 */}
      <div className={`${isAdminMode ? 'bg-gradient-to-r from-gray-800 to-gray-700' : 'bg-gradient-to-r from-red-800 to-red-700'} text-white px-6 py-4 flex items-center justify-between`}>
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 ${isAdminMode ? 'bg-blue-400' : 'bg-yellow-400'} rounded-lg flex items-center justify-center shadow-lg`}>
            <Calendar className={isAdminMode ? 'text-gray-800' : 'text-red-800'} size={20} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-bold text-lg">宝石花考勤系统</h2>
              {isAdminMode && (
                <span className="px-2 py-0.5 bg-blue-500 text-white text-xs font-bold rounded">后台管理</span>
              )}
            </div>
            <p className={`${isAdminMode ? 'text-gray-300' : 'text-red-200'} text-xs`}>
              采油作业三区 · 措施作业班
              {useServerStorage && <span className="ml-2 text-green-300">● 云端同步</span>}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className={`flex items-center gap-2 bg-white/10 px-3 py-1.5 rounded-full`}>
            <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></div>
            <span className="text-xs font-medium">{isAdminMode ? '管理模式' : '展示模式'}</span>
          </div>
          {isAdminMode ? (
            <button
              onClick={() => setIsAdminMode(false)}
              className="flex items-center gap-2 px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg text-sm font-bold transition-all"
            >
              <ArrowLeft size={16} />
              返回前台
            </button>
          ) : (
            isAdmin && (
              <button
                onClick={() => setIsAdminMode(true)}
                className="flex items-center gap-2 px-4 py-2 bg-gray-600 hover:bg-gray-700 rounded-lg text-sm font-bold transition-all"
              >
                <Settings size={16} />
                管理入口
              </button>
            )
          )}
        </div>
      </div>

      {/* 内部导航 */}
      <div className="bg-gray-50 border-b border-gray-200 px-4 py-2 flex gap-1 overflow-x-auto">
        {menuItems.map(item => {
          const Icon = item.icon;
          const showReadOnly = !isAdminMode && !['dashboard', 'reports'].includes(item.id);
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-bold whitespace-nowrap transition-all ${
                activeTab === item.id
                  ? isAdminMode ? 'bg-gray-700 text-white shadow-md' : 'bg-red-700 text-white shadow-md'
                  : 'text-gray-600 hover:bg-gray-200'
              }`}
            >
              <Icon size={16} />
              {item.label}
              {showReadOnly && <span className="text-xs opacity-60">只读</span>}
            </button>
          );
        })}
      </div>

      {/* 内容区域 */}
      <div className="p-6 bg-gray-50 min-h-[600px]">
        {activeTab === 'dashboard' && (
          <DashboardView members={members} attendances={attendances} leaves={leaves} wellDuties={wellDuties} />
        )}
        {activeTab === 'members' && (
          <MembersView members={members} onAdd={addMember} onUpdate={updateMember} onRemove={removeMember} readOnly={!isAdminMode} />
        )}
        {activeTab === 'attendance' && (
          <AttendanceView members={members} attendances={attendances} onSave={addAttendance} readOnly={!isAdminMode} />
        )}
        {activeTab === 'leave' && (
          <LeaveView 
            members={members} 
            leaves={leaves} 
            holidays={holidays} 
            shifts={workdayShifts}
            duties={duties}
            onSave={addLeave} 
            onDelete={deleteLeave} 
            onSyncHolidays={handleSyncHolidays}
            readOnly={!isAdminMode}
          />
        )}
        {activeTab === 'duty' && (
          <DutyView 
            members={members} 
            duties={duties} 
            holidays={holidays} 
            shifts={workdayShifts} 
            leaves={leaves}
            rotationOrder={rotationOrder} 
            setRotationOrder={handleSetRotationOrder} 
            onSave={addDuty} 
            onBatchSave={batchAddDuties} 
            onDelete={deleteDuty} 
            onAddHoliday={addHoliday} 
            onDeleteHoliday={deleteHoliday} 
            onAddShift={addWorkdayShift} 
            onDeleteShift={deleteShift} 
            onSyncHolidays={handleSyncHolidays}
            readOnly={!isAdminMode}
          />
        )}
        {activeTab === 'wellduty' && (
          <WellDutyView 
            members={members} 
            wellDuties={wellDuties} 
            onSave={addWellDuty} 
            onDelete={deleteWellDuty} 
            readOnly={!isAdminMode}
            useServerStorage={useServerStorage}
          />
        )}
        {activeTab === 'reports' && (
          <ReportsView 
            members={members} 
            attendances={attendances} 
            leaves={leaves} 
            wellDuties={wellDuties} 
            duties={duties} 
            holidays={holidays} 
            shifts={workdayShifts} 
          />
        )}
      </div>
    </div>
  );
};

export default AttendanceSystem;
