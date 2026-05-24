import { TeamMember, ProblemWell, KeySituation, ForumPost, HotTopic } from './types';

export const NAV_ITEMS = [
  { label: '首页', path: '/home', id: 'home' },
  { label: '班组介绍', path: '/team', id: 'team' },
  { label: '生产指标', path: '/production', id: 'production' },
  { label: '动态分析', path: '/production-analysis', id: 'production-analysis' },
  { label: '日常跟踪', path: '/daily', id: 'daily' },
  { label: '重点情况', path: '/situations', id: 'situations' },
  { label: '技术论坛', path: '/forum', id: 'forum' },
  { label: '稠油视界', path: '/heavy-oil-vision', id: 'heavy-oil-vision' },
];

export const MOCK_MEMBERS: TeamMember[] = [
  { id: 1, name: '张伟', gender: '男', age: 35, contact: '13800138000', role: '班长', avatar: 'https://picsum.photos/100/100?random=1' },
  { id: 2, name: '李娜', gender: '女', age: 29, contact: '13900139000', role: '技术员', avatar: 'https://picsum.photos/100/100?random=2' },
  { id: 3, name: '王强', gender: '男', age: 42, contact: '13700137000', role: '安全员', avatar: 'https://picsum.photos/100/100?random=3' },
  { id: 4, name: '赵敏', gender: '女', age: 31, contact: '13600136000', role: '操作工', avatar: 'https://picsum.photos/100/100?random=4' },
];

export const MOCK_PROBLEM_WELLS: ProblemWell[] = [
  { id: 1, wellNo: '高3-12', block: '三区', date: '2024-05-20', reason: '泵漏', liquid: 12.5, oil: 2.1, normalDynagraph: 'https://picsum.photos/100/60?random=10', currentDynagraph: 'https://picsum.photos/100/60?random=11', advice: '检泵作业', predictedGain: 1.5 },
  { id: 2, wellNo: '高3-45', block: '三区', date: '2024-05-21', reason: '出砂', liquid: 8.0, oil: 0.5, normalDynagraph: 'https://picsum.photos/100/60?random=12', currentDynagraph: 'https://picsum.photos/100/60?random=13', advice: '冲砂洗井', predictedGain: 2.0 },
  { id: 3, wellNo: '高4-08', block: '四区', date: '2024-05-22', reason: '管漏', liquid: 15.0, oil: 1.2, normalDynagraph: 'https://picsum.photos/100/60?random=14', currentDynagraph: 'https://picsum.photos/100/60?random=15', advice: '起管检查', predictedGain: 0.8 },
];

export const MOCK_SITUATIONS: KeySituation[] = [
  { id: 1, name: '5月措施运行计划', category: '措施运行', date: '2024-05-01', publisher: '调度室', status: '进行时', details: '按计划执行中' },
  { id: 2, name: '新老井产量对比分析', category: '对比', date: '2024-05-10', publisher: '技术组', status: '完成', details: '报告已提交' },
  { id: 3, name: '稀油降耗专项行动', category: '降低稀油', date: '2024-05-15', publisher: '班长', status: '进行时', details: '目标降低5%' },
  { id: 4, name: '含水率异常波动调查', category: '含水化验', date: '2024-05-18', publisher: '化验室', status: '未完成', details: '等待取样' },
];

export const MOCK_FORUM_POSTS: ForumPost[] = [
  { 
    id: 1, 
    title: '关于高3-12井泵漏问题的探讨与建议', 
    author: '李娜', 
    date: '2024-05-20', 
    replies: 12, 
    views: 345, 
    tag: '技术攻关', 
    summary: '近期发现该井示功图显示明显的泵漏特征，且动液面没有明显变化，建议大家讨论一下是否需要立即检泵。附件图片是昨天的示功图对比。',
    images: ['https://picsum.photos/400/300?random=20', 'https://picsum.photos/400/300?random=21']
  },
  { id: 2, title: '夏季设备防暑降温及安全用电措施分享', author: '张伟', date: '2024-05-19', replies: 8, views: 210, tag: 'HSE安全', summary: '随着气温升高，野外电机设备容易过热，这里分享几个现场实用的物理降温小技巧，以及防雷击检查要点。' },
  { 
    id: 3, 
    title: '新一代永磁同步电机节能控制器使用心得', 
    author: '赵敏', 
    date: '2024-05-18', 
    replies: 25, 
    views: 560, 
    tag: '经验分享', 
    summary: '上周在5号站安装了新的节能柜，经过几天的观察，电流平衡度有了显著改善，能耗下降约15%。',
    images: ['https://picsum.photos/400/300?random=22']
  },
  { id: 4, title: '如何快速准确判断螺杆泵井的工况？', author: '王强', date: '2024-05-15', replies: 32, views: 890, tag: '疑难解答', summary: '遇到一口井电流周期性波动，但是出液量正常，请教各位老师傅这可能是什么原因？' },
];

export const MOCK_HOT_TOPICS: HotTopic[] = [
  { id: 1, title: '2024年三区安全生产月活动实施方案', views: 1205 },
  { id: 2, title: '关于规范填写生产日报表的通知', views: 980 },
  { id: 3, title: '作业现场标准化图册（最新修订版）下载', views: 850 },
  { id: 4, title: '关于调整夜班巡检路线的紧急通知', views: 720 },
  { id: 5, title: '提高低产低效井系统效率的五项措施', views: 660 },
];

export const CHART_DATA_1 = [
  { name: '1月', value: 400 },
  { name: '2月', value: 300 },
  { name: '3月', value: 550 },
  { name: '4月', value: 480 },
  { name: '5月', value: 600 },
];

export const CHART_DATA_2 = [
  { name: 'A', value: 80 },
  { name: 'B', value: 100 },
  { name: 'C', value: 60 },
  { name: 'D', value: 120 },
  { name: 'E', value: 90 },
];
