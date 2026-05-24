
import React, { useState, useEffect } from 'react';
import Layout from './components/Layout';
import { 
  Member, 
  AttendanceRecord, 
  LeaveRecord, 
  WellDutyRecord, 
  DutyRecord,
  Holiday,
  WorkdayShift,
} from './types';
import { INITIAL_MEMBERS } from './constants';
import AttendanceView from './views/AttendanceView';
import LeaveView from './views/LeaveView';
import WellDutyView from './views/WellDutyView';
import DutyView from './views/DutyView';
import DashboardView from './views/DashboardView';
import ReportsView from './views/ReportsView';
import MembersView from './views/MembersView';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [members, setMembers] = useState<Member[]>([]);
  const [attendances, setAttendances] = useState<AttendanceRecord[]>([]);
  const [leaves, setLeaves] = useState<LeaveRecord[]>([]);
  const [wellDuties, setWellDuties] = useState<WellDutyRecord[]>([]);
  const [duties, setDuties] = useState<DutyRecord[]>([]);
  const [holidays, setHolidays] = useState<Holiday[]>([]);
  const [workdayShifts, setWorkdayShifts] = useState<WorkdayShift[]>([]);
  const [rotationOrder, setRotationOrder] = useState<string[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // 初始化加载
  useEffect(() => {
    try {
      const savedMembers = localStorage.getItem('members');
      const savedAttendances = localStorage.getItem('attendances');
      const savedLeaves = localStorage.getItem('leaves');
      const savedWellDuties = localStorage.getItem('wellDuties');
      const savedDuties = localStorage.getItem('duties');
      const savedHolidays = localStorage.getItem('holidays');
      const savedShifts = localStorage.getItem('workdayShifts');
      const savedRotation = localStorage.getItem('rotationOrder');

      const currentMembers: Member[] = savedMembers ? JSON.parse(savedMembers) : INITIAL_MEMBERS;
      setMembers(currentMembers);

      if (savedAttendances) setAttendances(JSON.parse(savedAttendances));
      if (savedLeaves) setLeaves(JSON.parse(savedLeaves));
      if (savedWellDuties) setWellDuties(JSON.parse(savedWellDuties));
      if (savedDuties) setDuties(JSON.parse(savedDuties));
      if (savedHolidays) setHolidays(JSON.parse(savedHolidays));
      if (savedShifts) setWorkdayShifts(JSON.parse(savedShifts));
      
      const dutyRequiredIds = currentMembers.filter(m => m.isDutyRequired).map(m => m.id);
      let order: string[] = savedRotation ? JSON.parse(savedRotation) : [];
      
      // 自动维护轮转序列：移除失效 ID，补充新增 ID
      order = order.filter(id => dutyRequiredIds.includes(id));
      dutyRequiredIds.forEach(id => {
        if (!order.includes(id)) order.push(id);
      });
      setRotationOrder(order);
      setIsLoaded(true);
    } catch (e) {
      console.error("Data Initialization Error:", e);
      setMembers(INITIAL_MEMBERS);
      setIsLoaded(true);
    }
  }, []);

  // 持久化保存，增加容量超限异常处理
  useEffect(() => {
    if (!isLoaded) return;
    try {
      localStorage.setItem('members', JSON.stringify(members));
      localStorage.setItem('attendances', JSON.stringify(attendances));
      localStorage.setItem('leaves', JSON.stringify(leaves));
      localStorage.setItem('wellDuties', JSON.stringify(wellDuties));
      localStorage.setItem('duties', JSON.stringify(duties));
      localStorage.setItem('holidays', JSON.stringify(holidays));
      localStorage.setItem('workdayShifts', JSON.stringify(workdayShifts));
      localStorage.setItem('rotationOrder', JSON.stringify(rotationOrder));
    } catch (e) {
      if (e instanceof Error && e.name === 'QuotaExceededError') {
        alert('浏览器存储空间已满！\n请清理部分历史作业照片（上井记录）或删除旧的签到数据后再试。');
      }
    }
  }, [members, attendances, leaves, wellDuties, duties, holidays, workdayShifts, rotationOrder, isLoaded]);

  const addMember = (m: Member) => {
    setMembers(prev => [...prev, m]);
    if (m.isDutyRequired) {
      setRotationOrder(prev => [...prev, m.id]);
    }
  };

  const updateMember = (m: Member) => {
    setMembers(prev => prev.map(item => item.id === m.id ? m : item));
    setRotationOrder(prev => {
      const exists = prev.includes(m.id);
      if (m.isDutyRequired && !exists) return [...prev, m.id];
      if (!m.isDutyRequired && exists) return prev.filter(id => id !== m.id);
      return prev;
    });
  };

  const removeMember = (id: string) => {
    if (!confirm('确定要从系统中彻底移除该成员及其所有关联考勤、上井、值班数据吗？')) return;
    setMembers(prev => prev.filter(m => m.id !== id));
    setRotationOrder(prev => prev.filter(mid => mid !== id));
    setAttendances(prev => prev.filter(a => a.memberId !== id));
    setLeaves(prev => prev.filter(l => l.memberId !== id));
    setWellDuties(prev => prev.filter(wd => wd.memberId !== id));
    setDuties(prev => prev.filter(d => d.memberId !== id));
  };

  const addAttendance = (record: AttendanceRecord) => setAttendances(prev => {
    const filtered = prev.filter(r => !(r.memberId === record.memberId && r.date === record.date));
    return [...filtered, record];
  });

  const addLeave = (record: LeaveRecord) => setLeaves(prev => [...prev, record]);
  const addWellDuty = (record: WellDutyRecord) => setWellDuties(prev => [...prev, record]);
  const addDuty = (record: DutyRecord) => setDuties(prev => {
    const filtered = prev.filter(d => d.date !== record.date);
    return [...filtered, record];
  });

  const batchAddDuties = (newDuties: DutyRecord[]) => {
    const dates = new Set(newDuties.map(d => d.date));
    setDuties(prev => [...prev.filter(d => !dates.has(d.date)), ...newDuties]);
  };

  const addHoliday = (holiday: Holiday) => setHolidays(prev => [...prev.filter(h => h.date !== holiday.date), holiday]);
  const addWorkdayShift = (shift: WorkdayShift) => setWorkdayShifts(prev => [...prev.filter(s => s.date !== shift.date), shift]);
  const deleteLeave = (id: string) => setLeaves(prev => prev.filter(l => l.id !== id));
  const deleteWellDuty = (id: string) => setWellDuties(prev => prev.filter(w => w.id !== id));
  const deleteDuty = (id: string) => setDuties(prev => prev.filter(d => d.id !== id));
  const deleteHoliday = (id: string) => setHolidays(prev => prev.filter(h => h.id !== id));
  const deleteShift = (id: string) => setWorkdayShifts(prev => prev.filter(s => s.id !== id));

  const handleSyncHolidays = (h: Holiday[], s: WorkdayShift[]) => {
    setHolidays(prev => {
      const newDates = new Set(h.map(i => i.date));
      return [...prev.filter(i => !newDates.has(i.date)), ...h];
    });
    setWorkdayShifts(prev => {
      const newDates = new Set(s.map(i => i.date));
      return [...prev.filter(i => !newDates.has(i.date)), ...s];
    });
  };

  if (!isLoaded) return <div className="min-h-screen flex items-center justify-center bg-slate-50 font-black text-slate-400 animate-pulse">系统初始化中...</div>;

  return (
    <Layout activeTab={activeTab} setActiveTab={setActiveTab}>
      {activeTab === 'dashboard' && <DashboardView members={members} attendances={attendances} leaves={leaves} wellDuties={wellDuties} />}
      {activeTab === 'members' && <MembersView members={members} onAdd={addMember} onUpdate={updateMember} onRemove={removeMember} />}
      {activeTab === 'attendance' && <AttendanceView members={members} attendances={attendances} onSave={addAttendance} />}
      {activeTab === 'leave' && <LeaveView members={members} leaves={leaves} holidays={holidays} shifts={workdayShifts} onSave={addLeave} onDelete={deleteLeave} onSyncHolidays={handleSyncHolidays} />}
      {activeTab === 'duty' && <DutyView members={members} duties={duties} holidays={holidays} shifts={workdayShifts} rotationOrder={rotationOrder} setRotationOrder={setRotationOrder} onSave={addDuty} onBatchSave={batchAddDuties} onDelete={deleteDuty} onAddHoliday={addHoliday} onDeleteHoliday={deleteHoliday} onAddShift={addWorkdayShift} onDeleteShift={deleteShift} onSyncHolidays={handleSyncHolidays} />}
      {activeTab === 'wellduty' && <WellDutyView members={members} wellDuties={wellDuties} onSave={addWellDuty} onDelete={deleteWellDuty} />}
      {activeTab === 'reports' && <ReportsView members={members} attendances={attendances} leaves={leaves} wellDuties={wellDuties} duties={duties} holidays={holidays} shifts={workdayShifts} />}
    </Layout>
  );
};

export default App;
