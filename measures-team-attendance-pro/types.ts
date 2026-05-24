
export enum LeaveType {
  MORNING = '上午',
  AFTERNOON = '下午',
  FULL_DAY = '全天',
  ANNUAL = '年休假'
}

export enum AttendanceStatus {
  PRESENT = '已签到',
  ABSENT = '缺勤',
  LATE = '迟到'
}

export enum DutyType {
  WEEKEND = '周末值班',
  HOLIDAY = '法定假日值班'
}

export interface Member {
  id: string;
  name: string;
  position: string;
  annualLeaveEntitlement: number; 
  isWellDutyRequired: boolean; // 上井考核对象
  isDutyRequired: boolean;      // 新增：值班轮转对象
}

export interface Holiday {
  id: string;
  date: string;
  name: string;
}

export interface WorkdayShift {
  id: string;
  date: string;
  name: string;
}

export interface AttendanceRecord {
  id: string;
  memberId: string;
  date: string; 
  status: AttendanceStatus;
}

export interface LeaveRecord {
  id: string;
  memberId: string;
  date: string;
  type: LeaveType;
  duration: number; 
  reason: string;
}

export interface WellDutyRecord {
  id: string;
  memberId: string;
  date: string;
  wellName: string;
  description: string;
  photo?: string; 
}

export interface DutyRecord {
  id: string;
  memberId: string;
  date: string;
  type: DutyType;
  note?: string;
}
