import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Flame } from 'lucide-react';
import { NAV_ITEMS } from '../constants';
import { useAuth } from '../context/AuthContext';
import { api, getFullUrl } from '../api';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const [siteLogo, setSiteLogo] = useState<string>('');
  
  // 加载网站配置
  useEffect(() => {
    api.getSiteConfig().then(res => {
      if (res.config?.site_logo) {
        setSiteLogo(res.config.site_logo);
      }
    }).catch(() => {});
  }, []);
  
  // 根据用户状态动态生成导航项
  const navItems = user?.role === 'admin' 
    ? [...NAV_ITEMS, { label: '后台管理', path: '/admin', id: 'admin' }] 
    : user 
      ? NAV_ITEMS 
      : [...NAV_ITEMS, { label: '注册登录', path: '/login', id: 'login' }];

  return (
    <div className="min-h-screen flex flex-col bg-gray-100 font-sans">
      {/* Top Brand Bar */}
      <div className="bg-white px-4 py-3 md:px-8 border-b-4 border-yellow-500 relative z-10 shadow-sm">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between">
          <div className="flex items-center space-x-4 mb-4 md:mb-0">
            {/* Logo - 支持自定义上传 */}
            <div className="w-14 h-14 relative flex items-center justify-center">
               {siteLogo ? (
                 <img 
                   src={getFullUrl(siteLogo)} 
                   alt="Logo" 
                   className="w-14 h-14 object-contain rounded-full"
                 />
               ) : (
                 <>
                   <div className="absolute inset-0 bg-red-700 rounded-full opacity-10"></div>
                   <Flame size={40} className="text-red-700" fill="#fbbf24" />
                 </>
               )}
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-black text-red-800 tracking-wide font-serif">辽河油田高升采油厂</h1>
              <h2 className="text-sm md:text-base text-gray-600 font-medium tracking-wider mt-1">采油作业三区措施班管理系统</h2>
            </div>
          </div>
          

          <div className="flex items-center gap-3 text-sm text-gray-700">
            {user ? (
              <>
                <span className="font-medium">您好，{user.username} ({user.role === 'admin' ? '管理员' : '用户'})</span>
                <button
                  onClick={() => {
                    logout();
                    navigate('/login');
                  }}
                  className="px-3 py-1 rounded bg-red-700 text-white hover:bg-red-800 transition-colors"
                >
                  退出
                </button>
              </>
            ) : (
              <button
                onClick={() => navigate('/login')}
                className="px-3 py-1 rounded bg-red-700 text-white hover:bg-red-800 transition-colors"
              >
                登录
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Navigation Bar - Red Background */}
      <nav className="bg-red-800 shadow-lg sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex justify-between md:justify-start md:space-x-1 overflow-x-auto">
            {navItems.map((item) => {
              const isActive = location.pathname.startsWith(item.path);
              return (
                <button
                  key={item.id}
                  onClick={() => navigate(item.path)}
                  className={`px-6 py-4 text-sm md:text-base font-bold transition-all duration-200 whitespace-nowrap border-b-4
                    ${isActive 
                      ? 'bg-red-900 text-yellow-400 border-yellow-500' 
                      : 'text-white border-transparent hover:bg-red-700 hover:border-red-600'
                    }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-grow max-w-7xl mx-auto w-full p-4 md:p-8 space-y-6">
        {!user && (
          <div className="bg-blue-50 border border-blue-200 text-blue-800 text-sm px-4 py-3 rounded">
            当前未登录，部分操作（发帖、后台管理、上传）需登录后使用。
            <button
              className="ml-3 text-blue-700 underline"
              onClick={() => navigate('/login')}
            >
              去登录
            </button>
          </div>
        )}
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-gray-800 text-gray-400 text-center py-6 text-xs md:text-sm mt-auto border-t-4 border-red-800">
        <div className="max-w-7xl mx-auto px-4">
          <p className="mb-2">&copy; {new Date().getFullYear()} 中国石油辽河油田分公司高升采油厂. All rights reserved.</p>
          <p className="opacity-60">系统仅供内部办公使用 | 技术支持：作业三区信息组</p>
        </div>
      </footer>
    </div>
  );
};

export default Layout;
