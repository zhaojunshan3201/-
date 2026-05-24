import { AuthUser, LoginResponse } from './types';

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:3001/api';
const SERVER_BASE = import.meta.env.VITE_SERVER_BASE || 'http://localhost:3001';
const REQUEST_TIMEOUT = 15000; // 15秒超时

export function getFullUrl(path) {
  if (!path) return '';
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  if (path.startsWith('/uploads/')) return SERVER_BASE + path;
  return path;
}

function parseErrorMessage(text, fallback) {
  if (!text) return fallback;
  try {
    const json = JSON.parse(text);
    return json.message || fallback;
  } catch {
    return text || fallback;
  }
}

// 带超时的fetch
async function fetchWithTimeout(url, options, timeout = REQUEST_TIMEOUT) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);
  
  try {
    const res = await fetch(url, { ...options, signal: controller.signal });
    clearTimeout(timeoutId);
    return res;
  } catch (err) {
    clearTimeout(timeoutId);
    if (err.name === 'AbortError') {
      throw new Error('请求超时，请检查网络连接');
    }
    throw err;
  }
}

async function request(path, options = {}) {
  const token = localStorage.getItem('token');
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };
  if (token) headers.Authorization = 'Bearer ' + token;

  const res = await fetchWithTimeout(API_BASE + path, { ...options, headers });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(parseErrorMessage(text, res.statusText));
  }
  return res.json();
}

