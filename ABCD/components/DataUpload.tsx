import React, { useState } from 'react';
import { UploadCloud, FileSpreadsheet, AlertCircle } from 'lucide-react';

interface DataUploadProps {
  onFileUpload: (file: File) => void;
  isLoading: boolean;
}

export const DataUpload: React.FC<DataUploadProps> = ({ onFileUpload, isLoading }) => {
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const fileType = file.name.split('.').pop()?.toLowerCase();
      
      if (fileType !== 'xlsx' && fileType !== 'xls' && fileType !== 'csv') {
        setError("仅支持 .xlsx, .xls, 或 .csv 格式的文件");
        return;
      }
      onFileUpload(file);
    }
  };

  return (
    <div className="max-w-2xl mx-auto mt-16 p-8 bg-white rounded-lg shadow-xl border-t-4 border-cnpc-red">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">数据导入</h2>
        <p className="text-gray-500">上传Excel文件以开始智能分析</p>
      </div>

      <div className="relative border-2 border-dashed border-gray-300 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors duration-300 p-12 text-center group">
        <input
          type="file"
          accept=".xlsx, .xls, .csv"
          onChange={handleFileChange}
          disabled={isLoading}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
        />
        
        <div className="flex flex-col items-center justify-center space-y-4">
          <div className={`p-4 rounded-full ${isLoading ? 'bg-gray-200 animate-pulse' : 'bg-red-50 group-hover:bg-red-100'}`}>
            {isLoading ? (
               <div className="w-10 h-10 border-4 border-cnpc-red border-t-transparent rounded-full animate-spin"></div>
            ) : (
               <UploadCloud className="w-10 h-10 text-cnpc-red" />
            )}
          </div>
          
          <div className="space-y-1">
            <p className="text-lg font-medium text-gray-700">
              {isLoading ? '正在解析数据...' : '点击或拖拽上传文件'}
            </p>
            <p className="text-sm text-gray-400">支持 XLSX, XLS, CSV 格式</p>
          </div>
        </div>
      </div>

      {error && (
        <div className="mt-4 flex items-center p-3 text-red-700 bg-red-50 rounded-md border border-red-100">
          <AlertCircle className="w-5 h-5 mr-2" />
          <span className="text-sm">{error}</span>
        </div>
      )}

      <div className="mt-8 pt-6 border-t border-gray-100">
        <div className="flex items-center gap-3 text-sm text-gray-500">
          <FileSpreadsheet className="w-4 h-4 text-cnpc-red" />
          <span>示例: 生产日报表, 销售统计表, 设备运行记录</span>
        </div>
      </div>
    </div>
  );
};