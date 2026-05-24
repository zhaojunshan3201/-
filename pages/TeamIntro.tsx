import React, { useEffect, useState } from 'react';
import { MOCK_MEMBERS } from '../constants';
import { api, getFullUrl } from '../api';
import { Users, Calendar, ClipboardList, BarChart3, FileText, Clock, UserCheck, Briefcase } from 'lucide-react';
import AttendanceSystem from '../components/attendance/AttendanceSystem';
import { useAuth } from '../context/AuthContext';

// Tab 配置
const TABS = [
  { id: 'intro', label: '班组简介', icon: Users },
  { id: 'attendance', label: '考勤管理', icon: Calendar },
];

const TeamIntro: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('intro');
  const [members, setMembers] = useState(MOCK_MEMBERS);
  const [teamPhotos, setTeamPhotos] = useState<string[]>(['https://picsum.photos/800/600?random=10']);
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0);
  const [teamIntro, setTeamIntro] = useState('');

  useEffect(() => {
    api.getMembers().then(res => {
      if (res.items && res.items.length > 0) {
        setMembers(res.items.map((m: any) => ({
          id: m.id,
          name: m.name,
          gender: m.gender || '男',
          age: m.age || 0,
          contact: m.contact || '',
          role: m.role || '',
          avatar: m.avatar || `https://picsum.photos/100/100?random=${m.id}`,
          status: m.status || '在岗'
        })));
      }
    }).catch(() => {});
    api.getSiteConfig().then(res => {
      if (res.config?.team_intro) setTeamIntro(res.config.team_intro);
    }).catch(() => {});
    api.getTeamPhotos().then(res => {
      if (res.items && res.items.length > 0) {
        setTeamPhotos(res.items.map((p: any) => getFullUrl(p.image_url)));
      }
    }).catch(() => {});
  }, []);

  // 图片轮播
  useEffect(() => {
    if (teamPhotos.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentPhotoIndex(prev => (prev + 1) % teamPhotos.length);
    }, 4000);
    return () => clearInterval(timer);
  }, [teamPhotos.length]);

  const defaultIntro = `采油作业三区措施班是一支技术精湛、作风优良的钢铁队伍。我们承担着区域内油水井的日常维护、措施作业监督以及新技术推广应用等重要任务。

班组现有员工xx人，其中高级技师x人，技师x人。多年来，我们始终坚持"安全第一，预防为主"的方针，大力弘扬石油精神，不断攻坚克难，为辽河油田的高质量发展贡献力量。`;

  return (
    <div className="space-y-6">
      {/* Tab 导航 */}
      <div className="bg-white rounded-sm shadow-sm border border-gray-200 p-1 flex gap-1">
        {TABS.map(tab => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-sm font-bold text-sm transition-all ${
                activeTab === tab.id
                  ? 'bg-red-700 text-white shadow-md'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <Icon size={18} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* 班组简介内容 */}
      {activeTab === 'intro' && (
        <div className="space-y-6 animate-fadeIn">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 min-h-[400px]">
            <div className="bg-gray-200 rounded-sm shadow-md overflow-hidden relative group border border-gray-300">
              <img src={teamPhotos[currentPhotoIndex]} alt="Team Collective" className="w-full h-full object-cover transition-all duration-500 group-hover:scale-105" />
              <div className="absolute bottom-0 left-0 w-full bg-gradient-to-t from-red-900/90 to-transparent p-6 text-white">
                <h3 className="text-2xl font-bold border-l-4 border-yellow-500 pl-3">措施班集体风采</h3>
              </div>
              {teamPhotos.length > 1 && (
                <div className="absolute bottom-2 right-4 flex gap-1">
                  {teamPhotos.map((_, idx) => (
                    <button key={idx} onClick={() => setCurrentPhotoIndex(idx)} className={`w-2 h-2 rounded-full transition-all ${idx === currentPhotoIndex ? 'bg-yellow-500 w-4' : 'bg-white/50'}`} />
                  ))}
                </div>
              )}
            </div>
            
            <div className="bg-white rounded-sm shadow-md p-8 border-t-4 border-red-700 flex flex-col justify-center">
              <h3 className="text-2xl font-bold mb-6 text-red-800 border-b border-gray-200 pb-3">班组简介</h3>
              <p className="leading-loose text-lg text-gray-700 text-justify whitespace-pre-wrap">
                {teamIntro || defaultIntro}
              </p>
              <div className="mt-8 flex gap-4">
                <div className="flex-1 bg-red-50 p-4 rounded border border-red-100 text-center">
                  <div className="text-2xl font-bold text-red-700">100%</div>
                  <div className="text-sm text-gray-600">措施有效率</div>
                </div>
                <div className="flex-1 bg-yellow-50 p-4 rounded border border-yellow-100 text-center">
                  <div className="text-2xl font-bold text-yellow-600">0</div>
                  <div className="text-sm text-gray-600">安全事故</div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-sm shadow-md border border-gray-200">
            <div className="p-4 border-b border-gray-200 flex justify-between items-center bg-gray-50">
              <h3 className="text-lg font-bold text-gray-800 border-l-4 border-red-700 pl-3">班组成员名录</h3>
              <button className="text-sm text-red-700 hover:underline">导出通讯录</button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-red-700 text-white text-sm">
                    <th className="p-4 font-semibold">序号</th>
                    <th className="p-4 font-semibold">姓名</th>
                    <th className="p-4 font-semibold">性别</th>
                    <th className="p-4 font-semibold">年龄</th>
                    <th className="p-4 font-semibold">联系方式</th>
                    <th className="p-4 font-semibold">工作职务</th>
                    <th className="p-4 font-semibold">状态</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-sm">
                  {members.map((member: any, index: number) => (
                    <tr key={member.id} className="hover:bg-red-50 transition-colors">
                      <td className="p-4 text-gray-500">{index + 1}</td>
                      <td className="p-4 font-bold text-gray-800 flex items-center gap-3">
                        <img src={getFullUrl(member.avatar)} alt={member.name} className="w-8 h-8 rounded-full object-cover border border-gray-200" />
                        {member.name}
                      </td>
                      <td className="p-4 text-gray-600">{member.gender}</td>
                      <td className="p-4 text-gray-600">{member.age}</td>
                      <td className="p-4 font-mono text-gray-700">{member.contact}</td>
                      <td className="p-4">
                        <span className="px-2 py-1 bg-gray-100 text-gray-800 rounded text-xs border border-gray-200">{member.role}</span>
                      </td>
                      <td className="p-4">
                        <span className={`w-2 h-2 rounded-full inline-block mr-1 ${member.status === '在岗' ? 'bg-green-500' : member.status === '休假' ? 'bg-yellow-500' : 'bg-blue-500'}`}></span> {member.status || '在岗'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 考勤管理系统 */}
      {activeTab === 'attendance' && (
        <div className="animate-fadeIn">
          <AttendanceSystem isAdmin={user?.role === 'admin'} />
        </div>
      )}
    </div>
  );
};

export default TeamIntro;
