import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../api';

const Register: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [isRegister, setIsRegister] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [groupName, setGroupName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(username, password);
      navigate('/home');
    } catch (err: any) {
      setError(err.message || '登录失败');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (password !== confirmPassword) {
      setError('两次密码输入不一致');
      return;
    }
    if (password.length < 6) {
      setError('密码至少6位');
      return;
    }
    setLoading(true);
    try {
      await api.signup({ username, password, phone: phone || undefined, group_name: groupName || undefined });
      // 注册成功后自动登录
      await login(username, password);
      navigate('/home');
    } catch (err: any) {
      setError(err.message || '注册失败');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto py-10">
      <div className="bg-white rounded shadow-lg overflow-hidden border-t-4 border-red-700">
        <div className="bg-gray-50 px-8 py-6 border-b border-gray-200 text-center">
          <h2 className="text-2xl font-bold text-gray-800">{isRegister ? '用户注册' : '用户登录'}</h2>
          <p className="text-sm text-gray-500 mt-2">
            {isRegister ? '注册账号后可发帖讨论' : '请输入账号密码登录系统'}
          </p>
        </div>

        <form className="p-8 space-y-5" onSubmit={isRegister ? handleRegister : handleLogin}>
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">用户名</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full border border-gray-300 rounded p-2.5 focus:ring-1 focus:ring-red-500 focus:border-red-500 outline-none"
              placeholder="请输入用户名"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">密码</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border border-gray-300 rounded p-2.5 focus:ring-1 focus:ring-red-500 focus:border-red-500 outline-none"
              placeholder={isRegister ? '密码至少6位' : '请输入密码'}
              required
            />
          </div>

          {isRegister && (
            <>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">确认密码</label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full border border-gray-300 rounded p-2.5 focus:ring-1 focus:ring-red-500 focus:border-red-500 outline-none"
                  placeholder="再次输入密码"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">手机号（选填）</label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full border border-gray-300 rounded p-2.5 focus:ring-1 focus:ring-red-500 focus:border-red-500 outline-none"
                  placeholder="请输入手机号"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">班组名称（选填）</label>
                <input
                  type="text"
                  value={groupName}
                  onChange={(e) => setGroupName(e.target.value)}
                  className="w-full border border-gray-300 rounded p-2.5 focus:ring-1 focus:ring-red-500 focus:border-red-500 outline-none"
                  placeholder="请输入班组名称"
                />
              </div>
            </>
          )}

          {error && <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded p-2">{error}</div>}

          <div className="pt-2 flex flex-col gap-3">
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-red-700 hover:bg-red-800 text-white font-bold py-3 rounded shadow-md transition-all active:scale-95 disabled:opacity-60"
            >
              {loading ? (isRegister ? '注册中...' : '登录中...') : (isRegister ? '注册' : '登录')}
            </button>
            <button
              type="button"
              onClick={() => {
                setIsRegister(!isRegister);
                setError('');
                setConfirmPassword('');
              }}
              className="w-full text-red-700 hover:text-red-800 font-medium py-2 transition-colors"
            >
              {isRegister ? '已有账号？去登录' : '没有账号？立即注册'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Register;
