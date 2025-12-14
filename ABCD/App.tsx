import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { DataUpload } from './components/DataUpload';
import { AnalysisDashboard } from './components/AnalysisDashboard';
import { Dataset, CnpcReport, AppState } from './types';
import { parseExcelFile } from './services/excelService';
import { processCnpcData } from './services/dataProcessing';
import { getMockCnpcReport, getMockDataset } from './services/mockData';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.DASHBOARD);
  const [dataset, setDataset] = useState<Dataset | null>(null);
  const [cnpcReport, setCnpcReport] = useState<CnpcReport | null>(null);

  // Load Mock Data on Mount
  useEffect(() => {
    setDataset(getMockDataset());
    setCnpcReport(getMockCnpcReport());
  }, []);

  const handleFileUpload = async (file: File) => {
    try {
      setAppState(AppState.PROCESSING);
      
      // 1. Parse Excel
      const parsedData = await parseExcelFile(file);
      setDataset(parsedData);
      
      // 2. Specialized CNPC Calculation (Replaces Mock Data)
      const report = processCnpcData(parsedData.data);
      setCnpcReport(report);
      
      setAppState(AppState.DASHBOARD);
    } catch (error) {
      console.error(error);
      alert("处理文件时出错，请确保文件格式正确 (Excel/CSV)");
      // Revert to mock data on error or stay in dashboard?
      // For now, let's go back to dashboard, maybe keeping old data or mock
      setAppState(AppState.DASHBOARD);
    }
  };

  const handleReset = () => {
    // Resetting brings back the mock data for demonstration
    setDataset(getMockDataset());
    setCnpcReport(getMockCnpcReport());
    setAppState(AppState.DASHBOARD);
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 font-sans">
      <Header />
      
      <main className="flex-grow relative">
        {/* Overlay Upload when Processing */}
        {appState === AppState.PROCESSING && (
           <div className="fixed inset-0 bg-white/80 z-50 flex items-center justify-center">
              <div className="text-center">
                 <div className="w-16 h-16 border-4 border-cnpc-red border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                 <p className="text-xl font-bold text-cnpc-red">正在解析数据...</p>
              </div>
           </div>
        )}

        <AnalysisDashboard 
          dataset={dataset} 
          cnpcReport={cnpcReport}
          onUpload={handleFileUpload}
          resetApp={handleReset} 
        />
      </main>

      <footer className="bg-gray-800 text-gray-400 py-6 text-center text-sm border-t-4 border-cnpc-yellow mt-auto">
        <p>&copy; {new Date().getFullYear()} 中国石油 CNPC 数据分析系统 | 仅供内部使用</p>
      </footer>
    </div>
  );
};

export default App;