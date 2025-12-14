import React, { useRef } from 'react';
import { Upload } from 'lucide-react';

interface FileUploadProps {
  onFileSelect: (file: File) => void;
  isLoading: boolean;
}

const FileUpload: React.FC<FileUploadProps> = ({ onFileSelect, isLoading }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onFileSelect(e.target.files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      onFileSelect(e.dataTransfer.files[0]);
    }
  };

  return (
    <div 
      className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center bg-white hover:bg-gray-50 transition-colors cursor-pointer group"
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      onClick={() => fileInputRef.current?.click()}
    >
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileChange} 
        accept=".xlsx, .xls, .csv" 
        className="hidden" 
        disabled={isLoading}
      />
      
      <div className="flex flex-col items-center justify-center space-y-3">
        <div className="p-3 bg-red-50 rounded-full group-hover:bg-red-100 transition-colors">
          <Upload className="w-8 h-8 text-[#C8102E]" />
        </div>
        <div>
          <h3 className="text-lg font-semibold text-gray-900">上传数据文件</h3>
          <p className="text-sm text-gray-500 mt-1">
            请将 "旬度指标统计表.xlsx" 拖拽至此处
          </p>
        </div>
        <p className="text-xs text-gray-400">或点击浏览文件</p>
      </div>
    </div>
  );
};

export default FileUpload;