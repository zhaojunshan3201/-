import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { Well, WellType } from '../types';
// Fix: Import missing Activity icon from lucide-react
import { Activity } from 'lucide-react';

interface ReservoirMapProps {
  wells: Well[];
  currentDay: number;
  injectionMultiplier: number;
  viscosity: number;
}

const ReservoirMap: React.FC<ReservoirMapProps> = ({ wells, currentDay, injectionMultiplier, viscosity }) => {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current) return;

    const svg = d3.select(svgRef.current);
    const width = 800;
    const height = 600;
    
    svg.selectAll("*").remove();

    const defs = svg.append("defs");
    
    // 稠油背景：更深、更粘稠的质感
    const oilGradient = defs.append("radialGradient")
      .attr("id", "heavy-oil-grad")
      .attr("cx", "50%").attr("cy", "50%").attr("r", "50%");
    oilGradient.append("stop").attr("offset", "0%").attr("stop-color", "#1a120b");
    oilGradient.append("stop").attr("offset", "100%").attr("stop-color", "#050403");

    svg.append("rect")
      .attr("width", width).attr("height", height)
      .attr("fill", "url(#heavy-oil-grad)")
      .attr("rx", 12);

    // 网格线：辅助定位
    for (let i = 0; i <= width; i += 50) {
      svg.append("line").attr("x1", i).attr("y1", 0).attr("x2", i).attr("y2", height).attr("stroke", "#ffffff05");
    }
    for (let i = 0; i <= height; i += 50) {
      svg.append("line").attr("x1", 0).attr("y1", i).attr("x2", width).attr("y2", i).attr("stroke", "#ffffff05");
    }

    // 粘性指进模拟：核心算法
    // 粘度越大，指进的分叉越多，形状越不规则
    wells.filter(w => w.type === WellType.INJECTOR).forEach(well => {
      const centerX = well.x * width / 100;
      const centerY = well.y * height / 100;
      const baseRadius = (Math.log(currentDay + 1) * 22 + (well.rate * injectionMultiplier / 10));
      
      // 指进参数：随粘度变化
      const instability = viscosity / 1000; // 不稳定性系数
      const numFingers = Math.floor(12 + (viscosity / 200)); // 指头数量随粘度增加
      const points: [number, number][] = [];
      
      for (let i = 0; i <= numFingers; i++) {
        const angle = (i / numFingers) * Math.PI * 2;
        // 使用多种频率的噪声模拟复杂的指进边缘
        const seed = (well.id.charCodeAt(1) + i);
        const noisePrimary = Math.sin(seed + currentDay * 0.05) * (15 * instability);
        const noiseSecondary = Math.cos(seed * 2.3 + currentDay * 0.12) * (10 * instability);
        const r = baseRadius + noisePrimary + noiseSecondary;
        
        points.push([
          centerX + Math.cos(angle) * r,
          centerY + Math.sin(angle) * r
        ]);
      }

      const lineGen = d3.line().curve(d3.curveBasisClosed);
      
      // 外围低含水带 (淡蓝色过渡)
      svg.append("path")
        .attr("d", lineGen(points))
        .attr("fill", "none")
        .attr("stroke", "rgba(59, 130, 246, 0.2)")
        .attr("stroke-width", 15)
        .attr("stroke-linejoin", "round")
        .style("filter", "blur(4px)");

      // 主指进带 (半透明蓝色)
      svg.append("path")
        .attr("d", lineGen(points))
        .attr("fill", "rgba(59, 130, 246, 0.25)")
        .attr("stroke", "rgba(59, 130, 246, 0.6)")
        .attr("stroke-width", 2)
        .attr("stroke-dasharray", "4 2")
        .attr("class", "animate-pulse");

      // 核心高冲刷区
      const innerPoints = points.map(([px, py]) => [
        centerX + (px - centerX) * 0.55,
        centerY + (py - centerY) * 0.55
      ] as [number, number]);

      svg.append("path")
        .attr("d", lineGen(innerPoints))
        .attr("fill", "rgba(59, 130, 246, 0.4)");
        
      // 动态水流粒子效果 (模拟注入方向)
      if (currentDay % 2 === 0) {
        for (let j = 0; j < 5; j++) {
           const particleAngle = Math.random() * Math.PI * 2;
           const dist = Math.random() * baseRadius;
           svg.append("circle")
             .attr("cx", centerX + Math.cos(particleAngle) * (dist * 0.2))
             .attr("cy", centerY + Math.sin(particleAngle) * (dist * 0.2))
             .attr("r", 1.5)
             .attr("fill", "#60a5fa")
             .transition()
             .duration(1000)
             .attr("cx", centerX + Math.cos(particleAngle) * dist)
             .attr("cy", centerY + Math.sin(particleAngle) * dist)
             .attr("opacity", 0)
             .remove();
        }
      }
    });

    // 绘制井位
    wells.forEach(well => {
      const g = svg.append("g")
        .attr("transform", `translate(${well.x * width / 100}, ${well.y * height / 100})`);

      const color = well.type === WellType.INJECTOR ? "#60a5fa" : "#f87171";
      
      // 井底阴影
      g.append("circle")
        .attr("r", 15)
        .attr("fill", "rgba(0,0,0,0.5)")
        .style("filter", "blur(2px)");

      g.append("circle")
        .attr("r", 10)
        .attr("fill", "#0a0a0a")
        .attr("stroke", color)
        .attr("stroke-width", 2);
      
      if (well.type === WellType.INJECTOR) {
        g.append("path").attr("d", "M-4,0 L4,0 M0,-4 L0,4").attr("stroke", color).attr("stroke-width", 2);
      } else {
        g.append("circle").attr("r", 4).attr("fill", color);
      }

      // 井名背景
      const label = g.append("text")
        .text(well.name)
        .attr("y", 24)
        .attr("text-anchor", "middle")
        .attr("fill", "#fff")
        .attr("font-size", "10px")
        .attr("font-weight", "bold")
        .style("text-shadow", "0 0 4px rgba(0,0,0,0.8)");
    });

  }, [wells, currentDay, injectionMultiplier, viscosity]);

  return (
    <div className="relative w-full h-full flex items-center justify-center bg-[#050403] rounded-xl overflow-hidden border border-slate-900 shadow-inner">
      <svg ref={svgRef} viewBox="0 0 800 600" className="w-full h-full max-h-[75vh]" />
      
      {/* 实时参数叠加显示 */}
      <div className="absolute top-4 left-4 flex flex-col gap-2">
        <div className="bg-black/60 p-3 rounded-lg border border-slate-800 text-[10px] backdrop-blur-md">
          <h4 className="font-bold mb-2 text-amber-500 uppercase tracking-widest flex items-center gap-1">
            <Activity className="w-3 h-3" /> 演化监测
          </h4>
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 bg-blue-500/50 rounded-full border border-blue-400"></div>
              <span className="text-slate-300">粘性指进演化区 (Viscous Zone)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 bg-[#1a120b] rounded-full border border-slate-700"></div>
              <span className="text-slate-300">滞留高粘稠油区 (Heavy Oil)</span>
            </div>
          </div>
        </div>
        
        <div className="bg-black/60 p-3 rounded-lg border border-slate-800 text-[10px] backdrop-blur-md">
           <div className="text-slate-400 font-bold mb-1">当前物理参数:</div>
           <div className="grid grid-cols-2 gap-x-4 gap-y-1 font-mono">
              <span className="text-slate-500">水油流度比:</span> <span className="text-amber-500">{(viscosity / 50).toFixed(1)}</span>
              <span className="text-slate-500">指进边缘复杂度:</span> <span className="text-blue-400">{(viscosity / 400).toFixed(1)}</span>
           </div>
        </div>
      </div>
    </div>
  );
};

export default ReservoirMap;