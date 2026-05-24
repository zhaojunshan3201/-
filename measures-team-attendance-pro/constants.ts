
import { Member } from './types';

export const INITIAL_MEMBERS: Member[] = [
  { id: '1', name: '张三', position: '班长', annualLeaveEntitlement: 15, isWellDutyRequired: true, isDutyRequired: true },
  { id: '2', name: '李四', position: '技术员', annualLeaveEntitlement: 10, isWellDutyRequired: true, isDutyRequired: true },
  { id: '3', name: '王五', position: '操作工', annualLeaveEntitlement: 5, isWellDutyRequired: true, isDutyRequired: true },
  { id: '4', name: '赵六', position: '操作工', annualLeaveEntitlement: 5, isWellDutyRequired: false, isDutyRequired: true },
  { id: '5', name: '钱七', position: '安全员', annualLeaveEntitlement: 10, isWellDutyRequired: false, isDutyRequired: false },
];
