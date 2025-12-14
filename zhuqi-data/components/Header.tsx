
import React, { useRef } from 'react';
import { Droplet, Upload, FileSpreadsheet } from 'lucide-react';

interface HeaderProps {
  onFileUpload: (file: File) => void;
}

const Header: React.FC<HeaderProps> = ({ onFileUpload }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onFileUpload(e.target.files[0]);
    }
  };

  return (
    <header className="bg-petro-red text-white shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          <div className="flex items-center space-x-3">
            <div className="bg-white p-2 rounded-full border-2 border-petro-yellow">
               <Droplet className="h-8 w-8 text-petro-red fill-petro-red" />
            </div>
            <div className="flex flex-col">
              <span className="text-2xl font-bold tracking-wider">CNPC DATA SYSTEM</span>
              <span className="text-xs text-petro-yellow font-medium tracking-widest">中石油数据智能分析平台</span>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <button 
              onClick={handleClick}
              className="flex items-center px-4 py-2 bg-white text-petro-red rounded hover:bg-gray-100 transition-colors font-bold shadow-sm"
            >
              <FileSpreadsheet className="w-5 h-5 mr-2" />
              导入 Excel 数据
            </button>
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              accept=".xlsx, .xls"
              onChange={handleFileChange}
            />
          </div>
        </div>
      </div>
      <div className="h-1 bg-petro-yellow w-full"></div>
    </header>
  );
};

export default Header;
