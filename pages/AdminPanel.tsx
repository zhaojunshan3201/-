import React, { useEffect, useState } from 'react';
import { Plus, Upload, Trash2, Edit, Users, MessageSquare, Pin, Archive, Newspaper, UserCircle, Image, BarChart3, FileText } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api, getFullUrl } from '../api';
import { KeySituation, ProblemWell, ProductionIndicator } from '../types';
import RichTextEditor from '../components/RichTextEditor';

// 生产指标图表配置
const CHART_CONFIGS = [
  { key: 'chart1', title: '开井数 / 外输 / 井口液' },
  { key: 'chart2', title: '措施增油 / 盘库对比' },
  { key: 'chart3', title: '稀油用量 / 掺油比' },
  { key: 'chart4', title: '井口油 / 盘库趋势' },
  { key: 'chart5', title: '老井自然递减率' },
  { key: 'chart6', title: '综合含水率监测' },
];

// 日常跟踪图表配置
const MEASURE_CHARTS = [
  { key: 'measure1', title: '措施产油/预测曲线' },
  { key: 'measure2', title: '区块措施分布' },
  { key: 'measure3', title: '月度措施执行趋势' },
  { key: 'measure4', title: '措施类型构成' },
];
const OCCUPIED_CHARTS = [
  { key: 'occupied1', title: '总占产趋势' },
  { key: 'occupied2', title: '措施占产分析' },
  { key: 'occupied3', title: '注窜占产情况' },
  { key: 'occupied4', title: '检泵占产统计' },
];

