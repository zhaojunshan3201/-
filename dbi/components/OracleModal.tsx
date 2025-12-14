import React, { useState } from 'react';

export interface OracleConfig {
  host: string;
  port: string;
  serviceName: string;
  user: string;
  pass: string;
  sql: string;
  useProxy: boolean;
  proxyUrl: string;
}

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onConnect: (config: OracleConfig) => void;
  isLoading: boolean;
}

const OracleModal: React.FC<Props> = ({ isOpen, onClose, onConnect, isLoading }) => {
  // Pre-fill with user provided details
  const [config, setConfig] = useState<OracleConfig>({
    host: '10.70.2.33',
    port: '1521',
    serviceName: 'orcl', // From a2 definition
    user: 'a1a2_sjjk_ejdw_gc',
    pass: 'LH24sjjkcx_gsls8',
    sql: `select a.jh,rq,round((rcyl+rcsl+nvl(rcyl2,0)),1)as"液（含掺油）",round(rcyl,1) as"油",rcyl2 as"掺油",round(rcsl/(rcyl+rcsl+0.0001)*100,0)as"含水",rcbsq as"气",c.jlzh,c.qkdy,a.bz as"备注"
from dba01 a , daa01 c
where rq >= TRUNC(SYSDATE-260)
and a.jh=c.jh
and a.jh in(select jh from daa01 where km='高采采油作业三区')
and  scsj>0
order by rq`,
    useProxy: false,
    proxyUrl: 'http://localhost:5000/api/query-oracle'
  });

  if (!isOpen) return null;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setConfig(prev => ({ ...prev, [name]: value }));
  };
  
  const handleToggle = (e: React.ChangeEvent<HTMLInputElement>) => {
    setConfig(prev => ({ ...prev, useProxy: e.target.checked }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onConnect(config);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
      <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" aria-hidden="true" onClick={!isLoading ? onClose : undefined}></div>

        <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>

        <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-3xl sm:w-full border-t-4 border-red-600">
          <form onSubmit={handleSubmit}>
            <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
              <div className="sm:flex sm:items-start">
                <div className="mx-auto flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full bg-red-100 sm:mx-0 sm:h-10 sm:w-10">
                  <svg className="h-6 w-6 text-red-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4" />
                  </svg>
                </div>
                <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left w-full">
                  <h3 className="text-lg leading-6 font-medium text-gray-900 flex justify-between items-center" id="modal-title">
                    <span>连接 Oracle 数据库 (A2)</span>
                    <div className="flex items-center">
                        <label className="inline-flex items-center cursor-pointer">
                          <span className="mr-3 text-sm text-gray-600 font-medium">
                            {config.useProxy ? '真实连接 (API代理)' : '模拟演示模式'}
                          </span>
                          <div className="relative">
                            <input type="checkbox" className="sr-only" checked={config.useProxy} onChange={handleToggle} />
                            <div className={`block w-10 h-6 rounded-full transition-colors ${config.useProxy ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                            <div className={`dot absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform ${config.useProxy ? 'transform translate-x-4' : ''}`}></div>
                          </div>
                        </label>
                    </div>
                  </h3>
                  
                  <div className={`mt-4 mb-4 text-sm p-3 rounded border ${config.useProxy ? 'bg-blue-50 border-blue-200 text-blue-800' : 'bg-gray-50 border-gray-200 text-gray-600'}`}>
                    {config.useProxy ? (
                        <p><strong>真实模式：</strong>将通过下方的 API 代理地址发送请求。请确保您已启动本地后端服务（如 Python Flask 或 Node.js）来转发 Oracle 请求。</p>
                    ) : (
                        <p><strong>模拟模式：</strong>由于浏览器安全限制，将模拟数据加载过程并生成演示数据。适合无后端环境演示。</p>
                    )}
                  </div>

                  {config.useProxy && (
                    <div className="mb-4">
                        <label className="block text-xs font-bold text-gray-700 mb-1">API 代理地址 (Middleware URL)</label>
                        <input 
                            type="text" 
                            name="proxyUrl" 
                            value={config.proxyUrl} 
                            onChange={handleChange} 
                            placeholder="http://localhost:5000/api/query-oracle"
                            className="w-full border border-green-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500 bg-green-50" 
                        />
                        <p className="text-xs text-gray-400 mt-1">后端服务需接受 POST 请求并支持 JSON 格式返回。</p>
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">主机 (Host IP)</label>
                      <input type="text" name="host" value={config.host} onChange={handleChange} className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-red-500" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">端口 (Port)</label>
                      <input type="text" name="port" value={config.port} onChange={handleChange} className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-red-500" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">服务名 (Service Name/SID)</label>
                      <input type="text" name="serviceName" value={config.serviceName} onChange={handleChange} className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-red-500" />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">用户名</label>
                      <input type="text" name="user" value={config.user} onChange={handleChange} className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-red-500" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">密码</label>
                      <input type="password" name="pass" value={config.pass} onChange={handleChange} className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-red-500" />
                    </div>
                  </div>

                  <div className="mb-2">
                    <label className="block text-xs font-medium text-gray-700 mb-1">SQL 查询语句</label>
                    <textarea 
                      name="sql" 
                      value={config.sql} 
                      onChange={handleChange} 
                      rows={6}
                      className="w-full border border-gray-300 rounded px-3 py-2 text-xs font-mono bg-slate-50 focus:outline-none focus:border-red-500"
                    />
                  </div>
                  
                  {config.host === '10.70.14.14' && (
                     <div className="bg-yellow-50 text-yellow-800 text-xs p-2 rounded border border-yellow-200 mt-2">
                        注意：检测到您尝试连接 10.70.14.14 (sun167)，根据您的日志，该主机之前出现 TNS-12535 超时错误。请确保网络连通性。
                     </div>
                  )}
                </div>
              </div>
            </div>
            <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse border-t border-gray-200">
              <button
                type="submit"
                disabled={isLoading}
                className={`w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 text-base font-medium text-white sm:ml-3 sm:w-auto sm:text-sm ${isLoading ? 'opacity-70 cursor-wait bg-gray-400' : config.useProxy ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'}`}
              >
                {isLoading ? '连接中...' : config.useProxy ? '发送请求 (API)' : '开始模拟查询'}
              </button>
              <button
                type="button"
                className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
                onClick={onClose}
                disabled={isLoading}
              >
                取消
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default OracleModal;