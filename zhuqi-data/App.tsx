
import React, { useState } from 'react';
import Header from './components/Header';
import AnalysisDashboard from './components/AnalysisDashboard';
import { DataSet } from './types';
import { parseExcelFile } from './utils/excelUtils';
import { MOCK_DATA } from './utils/mockData';

const App: React.FC = () => {
  // Initialize with Mock Data
  const [dataSet, setDataSet] = useState<DataSet | null>(MOCK_DATA);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleFileSelect = async (file: File) => {
    setIsProcessing(true);
    try {
      // Parse Excel
      const parsedData = await parseExcelFile(file);
      // Replace Mock Data with Excel Data
      setDataSet(parsedData);
    } catch (err: any) {
      console.error(err);
      alert(err.message || "解析Excel失败");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      <Header onFileUpload={handleFileSelect} />
      
      <main className="flex-grow">
        {isProcessing && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center">
             <div className="bg-white p-6 rounded shadow-lg text-center">
                <div className="inline-block w-8 h-8 border-4 border-petro-red border-t-transparent rounded-full animate-spin mb-2"></div>
                <p className="text-gray-800 font-bold">正在解析 Excel 数据...</p>
             </div>
          </div>
        )}

        {dataSet ? (
          <AnalysisDashboard dataSet={dataSet} />
        ) : (
          <div className="flex justify-center items-center h-full text-gray-500">
             暂无数据
          </div>
        )}
      </main>

      <footer className="bg-gray-800 text-gray-400 py-4 text-center text-xs border-t-4 border-petro-red">
        <p>&copy; {new Date().getFullYear()} 中国石油天然气集团有限公司风格数据系统 | CNPC Data Style Demo</p>
      </footer>
    </div>
  );
};

export default App;
