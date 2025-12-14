import { AuthUser, LoginResponse } from './types';

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:3001/api';
const SERVER_BASE = import.meta.env.VITE_SERVER_BASE || 'http://localhost:3001';

// 辅助函数：将相对路径转换为完整URL
export function getFullUrl(path: string | undefined | null): string {
  if (!path) return '';
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  if (path.startsWith('/uploads/')) return `${SERVER_BASE}${path}`;
  return path;
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem('token');
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || res.statusText);
  }
  return res.json() as Promise<T>;
}

export const api = {
  login(body: { username: string; password: string }) {
    return request<LoginResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(body),
    });
  },
  signup(body: { username: string; password: string; phone?: string; group_name?: string }) {
    return request<{ message: string }>('/auth/signup', {
      method: 'POST',
      body: JSON.stringify(body),
    });
  },
  profile() {
    return request<{ user: AuthUser }>('/auth/profile');
  },
  // 论坛管理 API
  forumPostDetail(id: number) {
    return request<{ post: any; replies: any[] }>(`/forum/posts/${id}`);
  },
  pinPost(id: number, is_pinned: boolean) {
    return request<{ message: string }>(`/forum/posts/${id}/pin`, {
      method: 'PATCH',
      body: JSON.stringify({ is_pinned }),
    });
  },
  archivePost(id: number, archived: boolean) {
    return request<{ message: string }>(`/forum/posts/${id}/archive`, {
      method: 'PATCH',
      body: JSON.stringify({ archived }),
    });
  },
  deletePost(id: number) {
    return request<{ message: string }>(`/forum/posts/${id}`, { method: 'DELETE' });
  },
  deleteReply(id: number) {
    return request<{ message: string }>(`/forum/replies/${id}`, { method: 'DELETE' });
  },
  // 用户管理 API
  getUsers(page = 1, limit = 20) {
    return request<{ items: any[]; pagination: any }>(`/auth/users?page=${page}&limit=${limit}`);
  },
  updateUser(id: number, body: { role?: string; phone?: string; group_name?: string }) {
    return request<{ message: string }>(`/auth/users/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(body),
    });
  },
  deleteUser(id: number) {
    return request<{ message: string }>(`/auth/users/${id}`, { method: 'DELETE' });
  },
  createUser(body: { username: string; password: string; role?: string; phone?: string; group_name?: string }) {
    return request<{ message: string }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(body),
    });
  },
  forumPosts() {
    return request<{ items: any[] }>('/forum/posts');
  },
  createPost(body: { title: string; content: string; category: string; images?: string[] }) {
    return request<{ message: string }>('/forum/posts', {
      method: 'POST',
      body: JSON.stringify(body),
    });
  },
  replyPost(id: number, body: { content: string }) {
    return request<{ message: string }>(`/forum/posts/${id}/replies`, {
      method: 'POST',
      body: JSON.stringify(body),
    });
  },
  situations() {
    return request<{ items: any[] }>('/situations');
  },
  problemWells() {
    return request<{ items: any[] }>('/problem-wells');
  },
  productionIndicators() {
    return request<{ items: any[] }>('/production/indicators');
  },
  createProductionIndicator(body: { metric_date: string; name: string; value: number; extra?: any }) {
    return request<{ message: string }>('/production/indicators', {
      method: 'POST',
      body: JSON.stringify(body),
    });
  },
  reports() {
    return request<{ items: any[] }>('/reports');
  },
  createReport(body: { title: string; month: string; file_url: string }) {
    return request<{ message: string }>('/reports', {
      method: 'POST',
      body: JSON.stringify(body),
    });
  },
  createSituation(body: { name: string; category: string; date: string; publisher: string; status: string; details: string }) {
    return request<{ message: string }>('/situations', {
      method: 'POST',
      body: JSON.stringify(body),
    });
  },
  deleteSituation(id: number) {
    return request<{ message: string }>(`/situations/${id}`, { method: 'DELETE' });
  },
  updateSituation(id: number, body: any) {
    return request<{ message: string }>(`/situations/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(body),
    });
  },
  createProblemWell(body: {
    well_no: string;
    block: string;
    date: string;
    reason: string;
    liquid: number;
    oil: number;
    advice: string;
    predicted_gain: number;
    normal_dynagraph_url?: string;
    current_dynagraph_url?: string;
  }) {
    return request<{ message: string }>('/problem-wells', {
      method: 'POST',
      body: JSON.stringify(body),
    });
  },
  deleteProblemWell(id: number) {
    return request<{ message: string }>(`/problem-wells/${id}`, { method: 'DELETE' });
  },
  updateProblemWell(id: number, body: any) {
    return request<{ message: string }>(`/problem-wells/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(body),
    });
  },
  deleteProductionIndicator(id: number) {
    return request<{ message: string }>(`/production/indicators/${id}`, { method: 'DELETE' });
  },
  updateProductionIndicator(id: number, body: { metric_date: string; name: string; value: number; extra?: any }) {
    return request<{ message: string }>(`/production/indicators/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(body),
    });
  },
  deleteReport(id: number) {
    return request<{ message: string }>(`/reports/${id}`, { method: 'DELETE' });
  },
  updateReport(id: number, body: { title: string; month: string; file_url: string }) {
    return request<{ message: string }>(`/reports/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(body),
    });
  },
  async upload(file: File) {
    const token = localStorage.getItem('token');
    const form = new FormData();
    form.append('file', file);
    const res = await fetch(`${API_BASE}/upload`, {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      body: form,
    });
    if (!res.ok) {
      const text = await res.text();
      throw new Error(text || res.statusText);
    }
    return (await res.json()) as { url: string };
  },
  // ========== 内容管理 API ==========
  getSiteConfig() {
    return request<{ config: Record<string, any> }>('/content/config');
  },
  setSiteConfig(key: string, value: string, type = 'text') {
    return request<{ message: string }>('/content/config', {
      method: 'POST',
      body: JSON.stringify({ key, value, type }),
    });
  },
  // 班组成员
  getMembers() {
    return request<{ items: any[] }>('/content/members');
  },
  createMember(body: any) {
    return request<{ message: string }>('/content/members', {
      method: 'POST',
      body: JSON.stringify(body),
    });
  },
  updateMember(id: number, body: any) {
    return request<{ message: string }>(`/content/members/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(body),
    });
  },
  deleteMember(id: number) {
    return request<{ message: string }>(`/content/members/${id}`, { method: 'DELETE' });
  },
  // 新闻头条
  getNews() {
    return request<{ items: any[] }>('/content/news');
  },
  getAllNews() {
    return request<{ items: any[] }>('/content/news/all');
  },
  createNews(body: any) {
    return request<{ message: string }>('/content/news', {
      method: 'POST',
      body: JSON.stringify(body),
    });
  },
  updateNews(id: number, body: any) {
    return request<{ message: string }>(`/content/news/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(body),
    });
  },
  deleteNews(id: number) {
    return request<{ message: string }>(`/content/news/${id}`, { method: 'DELETE' });
  },
  // 生产指标图表
  getIndicatorCharts() {
    return request<{ items: any[] }>('/content/indicator-charts');
  },
  saveIndicatorChart(body: { chart_key: string; title: string; image_url: string; sort_order?: number }) {
    return request<{ message: string }>('/content/indicator-charts', {
      method: 'POST',
      body: JSON.stringify(body),
    });
  },
  updateIndicatorChart(key: string, body: { title: string; image_url: string; sort_order?: number }) {
    return request<{ message: string }>(`/content/indicator-charts/${key}`, {
      method: 'PATCH',
      body: JSON.stringify(body),
    });
  },
  // 班组风采轮播图
  getTeamPhotos() {
    return request<{ items: any[] }>('/content/team-photos');
  },
  getAllTeamPhotos() {
    return request<{ items: any[] }>('/content/team-photos/all');
  },
  addTeamPhoto(body: { image_url: string; title?: string; sort_order?: number }) {
    return request<{ message: string }>('/content/team-photos', {
      method: 'POST',
      body: JSON.stringify(body),
    });
  },
  deleteTeamPhoto(id: number) {
    return request<{ message: string }>(`/content/team-photos/${id}`, { method: 'DELETE' });
  },
  // 日常跟踪图表
  getTrackingCharts(category: string) {
    return request<{ items: any[] }>(`/content/tracking-charts?category=${category}`);
  },
  saveTrackingChart(body: { chart_key: string; title: string; image_url: string; category: string; sort_order?: number }) {
    return request<{ message: string }>('/content/tracking-charts', {
      method: 'POST',
      body: JSON.stringify(body),
    });
  },
  // 月度报表下载
  getMonthlyReports(category: string, year?: number) {
    const y = year || new Date().getFullYear();
    return request<{ items: any[] }>(`/content/monthly-reports?category=${category}&year=${y}`);
  },
  saveMonthlyReport(body: { year: number; month: number; title?: string; file_url: string; category: string }) {
    return request<{ message: string }>('/content/monthly-reports', {
      method: 'POST',
      body: JSON.stringify(body),
    });
  },
  deleteMonthlyReport(id: number) {
    return request<{ message: string }>(`/content/monthly-reports/${id}`, { method: 'DELETE' });
  },
  // ========== 值班管理 API ==========
  getDutyRoster() {
    return request<{ items: any[] }>('/duty/roster');
  },
  addDutyPerson(body: { name: string; position?: string; phone?: string; sort_order?: number }) {
    return request<{ message: string }>('/duty/roster', {
      method: 'POST',
      body: JSON.stringify(body),
    });
  },
  updateDutyPerson(id: number, body: { name?: string; position?: string; phone?: string; sort_order?: number; is_active?: number }) {
    return request<{ message: string }>(`/duty/roster/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(body),
    });
  },
  deleteDutyPerson(id: number) {
    return request<{ message: string }>(`/duty/roster/${id}`, { method: 'DELETE' });
  },
  getTodayDuty() {
    return request<{ name: string; position: string; shiftTime: string; isOverride: boolean }>('/duty/today');
  },
  getDutyOverrides() {
    return request<{ items: any[] }>('/duty/overrides');
  },
  setDutyOverride(body: { duty_date: string; name: string; position?: string; reason?: string }) {
    return request<{ message: string }>('/duty/override', {
      method: 'POST',
      body: JSON.stringify(body),
    });
  },
  deleteDutyOverride(date: string) {
    return request<{ message: string }>(`/duty/override/${date}`, { method: 'DELETE' });
  },
  // ========== 生产指标曲线数据 API ==========
  getIndicatorExcelData() {
    return request<{ data: any[] }>('/production/excel-data');
  },
  async uploadIndicatorExcel(file: File) {
    const token = localStorage.getItem('token');
    const form = new FormData();
    form.append('file', file);
    const res = await fetch(`${API_BASE}/production/excel-upload`, {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      body: form,
    });
    if (!res.ok) {
      const text = await res.text();
      throw new Error(text || res.statusText);
    }
    return (await res.json()) as { message: string; data: any[] };
  },
  // ========== 措施井跟踪 API ==========
  getMeasureData() {
    return request<{ items: any[] }>('/measure/data');
  },
  getMeasureReport() {
    return request<{ effectiveness: any[]; monthlyStats: any[]; measureTypeStats: any[] }>('/measure/report');
  },
  async uploadMeasureExcel(file: File) {
    const token = localStorage.getItem('token');
    const form = new FormData();
    form.append('file', file);
    const res = await fetch(`${API_BASE}/measure/upload`, {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      body: form,
    });
    if (!res.ok) {
      const text = await res.text();
      throw new Error(text || res.statusText);
    }
    return (await res.json()) as { message: string; count: number };
  },
  // ========== 注汽井数据 API ==========
  getSteamInjectionData() {
    return request<{ data: any; fileName: string | null; uploadedAt: string | null }>('/steam-injection/data');
  },
  async uploadSteamInjectionExcel(file: File) {
    const token = localStorage.getItem('token');
    const form = new FormData();
    form.append('file', file);
    const res = await fetch(`${API_BASE}/steam-injection/upload`, {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      body: form,
    });
    if (!res.ok) {
      const text = await res.text();
      throw new Error(text || res.statusText);
    }
    return (await res.json()) as { message: string; count: number };
  },
  // ========== 对比分析数据 API ==========
  getComparisonData(page = 1, pageSize = 5000, all = false) {
    return request<{ 
      data: any[] | null; 
      fileName: string | null; 
      uploadedAt: string | null;
      total: number;
      page: number;
      pageSize: number;
      totalPages: number;
    }>(`/comparison/data?page=${page}&pageSize=${pageSize}&all=${all}`);
  },
  getComparisonMeta() {
    return request<{ fileName: string | null; uploadedAt: string | null; total: number }>('/comparison/meta');
  },
  async uploadComparisonExcel(file: File) {
    const token = localStorage.getItem('token');
    const form = new FormData();
    form.append('file', file);
    const res = await fetch(`${API_BASE}/comparison/upload`, {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      body: form,
    });
    if (!res.ok) {
      const text = await res.text();
      throw new Error(text || res.statusText);
    }
    return (await res.json()) as { message: string; count: number };
  },
  deleteComparisonData() {
    return request<{ message: string }>('/comparison/data', { method: 'DELETE' });
  },
  // ========== 注窜井管理 API ==========
  getZhuchuanWells() {
    return request<{ items: any[] }>('/zhuchuan');
  },
  createZhuchuanWell(body: {
    well_no: string;
    block: string;
    status: string;
    start_date: string;
    water_content: number;
    oil_production: number;
    liquid_production: number;
    severity: string;
    notes: string;
  }) {
    return request<{ message: string }>('/zhuchuan', {
      method: 'POST',
      body: JSON.stringify(body),
    });
  },
  updateZhuchuanWell(id: number, body: any) {
    return request<{ message: string }>(`/zhuchuan/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(body),
    });
  },
  deleteZhuchuanWell(id: number) {
    return request<{ message: string }>(`/zhuchuan/${id}`, { method: 'DELETE' });
  },
};

