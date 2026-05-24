
import React from 'react';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

const Layout: React.FC<LayoutProps> = ({ children, activeTab, setActiveTab }) => {
  const menuItems = [
    { id: 'dashboard', label: '运行仪表盘', icon: 'fa-chart-line' },
    { id: 'members', label: '班组人员', icon: 'fa-users-gear' },
    { id: 'attendance', label: '班前会签到', icon: 'fa-calendar-check' },
    { id: 'leave', label: '请假记录', icon: 'fa-file-signature' },
    { id: 'duty', label: '值班安排', icon: 'fa-calendar-alt' },
    { id: 'wellduty', label: '上井考核', icon: 'fa-oil-well' },
    { id: 'reports', label: '汇总分析', icon: 'fa-file-contract' },
  ];

  return (
    <div className="flex min-h-screen">
      {/* Sidebar - PetroChina Red Theme with Gradient */}
      <aside className="w-68 bg-[#B8000E] text-white flex-shrink-0 hidden md:flex flex-col sticky top-0 h-screen shadow-2xl z-50">
        <div className="p-8 border-b border-white/5 flex items-center gap-4 bg-[#A1000C]">
          <div className="w-12 h-12 bg-[#FDCF00] rounded-2xl flex items-center justify-center shadow-lg transform rotate-3">
            <i className="fas fa-gem text-[#E60012] text-2xl"></i>
          </div>
          <div className="flex flex-col">
            <span className="font-black text-xl tracking-tighter leading-none text-white">宝石花考勤</span>
            <span className="text-[10px] font-bold text-[#FDCF00] opacity-90 tracking-widest mt-1.5 uppercase">Professional Edition</span>
          </div>
        </div>
        
        <nav className="flex-1 p-5 space-y-2.5 mt-6 custom-scrollbar overflow-y-auto">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-4 px-5 py-4 rounded-2xl transition-all duration-300 font-bold group ${
                activeTab === item.id
                  ? 'bg-[#FDCF00] text-[#B8000E] shadow-2xl shadow-black/20 scale-[1.02]'
                  : 'text-white/70 hover:bg-white/10 hover:text-white'
              }`}
            >
              <div className={`w-8 h-8 rounded-xl flex items-center justify-center transition-colors ${
                activeTab === item.id ? 'bg-[#B8000E]/10' : 'bg-white/5 group-hover:bg-white/20'
              }`}>
                <i className={`fas ${item.icon} text-lg`}></i>
              </div>
              <span className="text-sm tracking-tight">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="p-6 m-4 rounded-[28px] bg-white/5 border border-white/10 backdrop-blur-sm">
          <div className="flex items-center gap-4">
            <div className="relative">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-slate-100 to-slate-300 flex items-center justify-center border-2 border-white/20 shadow-lg">
                <i className="fas fa-user-shield text-[#B8000E] text-lg"></i>
              </div>
              <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 border-2 border-[#A1000C] rounded-full"></div>
            </div>
            <div className="text-xs">
              <p className="font-black text-white text-sm">系统管理员</p>
              <p className="text-white/50 font-medium mt-0.5">采油作业三区</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto relative bg-[#F8FAFC]">
        <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-xl border-b border-slate-200/60 px-8 py-5 flex justify-between items-center md:hidden">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-[#E60012] rounded-xl flex items-center justify-center shadow-md">
               <i className="fas fa-gem text-[#FDCF00] text-sm"></i>
            </div>
            <h1 className="font-black text-[#E60012] tracking-tighter text-lg">中石油措施班</h1>
          </div>
          <button className="w-11 h-11 flex items-center justify-center text-slate-600 bg-slate-100 rounded-2xl active:scale-95 transition-transform">
            <i className="fas fa-bars text-lg"></i>
          </button>
        </header>
        
        <div className="max-w-7xl mx-auto p-8 md:p-12 mb-24 md:mb-0">
          {children}
        </div>

        {/* Mobile Nav - Refined Color */}
        <div className="md:hidden fixed bottom-6 left-6 right-6 bg-slate-900/90 backdrop-blur-2xl rounded-[32px] border border-white/10 flex justify-around p-3 z-50 shadow-2xl">
           {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center gap-1.5 p-3 rounded-2xl transition-all ${
                activeTab === item.id ? 'text-[#FDCF00] scale-110' : 'text-slate-400'
              }`}
            >
              <i className={`fas ${item.icon} text-xl`}></i>
              <span className="text-[9px] font-black uppercase tracking-widest">{item.label.substring(0, 2)}</span>
            </button>
          ))}
        </div>
      </main>
    </div>
  );
};

export default Layout;
