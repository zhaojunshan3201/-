import React, { useEffect, useRef } from 'react';
import { FracShaSimulationStage, FracShaSensorData } from './types';

interface FracShaSimulationCanvasProps {
  stage: FracShaSimulationStage;
  isRunning: boolean;
  timer: number;
  onTimerUpdate: (timer: number) => void;
  onStageChange: (stage: FracShaSimulationStage) => void;
  onSensorDataUpdate?: (data: FracShaSensorData) => void;
}

const FracShaSimulationCanvas: React.FC<FracShaSimulationCanvasProps> = ({ 
  stage, 
  isRunning, 
  timer, 
  onTimerUpdate, 
  onStageChange,
  onSensorDataUpdate 
}) => {
  const intervalRef = useRef<number | null>(null);

  // 自动演进逻辑
  useEffect(() => {
    if (!isRunning) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }

    intervalRef.current = window.setInterval(() => {
      onTimerUpdate(timer + 1);
    }, 500);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRunning, timer, onTimerUpdate]);

  // 根据计时器自动切换阶段
  useEffect(() => {
    if (!isRunning) return;
    
    if (timer === 0) {
      onStageChange(FracShaSimulationStage.INITIAL);
    } else if (timer === 10) {
      onStageChange(FracShaSimulationStage.FRACTURING);
    } else if (timer === 40) {
      onStageChange(FracShaSimulationStage.PROPPING);
    } else if (timer === 80) {
      onStageChange(FracShaSimulationStage.PRODUCTION);
    }
  }, [timer, isRunning, onStageChange]);

  // 生成传感器数据
  useEffect(() => {
    if (!isRunning || !onSensorDataUpdate) return;

    let pressure = 20;
    let flowRate = 0;
    let sandConc = 0;

    if (stage === FracShaSimulationStage.FRACTURING) {
      pressure = 45 + Math.random() * 5;
      flowRate = 3.5 + Math.random() * 0.5;
    } else if (stage === FracShaSimulationStage.PROPPING) {
      pressure = 40 + Math.random() * 2;
      flowRate = 3.0;
      sandConc = Math.min(600, 200 + (timer - 40) * 10);
    } else if (stage === FracShaSimulationStage.PRODUCTION) {
      pressure = 15 + Math.random() * 2;
      flowRate = 1.2 + Math.random() * 0.2;
      sandConc = 0;
    } else {
      pressure = 10 + Math.random() * 2;
    }

    onSensorDataUpdate({
      time: timer,
      pressure,
      flowRate,
      sandConcentration: sandConc
    });
  }, [timer, stage, isRunning, onSensorDataUpdate]);
  return (
    <div className="relative w-full h-[450px] bg-gray-50 rounded-lg overflow-hidden border border-gray-200 shadow">
      <svg viewBox="0 0 800 500" className="w-full h-full">
        {/* 地层 - 浅色主题 */}
        <rect x="0" y="0" width="800" height="150" fill="#e7e5e4" opacity="0.8" />
        <rect x="0" y="150" width="800" height="200" fill="#d6d3d1" opacity="0.8" />
        <rect x="0" y="350" width="800" height="150" fill="#a8a29e" />
        
        {/* 油层标签 */}
        <text x="20" y="250" fill="#92400e" className="text-sm font-bold opacity-70">油层段 (Reservoir)</text>

        {/* 井筒 */}
        <rect x="385" y="0" width="30" height="500" fill="#6b7280" />
        <rect x="390" y="0" width="20" height="500" fill="#374151" />
        
        {/* 射孔 */}
        {[200, 240, 280, 320].map(y => (
          <g key={y}>
            <line x1="385" y1={y} x2="360" y2={y} stroke="#9ca3af" strokeWidth="2" />
            <line x1="415" y1={y} x2="440" y2={y} stroke="#9ca3af" strokeWidth="2" />
          </g>
        ))}

        {/* 压裂阶段 */}
        {stage === FracShaSimulationStage.FRACTURING && (
          <g>
            <path d="M 360 260 Q 300 250 200 260 M 440 260 Q 500 270 600 260" 
                  fill="none" stroke="#dc2626" strokeWidth="4" className="animate-pulse" />
            <path d="M 360 220 Q 280 200 180 220 M 440 220 Q 520 230 620 220" 
                  fill="none" stroke="#dc2626" strokeWidth="4" className="animate-pulse" />
            <path d="M 400 50 L 400 250" fill="none" stroke="#3b82f6" strokeWidth="6" />
          </g>
        )}

        {/* 支撑剂充填阶段 */}
        {stage === FracShaSimulationStage.PROPPING && (
          <g>
            <path d="M 360 260 L 150 260 M 440 260 L 650 260" 
                  stroke="#f59e0b" strokeWidth="12" strokeLinecap="round" opacity="0.9" />
            <path d="M 360 220 L 120 220 M 440 220 L 680 220" 
                  stroke="#f59e0b" strokeWidth="12" strokeLinecap="round" opacity="0.9" />
            {[...Array(20)].map((_, i) => (
              <circle key={i} cx={400} cy={100 + i * 15} r="2" fill="#f59e0b" className="animate-bounce" style={{ animationDelay: `${i*0.1}s` }} />
            ))}
          </g>
        )}

        {/* 生产阶段 */}
        {stage === FracShaSimulationStage.PRODUCTION && (
          <g>
            <rect x="300" y="210" width="60" height="120" fill="#f59e0b" fillOpacity="0.3" rx="4" />
            <rect x="440" y="210" width="60" height="120" fill="#f59e0b" fillOpacity="0.3" rx="4" />
            <path d="M 150 260 L 360 260 M 650 260 L 440 260" 
                  fill="none" stroke="#22c55e" strokeWidth="3" />
            <path d="M 400 250 L 400 50" fill="none" stroke="#22c55e" strokeWidth="6" />
          </g>
        )}
      </svg>
      
      {/* 图例 */}
      <div className="absolute bottom-4 left-4 bg-white/95 p-3 rounded-lg border border-gray-200 text-xs space-y-1 shadow">
        <div className="flex items-center gap-2 text-gray-700">
          <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
          <span>压裂液 (Fluid)</span>
        </div>
        <div className="flex items-center gap-2 text-gray-700">
          <div className="w-3 h-3 bg-amber-500 rounded-full"></div>
          <span>支撑剂 (Proppant)</span>
        </div>
        <div className="flex items-center gap-2 text-gray-700">
          <div className="w-3 h-3 bg-green-500 rounded-full"></div>
          <span>原油产量 (Production)</span>
        </div>
      </div>
    </div>
  );
};

export default FracShaSimulationCanvas;
