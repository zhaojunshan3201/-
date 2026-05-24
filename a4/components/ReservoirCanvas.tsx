
import React, { useRef, useEffect, useState } from 'react';
import { SimulationParams, SimulationState } from '../types';

interface ReservoirCanvasProps {
  params: SimulationParams;
  state: SimulationState;
  onMetricsUpdate: (pressure: number, recovery: number, waterCut: number, voidage: number) => void;
}

const GRID_SIZE = 60; // 稍微增加分辨率
const CELL_WIDTH = 10;
const CELL_HEIGHT = 10;

interface Cell {
  type: 'oil' | 'water' | 'void' | 'rock';
}

export const ReservoirCanvas: React.FC<ReservoirCanvasProps> = ({ params, state, onMetricsUpdate }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [grid, setGrid] = useState<Cell[][]>([]);
  
  // 初始化地层
  useEffect(() => {
    const newGrid: Cell[][] = Array(GRID_SIZE).fill(null).map((_, y) => 
      Array(GRID_SIZE).fill(null).map((_, x) => {
        const dist = Math.sqrt(Math.pow(x - GRID_SIZE/2, 2) + Math.pow(y - GRID_SIZE/2, 2));
        if (dist > GRID_SIZE / 2.1) return { type: 'rock' };
        
        const isVoid = Math.random() < params.initialVoidage;
        return { type: isVoid ? 'void' : 'oil' };
      })
    );
    setGrid(newGrid);
  }, [params.initialVoidage]);

  // 仿真核心逻辑
  useEffect(() => {
    if (state !== SimulationState.RUNNING) return;

    const interval = setInterval(() => {
      setGrid(prevGrid => {
        if (prevGrid.length === 0) return prevGrid;

        // 创建新网格（双缓冲，读取prevGrid，写入nextGrid）
        const nextGrid: Cell[][] = prevGrid.map(row => row.map(cell => ({ ...cell })));
        
        const injX = Math.floor(GRID_SIZE * 0.2);
        const injY = Math.floor(GRID_SIZE * 0.5);
        const prodX = Math.floor(GRID_SIZE * 0.8);
        const prodY = Math.floor(GRID_SIZE * 0.5);

        // 1. 注入逻辑：根据注入速度影响井周
        for (let i = 0; i < params.injectionRate; i++) {
          const rx = injX + Math.floor(Math.random() * 3) - 1;
          const ry = injY + Math.floor(Math.random() * 3) - 1;
          if (nextGrid[ry] && nextGrid[ry][rx] && nextGrid[ry][rx].type !== 'rock') {
            nextGrid[ry][rx].type = 'water';
          }
        }

        // 2. 流体运移逻辑 (基于前一帧状态)
        const mobilityRatio = params.viscosity / params.waterViscosity;
        const kEffect = params.permeability / 200;

        for (let y = 1; y < GRID_SIZE - 1; y++) {
          for (let x = 1; x < GRID_SIZE - 1; x++) {
            if (prevGrid[y][x].type === 'water') {
              const neighbors = [[1, 0], [0, 1], [-1, 0], [0, -1]];
              neighbors.forEach(([dx, dy]) => {
                const nx = x + dx;
                const ny = y + dy;
                const target = prevGrid[ny][nx];

                if (target.type === 'void') {
                  // 填补亏空速度较快
                  if (Math.random() < 0.2 * kEffect) {
                    nextGrid[ny][nx].type = 'water';
                  }
                } else if (target.type === 'oil') {
                  // 稠油排驱效率：粘度越高，推流越难
                  const moveProb = (0.1 / (mobilityRatio / 10)) * kEffect;
                  if (Math.random() < Math.max(0.005, moveProb)) {
                    nextGrid[ny][nx].type = 'water';
                  }
                }
              });
            }
          }
        }

        // 3. 统计指标计算
        let voidCount = 0;
        let oilCount = 0;
        let prodOil = 0;
        let prodWater = 0;

        for (let y = 0; y < GRID_SIZE; y++) {
          for (let x = 0; x < GRID_SIZE; x++) {
            const cell = nextGrid[y][x];
            if (cell.type === 'void') voidCount++;
            if (cell.type === 'oil') oilCount++;
            
            // 生产井附近采样
            if (Math.abs(x - prodX) < 2 && Math.abs(y - prodY) < 2) {
              if (cell.type === 'oil') prodOil++;
              if (cell.type === 'water') prodWater++;
            }
          }
        }

        const currentVoidage = voidCount / (GRID_SIZE * GRID_SIZE * 0.7); 
        const pressureBase = 1 - currentVoidage;
        const currentPressure = Math.min(100, pressureBase * 100);
        
        // 采收率估算
        const initialOilTotal = GRID_SIZE * GRID_SIZE * (1 - params.initialVoidage) * 0.4;
        const recovery = Math.max(0, (1 - (oilCount / initialOilTotal)) * 100);
        const waterCut = (prodWater / (prodOil + prodWater + 0.1)) * 100;

        onMetricsUpdate(
          currentPressure,
          Math.min(recovery, 55), // 稠油采收率上限
          Math.min(waterCut, 100),
          currentVoidage * 100
        );

        return nextGrid;
      });
    }, 60); // 提高帧率到约16fps，演示更丝滑

    return () => clearInterval(interval);
  }, [state, params, onMetricsUpdate]);

  // 绘图循环
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    grid.forEach((row, y) => {
      row.forEach((cell, x) => {
        switch(cell.type) {
          case 'rock': ctx.fillStyle = '#1e293b'; break; // 深蓝灰背景
          case 'oil': ctx.fillStyle = '#3c1a05'; break; // 稠油焦糖黑
          case 'water': ctx.fillStyle = '#3b82f6'; break; // 注入水亮蓝
          case 'void': ctx.fillStyle = '#0f172a'; break; // 亏空区纯黑
        }
        ctx.fillRect(x * CELL_WIDTH, y * CELL_HEIGHT, CELL_WIDTH - 0.5, CELL_HEIGHT - 0.5);
      });
    });

    // 绘制井位高亮
    const drawWell = (x: number, y: number, label: string, color: string) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x * CELL_WIDTH, y * CELL_HEIGHT, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'white';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = 'white';
      ctx.font = 'bold 10px Inter, sans-serif';
      ctx.fillText(label, x * CELL_WIDTH - 12, y * CELL_HEIGHT - 10);
    };

    drawWell(Math.floor(GRID_SIZE * 0.2), Math.floor(GRID_SIZE * 0.5), '注水井', '#60a5fa');
    drawWell(Math.floor(GRID_SIZE * 0.8), Math.floor(GRID_SIZE * 0.5), '生产井', '#4ade80');

  }, [grid]);

  return (
    <div className="relative border-4 border-slate-700 rounded-xl overflow-hidden bg-slate-950 shadow-inner">
      <canvas 
        ref={canvasRef} 
        width={GRID_SIZE * CELL_WIDTH} 
        height={GRID_SIZE * CELL_HEIGHT}
        className="block mx-auto cursor-crosshair"
      />
      <div className="absolute top-4 right-4 flex flex-col gap-1 bg-slate-900/90 p-3 rounded-lg border border-slate-700 text-[10px] backdrop-blur-sm">
        <div className="flex items-center gap-2 font-bold text-slate-300 mb-1 border-b border-slate-700 pb-1">图例 (Legend)</div>
        <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-sm bg-[#3c1a05]"></div> 稠油 (Oil)</div>
        <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-sm bg-[#3b82f6]"></div> 注入水 (Water)</div>
        <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-sm bg-[#0f172a]"></div> 亏空孔隙 (Void)</div>
        <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-sm bg-[#1e293b]"></div> 隔层/基岩 (Rock)</div>
      </div>
      {state === SimulationState.IDLE && (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-900/40 backdrop-blur-[2px]">
          <div className="bg-slate-800 px-6 py-3 rounded-full border border-slate-600 shadow-2xl animate-pulse text-blue-400 font-bold">
            点击上方“开始”运行演示
          </div>
        </div>
      )}
    </div>
  );
};