export const api = {
  login(body) { return request('/auth/login', { method: 'POST', body: JSON.stringify(body) }); },
  signup(body) { return request('/auth/signup', { method: 'POST', body: JSON.stringify(body) }); },
  profile() { return request('/auth/profile'); },
  changePassword(body) { return request('/auth/change-password', { method: 'POST', body: JSON.stringify(body) }); },
  forumPostDetail(id) { return request('/forum/posts/' + id); },
  pinPost(id, is_pinned) { return request('/forum/posts/' + id + '/pin', { method: 'PATCH', body: JSON.stringify({ is_pinned }) }); },
  archivePost(id, archived) { return request('/forum/posts/' + id + '/archive', { method: 'PATCH', body: JSON.stringify({ archived }) }); },
  deletePost(id) { return request('/forum/posts/' + id, { method: 'DELETE' }); },
  deleteReply(id) { return request('/forum/replies/' + id, { method: 'DELETE' }); },
  getUsers(page = 1, limit = 20) { return request('/auth/users?page=' + page + '&limit=' + limit); },
  updateUser(id, body) { return request('/auth/users/' + id, { method: 'PATCH', body: JSON.stringify(body) }); },
  deleteUser(id) { return request('/auth/users/' + id, { method: 'DELETE' }); },
  createUser(body) { return request('/auth/register', { method: 'POST', body: JSON.stringify(body) }); },
  forumPosts() { return request('/forum/posts'); },
  createPost(body) { return request('/forum/posts', { method: 'POST', body: JSON.stringify(body) }); },
  replyPost(id, body) { return request('/forum/posts/' + id + '/replies', { method: 'POST', body: JSON.stringify(body) }); },
  situations() { return request('/situations'); },
  problemWells() { return request('/problem-wells'); },
  productionIndicators() { return request('/production/indicators'); },
  createProductionIndicator(body) { return request('/production/indicators', { method: 'POST', body: JSON.stringify(body) }); },
  reports() { return request('/reports'); },
  createReport(body) { return request('/reports', { method: 'POST', body: JSON.stringify(body) }); },
  createSituation(body) { return request('/situations', { method: 'POST', body: JSON.stringify(body) }); },
  deleteSituation(id) { return request('/situations/' + id, { method: 'DELETE' }); },
  updateSituation(id, body) { return request('/situations/' + id, { method: 'PATCH', body: JSON.stringify(body) }); },
  createProblemWell(body) { return request('/problem-wells', { method: 'POST', body: JSON.stringify(body) }); },
  deleteProblemWell(id) { return request('/problem-wells/' + id, { method: 'DELETE' }); },
  updateProblemWell(id, body) { return request('/problem-wells/' + id, { method: 'PATCH', body: JSON.stringify(body) }); },
  deleteProductionIndicator(id) { return request('/production/indicators/' + id, { method: 'DELETE' }); },
  updateProductionIndicator(id, body) { return request('/production/indicators/' + id, { method: 'PATCH', body: JSON.stringify(body) }); },
  deleteReport(id) { return request('/reports/' + id, { method: 'DELETE' }); },
  updateReport(id, body) { return request('/reports/' + id, { method: 'PATCH', body: JSON.stringify(body) }); },
  async upload(file) {
    const token = localStorage.getItem('token');
    const form = new FormData();
    form.append('file', file);
    const res = await fetch(API_BASE + '/upload', {
      method: 'POST',
      headers: token ? { Authorization: 'Bearer ' + token } : undefined,
      body: form,
    });
    if (!res.ok) {
      const text = await res.text();
      throw new Error(parseErrorMessage(text, res.statusText));
    }
    return await res.json();
  },
  getSiteConfig() { return request('/content/config'); },
  setSiteConfig(key: string, value: string, type: string = 'text') { return request('/content/config', { method: 'POST', body: JSON.stringify({ key, value, type }) }); },
  getMembers() { return request('/content/members'); },
  createMember(body) { return request('/content/members', { method: 'POST', body: JSON.stringify(body) }); },
  updateMember(id, body) { return request('/content/members/' + id, { method: 'PATCH', body: JSON.stringify(body) }); },
  deleteMember(id) { return request('/content/members/' + id, { method: 'DELETE' }); },
  getNews() { return request('/content/news'); },
  getAllNews() { return request('/content/news/all'); },
  createNews(body) { return request('/content/news', { method: 'POST', body: JSON.stringify(body) }); },
  updateNews(id, body) { return request('/content/news/' + id, { method: 'PATCH', body: JSON.stringify(body) }); },
  deleteNews(id) { return request('/content/news/' + id, { method: 'DELETE' }); },
  getIndicatorCharts() { return request('/content/indicator-charts'); },
  saveIndicatorChart(body) { return request('/content/indicator-charts', { method: 'POST', body: JSON.stringify(body) }); },
  updateIndicatorChart(key, body) { return request('/content/indicator-charts/' + key, { method: 'PATCH', body: JSON.stringify(body) }); },
  getTeamPhotos() { return request('/content/team-photos'); },
  getAllTeamPhotos() { return request('/content/team-photos/all'); },
  addTeamPhoto(body) { return request('/content/team-photos', { method: 'POST', body: JSON.stringify(body) }); },
  deleteTeamPhoto(id) { return request('/content/team-photos/' + id, { method: 'DELETE' }); },
  getTrackingCharts(category) { return request('/content/tracking-charts?category=' + category); },
  saveTrackingChart(body) { return request('/content/tracking-charts', { method: 'POST', body: JSON.stringify(body) }); },
  getMonthlyReports(category: string, year?: number) {
    const y = year || new Date().getFullYear();
    return request('/content/monthly-reports?category=' + category + '&year=' + y);
  },
  saveMonthlyReport(body) { return request('/content/monthly-reports', { method: 'POST', body: JSON.stringify(body) }); },
  deleteMonthlyReport(id) { return request('/content/monthly-reports/' + id, { method: 'DELETE' }); },
  getDutyRoster() { return request('/duty/roster'); },
  addDutyPerson(body) { return request('/duty/roster', { method: 'POST', body: JSON.stringify(body) }); },
  updateDutyPerson(id, body) { return request('/duty/roster/' + id, { method: 'PATCH', body: JSON.stringify(body) }); },
  deleteDutyPerson(id) { return request('/duty/roster/' + id, { method: 'DELETE' }); },
  getTodayDuty() { return request('/duty/today'); },
  getDutyOverrides() { return request('/duty/overrides'); },
  setDutyOverride(body) { return request('/duty/override', { method: 'POST', body: JSON.stringify(body) }); },
  deleteDutyOverride(date) { return request('/duty/override/' + date, { method: 'DELETE' }); },
  getIndicatorExcelData() { return request('/production/excel-data'); },
  async uploadIndicatorExcel(file) {
    const token = localStorage.getItem('token');
    const form = new FormData();
    form.append('file', file);
    const res = await fetch(API_BASE + '/production/excel-upload', {
      method: 'POST',
      headers: token ? { Authorization: 'Bearer ' + token } : undefined,
      body: form,
    });
    if (!res.ok) {
      const text = await res.text();
      throw new Error(parseErrorMessage(text, res.statusText));
    }
    return await res.json();
  },
  getMeasureData() { return request('/measure/data'); },
  getMeasureReport() { return request('/measure/report'); },
  async uploadMeasureExcel(file) {
    const token = localStorage.getItem('token');
    const form = new FormData();
    form.append('file', file);
    const res = await fetch(API_BASE + '/measure/upload', {
      method: 'POST',
      headers: token ? { Authorization: 'Bearer ' + token } : undefined,
      body: form,
    });
    if (!res.ok) {
      const text = await res.text();
      throw new Error(parseErrorMessage(text, res.statusText));
    }
    return await res.json();
  },
  getSteamInjectionData() { return request('/steam-injection/data'); },
  async uploadSteamInjectionExcel(file) {
    const token = localStorage.getItem('token');
    const form = new FormData();
    form.append('file', file);
    const res = await fetch(API_BASE + '/steam-injection/upload', {
      method: 'POST',
      headers: token ? { Authorization: 'Bearer ' + token } : undefined,
      body: form,
    });
    if (!res.ok) {
      const text = await res.text();
      throw new Error(parseErrorMessage(text, res.statusText));
    }
    return await res.json();
  },
  getComparisonData(page = 1, pageSize = 5000, all = false) {
    return request('/comparison/data?page=' + page + '&pageSize=' + pageSize + '&all=' + all);
  },
  getComparisonMeta() { return request('/comparison/meta'); },
  async uploadComparisonExcel(file) {
    const token = localStorage.getItem('token');
    const form = new FormData();
    form.append('file', file);
    const res = await fetch(API_BASE + '/comparison/upload', {
      method: 'POST',
      headers: token ? { Authorization: 'Bearer ' + token } : undefined,
      body: form,
    });
    if (!res.ok) {
      const text = await res.text();
      throw new Error(parseErrorMessage(text, res.statusText));
    }
    return await res.json();
  },
  deleteComparisonData() { return request('/comparison/data', { method: 'DELETE' }); },
  getZhuchuanWells() { return request('/zhuchuan'); },
  createZhuchuanWell(body) { return request('/zhuchuan', { method: 'POST', body: JSON.stringify(body) }); },
  updateZhuchuanWell(id, body) { return request('/zhuchuan/' + id, { method: 'PATCH', body: JSON.stringify(body) }); },
  deleteZhuchuanWell(id) { return request('/zhuchuan/' + id, { method: 'DELETE' }); },
  
  // ========== 新闻系统API ==========
  // 获取新闻详情
  getNewsDetail(id) { return request('/content/news/' + id); },
  
  // 评论相关
  getNewsComments(newsId, page = 1, limit = 20) { 
    return request('/news/' + newsId + '/comments?page=' + page + '&limit=' + limit); 
  },
  addNewsComment(newsId, content) { 
    return request('/news/' + newsId + '/comments', { method: 'POST', body: JSON.stringify({ content }) }); 
  },
  deleteComment(commentId) { 
    return request('/comments/' + commentId, { method: 'DELETE' }); 
  },
  getAdminComments(page = 1, limit = 20, newsId = null, search = '') {
    let url = '/admin/comments?page=' + page + '&limit=' + limit;
    if (newsId) url += '&newsId=' + newsId;
    if (search) url += '&search=' + encodeURIComponent(search);
    return request(url);
  },
  batchDeleteComments(ids) {
    return request('/admin/comments/batch-delete', { method: 'POST', body: JSON.stringify({ ids }) });
  },
  
  // 点赞相关
  likeNews(newsId) { return request('/news/' + newsId + '/like', { method: 'POST' }); },
  getNewsLikeStatus(newsId) { return request('/news/' + newsId + '/like-status'); },
  likeComment(commentId) { return request('/comments/' + commentId + '/like', { method: 'POST' }); },
  getCommentLikeStatus(commentId) { return request('/comments/' + commentId + '/like-status'); },
  
  // 媒体文件上传
  async uploadMedia(file) {
    const token = localStorage.getItem('token');
    const form = new FormData();
    form.append('file', file);
    const res = await fetch(API_BASE + '/upload/media', {
      method: 'POST',
      headers: token ? { Authorization: 'Bearer ' + token } : undefined,
      body: form,
    });
    if (!res.ok) {
      const text = await res.text();
      throw new Error(parseErrorMessage(text, res.statusText));
    }
    return await res.json();
  },
  getMediaFiles(type = '', page = 1, limit = 20) {
    let url = '/upload/media?page=' + page + '&limit=' + limit;
    if (type) url += '&type=' + type;
    return request(url);
  },
  deleteMediaFile(id) { return request('/upload/media/' + id, { method: 'DELETE' }); },

  // ========== 考勤系统API ==========
  // 合并API - 一次获取所有考勤数据（推荐使用，减少请求次数）
  getAttendanceAll() { return request('/attendance/all'); },
  
  // 成员管理
  getAttendanceMembers() { return request('/attendance/members'); },
  createAttendanceMember(body) { return request('/attendance/members', { method: 'POST', body: JSON.stringify(body) }); },
  updateAttendanceMember(id, body) { return request('/attendance/members/' + id, { method: 'PATCH', body: JSON.stringify(body) }); },
  deleteAttendanceMember(id) { return request('/attendance/members/' + id, { method: 'DELETE' }); },
  
  // 签到记录
  getAttendanceRecords() { return request('/attendance/records'); },
  saveAttendanceRecord(body) { return request('/attendance/records', { method: 'POST', body: JSON.stringify(body) }); },
  
  // 请假记录
  getAttendanceLeaves() { return request('/attendance/leaves'); },
  saveAttendanceLeave(body) { return request('/attendance/leaves', { method: 'POST', body: JSON.stringify(body) }); },
  deleteAttendanceLeave(id) { return request('/attendance/leaves/' + id, { method: 'DELETE' }); },
  
  // 上井考核
  getAttendanceWellDuties() { return request('/attendance/well-duties'); },
  saveAttendanceWellDuty(body) { return request('/attendance/well-duties', { method: 'POST', body: JSON.stringify(body) }); },
  deleteAttendanceWellDuty(id) { return request('/attendance/well-duties/' + id, { method: 'DELETE' }); },
  async uploadWellDutyPhoto(file) {
    const token = localStorage.getItem('token');
    const form = new FormData();
    form.append('photo', file);
    const res = await fetch(API_BASE + '/attendance/well-duties/upload', {
      method: 'POST',
      headers: token ? { Authorization: 'Bearer ' + token } : undefined,
      body: form,
    });
    if (!res.ok) {
      const text = await res.text();
      throw new Error(parseErrorMessage(text, res.statusText));
    }
    return await res.json();
  },
  
  // 值班记录
  getAttendanceDuties() { return request('/attendance/duties'); },
  saveAttendanceDuty(body) { return request('/attendance/duties', { method: 'POST', body: JSON.stringify(body) }); },
  batchSaveAttendanceDuties(duties) { return request('/attendance/duties/batch', { method: 'POST', body: JSON.stringify({ duties }) }); },
  deleteAttendanceDuty(id) { return request('/attendance/duties/' + id, { method: 'DELETE' }); },
  
  // 法定假日
  getAttendanceHolidays() { return request('/attendance/holidays'); },
  saveAttendanceHoliday(body) { return request('/attendance/holidays', { method: 'POST', body: JSON.stringify(body) }); },
  batchSaveAttendanceHolidays(holidays) { return request('/attendance/holidays/batch', { method: 'POST', body: JSON.stringify({ holidays }) }); },
  deleteAttendanceHoliday(id) { return request('/attendance/holidays/' + id, { method: 'DELETE' }); },
  
  // 调休补班
  getAttendanceShifts() { return request('/attendance/shifts'); },
  saveAttendanceShift(body) { return request('/attendance/shifts', { method: 'POST', body: JSON.stringify(body) }); },
  batchSaveAttendanceShifts(shifts) { return request('/attendance/shifts/batch', { method: 'POST', body: JSON.stringify({ shifts }) }); },
  deleteAttendanceShift(id) { return request('/attendance/shifts/' + id, { method: 'DELETE' }); },
  
  // 值班轮换顺序
  getAttendanceRotationOrder() { return request('/attendance/rotation-order'); },
  saveAttendanceRotationOrder(order) { return request('/attendance/rotation-order', { method: 'POST', body: JSON.stringify({ order }) }); },
};
