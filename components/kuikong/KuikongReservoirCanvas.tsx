import React, { useRef, useEffect, useState } from 'react';
import { KuikongSimulationParams } from './types';

interface KuikongReservoirCanvasProps {
  isRunning: boolean;
  params: KuikongSimulationParams;
  onMetricsUpdate: (metrics: { pressure: number; oilRecovery: number; waterCut: number; voidage: number }) => void;
}

const GRID_SIZE = 60;
const CELL_WIDTH = 10;
const CELL_HEIGHT = 10;

interface Cell {
  type: 'oil' | 'water' | 'void' | 'rock';
}

const KuikongReservoirCanvas: React.FC<KuikongReservoirCanvasProps> = ({ isRunning, params, onMetricsUpdate }) => {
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
    if (!isRunning) return;

    const interval = setInterval(() => {
      setGrid(prevGrid => {
        if (prevGrid.length === 0) return prevGrid;

        const nextGrid: Cell[][] = prevGrid.map(row => row.map(cell => ({ ...cell })));
        
        const injX = Math.floor(GRID_SIZE * 0.2);
        const injY = Math.floor(GRID_SIZE * 0.5);
        const prodX = Math.floor(GRID_SIZE * 0.8);
        const prodY = Math.floor(GRID_SIZE * 0.5);

        // 1. 注入逻辑
        for (let i = 0; i < params.injectionRate; i++) {
          const rx = injX + Math.floor(Math.random() * 3) - 1;
          const ry = injY + Math.floor(Math.random() * 3) - 1;
          if (nextGrid[ry] && nextGrid[ry][rx] && nextGrid[ry][rx].type !== 'rock') {
            nextGrid[ry][rx].type = 'water';
          }
        }

        // 2. 流体运移逻辑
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
                  if (Math.random() < 0.2 * kEffect) {
                    nextGrid[ny][nx].type = 'water';
                  }
                } else if (target.type === 'oil') {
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
            
            if (Math.abs(x - prodX) < 2 && Math.abs(y - prodY) < 2) {
              if (cell.type === 'oil') prodOil++;
              if (cell.type === 'water') prodWater++;
            }
          }
        }

        const currentVoidage = voidCount / (GRID_SIZE * GRID_SIZE * 0.7); 
        const pressureBase = 1 - currentVoidage;
        const currentPressure = Math.min(100, pressureBase * 100);
        
        const initialOilTotal = GRID_SIZE * GRID_SIZE * (1 - params.initialVoidage) * 0.4;
        const recovery = Math.max(0, (1 - (oilCount / initialOilTotal)) * 100);
        const waterCut = (prodWater / (prodOil + prodWater + 0.1)) * 100;

        onMetricsUpdate({
          pressure: currentPressure,
          oilRecovery: Math.min(recovery, 55),
          waterCut: Math.min(waterCut, 100),
          voidage: currentVoidage * 100
        });

        return nextGrid;
      });
    }, 60);

    return () => clearInterval(interval);
  }, [isRunning, params, onMetricsUpdate]);

  // 绘图循环 - 浅色主题
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    grid.forEach((row, y) => {
      row.forEach((cell, x) => {
        switch(cell.type) {
          case 'rock': ctx.fillStyle = '#e5e7eb'; break; // 浅灰背景
          case 'oil': ctx.fillStyle = '#422006'; break; // 稠油焦糖色
          case 'water': ctx.fillStyle = '#3b82f6'; break; // 注入水亮蓝
          case 'void': ctx.fillStyle = '#f3f4f6'; break; // 亏空区白色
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
      ctx.fillStyle = '#374151';
      ctx.font = 'bold 10px Inter, sans-serif';
      ctx.fillText(label, x * CELL_WIDTH - 12, y * CELL_HEIGHT - 10);
    };

    drawWell(Math.floor(GRID_SIZE * 0.2), Math.floor(GRID_SIZE * 0.5), '注水井', '#3b82f6');
    drawWell(Math.floor(GRID_SIZE * 0.8), Math.floor(GRID_SIZE * 0.5), '生产井', '#22c55e');

  }, [grid]);

  return (
    <div className="relative border-2 border-gray-200 rounded-lg overflow-hidden bg-white shadow">
      <canvas 
        ref={canvasRef} 
        width={GRID_SIZE * CELL_WIDTH} 
        height={GRID_SIZE * CELL_HEIGHT}
        className="block mx-auto cursor-crosshair"
      />
      <div className="absolute top-4 right-4 flex flex-col gap-1 bg-white/95 p-3 rounded-lg border border-gray-200 text-[10px] backdrop-blur-sm shadow">
        <div className="flex items-center gap-2 font-bold text-gray-700 mb-1 border-b border-gray-200 pb-1">图例 (Legend)</div>
        <div className="flex items-center gap-2 text-gray-600"><div className="w-3 h-3 rounded-sm bg-[#422006]"></div> 稠油 (Oil)</div>
        <div className="flex items-center gap-2 text-gray-600"><div className="w-3 h-3 rounded-sm bg-[#3b82f6]"></div> 注入水 (Water)</div>
        <div className="flex items-center gap-2 text-gray-600"><div className="w-3 h-3 rounded-sm bg-[#f3f4f6] border border-gray-300"></div> 亏空孔隙 (Void)</div>
        <div className="flex items-center gap-2 text-gray-600"><div className="w-3 h-3 rounded-sm bg-[#e5e7eb]"></div> 隔层/基岩 (Rock)</div>
      </div>
      {!isRunning && (
        <div className="absolute inset-0 flex items-center justify-center bg-white/60 backdrop-blur-[2px]">
          <div className="bg-white px-6 py-3 rounded-full border border-red-200 shadow-lg animate-pulse text-red-700 font-bold">
            点击上方"启动"运行演示
          </div>
        </div>
      )}
    </div>
  );
};

export default KuikongReservoirCanvas;
