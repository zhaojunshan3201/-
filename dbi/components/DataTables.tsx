import React, { useState, useMemo } from 'react';
import { WellRow, ComparisonResult, SummaryStats } from '../types';

interface Props {
  rawData: WellRow[];
  comparisonResults: ComparisonResult[];
  summary: SummaryStats[];
  activeTab: 'raw' | 'comparison' | 'summary';
  setActiveTab: (tab: 'raw' | 'comparison' | 'summary') => void;
}

const PAGE_SIZE = 50;

const DataTables: React.FC<Props> = ({ rawData, comparisonResults, summary, activeTab, setActiveTab }) => {
  // Pagination State
  const [rawPage, setRawPage] = useState(1);
  const [compPage, setCompPage] = useState(1);

  // Pagination Logic
  const rawDataPage = useMemo(() => {
    const start = (rawPage - 1) * PAGE_SIZE;
    return rawData.slice(start, start + PAGE_SIZE);
  }, [rawData, rawPage]);

  const comparisonDataPage = useMemo(() => {
    const start = (compPage - 1) * PAGE_SIZE;
    return comparisonResults.slice(start, start + PAGE_SIZE);
  }, [comparisonResults, compPage]);

  const rawTotalPages = Math.ceil(rawData.length / PAGE_SIZE);
  const compTotalPages = Math.ceil(comparisonResults.length / PAGE_SIZE);

  const PaginationControls = ({ currentPage, totalPages, setPage }: { currentPage: number, totalPages: number, setPage: (p: number) => void }) => {
      if (totalPages <= 1) return null;
      return (
          <div className="flex items-center justify-between px-4 py-3 bg-white border-t border-gray-200 sm:px-6">
              <div className="flex justify-between flex-1 sm:hidden">
                  <button
                      onClick={() => setPage(Math.max(1, currentPage - 1))}
                      disabled={currentPage === 1}
                      className="relative inline-flex items-center px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50"
                  >
                      上一页
                  </button>
                  <button
                      onClick={() => setPage(Math.min(totalPages, currentPage + 1))}
                      disabled={currentPage === totalPages}
                      className="relative inline-flex items-center px-4 py-2 ml-3 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50"
                  >
                      下一页
                  </button>
              </div>
              <div className="hidden sm:flex sm:flex-1 sm:items-center sm:justify-between">
                  <div>
                      <p className="text-sm text-gray-700">
                          显示第 <span className="font-medium">{(currentPage - 1) * PAGE_SIZE + 1}</span> 到 <span className="font-medium">{Math.min(currentPage * PAGE_SIZE, currentPage === rawPage ? rawData.length : comparisonResults.length)}</span> 条
                      </p>
                  </div>
                  <div>
                      <nav className="isolate inline-flex -space-x-px rounded shadow-sm" aria-label="Pagination">
                          <button
                              onClick={() => setPage(Math.max(1, currentPage - 1))}
                              disabled={currentPage === 1}
                              className="relative inline-flex items-center rounded-l px-2 py-2 text-gray-400 ring-1 ring-inset ring-gray-300 hover:bg-gray-50 focus:z-20 focus:outline-offset-0 disabled:opacity-50"
                          >
                              <span className="sr-only">Previous</span>
                              &larr;
                          </button>
                          <span className="relative inline-flex items-center px-4 py-2 text-sm font-semibold text-gray-900 ring-1 ring-inset ring-gray-300 focus:outline-offset-0">
                              {currentPage} / {totalPages}
                          </span>
                          <button
                              onClick={() => setPage(Math.min(totalPages, currentPage + 1))}
                              disabled={currentPage === totalPages}
                              className="relative inline-flex items-center rounded-r px-2 py-2 text-gray-400 ring-1 ring-inset ring-gray-300 hover:bg-gray-50 focus:z-20 focus:outline-offset-0 disabled:opacity-50"
                          >
                              <span className="sr-only">Next</span>
                              &rarr;
                          </button>
                      </nav>
                  </div>
              </div>
          </div>
      );
  };

  return (
    <div className="bg-white rounded shadow-md overflow-hidden min-h-[500px] flex flex-col border-t-4 border-red-600">
      <div className="flex border-b bg-gray-50">
        <button
          onClick={() => setActiveTab('raw')}
          className={`flex-1 py-3 text-sm font-bold transition-colors ${activeTab === 'raw' ? 'bg-white text-red-700 border-t-2 border-red-600 shadow-[0_-2px_10px_rgba(0,0,0,0.05)]' : 'text-gray-500 hover:text-red-600 hover:bg-gray-100'}`}
        >
          原始数据 ({rawData.length})
        </button>
        <button
          onClick={() => setActiveTab('comparison')}
          className={`flex-1 py-3 text-sm font-bold transition-colors ${activeTab === 'comparison' ? 'bg-white text-red-700 border-t-2 border-red-600 shadow-[0_-2px_10px_rgba(0,0,0,0.05)]' : 'text-gray-500 hover:text-red-600 hover:bg-gray-100'}`}
        >
          对比结果 ({comparisonResults.length})
        </button>
        <button
          onClick={() => setActiveTab('summary')}
          className={`flex-1 py-3 text-sm font-bold transition-colors ${activeTab === 'summary' ? 'bg-white text-red-700 border-t-2 border-red-600 shadow-[0_-2px_10px_rgba(0,0,0,0.05)]' : 'text-gray-500 hover:text-red-600 hover:bg-gray-100'}`}
        >
          分类汇总
        </button>
      </div>

      <div className="flex-1 overflow-auto p-4">
        {activeTab === 'raw' && (
          <div className="flex flex-col h-full">
            <div className="overflow-x-auto flex-1">
             <table className="min-w-full divide-y divide-gray-200 text-xs border border-gray-200">
              <thead className="bg-gray-100 sticky top-0">
                <tr>
                  {['井号', '生产日期', '日产液', '日产油', '日掺油', '含水', '日产气', '计量站', '区块', '备注'].map(h => (
                    <th key={h} className="px-3 py-2 text-left font-bold text-gray-600 uppercase tracking-wider border-b">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {rawDataPage.map((row) => (
                  <tr key={row.id} className="hover:bg-yellow-50/50">
                    <td className="px-3 py-2 whitespace-nowrap font-bold text-gray-900">{row.wellName}</td>
                    <td className="px-3 py-2 whitespace-nowrap text-gray-500">{row.date}</td>
                    <td className="px-3 py-2 text-gray-500">{row.liquid}</td>
                    <td className="px-3 py-2 text-gray-500">{row.oil}</td>
                    <td className="px-3 py-2 text-gray-500">{row.mixOil}</td>
                    <td className="px-3 py-2 text-gray-500">{row.waterContent}</td>
                    <td className="px-3 py-2 text-gray-500">{row.gas}</td>
                    <td className="px-3 py-2 text-gray-500">{row.station}</td>
                    <td className="px-3 py-2 text-gray-500">{row.block}</td>
                    <td className="px-3 py-2 text-gray-500 max-w-[150px] truncate" title={row.note}>{row.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
            <PaginationControls currentPage={rawPage} totalPages={rawTotalPages} setPage={setRawPage} />
          </div>
        )}

        {activeTab === 'comparison' && (
           <div className="flex flex-col h-full">
             {comparisonResults.length === 0 ? <p className="text-gray-500 text-center py-10">尚未执行分析。</p> : (
            <>
            <div className="overflow-x-auto flex-1">
            <table className="min-w-full divide-y divide-gray-200 text-xs border border-gray-200">
              <thead className="bg-gray-100 sticky top-0">
                <tr>
                  {['井号', '日产液差值', '日产油差值', '日掺油差值', '含水差值', '日产气差值', '分析备注', '计量站', '区块'].map(h => (
                    <th key={h} className="px-3 py-2 text-left font-bold text-gray-600 uppercase tracking-wider border-b">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {comparisonDataPage.map((row) => (
                  <tr key={row.wellName} className="hover:bg-yellow-50/50">
                    <td className="px-3 py-2 font-bold text-gray-900">{row.wellName}</td>
                    <td className={`px-3 py-2 ${row.diffLiquid > 0 ? 'text-red-600 font-bold' : 'text-green-600'}`}>{row.diffLiquid}</td>
                    <td className={`px-3 py-2 font-semibold ${row.diffOil > 0 ? 'text-red-600 font-bold' : 'text-green-600'}`}>{row.diffOil}</td>
                    <td className="px-3 py-2 text-gray-500">{row.diffMixOil}</td>
                    <td className={`px-3 py-2 ${row.diffWater > 0 ? 'text-blue-600' : 'text-orange-600'}`}>{row.diffWater}</td>
                    <td className="px-3 py-2 text-gray-500">{row.diffGas}</td>
                    <td className="px-3 py-2 text-gray-700 bg-gray-50 border-l border-r">{row.note}</td>
                    <td className="px-3 py-2 text-gray-500">{row.station}</td>
                    <td className="px-3 py-2 text-gray-500">{row.block}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
            <PaginationControls currentPage={compPage} totalPages={compTotalPages} setPage={setCompPage} />
            </>
             )}
          </div>
        )}

        {activeTab === 'summary' && (
           <div className="overflow-x-auto">
             {comparisonResults.length === 0 ? <p className="text-gray-500 text-center py-10">尚未执行分析。</p> : (
            <table className="min-w-full divide-y divide-gray-200 text-sm border border-gray-200">
              <thead className="bg-gray-100">
                <tr>
                  <th className="px-4 py-3 text-left font-bold text-gray-600 uppercase tracking-wider border-b">分类</th>
                  <th className="px-4 py-3 text-left font-bold text-gray-600 uppercase tracking-wider border-b">井数</th>
                  <th className="px-4 py-3 text-left font-bold text-gray-600 uppercase tracking-wider border-b">日产液差</th>
                  <th className="px-4 py-3 text-left font-bold text-gray-600 uppercase tracking-wider border-b">日产油差</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {summary.map((row, idx) => (
                  <tr key={idx} className={row.category.includes('总计') ? 'bg-yellow-50 font-bold border-t border-b border-yellow-200' : 'hover:bg-gray-50'}>
                    <td className="px-4 py-3 text-gray-900">{row.category}</td>
                    <td className="px-4 py-3 text-gray-700">{row.count}</td>
                    <td className="px-4 py-3 text-gray-700">{row.diffLiquid}</td>
                    <td className={`px-4 py-3 ${row.diffOil > 0 ? 'text-red-600' : row.diffOil < 0 ? 'text-green-600' : 'text-gray-700'}`}>{row.diffOil}</td>
                  </tr>
                ))}
              </tbody>
            </table>
             )}
          </div>
        )}
      </div>
    </div>
  );
};

export default DataTables;