const AdminPanel: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('news');
  const [situations, setSituations] = useState<KeySituation[]>([]);
  const [problemWells, setProblemWells] = useState<ProblemWell[]>([]);
  const [reports, setReports] = useState<any[]>([]);
  const [posts, setPosts] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [news, setNews] = useState<any[]>([]);
  const [members, setMembers] = useState<any[]>([]);
  const [indicatorCharts, setIndicatorCharts] = useState<any[]>([]);
  const [siteConfig, setSiteConfig] = useState<Record<string, string>>({});
  const [teamPhotos, setTeamPhotos] = useState<any[]>([]);
  const [trackingCharts, setTrackingCharts] = useState<any[]>([]);
  const [monthlyReports, setMonthlyReports] = useState<any[]>([]);
  const [dutyRoster, setDutyRoster] = useState<any[]>([]);
  const [dutyOverrides, setDutyOverrides] = useState<any[]>([]);
  const [zhuchuanWells, setZhuchuanWells] = useState<any[]>([]);
  
  // Forms
  const [formS, setFormS] = useState({ name: '', category: '', date: '', publisher: '', status: '', details: '' });
  const [formW, setFormW] = useState({ well_no: '', block: '', date: '', reason: '', liquid: '', oil: '', advice: '', predicted_gain: '', normal_dynagraph_url: '', current_dynagraph_url: '' });
  const [reportTitle, setReportTitle] = useState('');
  const [reportMonth, setReportMonth] = useState('');
  const [reportFile, setReportFile] = useState<File | null>(null);
  const [userForm, setUserForm] = useState({ username: '', password: '', role: 'user', phone: '', group_name: '' });
  const [newsForm, setNewsForm] = useState({ title: '', summary: '', content: '', image_url: '', publish_date: '', author: '', is_active: 1 });
  const [memberForm, setMemberForm] = useState({ name: '', gender: '男', age: '', contact: '', role: '', avatar: '', status: '在岗' });
  const [dutyForm, setDutyForm] = useState({ name: '', position: '', phone: '', sort_order: '' });
  const [overrideForm, setOverrideForm] = useState({ duty_date: '', name: '', position: '', reason: '' });
  const [zhuchuanForm, setZhuchuanForm] = useState({ well_no: '', block: '', status: 'active', start_date: '', water_content: '', oil_production: '', liquid_production: '', severity: 'medium', notes: '' });
  
  // Edit IDs
  const [editSId, setEditSId] = useState<number | null>(null);
  const [editWId, setEditWId] = useState<number | null>(null);
  const [editReportId, setEditReportId] = useState<number | null>(null);
  const [editUserId, setEditUserId] = useState<number | null>(null);
  const [editNewsId, setEditNewsId] = useState<number | null>(null);
  const [editMemberId, setEditMemberId] = useState<number | null>(null);
  const [editDutyId, setEditDutyId] = useState<number | null>(null);
  const [editZhuchuanId, setEditZhuchuanId] = useState<number | null>(null);
  
  const [search, setSearch] = useState('');
  const [uploading, setUploading] = useState(false);
  const pageSize = 10;

  const reload = () => {
    api.situations().then(res => setSituations(res.items as any)).catch(() => {});
    api.problemWells().then(res => setProblemWells(res.items as any)).catch(() => {});
    api.reports().then(res => setReports(res.items as any)).catch(() => {});
    api.forumPosts().then(res => setPosts(res.items as any)).catch(() => {});
    api.getUsers().then(res => setUsers(res.items as any)).catch(() => {});
    api.getAllNews().then(res => setNews(res.items as any)).catch(() => setNews([]));
    api.getMembers().then(res => setMembers(res.items as any)).catch(() => setMembers([]));
    api.getIndicatorCharts().then(res => setIndicatorCharts(res.items as any)).catch(() => setIndicatorCharts([]));
    api.getSiteConfig().then(res => setSiteConfig(res.config || {})).catch(() => {});
    api.getAllTeamPhotos().then(res => setTeamPhotos(res.items as any)).catch(() => setTeamPhotos([]));
    api.getTrackingCharts('measure').then(res => setTrackingCharts(prev => [...prev.filter(c => !c.chart_key?.startsWith('measure')), ...res.items])).catch(() => {});
    api.getTrackingCharts('occupied').then(res => setTrackingCharts(prev => [...prev.filter(c => !c.chart_key?.startsWith('occupied')), ...res.items])).catch(() => {});
    api.getTrackingCharts('production-status').then(res => setTrackingCharts(prev => [...prev.filter(c => !c.chart_key?.startsWith('status')), ...res.items])).catch(() => {});
    api.getTrackingCharts('abcd').then(res => setTrackingCharts(prev => [...prev.filter(c => !c.chart_key?.startsWith('abcd')), ...res.items])).catch(() => {});
    api.getTrackingCharts('block-measure').then(res => setTrackingCharts(prev => [...prev.filter(c => !c.chart_key?.startsWith('block')), ...res.items])).catch(() => {});
    api.getTrackingCharts('monthly-measure').then(res => setTrackingCharts(prev => [...prev.filter(c => !c.chart_key?.startsWith('month')), ...res.items])).catch(() => {});
    api.getTrackingCharts('measure-forecast').then(res => setTrackingCharts(prev => [...prev.filter(c => !c.chart_key?.startsWith('forecast')), ...res.items])).catch(() => {});
    api.getMonthlyReports('occupied').then(res => setMonthlyReports(res.items as any)).catch(() => setMonthlyReports([]));
    api.getDutyRoster().then(res => setDutyRoster(res.items as any)).catch(() => setDutyRoster([]));
    api.getDutyOverrides().then(res => setDutyOverrides(res.items as any)).catch(() => setDutyOverrides([]));
    api.getZhuchuanWells().then(res => setZhuchuanWells(res.items as any)).catch(() => setZhuchuanWells([]));
  };

  useEffect(() => { reload(); }, []);

  if (!user) return <div className="bg-white p-6 rounded shadow border">请先登录。</div>;
  if (user.role !== 'admin') return <div className="bg-white p-6 rounded shadow border">仅管理员可访问。</div>;

  // 分组的tabs结构 - 活泼多彩配色
  const tabGroups = [
    {
      name: '内容管理',
      colorClass: 'bg-gradient-to-r from-indigo-500 to-purple-500',
      tabs: [
        { id: 'news', label: '新闻头条', icon: Newspaper },
        { id: 'team-intro', label: '班组介绍', icon: FileText },
        { id: 'members', label: '班组成员', icon: UserCircle },
      ]
    },
    {
      name: '图表管理',
      colorClass: 'bg-gradient-to-r from-cyan-500 to-blue-500',
      tabs: [
        { id: 'tracking-charts', label: '跟踪图表', icon: Image },
        { id: 'monthly-reports', label: '月度报表', icon: Upload },
        { id: 'reports', label: '报表管理', icon: Upload },
      ]
    },
    {
      name: '数据管理',
      colorClass: 'bg-gradient-to-r from-emerald-500 to-teal-500',
      tabs: [
        { id: 'chart-images', label: '生产指标数据', icon: BarChart3 },
        { id: 'measure-data', label: '措施井数据', icon: Upload },
        { id: 'steam-injection-data', label: '注汽井数据', icon: Upload },
        { id: 'comparison-data', label: '对比分析数据', icon: Upload },
      ]
    },
    {
      name: '生产管理',
      colorClass: 'bg-gradient-to-r from-amber-500 to-orange-500',
      tabs: [
        { id: 'situations', label: '重点情况', icon: Plus },
        { id: 'wells', label: '问题井', icon: Image },
        { id: 'zhuchuan-wells', label: '注窜井管理', icon: Edit },
      ]
    },
    {
      name: '系统管理',
      colorClass: 'bg-gradient-to-r from-rose-500 to-pink-500',
      tabs: [
        { id: 'duty', label: '值班管理', icon: Users },
        { id: 'forum', label: '论坛管理', icon: MessageSquare },
        { id: 'users', label: '用户管理', icon: Users },
      ]
    },
  ];

  // 扁平化的tabs列表（用于查找）
  const tabs = tabGroups.flatMap(group => group.tabs);

  // 图片上传辅助函数
  const handleImageUpload = async (file: File): Promise<string> => {
    setUploading(true);
    try {
      const result = await api.upload(file);
      return result.url;
    } finally {
      setUploading(false);
    }
  };


  // Submit handlers
  const submitNews = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = { ...newsForm, is_active: newsForm.is_active ? 1 : 0 };
      if (editNewsId) {
        await api.updateNews(editNewsId, payload);
      } else {
        await api.createNews(payload);
      }
      setNewsForm({ title: '', summary: '', image_url: '', publish_date: '', author: '', is_active: 1 });
      setEditNewsId(null);
      reload();
    } catch (err: any) { alert(err.message); }
  };

  const submitMember = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = { ...memberForm, age: memberForm.age ? Number(memberForm.age) : null };
      if (editMemberId) {
        await api.updateMember(editMemberId, payload);
      } else {
        await api.createMember(payload);
      }
      setMemberForm({ name: '', gender: '男', age: '', contact: '', role: '', avatar: '', status: '在岗' });
      setEditMemberId(null);
      reload();
    } catch (err: any) { alert(err.message); }
  };

  const submitSituation = (e: React.FormEvent) => {
    e.preventDefault();
    const op = editSId ? api.updateSituation(editSId, formS) : api.createSituation(formS);
    op.then(() => { setFormS({ name: '', category: '', date: '', publisher: '', status: '', details: '' }); setEditSId(null); reload(); }).catch(err => alert(err.message));
  };

  const submitWell = (e: React.FormEvent) => {
    e.preventDefault();
    const payload = { ...formW, liquid: Number(formW.liquid || 0), oil: Number(formW.oil || 0), predicted_gain: Number(formW.predicted_gain || 0) } as any;
    const op = editWId ? api.updateProblemWell(editWId, payload) : api.createProblemWell(payload);
    op.then(() => { setFormW({ well_no: '', block: '', date: '', reason: '', liquid: '', oil: '', advice: '', predicted_gain: '', normal_dynagraph_url: '', current_dynagraph_url: '' }); setEditWId(null); reload(); }).catch(err => alert(err.message));
  };

  const submitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportFile && !editReportId) { alert('请先选择文件'); return; }
    try {
      let fileUrl = editReportId ? reports.find(r => r.id === editReportId)?.file_url || '' : '';
      if (reportFile) { fileUrl = await handleImageUpload(reportFile); }
      const payload = { title: reportTitle || reportFile?.name || '', month: reportMonth, file_url: fileUrl };
      editReportId ? await api.updateReport(editReportId, payload) : await api.createReport(payload);
      setReportFile(null); setReportTitle(''); setReportMonth(''); setEditReportId(null); reload();
    } catch (err: any) { alert(err.message); }
  };

  const submitUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (editUserId) {
      api.updateUser(editUserId, { role: userForm.role, phone: userForm.phone, group_name: userForm.group_name })
        .then(() => { setUserForm({ username: '', password: '', role: 'user', phone: '', group_name: '' }); setEditUserId(null); reload(); }).catch(err => alert(err.message));
    } else {
      api.createUser({ username: userForm.username, password: userForm.password, role: userForm.role, phone: userForm.phone, group_name: userForm.group_name })
        .then(() => { setUserForm({ username: '', password: '', role: 'user', phone: '', group_name: '' }); reload(); }).catch(err => alert(err.message));
    }
  };

  const handlePinPost = (id: number, pinned: boolean) => api.pinPost(id, !pinned).then(reload).catch(err => alert(err.message));
  const handleArchivePost = (id: number) => api.archivePost(id, true).then(reload).catch(err => alert(err.message));
  const handleDeletePost = (id: number) => { if (confirm('确定删除？')) api.deletePost(id).then(reload).catch(err => alert(err.message)); };
  const handleDeleteUser = (id: number) => { if (confirm('确定删除？')) api.deleteUser(id).then(reload).catch(err => alert(err.message)); };
  const handleDeleteNews = (id: number) => { if (confirm('确定删除？')) api.deleteNews(id).then(reload).catch(err => alert(err.message)); };
  const handleDeleteMember = (id: number) => { if (confirm('确定删除？')) api.deleteMember(id).then(reload).catch(err => alert(err.message)); };

  const filtered = (arr: any[], keys: string[]) => arr.filter(item => keys.some(k => (item[k] || '').toString().includes(search)));


  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      {/* 后台管理头部 - 现代渐变风格 */}
      <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-700 text-white p-6 shadow-lg">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold mb-1 flex items-center gap-2">
              <span className="bg-white/20 backdrop-blur p-1.5 rounded-lg">⚙️</span>
              后台管理系统
            </h1>
            <p className="text-indigo-200 text-sm">辽河油田生产管理系统 · 管理员控制面板</p>
          </div>
          <div className="text-right text-sm">
            <div className="text-indigo-100">当前用户: <span className="text-amber-300 font-medium">{user?.username}</span></div>
            <div className="text-indigo-300 text-xs mt-1">{new Date().toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' })}</div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-6 space-y-6">
        {/* 分组导航 - 多彩卡片风格 */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          {tabGroups.map(group => (
            <div key={group.name} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow">
              <div className={`${group.colorClass} text-white px-4 py-2.5 font-medium text-sm`}>
                {group.name}
              </div>
              <div className="p-2 space-y-1">
                {group.tabs.map(tab => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-lg transition-all ${
                      activeTab === tab.id
                        ? 'bg-indigo-600 text-white shadow-sm'
                        : 'text-gray-600 hover:bg-indigo-50 hover:text-indigo-700'
                    }`}
                  >
                    <tab.icon size={14} />
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* 内容区域 - 清爽白色背景 */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100">
          <div className="bg-gradient-to-r from-gray-50 to-indigo-50/30 px-6 py-4 border-b border-gray-100 rounded-t-xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                {tabs.find(t => t.id === activeTab)?.icon && (
                  <div className="bg-gradient-to-br from-indigo-500 to-purple-600 text-white p-2 rounded-lg shadow-sm">
                    {React.createElement(tabs.find(t => t.id === activeTab)!.icon, { size: 20 })}
                  </div>
                )}
                <h2 className="text-xl font-bold text-gray-800">{tabs.find(t => t.id === activeTab)?.label}</h2>
              </div>
              <input 
                className="border border-gray-200 px-4 py-2 rounded-lg text-sm w-64 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white" 
                placeholder="搜索..." 
                value={search} 
                onChange={e => setSearch(e.target.value)} 
              />
            </div>
          </div>
          
          <div className="p-6">

        {/* 新闻头条管理 */}
        {activeTab === 'news' && (
          <>
            <form className="space-y-4 mb-6" onSubmit={submitNews}>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <input className="border p-2 rounded" placeholder="标题" value={newsForm.title} onChange={e => setNewsForm({...newsForm, title: e.target.value})} required />
                <input className="border p-2 rounded" type="date" value={newsForm.publish_date} onChange={e => setNewsForm({...newsForm, publish_date: e.target.value})} />
                <input className="border p-2 rounded" placeholder="报道人" value={newsForm.author} onChange={e => setNewsForm({...newsForm, author: e.target.value})} />
              </div>
              <textarea className="border p-2 rounded w-full" placeholder="摘要（显示在新闻列表中）" rows={2} value={newsForm.summary} onChange={e => setNewsForm({...newsForm, summary: e.target.value})} />
              
              {/* 富文本编辑器 - 新闻正文 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">新闻正文（支持图片、视频、音频）</label>
                <RichTextEditor 
                  value={newsForm.content} 
                  onChange={(content) => setNewsForm({...newsForm, content})}
                  placeholder="请输入新闻正文内容，可插入图片、视频、音频..."
                  minHeight={300}
                />
              </div>
              
              <div className="flex gap-2 items-center">
                <input className="border p-2 rounded flex-1" placeholder="封面图片URL" value={newsForm.image_url} onChange={e => setNewsForm({...newsForm, image_url: e.target.value})} />
                <input type="file" accept="image/*" className="text-sm" onChange={async e => {
                  const file = e.target.files?.[0];
                  if (file) {
                    const url = await handleImageUpload(file);
                    setNewsForm({...newsForm, image_url: url});
                  }
                }} />
              </div>
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2">
                  <input type="checkbox" checked={!!newsForm.is_active} onChange={e => setNewsForm({...newsForm, is_active: e.target.checked ? 1 : 0})} />
                  <span>启用</span>
                </label>
                <div className="flex gap-2">
                  {editNewsId && <button type="button" onClick={() => { setEditNewsId(null); setNewsForm({ title: '', summary: '', content: '', image_url: '', publish_date: '', author: '', is_active: 1 }); }} className="px-4 py-2 border rounded">取消</button>}
                  <button className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white px-4 py-2 rounded-lg hover:from-indigo-600 hover:to-purple-700 shadow-sm" disabled={uploading}>{uploading ? '上传中...' : (editNewsId ? '保存' : '添加')}</button>
                </div>
              </div>
            </form>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {filtered(news, ['title', 'summary']).map(n => (
                <div key={n.id} className="flex items-center justify-between border p-2 rounded text-sm">
                  <div className="flex items-center gap-3">
                    {n.image_url && <img src={getFullUrl(n.image_url)} alt="" className="w-16 h-10 object-cover rounded" />}
                    <div>
                      <div className="font-medium">{n.title}</div>
                      <div className="text-xs text-gray-500">{n.publish_date} {n.is_active ? '✅启用' : '❌禁用'} {n.content ? '📝有正文' : '📄无正文'}</div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => { setEditNewsId(n.id); setNewsForm({ title: n.title, summary: n.summary || '', content: n.content || '', image_url: n.image_url || '', publish_date: n.publish_date || '', author: n.author || '', is_active: n.is_active }); }} className="text-blue-600 text-xs flex items-center gap-1"><Edit size={14}/>编辑</button>
                    <button onClick={() => handleDeleteNews(n.id)} className="text-red-600 text-xs flex items-center gap-1"><Trash2 size={14}/>删除</button>
                  </div>
                </div>
              ))}
              {news.length === 0 && <div className="text-gray-500 text-sm">暂无新闻</div>}
            </div>
          </>
        )}

        {/* 班组介绍管理 */}
        {activeTab === 'team-intro' && (
          <div className="space-y-6">
            {/* 网站 Logo 设置 */}
            <div className="border rounded p-4">
              <h3 className="font-bold mb-3 border-l-4 border-indigo-500 pl-2">🏢 网站 Logo 设置</h3>
              <div className="flex items-center gap-6">
                <div className="w-20 h-20 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center overflow-hidden bg-gray-50">
                  {siteConfig.site_logo ? (
                    <img src={getFullUrl(siteConfig.site_logo)} alt="Logo" className="w-full h-full object-contain" />
                  ) : (
                    <span className="text-gray-400 text-xs text-center">暂无Logo</span>
                  )}
                </div>
                <div className="flex-1">
                  <p className="text-sm text-gray-600 mb-2">上传网站 Logo 图片，将显示在页面左上角</p>
                  <div className="flex items-center gap-2">
                    <label className="cursor-pointer">
                      <input type="file" accept="image/*" className="hidden" onChange={async e => {
                        const file = e.target.files?.[0];
                        if (file) {
                          setUploading(true);
                          try {
                            const url = await api.upload(file).then(r => r.url);
                            await api.setSiteConfig('site_logo', url, 'image');
                            setSiteConfig({...siteConfig, site_logo: url});
                            alert('Logo 上传成功！');
                          } catch (err: any) {
                            alert(err.message || '上传失败');
                          } finally {
                            setUploading(false);
                          }
                        }
                      }} />
                      <span className="px-4 py-2 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-lg text-sm hover:from-indigo-600 hover:to-purple-700 cursor-pointer shadow-sm">
                        {uploading ? '上传中...' : '上传 Logo'}
                      </span>
                    </label>
                    {siteConfig.site_logo && (
                      <button 
                        onClick={async () => {
                          await api.setSiteConfig('site_logo', '', 'image');
                          setSiteConfig({...siteConfig, site_logo: ''});
                        }}
                        className="px-3 py-2 border border-gray-300 text-gray-600 rounded text-sm hover:bg-gray-50"
                      >
                        清除 Logo
                      </button>
                    )}
                  </div>
                  <p className="text-xs text-gray-400 mt-2">建议尺寸：100x100 像素，支持 PNG/JPG 格式</p>
                </div>
              </div>
            </div>

            <div className="border rounded p-4">
              <h3 className="font-bold mb-3">措施班集体风采轮播图 (3-4张)</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
                {teamPhotos.map(p => (
                  <div key={p.id} className="relative group">
                    <img src={getFullUrl(p.image_url)} alt="" className="w-full h-24 object-cover rounded border" />
                    <button onClick={() => api.deleteTeamPhoto(p.id).then(reload)} className="absolute top-1 right-1 bg-red-600 text-white p-1 rounded opacity-0 group-hover:opacity-100 transition-opacity"><Trash2 size={12}/></button>
                  </div>
                ))}
                {teamPhotos.length < 4 && (
                  <label className="w-full h-24 border-2 border-dashed border-gray-300 rounded flex items-center justify-center cursor-pointer hover:border-red-500 transition-colors">
                    <input type="file" accept="image/*" className="hidden" onChange={async e => {
                      const file = e.target.files?.[0];
                      if (file) {
                        const url = await api.upload(file).then(r => r.url);
                        await api.addTeamPhoto({ image_url: url });
                        reload();
                      }
                    }} />
                    <Plus className="text-gray-400" />
                  </label>
                )}
              </div>
              <p className="text-xs text-gray-500">点击+号上传图片，鼠标悬停可删除</p>
            </div>
            <div className="border rounded p-4">
              <h3 className="font-bold mb-3">班组简介内容</h3>
              <textarea className="border p-2 rounded w-full h-40" placeholder="班组简介内容..." value={siteConfig.team_intro || ''} onChange={e => setSiteConfig({...siteConfig, team_intro: e.target.value})} />
              <div className="flex justify-end mt-2">
                <button onClick={() => api.setSiteConfig('team_intro', siteConfig.team_intro || '').then(reload)} className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white px-4 py-2 rounded-lg text-sm hover:from-indigo-600 hover:to-purple-700 shadow-sm">保存简介</button>
              </div>
            </div>
          </div>
        )}

        {/* 指标图表管理 */}
        {activeTab === 'chart-images' && (
          <div className="space-y-6">
            {/* Excel 数据上传区域 */}
            <div className="border-2 border-dashed border-indigo-200 rounded-xl p-6 bg-gradient-to-br from-indigo-50 to-purple-50">
              <h3 className="font-bold text-lg mb-3 text-indigo-800 border-l-4 border-indigo-500 pl-2">📊 生产指标曲线数据上传</h3>
              <div className="mb-4 p-3 bg-white border border-indigo-200 rounded-lg">
                <p className="text-sm font-medium text-indigo-800 mb-1">
                  ✅ 此处上传的数据将直接用于前台<strong>"生产指标看板"</strong>页面
                </p>
                <p className="text-xs text-gray-600">
                  上传"旬度指标统计表.xlsx"文件后，系统将自动解析数据并生成动态曲线图表，包括：盘库、井口油、掺油、净外输、井口液、开井数等指标的趋势分析。
                </p>
              </div>
              <div className="flex items-center gap-4">
                <label className="flex-1">
                  <input 
                    type="file" 
                    accept=".xlsx,.xls,.csv" 
                    className="hidden"
                    onChange={async e => {
                      const file = e.target.files?.[0];
                      if (file) {
                        setUploading(true);
                        try {
                          const result = await api.uploadIndicatorExcel(file);
                          alert(`上传成功！已解析 ${result.data?.length || 0} 条数据记录`);
                          reload();
                        } catch (err: any) {
                          alert(err.message || '上传失败');
                        } finally {
                          setUploading(false);
                        }
                      }
                    }}
                  />
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center cursor-pointer hover:border-red-500 hover:bg-white transition-colors">
                    <Upload className="w-8 h-8 mx-auto text-gray-400 mb-2" />
                    <span className="text-sm text-gray-600">{uploading ? '上传中...' : '点击选择 Excel 文件'}</span>
                  </div>
                </label>
              </div>
              <p className="text-xs text-gray-500 mt-3">
                支持格式：.xlsx, .xls, .csv | 文件应包含：旬度、盘库、井口油、掺油、净外输、井口液、开井数等指标列
              </p>
            </div>

          </div>
        )}

        {/* 日常跟踪图表管理 */}
        {activeTab === 'tracking-charts' && (
          <div className="space-y-6">
            <div>
              <h3 className="font-bold mb-3 border-l-4 border-yellow-500 pl-2">占产井管理图表 (4张) - 标题可自定义</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {OCCUPIED_CHARTS.map(cfg => {
                  const chart = trackingCharts.find(c => c.chart_key === cfg.key);
                  return (
                    <div key={cfg.key} className="border rounded p-3">
                      <input 
                        type="text" 
                        placeholder={cfg.title}
                        defaultValue={chart?.title || cfg.title}
                        className="w-full text-xs font-medium mb-2 border rounded px-2 py-1"
                        onBlur={async (e) => {
                          const newTitle = e.target.value.trim() || cfg.title;
                          if (chart?.image_url) {
                            await api.saveTrackingChart({ chart_key: cfg.key, title: newTitle, image_url: chart.image_url, category: 'occupied' });
                            reload();
                          }
                        }}
                      />
                      {chart?.image_url ? (
                        <img src={getFullUrl(chart.image_url)} alt={chart.title || cfg.title} className="w-full h-auto object-cover rounded border mb-2" />
                      ) : (
                        <div className="w-full h-24 bg-gray-100 border rounded flex items-center justify-center text-gray-400 text-xs mb-2">暂无</div>
                      )}
                      <input type="file" accept="image/*" className="text-xs w-full" onChange={async e => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const url = await api.upload(file).then(r => r.url);
                          const titleInput = e.target.parentElement?.querySelector('input[type="text"]') as HTMLInputElement;
                          const title = titleInput?.value?.trim() || cfg.title;
                          await api.saveTrackingChart({ chart_key: cfg.key, title, image_url: url, category: 'occupied' });
                          reload();
                        }
                      }} />
                    </div>
                  );
                })}
              </div>
            </div>
            <div>
              <h3 className="font-bold mb-3 border-l-4 border-blue-500 pl-2">产量现状跟踪图表 (4张) - 标题可自定义</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {['status1', 'status2', 'status3', 'status4'].map((key, idx) => {
                  const chart = trackingCharts.find(c => c.chart_key === key);
                  return (
                    <div key={key} className="border rounded p-3">
                      <input 
                        type="text" 
                        placeholder={`图表${idx + 1}`}
                        defaultValue={chart?.title || `图表${idx + 1}`}
                        className="w-full text-xs font-medium mb-2 border rounded px-2 py-1"
                        onBlur={async (e) => {
                          const newTitle = e.target.value.trim() || `图表${idx + 1}`;
                          if (chart?.image_url) {
                            await api.saveTrackingChart({ chart_key: key, title: newTitle, image_url: chart.image_url, category: 'production-status' });
                            reload();
                          }
                        }}
                      />
                      {chart?.image_url ? (
                        <img src={getFullUrl(chart.image_url)} alt={chart.title} className="w-full h-auto object-cover rounded border mb-2" />
                      ) : (
                        <div className="w-full h-24 bg-gray-100 border rounded flex items-center justify-center text-gray-400 text-xs mb-2">暂无</div>
                      )}
                      <input type="file" accept="image/*" className="text-xs w-full" onChange={async e => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const url = await api.upload(file).then(r => r.url);
                          const titleInput = e.target.parentElement?.querySelector('input[type="text"]') as HTMLInputElement;
                          const title = titleInput?.value?.trim() || `图表${idx + 1}`;
                          await api.saveTrackingChart({ chart_key: key, title, image_url: url, category: 'production-status' });
                          reload();
                        }
                      }} />
                    </div>
                  );
                })}
              </div>
            </div>
            <div>
              <h3 className="font-bold mb-3 border-l-4 border-green-500 pl-2">ABCD分类管理图表 (4张) - 标题可自定义</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {['abcd1', 'abcd2', 'abcd3', 'abcd4'].map((key, idx) => {
                  const chart = trackingCharts.find(c => c.chart_key === key);
                  return (
                    <div key={key} className="border rounded p-3">
                      <input 
                        type="text" 
                        placeholder={`图表${idx + 1}`}
                        defaultValue={chart?.title || `图表${idx + 1}`}
                        className="w-full text-xs font-medium mb-2 border rounded px-2 py-1"
                        onBlur={async (e) => {
                          const newTitle = e.target.value.trim() || `图表${idx + 1}`;
                          if (chart?.image_url) {
                            await api.saveTrackingChart({ chart_key: key, title: newTitle, image_url: chart.image_url, category: 'abcd' });
                            reload();
                          }
                        }}
                      />
                      {chart?.image_url ? (
                        <img src={getFullUrl(chart.image_url)} alt={chart.title} className="w-full h-auto object-cover rounded border mb-2" />
                      ) : (
                        <div className="w-full h-24 bg-gray-100 border rounded flex items-center justify-center text-gray-400 text-xs mb-2">暂无</div>
                      )}
                      <input type="file" accept="image/*" className="text-xs w-full" onChange={async e => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const url = await api.upload(file).then(r => r.url);
                          const titleInput = e.target.parentElement?.querySelector('input[type="text"]') as HTMLInputElement;
                          const title = titleInput?.value?.trim() || `图表${idx + 1}`;
                          await api.saveTrackingChart({ chart_key: key, title, image_url: url, category: 'abcd' });
                          reload();
                        }
                      }} />
                    </div>
                  );
                })}
              </div>
            </div>
            <div>
              <h3 className="font-bold mb-3 border-l-4 border-purple-500 pl-2">区块措施跟踪图表 (6张) - 标题可自定义</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {['block1', 'block2', 'block3', 'block4', 'block5', 'block6'].map((key, idx) => {
                  const chart = trackingCharts.find(c => c.chart_key === key);
                  return (
                    <div key={key} className="border rounded p-3">
                      <input 
                        type="text" 
                        placeholder={`图表${idx + 1}`}
                        defaultValue={chart?.title || `图表${idx + 1}`}
                        className="w-full text-xs font-medium mb-2 border rounded px-2 py-1"
                        onBlur={async (e) => {
                          const newTitle = e.target.value.trim() || `图表${idx + 1}`;
                          if (chart?.image_url) {
                            await api.saveTrackingChart({ chart_key: key, title: newTitle, image_url: chart.image_url, category: 'block-measure' });
                            reload();
                          }
                        }}
                      />
                      {chart?.image_url ? (
                        <img src={getFullUrl(chart.image_url)} alt={chart.title} className="w-full h-auto object-cover rounded border mb-2" />
                      ) : (
                        <div className="w-full h-24 bg-gray-100 border rounded flex items-center justify-center text-gray-400 text-xs mb-2">暂无</div>
                      )}
                      <input type="file" accept="image/*" className="text-xs w-full" onChange={async e => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const url = await api.upload(file).then(r => r.url);
                          const titleInput = e.target.parentElement?.querySelector('input[type="text"]') as HTMLInputElement;
                          const title = titleInput?.value?.trim() || `图表${idx + 1}`;
                          await api.saveTrackingChart({ chart_key: key, title, image_url: url, category: 'block-measure' });
                          reload();
                        }
                      }} />
                    </div>
                  );
                })}
              </div>
            </div>
            <div>
              <h3 className="font-bold mb-3 border-l-4 border-orange-500 pl-2">月度措施跟踪图表 (12张) - 标题可自定义</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {['month1', 'month2', 'month3', 'month4', 'month5', 'month6', 'month7', 'month8', 'month9', 'month10', 'month11', 'month12'].map((key, idx) => {
                  const chart = trackingCharts.find(c => c.chart_key === key);
                  return (
                    <div key={key} className="border rounded p-3">
                      <input 
                        type="text" 
                        placeholder={`${idx + 1}月`}
                        defaultValue={chart?.title || `${idx + 1}月`}
                        className="w-full text-xs font-medium mb-2 border rounded px-2 py-1"
                        onBlur={async (e) => {
                          const newTitle = e.target.value.trim() || `${idx + 1}月`;
                          if (chart?.image_url) {
                            await api.saveTrackingChart({ chart_key: key, title: newTitle, image_url: chart.image_url, category: 'monthly-measure' });
                            reload();
                          }
                        }}
                      />
                      {chart?.image_url ? (
                        <img src={getFullUrl(chart.image_url)} alt={chart.title} className="w-full h-auto object-cover rounded border mb-2" />
                      ) : (
                        <div className="w-full h-24 bg-gray-100 border rounded flex items-center justify-center text-gray-400 text-xs mb-2">暂无</div>
                      )}
                      <input type="file" accept="image/*" className="text-xs w-full" onChange={async e => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const url = await api.upload(file).then(r => r.url);
                          const titleInput = e.target.parentElement?.querySelector('input[type="text"]') as HTMLInputElement;
                          const title = titleInput?.value?.trim() || `${idx + 1}月`;
                          await api.saveTrackingChart({ chart_key: key, title, image_url: url, category: 'monthly-measure' });
                          reload();
                        }
                      }} />
                    </div>
                  );
                })}
              </div>
            </div>
            <div>
              <h3 className="font-bold mb-3 border-l-4 border-pink-500 pl-2">措施预测跟踪图表 (4张) - 标题可自定义</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {['forecast1', 'forecast2', 'forecast3', 'forecast4'].map((key, idx) => {
                  const chart = trackingCharts.find(c => c.chart_key === key);
                  return (
                    <div key={key} className="border rounded p-3">
                      <input 
                        type="text" 
                        placeholder={`预测图表${idx + 1}`}
                        defaultValue={chart?.title || `预测图表${idx + 1}`}
                        className="w-full text-xs font-medium mb-2 border rounded px-2 py-1"
                        onBlur={async (e) => {
                          const newTitle = e.target.value.trim() || `预测图表${idx + 1}`;
                          if (chart?.image_url) {
                            await api.saveTrackingChart({ chart_key: key, title: newTitle, image_url: chart.image_url, category: 'measure-forecast' });
                            reload();
                          }
                        }}
                      />
                      {chart?.image_url ? (
                        <img src={getFullUrl(chart.image_url)} alt={chart.title} className="w-full h-auto object-cover rounded border mb-2" />
                      ) : (
                        <div className="w-full h-24 bg-gray-100 border rounded flex items-center justify-center text-gray-400 text-xs mb-2">暂无</div>
                      )}
                      <input type="file" accept="image/*" className="text-xs w-full" onChange={async e => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const url = await api.upload(file).then(r => r.url);
                          const titleInput = e.target.parentElement?.querySelector('input[type="text"]') as HTMLInputElement;
                          const title = titleInput?.value?.trim() || `预测图表${idx + 1}`;
                          await api.saveTrackingChart({ chart_key: key, title, image_url: url, category: 'measure-forecast' });
                          reload();
                        }
                      }} />
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* 月度报表管理 */}
        {activeTab === 'monthly-reports' && (
          <div className="space-y-4">
            <h3 className="font-bold border-l-4 border-cyan-500 pl-2">占产井月度报表下载管理</h3>
            <p className="text-sm text-gray-500">为每个月份上传Excel报表，用户可在"日常跟踪-占产井管理"页面下载</p>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {Array.from({length: 12}).map((_, i) => {
                const report = monthlyReports.find(r => r.month === i + 1);
                return (
                  <div key={i} className="border rounded p-3 text-center">
                    <div className="font-bold text-lg mb-2">{i + 1}月</div>
                    {report ? (
                      <div className="space-y-2">
                        <div className="text-xs text-green-600">✓ 已上传</div>
                        <a href={getFullUrl(report.file_url)} target="_blank" rel="noreferrer" className="text-xs text-blue-600 hover:underline block truncate">{report.title || '下载'}</a>
                        <button onClick={() => api.deleteMonthlyReport(report.id).then(reload)} className="text-xs text-red-600">删除</button>
                      </div>
                    ) : (
                      <label className="cursor-pointer">
                        <input type="file" accept=".xlsx,.xls,.doc,.docx,.pdf" className="hidden" onChange={async e => {
                          const file = e.target.files?.[0];
                          if (file) {
                            const url = await api.upload(file).then(r => r.url);
                            await api.saveMonthlyReport({ year: new Date().getFullYear(), month: i + 1, title: file.name, file_url: url, category: 'occupied' });
                            reload();
                          }
                        }} />
                        <span className="text-xs text-gray-400 hover:text-red-600">点击上传</span>
                      </label>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 班组成员管理 */}
        {activeTab === 'members' && (
          <>
            <form className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-4" onSubmit={submitMember}>
              <input className="border p-2 rounded" placeholder="姓名" value={memberForm.name} onChange={e => setMemberForm({...memberForm, name: e.target.value})} required />
              <select className="border p-2 rounded" value={memberForm.gender} onChange={e => setMemberForm({...memberForm, gender: e.target.value})}>
                <option value="男">男</option>
                <option value="女">女</option>
              </select>
              <input className="border p-2 rounded" placeholder="年龄" type="number" value={memberForm.age} onChange={e => setMemberForm({...memberForm, age: e.target.value})} />
              <input className="border p-2 rounded" placeholder="联系方式" value={memberForm.contact} onChange={e => setMemberForm({...memberForm, contact: e.target.value})} />
              <input className="border p-2 rounded" placeholder="职务" value={memberForm.role} onChange={e => setMemberForm({...memberForm, role: e.target.value})} />
              <select className="border p-2 rounded" value={memberForm.status} onChange={e => setMemberForm({...memberForm, status: e.target.value})}>
                <option value="在岗">在岗</option>
                <option value="休假">休假</option>
                <option value="出差">出差</option>
              </select>
              <div className="flex gap-2 items-center md:col-span-2">
                <input className="border p-2 rounded flex-1" placeholder="头像URL" value={memberForm.avatar} onChange={e => setMemberForm({...memberForm, avatar: e.target.value})} />
                <input type="file" accept="image/*" className="text-sm" onChange={async e => {
                  const file = e.target.files?.[0];
                  if (file) {
                    const url = await handleImageUpload(file);
                    setMemberForm({...memberForm, avatar: url});
                  }
                }} />
              </div>
              <div className="md:col-span-4 flex justify-end gap-2">
                {editMemberId && <button type="button" onClick={() => { setEditMemberId(null); setMemberForm({ name: '', gender: '男', age: '', contact: '', role: '', avatar: '', status: '在岗' }); }} className="px-4 py-2 border rounded">取消</button>}
                <button className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white px-4 py-2 rounded-lg hover:from-indigo-600 hover:to-purple-700 shadow-sm" disabled={uploading}>{uploading ? '上传中...' : (editMemberId ? '保存' : '添加')}</button>
              </div>
            </form>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {filtered(members, ['name', 'role', 'contact']).map(m => (
                <div key={m.id} className="flex items-center justify-between border p-2 rounded text-sm">
                  <div className="flex items-center gap-3">
                    <img src={getFullUrl(m.avatar) || 'https://via.placeholder.com/40'} alt="" className="w-10 h-10 rounded-full object-cover" />
                    <div>
                      <div className="font-medium">{m.name} <span className="text-gray-500">({m.gender}/{m.age}岁)</span></div>
                      <div className="text-xs text-gray-500">{m.role} | {m.contact} | {m.status}</div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => { setEditMemberId(m.id); setMemberForm({ name: m.name, gender: m.gender || '男', age: m.age?.toString() || '', contact: m.contact || '', role: m.role || '', avatar: m.avatar || '', status: m.status || '在岗' }); }} className="text-blue-600 text-xs flex items-center gap-1"><Edit size={14}/>编辑</button>
                    <button onClick={() => handleDeleteMember(m.id)} className="text-red-600 text-xs flex items-center gap-1"><Trash2 size={14}/>删除</button>
                  </div>
                </div>
              ))}
              {members.length === 0 && <div className="text-gray-500 text-sm">暂无成员</div>}
            </div>
          </>
        )}


        {/* 值班管理 */}
        {activeTab === 'duty' && (
          <div className="space-y-6">
            {/* 交接班时间配置 */}
            <div className="border rounded p-4">
              <h3 className="font-bold mb-3 border-l-4 border-rose-500 pl-2">交接班时间设置</h3>
              <div className="flex items-center gap-4">
                <input 
                  type="time" 
                  className="border p-2 rounded" 
                  value={siteConfig.duty_shift_time || '16:30'} 
                  onChange={e => setSiteConfig({...siteConfig, duty_shift_time: e.target.value})} 
                />
                <button 
                  onClick={() => api.setSiteConfig('duty_shift_time', siteConfig.duty_shift_time || '16:30').then(reload)} 
                  className="bg-gradient-to-r from-rose-500 to-pink-600 text-white px-4 py-2 rounded-lg text-sm hover:from-rose-600 hover:to-pink-700 shadow-sm"
                >
                  保存
                </button>
              </div>
            </div>

            {/* 值班名单管理 */}
            <div className="border rounded p-4">
              <h3 className="font-bold mb-3 border-l-4 border-rose-500 pl-2">值班名单管理</h3>
              <form className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-4" onSubmit={async e => {
                e.preventDefault();
                try {
                  if (editDutyId) {
                    await api.updateDutyPerson(editDutyId, { name: dutyForm.name, position: dutyForm.position, phone: dutyForm.phone, sort_order: Number(dutyForm.sort_order) || 0 });
                  } else {
                    await api.addDutyPerson({ name: dutyForm.name, position: dutyForm.position, phone: dutyForm.phone, sort_order: Number(dutyForm.sort_order) || 0 });
                  }
                  setDutyForm({ name: '', position: '', phone: '', sort_order: '' });
                  setEditDutyId(null);
                  reload();
                } catch (err: any) { alert(err.message); }
              }}>
                <input className="border p-2 rounded" placeholder="姓名" value={dutyForm.name} onChange={e => setDutyForm({...dutyForm, name: e.target.value})} required />
                <input className="border p-2 rounded" placeholder="职务" value={dutyForm.position} onChange={e => setDutyForm({...dutyForm, position: e.target.value})} />
                <input className="border p-2 rounded" placeholder="电话" value={dutyForm.phone} onChange={e => setDutyForm({...dutyForm, phone: e.target.value})} />
                <input className="border p-2 rounded" placeholder="排序" type="number" value={dutyForm.sort_order} onChange={e => setDutyForm({...dutyForm, sort_order: e.target.value})} />
                <div className="md:col-span-4 flex justify-end gap-2">
                  {editDutyId && <button type="button" onClick={() => { setEditDutyId(null); setDutyForm({ name: '', position: '', phone: '', sort_order: '' }); }} className="px-4 py-2 border rounded">取消</button>}
                  <button className="bg-gradient-to-r from-rose-500 to-pink-600 text-white px-4 py-2 rounded-lg hover:from-rose-600 hover:to-pink-700 shadow-sm">{editDutyId ? '保存' : '添加'}</button>
                </div>
              </form>
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {dutyRoster.map((d, idx) => (
                  <div key={d.id} className="flex items-center justify-between border p-2 rounded text-sm">
                    <div className="flex items-center gap-3">
                      <span className="bg-gray-100 px-2 py-1 rounded text-xs">{idx + 1}</span>
                      <span className="font-medium">{d.name}</span>
                      {d.position && <span className="text-gray-500">({d.position})</span>}
                      {d.phone && <span className="text-gray-400 text-xs">{d.phone}</span>}
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => { setEditDutyId(d.id); setDutyForm({ name: d.name, position: d.position || '', phone: d.phone || '', sort_order: d.sort_order?.toString() || '' }); }} className="text-blue-600 text-xs flex items-center gap-1"><Edit size={14}/>编辑</button>
                      <button onClick={() => { if(confirm('确定删除？')) api.deleteDutyPerson(d.id).then(reload); }} className="text-red-600 text-xs flex items-center gap-1"><Trash2 size={14}/>删除</button>
                    </div>
                  </div>
                ))}
                {dutyRoster.length === 0 && <div className="text-gray-500 text-sm">暂无值班人员</div>}
              </div>
              <p className="text-xs text-gray-500 mt-2">值班轮换规则：按排序顺序，根据年内天数自动轮换</p>
            </div>

            {/* 手动覆盖管理 */}
            <div className="border rounded p-4">
              <h3 className="font-bold mb-3 border-l-4 border-yellow-500 pl-2">手动覆盖（指定某天值班人员）</h3>
              <form className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-4" onSubmit={async e => {
                e.preventDefault();
                try {
                  await api.setDutyOverride({ duty_date: overrideForm.duty_date, name: overrideForm.name, position: overrideForm.position, reason: overrideForm.reason });
                  setOverrideForm({ duty_date: '', name: '', position: '', reason: '' });
                  reload();
                } catch (err: any) { alert(err.message); }
              }}>
                <input className="border p-2 rounded" type="date" value={overrideForm.duty_date} onChange={e => setOverrideForm({...overrideForm, duty_date: e.target.value})} required />
                <input className="border p-2 rounded" placeholder="值班人姓名" value={overrideForm.name} onChange={e => setOverrideForm({...overrideForm, name: e.target.value})} required />
                <input className="border p-2 rounded" placeholder="职务" value={overrideForm.position} onChange={e => setOverrideForm({...overrideForm, position: e.target.value})} />
                <input className="border p-2 rounded" placeholder="原因" value={overrideForm.reason} onChange={e => setOverrideForm({...overrideForm, reason: e.target.value})} />
                <div className="md:col-span-4 flex justify-end">
                  <button className="bg-yellow-600 text-white px-4 py-2 rounded hover:bg-yellow-700">添加覆盖</button>
                </div>
              </form>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {dutyOverrides.map(o => (
                  <div key={o.id} className="flex items-center justify-between border p-2 rounded text-sm">
                    <div>
                      <span className="font-medium">{o.duty_date}</span>
                      <span className="mx-2">→</span>
                      <span className="text-blue-600">{o.name}</span>
                      {o.position && <span className="text-gray-500 ml-1">({o.position})</span>}
                      {o.reason && <span className="text-gray-400 ml-2 text-xs">{o.reason}</span>}
                    </div>
                    <button onClick={() => { if(confirm('确定删除？')) api.deleteDutyOverride(o.duty_date).then(reload); }} className="text-red-600 text-xs flex items-center gap-1"><Trash2 size={14}/>删除</button>
                  </div>
                ))}
                {dutyOverrides.length === 0 && <div className="text-gray-500 text-sm">暂无覆盖记录</div>}
              </div>
            </div>
          </div>
        )}

        {/* 措施井数据管理 */}
        {activeTab === 'measure-data' && (
          <div className="border rounded p-4">
            <h3 className="font-bold mb-3 border-l-4 border-emerald-500 pl-2">📊 措施井跟踪数据上传</h3>
            <p className="text-sm text-gray-600 mb-4">上传Excel文件以更新措施井跟踪数据。数据将替换现有数据，用于生成分析报告。</p>
            <div className="flex items-center gap-4">
              <label className="cursor-pointer">
                <input 
                  type="file" 
                  accept=".xlsx,.xls,.csv" 
                  className="hidden" 
                  onChange={async e => {
                    const file = e.target.files?.[0];
                    if (file) {
                      setUploading(true);
                      try {
                        const result = await api.uploadMeasureExcel(file);
                        alert(`成功导入 ${result.count} 条数据`);
                        reload();
                      } catch (err: any) {
                        alert('上传失败: ' + err.message);
                      } finally {
                        setUploading(false);
                      }
                    }
                  }}
                  disabled={uploading}
                />
                <span className="inline-block bg-gradient-to-r from-emerald-500 to-teal-600 text-white px-4 py-2 rounded-lg hover:from-emerald-600 hover:to-teal-700 cursor-pointer text-sm font-medium shadow-sm">
                  {uploading ? '上传中...' : '选择Excel文件'}
                </span>
              </label>
              <p className="text-xs text-gray-500">支持格式: .xlsx, .xls, .csv</p>
            </div>
            <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded text-sm text-blue-700">
              <p className="font-medium mb-2">📋 Excel文件格式要求：</p>
              <ul className="list-disc list-inside space-y-1 text-xs">
                <li>第一行为表头，包含以下列（可选）：井号、生产日期、日产液、日产油、日掺油、含水、日产气、计量站、区块、备注、措施有效率、本轮转抽日期、见油日期、本轮措施类型、上轮措施类型、本轮注汽量、本轮排水期、本轮同期产油、上轮同期产油</li>
                <li>数据从第二行开始</li>
                <li>日期格式：YYYY-MM-DD 或 YYYY/MM/DD</li>
                <li>数值字段使用数字格式</li>
              </ul>
            </div>
          </div>
        )}

        {/* 注汽井数据管理 */}
        {activeTab === 'steam-injection-data' && (
          <div className="border rounded p-4">
            <h3 className="font-bold mb-3 border-l-4 border-emerald-500 pl-2">🔥 注汽井跟踪数据上传</h3>
            <p className="text-sm text-gray-600 mb-4">上传Excel文件以更新注汽井跟踪数据。数据将用于生成注汽井分析图表。</p>
            <div className="flex items-center gap-4">
              <label className="cursor-pointer">
                <input 
                  type="file" 
                  accept=".xlsx,.xls,.csv" 
                  className="hidden" 
                  onChange={async e => {
                    const file = e.target.files?.[0];
                    if (file) {
                      setUploading(true);
                      try {
                        const result = await api.uploadSteamInjectionExcel(file);
                        alert(`成功导入 ${result.count} 条数据`);
                        reload();
                      } catch (err: any) {
                        alert('上传失败: ' + err.message);
                      } finally {
                        setUploading(false);
                      }
                    }
                  }}
                  disabled={uploading}
                />
                <span className="inline-block bg-gradient-to-r from-emerald-500 to-teal-600 text-white px-4 py-2 rounded-lg hover:from-emerald-600 hover:to-teal-700 cursor-pointer text-sm font-medium shadow-sm">
                  {uploading ? '上传中...' : '选择Excel文件'}
                </span>
              </label>
              <p className="text-xs text-gray-500">支持格式: .xlsx, .xls, .csv</p>
            </div>
            <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded text-sm text-blue-700">
              <p className="font-medium mb-2">📋 Excel文件格式要求：</p>
              <ul className="list-disc list-inside space-y-1 text-xs">
                <li>第一行为表头，包含以下列（可选）：井号、日期、累注汽量、目前状态、区块、措施类型、空白注汽厚度、锅炉编号、压力、焖井时间、排水期、措前产液、措前产油</li>
                <li>数据从第二行开始</li>
                <li>日期格式：YYYY-MM-DD 或 YYYY/MM/DD</li>
                <li>数值字段使用数字格式</li>
              </ul>
            </div>
          </div>
        )}

        {/* 对比分析数据管理 */}
        {activeTab === 'comparison-data' && (
          <div className="border rounded p-4">
            <h3 className="font-bold mb-3 border-l-4 border-emerald-500 pl-2">📊 对比分析数据上传</h3>
            <p className="text-sm text-gray-600 mb-4">上传Excel文件以更新对比分析数据。数据将用于"日常跟踪-对比分析"功能。</p>
            <div className="flex items-center gap-4">
              <label className="cursor-pointer">
                <input 
                  type="file" 
                  accept=".xlsx,.xls,.csv" 
                  className="hidden" 
                  onChange={async e => {
                    const file = e.target.files?.[0];
                    if (file) {
                      setUploading(true);
                      try {
                        const result = await api.uploadComparisonExcel(file);
                        alert(`成功导入 ${result.count} 条数据`);
                        reload();
                      } catch (err: any) {
                        alert('上传失败: ' + err.message);
                      } finally {
                        setUploading(false);
                      }
                    }
                  }}
                  disabled={uploading}
                />
                <span className="inline-block bg-gradient-to-r from-emerald-500 to-teal-600 text-white px-4 py-2 rounded-lg hover:from-emerald-600 hover:to-teal-700 cursor-pointer text-sm font-medium shadow-sm">
                  {uploading ? '上传中...' : '选择Excel文件'}
                </span>
              </label>
              <p className="text-xs text-gray-500">支持格式: .xlsx, .xls, .csv</p>
            </div>
            <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded text-sm text-blue-700">
              <p className="font-medium mb-2">📋 Excel文件格式要求：</p>
              <ul className="list-disc list-inside space-y-1 text-xs">
                <li>第一行为表头，包含以下列：井号(JH)、生产日期(RQ)、日产液(液（含掺油）)、日产油(油)、日掺油(掺油)、含水、日产气(气)、计量站(JLZH)、区块(QKDY)、备注</li>
                <li>数据从第二行开始</li>
                <li>日期格式：YYYY-MM-DD 或 YYYY/MM/DD</li>
                <li>数值字段使用数字格式</li>
              </ul>
            </div>
          </div>
        )}

        {/* 注窜井管理 */}
        {activeTab === 'zhuchuan-wells' && (
          <div className="space-y-4">
            <h3 className="font-bold border-l-4 border-orange-600 pl-2">🔧 注窜井管理</h3>
            <form className="grid grid-cols-1 md:grid-cols-4 gap-3 bg-orange-50 p-4 rounded border" onSubmit={async e => {
              e.preventDefault();
              try {
                const data = {
                  well_no: zhuchuanForm.well_no,
                  block: zhuchuanForm.block,
                  status: zhuchuanForm.status,
                  start_date: zhuchuanForm.start_date,
                  water_content: parseFloat(zhuchuanForm.water_content) || 0,
                  oil_production: parseFloat(zhuchuanForm.oil_production) || 0,
                  liquid_production: parseFloat(zhuchuanForm.liquid_production) || 0,
                  severity: zhuchuanForm.severity,
                  notes: zhuchuanForm.notes,
                };
                if (editZhuchuanId) {
                  await api.updateZhuchuanWell(editZhuchuanId, data);
                  setEditZhuchuanId(null);
                } else {
                  await api.createZhuchuanWell(data);
                }
                setZhuchuanForm({ well_no: '', block: '', status: 'active', start_date: '', water_content: '', oil_production: '', liquid_production: '', severity: 'medium', notes: '' });
                reload();
              } catch (err: any) {
                alert('操作失败: ' + err.message);
              }
            }}>
              <input className="border p-2 rounded" placeholder="井号 *" value={zhuchuanForm.well_no} onChange={e => setZhuchuanForm({...zhuchuanForm, well_no: e.target.value})} required />
              <input className="border p-2 rounded" placeholder="区块" value={zhuchuanForm.block} onChange={e => setZhuchuanForm({...zhuchuanForm, block: e.target.value})} />
              <select className="border p-2 rounded" value={zhuchuanForm.status} onChange={e => setZhuchuanForm({...zhuchuanForm, status: e.target.value})}>
                <option value="active">活跃</option>
                <option value="monitoring">监测中</option>
                <option value="resolved">已解决</option>
              </select>
              <input className="border p-2 rounded" type="date" placeholder="发现日期" value={zhuchuanForm.start_date} onChange={e => setZhuchuanForm({...zhuchuanForm, start_date: e.target.value})} />
              <input className="border p-2 rounded" type="number" step="0.01" placeholder="含水率(%)" value={zhuchuanForm.water_content} onChange={e => setZhuchuanForm({...zhuchuanForm, water_content: e.target.value})} />
              <input className="border p-2 rounded" type="number" step="0.01" placeholder="日产油(t)" value={zhuchuanForm.oil_production} onChange={e => setZhuchuanForm({...zhuchuanForm, oil_production: e.target.value})} />
              <input className="border p-2 rounded" type="number" step="0.01" placeholder="日产液(t)" value={zhuchuanForm.liquid_production} onChange={e => setZhuchuanForm({...zhuchuanForm, liquid_production: e.target.value})} />
              <select className="border p-2 rounded" value={zhuchuanForm.severity} onChange={e => setZhuchuanForm({...zhuchuanForm, severity: e.target.value})}>
                <option value="high">严重</option>
                <option value="medium">中等</option>
                <option value="low">轻微</option>
              </select>
              <input className="border p-2 rounded md:col-span-3" placeholder="备注" value={zhuchuanForm.notes} onChange={e => setZhuchuanForm({...zhuchuanForm, notes: e.target.value})} />
              <div className="flex gap-2">
                {editZhuchuanId && <button type="button" onClick={() => { setEditZhuchuanId(null); setZhuchuanForm({ well_no: '', block: '', status: 'active', start_date: '', water_content: '', oil_production: '', liquid_production: '', severity: 'medium', notes: '' }); }} className="px-4 py-2 border rounded">取消</button>}
                <button className="bg-orange-600 text-white px-4 py-2 rounded hover:bg-orange-700 flex-1">{editZhuchuanId ? '保存修改' : '添加注窜井'}</button>
              </div>
            </form>
            <div className="overflow-x-auto">
              <table className="w-full text-sm border">
                <thead className="bg-orange-100">
                  <tr>
                    <th className="p-2 text-center">序号</th>
                    <th className="p-2 text-left">井号</th>
                    <th className="p-2 text-left">区块</th>
                    <th className="p-2 text-left">状态</th>
                    <th className="p-2 text-left">严重程度</th>
                    <th className="p-2 text-left">发现日期</th>
                    <th className="p-2 text-center">含水率(%)</th>
                    <th className="p-2 text-center">日产油(t)</th>
                    <th className="p-2 text-center">日产液(t)</th>
                    <th className="p-2 text-left">备注</th>
                    <th className="p-2 text-center">最后更新</th>
                    <th className="p-2 text-center">操作</th>
                  </tr>
                </thead>
                <tbody>
                  {zhuchuanWells.map((w: any, index: number) => {
                    const formatDate = (dateStr: string) => {
                      if (!dateStr) return '';
                      // 处理 DATE 类型 (YYYY-MM-DD) 和 ISO 格式 (YYYY-MM-DDTHH:mm:ss)
                      if (dateStr.includes('T')) {
                        return dateStr.split('T')[0];
                      }
                      return dateStr;
                    };
                    const well = {
                      id: w.id,
                      wellNo: w.well_no,
                      block: w.block,
                      status: w.status,
                      startDate: formatDate(w.start_date),
                      waterContent: w.water_content,
                      oilProduction: w.oil_production,
                      liquidProduction: w.liquid_production,
                      severity: w.severity,
                      notes: w.notes || '',
                      lastUpdate: w.last_update ? new Date(w.last_update).toLocaleString('zh-CN') : '',
                    };
                    return (
                    <tr key={well.id} className="border-t hover:bg-orange-50">
                      <td className="p-2 text-center text-gray-500">{index + 1}</td>
                      <td className="p-2 font-medium">{well.wellNo}</td>
                      <td className="p-2">{well.block}</td>
                      <td className="p-2">
                        <span className={`px-2 py-1 rounded text-xs ${well.status === 'active' ? 'bg-red-100 text-red-700' : well.status === 'monitoring' ? 'bg-yellow-100 text-yellow-700' : 'bg-green-100 text-green-700'}`}>
                          {well.status === 'active' ? '活跃' : well.status === 'monitoring' ? '监测中' : '已解决'}
                        </span>
                      </td>
                      <td className="p-2">
                        <span className={`px-2 py-1 rounded text-xs ${well.severity === 'high' ? 'bg-red-100 text-red-700' : well.severity === 'medium' ? 'bg-yellow-100 text-yellow-700' : 'bg-blue-100 text-blue-700'}`}>
                          {well.severity === 'high' ? '严重' : well.severity === 'medium' ? '中等' : '轻微'}
                        </span>
                      </td>
                      <td className="p-2">{well.startDate}</td>
                      <td className="p-2 text-center font-bold">{well.waterContent}%</td>
                      <td className="p-2 text-center font-medium">{well.oilProduction}</td>
                      <td className="p-2 text-center font-medium">{well.liquidProduction}</td>
                      <td className="p-2 text-xs max-w-[150px] truncate">{well.notes}</td>
                      <td className="p-2 text-xs text-gray-500">{well.lastUpdate}</td>
                      <td className="p-2 text-center">
                        <button onClick={() => { setEditZhuchuanId(well.id); setZhuchuanForm({ well_no: well.wellNo, block: well.block, status: well.status, start_date: well.startDate, water_content: well.waterContent ? String(well.waterContent) : '', oil_production: well.oilProduction ? String(well.oilProduction) : '', liquid_production: well.liquidProduction ? String(well.liquidProduction) : '', severity: well.severity, notes: well.notes }); }} className="text-blue-600 hover:underline mr-2">编辑</button>
                        <button onClick={async () => { if (confirm('确定删除？')) { await api.deleteZhuchuanWell(well.id); reload(); } }} className="text-red-600 hover:underline">删除</button>
                      </td>
                    </tr>
                    );
                  })}
                </tbody>
              </table>
              {zhuchuanWells.length === 0 && <p className="text-center text-gray-500 py-4">暂无数据</p>}
            </div>
          </div>
        )}

        {/* 重点情况 */}
        {activeTab === 'situations' && (
          <>
            <form className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4" onSubmit={submitSituation}>
              <input className="border p-2 rounded" placeholder="名称" value={formS.name} onChange={e => setFormS({...formS, name: e.target.value})} required />
              <select className="border p-2 rounded bg-white" value={formS.category} onChange={e => setFormS({...formS, category: e.target.value})} required>
                <option value="">请选择类别</option>
                <option value="安全预警">安全预警</option>
                <option value="会议通知">会议通知</option>
                <option value="生产动态">生产动态</option>
                <option value="对比分析">对比分析</option>
                <option value="降低稀油">降低稀油</option>
                <option value="含水化验">含水化验</option>
                <option value="措施运行">措施运行</option>
                <option value="设备维护">设备维护</option>
                <option value="人员调配">人员调配</option>
                <option value="其他">其他</option>
              </select>
              <input className="border p-2 rounded" type="date" value={formS.date} onChange={e => setFormS({...formS, date: e.target.value})} required />
              <input className="border p-2 rounded" placeholder="发布部门" value={formS.publisher} onChange={e => setFormS({...formS, publisher: e.target.value})} />
              <select className="border p-2 rounded bg-white" value={formS.status} onChange={e => setFormS({...formS, status: e.target.value})}>
                <option value="">请选择状态</option>
                <option value="进行时">进行时</option>
                <option value="完成">完成</option>
                <option value="未完成">未完成</option>
                <option value="暂停">暂停</option>
                <option value="延期">延期</option>
              </select>
              <input className="border p-2 rounded" placeholder="详情" value={formS.details} onChange={e => setFormS({...formS, details: e.target.value})} />
              <div className="md:col-span-3 flex justify-end gap-2">
                {editSId && <button type="button" onClick={() => { setEditSId(null); setFormS({ name: '', category: '', date: '', publisher: '', status: '', details: '' }); }} className="px-4 py-2 border rounded">取消</button>}
                <button className="bg-gradient-to-r from-amber-500 to-orange-600 text-white px-4 py-2 rounded-lg hover:from-amber-600 hover:to-orange-700 shadow-sm">{editSId ? '保存' : '添加'}</button>
              </div>
            </form>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {filtered(situations, ['name', 'publisher', 'status']).slice(0, pageSize).map(s => (
                <div key={s.id} className="flex items-center justify-between border p-2 rounded text-sm">
                  <div className="flex items-center gap-2">
                    <span className={`text-xs px-2 py-0.5 rounded font-medium ${
                      s.category === '安全预警' ? 'bg-red-100 text-red-700' :
                      s.category === '会议通知' ? 'bg-yellow-100 text-yellow-700' :
                      s.category === '生产动态' ? 'bg-blue-100 text-blue-700' :
                      'bg-gray-100 text-gray-700'
                    }`}>{s.category}</span>
                    <span>{s.name}</span>
                    <span className={`text-xs px-1.5 py-0.5 rounded ${
                      s.status === '完成' ? 'bg-green-100 text-green-700' :
                      s.status === '进行时' ? 'bg-blue-100 text-blue-700' :
                      s.status === '未完成' || s.status === '延期' ? 'bg-red-100 text-red-700' :
                      'bg-gray-100 text-gray-600'
                    }`}>{s.status}</span>
                    <span className="text-gray-400 text-xs">{s.date}</span>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => { setEditSId(s.id); setFormS(s); }} className="text-blue-600 text-xs flex items-center gap-1"><Edit size={14}/>编辑</button>
                    <button onClick={() => api.deleteSituation(s.id).then(reload)} className="text-red-600 text-xs flex items-center gap-1"><Trash2 size={14}/>删除</button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* 问题井（含功图上传） */}
        {activeTab === 'wells' && (
          <>
            <form className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-4" onSubmit={submitWell}>
              <input className="border p-2 rounded" placeholder="井号" value={formW.well_no} onChange={e => setFormW({...formW, well_no: e.target.value})} required />
              <input className="border p-2 rounded" placeholder="区块" value={formW.block} onChange={e => setFormW({...formW, block: e.target.value})} />
              <input className="border p-2 rounded" type="date" value={formW.date} onChange={e => setFormW({...formW, date: e.target.value})} />
              <input className="border p-2 rounded" placeholder="原因" value={formW.reason} onChange={e => setFormW({...formW, reason: e.target.value})} />
              <input className="border p-2 rounded" placeholder="液量" value={formW.liquid} onChange={e => setFormW({...formW, liquid: e.target.value})} />
              <input className="border p-2 rounded" placeholder="油量" value={formW.oil} onChange={e => setFormW({...formW, oil: e.target.value})} />
              <input className="border p-2 rounded" placeholder="建议" value={formW.advice} onChange={e => setFormW({...formW, advice: e.target.value})} />
              <input className="border p-2 rounded" placeholder="预计增油" value={formW.predicted_gain} onChange={e => setFormW({...formW, predicted_gain: e.target.value})} />
              <div className="md:col-span-2 flex gap-2 items-center">
                <span className="text-sm text-gray-600">正常功图:</span>
                <input className="border p-2 rounded flex-1 text-sm" placeholder="图片URL" value={formW.normal_dynagraph_url} onChange={e => setFormW({...formW, normal_dynagraph_url: e.target.value})} />
                <input type="file" accept="image/*" className="text-xs w-24" onChange={async e => {
                  const file = e.target.files?.[0];
                  if (file) { const url = await handleImageUpload(file); setFormW({...formW, normal_dynagraph_url: url}); }
                }} />
              </div>
              <div className="md:col-span-2 flex gap-2 items-center">
                <span className="text-sm text-gray-600">目前功图:</span>
                <input className="border p-2 rounded flex-1 text-sm" placeholder="图片URL" value={formW.current_dynagraph_url} onChange={e => setFormW({...formW, current_dynagraph_url: e.target.value})} />
                <input type="file" accept="image/*" className="text-xs w-24" onChange={async e => {
                  const file = e.target.files?.[0];
                  if (file) { const url = await handleImageUpload(file); setFormW({...formW, current_dynagraph_url: url}); }
                }} />
              </div>
              <div className="md:col-span-4 flex justify-end gap-2">
                {editWId && <button type="button" onClick={() => { setEditWId(null); setFormW({ well_no: '', block: '', date: '', reason: '', liquid: '', oil: '', advice: '', predicted_gain: '', normal_dynagraph_url: '', current_dynagraph_url: '' }); }} className="px-4 py-2 border rounded">取消</button>}
                <button className="bg-gradient-to-r from-amber-500 to-orange-600 text-white px-4 py-2 rounded-lg hover:from-amber-600 hover:to-orange-700 shadow-sm" disabled={uploading}>{uploading ? '上传中...' : (editWId ? '保存' : '添加')}</button>
              </div>
            </form>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {filtered(problemWells, ['well_no', 'wellNo', 'reason']).slice(0, pageSize).map(w => (
                <div key={w.id} className="flex items-center justify-between border p-2 rounded text-sm">
                  <div className="flex items-center gap-3">
                    <span>{(w as any).well_no || w.wellNo} / {w.reason} / {w.date}</span>
                    {((w as any).normal_dynagraph_url || (w as any).current_dynagraph_url) && <span className="text-green-600 text-xs">📷有图</span>}
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => { setEditWId(w.id); setFormW({ well_no: (w as any).well_no || w.wellNo, block: w.block, date: w.date, reason: w.reason as any, liquid: String(w.liquid), oil: String(w.oil), advice: w.advice, predicted_gain: String((w as any).predicted_gain || w.predictedGain || ''), normal_dynagraph_url: (w as any).normal_dynagraph_url || '', current_dynagraph_url: (w as any).current_dynagraph_url || '' }); }} className="text-blue-600 text-xs flex items-center gap-1"><Edit size={14}/>编辑</button>
                    <button onClick={() => api.deleteProblemWell(w.id).then(reload)} className="text-red-600 text-xs flex items-center gap-1"><Trash2 size={14}/>删除</button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}


        {/* 报表管理 */}
        {activeTab === 'reports' && (
          <>
            <form className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4" onSubmit={submitReport}>
              <input className="border p-2 rounded" placeholder="标题" value={reportTitle} onChange={e => setReportTitle(e.target.value)} />
              <input className="border p-2 rounded" placeholder="月份(如2025-03)" value={reportMonth} onChange={e => setReportMonth(e.target.value)} />
              <input className="border p-2 rounded" type="file" onChange={e => setReportFile(e.target.files?.[0] || null)} />
              <div className="md:col-span-3 flex justify-end gap-2">
                {editReportId && <button type="button" onClick={() => { setEditReportId(null); setReportTitle(''); setReportMonth(''); }} className="px-4 py-2 border rounded">取消</button>}
                <button className="bg-gradient-to-r from-cyan-500 to-blue-600 text-white px-4 py-2 rounded-lg hover:from-cyan-600 hover:to-blue-700 shadow-sm" disabled={uploading}>{uploading ? '上传中...' : (editReportId ? '保存' : '上传')}</button>
              </div>
            </form>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {filtered(reports, ['title', 'month']).slice(0, pageSize).map(r => (
                <div key={r.id} className="flex items-center justify-between border p-2 rounded text-sm">
                  <a href={r.file_url} target="_blank" rel="noreferrer" className="text-blue-700 hover:underline truncate flex-1">{r.title} ({r.month})</a>
                  <div className="flex gap-2">
                    <button onClick={() => { setEditReportId(r.id); setReportTitle(r.title); setReportMonth(r.month); }} className="text-blue-600 text-xs flex items-center gap-1"><Edit size={14}/>编辑</button>
                    <button onClick={() => api.deleteReport(r.id).then(reload)} className="text-red-600 text-xs flex items-center gap-1"><Trash2 size={14}/>删除</button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* 论坛管理 */}
        {activeTab === 'forum' && (
          <div className="space-y-2 max-h-[500px] overflow-y-auto">
            {filtered(posts, ['title', 'category']).map(p => (
              <div key={p.id} className="flex items-center justify-between border p-3 rounded">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    {p.is_pinned && <span className="bg-yellow-100 text-yellow-800 text-xs px-2 py-0.5 rounded">置顶</span>}
                    <span className="font-medium">{p.title}</span>
                    <span className="text-xs text-gray-500">({p.category})</span>
                  </div>
                  <div className="text-xs text-gray-500 mt-1">浏览:{p.views} | 回复:{p.replies} | {p.created_at?.slice(0, 10)}</div>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => handlePinPost(p.id, p.is_pinned)} className={`text-xs flex items-center gap-1 ${p.is_pinned ? 'text-yellow-600' : 'text-gray-600'}`}><Pin size={14}/>{p.is_pinned ? '取消置顶' : '置顶'}</button>
                  <button onClick={() => handleArchivePost(p.id)} className="text-gray-600 text-xs flex items-center gap-1"><Archive size={14}/>归档</button>
                  <button onClick={() => handleDeletePost(p.id)} className="text-red-600 text-xs flex items-center gap-1"><Trash2 size={14}/>删除</button>
                </div>
              </div>
            ))}
            {posts.length === 0 && <div className="text-gray-500 text-sm">暂无帖子</div>}
          </div>
        )}

        {/* 用户管理 */}
        {activeTab === 'users' && (
          <>
            <form className="grid grid-cols-1 md:grid-cols-5 gap-3 mb-4" onSubmit={submitUser}>
              <input className="border p-2 rounded" placeholder="用户名" value={userForm.username} onChange={e => setUserForm({...userForm, username: e.target.value})} required={!editUserId} disabled={!!editUserId} />
              <input className="border p-2 rounded" type="password" placeholder={editUserId ? '(不修改密码)' : '密码'} value={userForm.password} onChange={e => setUserForm({...userForm, password: e.target.value})} required={!editUserId} disabled={!!editUserId} />
              <select className="border p-2 rounded" value={userForm.role} onChange={e => setUserForm({...userForm, role: e.target.value})}>
                <option value="user">普通用户</option>
                <option value="admin">管理员</option>
              </select>
              <input className="border p-2 rounded" placeholder="手机号" value={userForm.phone} onChange={e => setUserForm({...userForm, phone: e.target.value})} />
              <input className="border p-2 rounded" placeholder="班组" value={userForm.group_name} onChange={e => setUserForm({...userForm, group_name: e.target.value})} />
              <div className="md:col-span-5 flex justify-end gap-2">
                {editUserId && <button type="button" onClick={() => { setEditUserId(null); setUserForm({ username: '', password: '', role: 'user', phone: '', group_name: '' }); }} className="px-4 py-2 border rounded">取消</button>}
                <button className="bg-gradient-to-r from-rose-500 to-pink-600 text-white px-4 py-2 rounded-lg hover:from-rose-600 hover:to-pink-700 shadow-sm">{editUserId ? '保存' : '添加用户'}</button>
              </div>
            </form>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {filtered(users, ['username', 'role', 'group_name']).map(u => (
                <div key={u.id} className="flex items-center justify-between border p-2 rounded text-sm">
                  <div>
                    <span className="font-medium">{u.username}</span>
                    <span className={`ml-2 text-xs px-2 py-0.5 rounded ${u.role === 'admin' ? 'bg-red-100 text-red-800' : 'bg-gray-100'}`}>{u.role === 'admin' ? '管理员' : '用户'}</span>
                    {u.group_name && <span className="ml-2 text-gray-500">{u.group_name}</span>}
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => { setEditUserId(u.id); setUserForm({ username: u.username, password: '', role: u.role, phone: u.phone || '', group_name: u.group_name || '' }); }} className="text-blue-600 text-xs flex items-center gap-1"><Edit size={14}/>编辑</button>
                    <button onClick={() => handleDeleteUser(u.id)} className="text-red-600 text-xs flex items-center gap-1"><Trash2 size={14}/>删除</button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;
