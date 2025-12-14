import React, { createContext, useContext, useState, ReactNode } from 'react';
import { WellRow, ComparisonResult, SummaryStats, ComparisonConfig } from '../types';

interface ComparisonDataState {
  rawData: WellRow[];
  comparisonResults: ComparisonResult[];
  summary: SummaryStats[];
  allStations: string[];
  dataUpdateTime: string | null;
  dataFileName: string | null;
  serverDataTotal: number;
  dataLoaded: boolean;
  config: ComparisonConfig;
}

interface ComparisonDataContextType extends ComparisonDataState {
  setRawData: (data: WellRow[]) => void;
  setComparisonResults: (results: ComparisonResult[]) => void;
  setSummary: (summary: SummaryStats[]) => void;
  setAllStations: (stations: string[]) => void;
  setDataUpdateTime: (time: string | null) => void;
  setDataFileName: (name: string | null) => void;
  setServerDataTotal: (total: number) => void;
  setDataLoaded: (loaded: boolean) => void;
  setConfig: (config: ComparisonConfig | ((prev: ComparisonConfig) => ComparisonConfig)) => void;
  clearAllData: () => void;
}

const defaultConfig: ComparisonConfig = {
  startA: '2025/01/01',
  endA: '2025/01/14',
  startB: '2025/01/15',
  endB: '2025/01/28',
  selectedStations: []
};

const ComparisonDataContext = createContext<ComparisonDataContextType | undefined>(undefined);

export const ComparisonDataProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [rawData, setRawData] = useState<WellRow[]>([]);
  const [comparisonResults, setComparisonResults] = useState<ComparisonResult[]>([]);
  const [summary, setSummary] = useState<SummaryStats[]>([]);
  const [allStations, setAllStations] = useState<string[]>([]);
  const [dataUpdateTime, setDataUpdateTime] = useState<string | null>(null);
  const [dataFileName, setDataFileName] = useState<string | null>(null);
  const [serverDataTotal, setServerDataTotal] = useState<number>(0);
  const [dataLoaded, setDataLoaded] = useState(false);
  const [config, setConfig] = useState<ComparisonConfig>(defaultConfig);

  const clearAllData = () => {
    setRawData([]);
    setComparisonResults([]);
    setSummary([]);
    setAllStations([]);
    setConfig(prev => ({ ...prev, selectedStations: [] }));
    setDataLoaded(false);
  };

  return (
    <ComparisonDataContext.Provider value={{
      rawData, setRawData,
      comparisonResults, setComparisonResults,
      summary, setSummary,
      allStations, setAllStations,
      dataUpdateTime, setDataUpdateTime,
      dataFileName, setDataFileName,
      serverDataTotal, setServerDataTotal,
      dataLoaded, setDataLoaded,
      config, setConfig,
      clearAllData
    }}>
      {children}
    </ComparisonDataContext.Provider>
  );
};

export const useComparisonData = () => {
  const context = useContext(ComparisonDataContext);
  if (!context) {
    throw new Error('useComparisonData must be used within ComparisonDataProvider');
  }
  return context;
};
