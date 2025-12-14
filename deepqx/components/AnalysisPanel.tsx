import React from 'react';
import { AnalysisResult } from '../types';
import { Bot, TrendingUp, AlertTriangle, Lightbulb } from 'lucide-react';

interface AnalysisPanelProps {
  analysis: AnalysisResult | null;
  isAnalyzing: boolean;
}

const AnalysisPanel: React.FC<AnalysisPanelProps> = ({ analysis, isAnalyzing }) => {
  if (isAnalyzing) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-red-100 p-8 animate-pulse flex flex-col items-center justify-center h-full min-h-[400px]">
        <Bot className="w-12 h-12 text-[#C8102E] mb-4 animate-bounce" />
        <h3 className="text-xl font-semibold text-gray-800">AI 智能分析中...</h3>
        <p className="text-gray-500 mt-2">正在分析数据走势，比对安全阈值，生成专家建议。</p>
      </div>
    );
  }

  if (!analysis) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 flex flex-col items-center justify-center h-full min-h-[400px] text-center">
        <Bot className="w-12 h-12 text-gray-300 mb-4" />
        <h3 className="text-lg font-medium text-gray-500">暂无分析报告</h3>
        <p className="text-sm text-gray-400 mt-2">请加载数据并点击“智能分析”以获取AI专家诊断。</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3 mb-2">
        <div className="p-2 bg-red-100 rounded-lg">
          <Bot className="w-6 h-6 text-[#C8102E]" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900">智能诊断报告</h2>
      </div>

      {/* Trend Analysis */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="bg-gradient-to-r from-gray-50 to-white px-6 py-4 border-b border-gray-100 flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-blue-600" />
          <h3 className="font-semibold text-gray-800">趋势分析</h3>
        </div>
        <div className="p-6 text-gray-700 leading-relaxed whitespace-pre-wrap">
          {analysis.trendAnalysis}
        </div>
      </div>

      {/* Anomaly Detection */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="bg-gradient-to-r from-gray-50 to-white px-6 py-4 border-b border-gray-100 flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-[#C8102E]" />
          <h3 className="font-semibold text-gray-800">异常检测与报警</h3>
        </div>
        <div className="p-6 text-gray-700 leading-relaxed whitespace-pre-wrap">
          {analysis.anomalyDetection}
        </div>
      </div>

      {/* Recommendations */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="bg-gradient-to-r from-gray-50 to-white px-6 py-4 border-b border-gray-100 flex items-center gap-2">
          <Lightbulb className="w-5 h-5 text-emerald-600" />
          <h3 className="font-semibold text-gray-800">下步操作建议</h3>
        </div>
        <div className="p-6 text-gray-700 leading-relaxed whitespace-pre-wrap">
          {analysis.recommendations}
        </div>
      </div>
    </div>
  );
};

export default AnalysisPanel;