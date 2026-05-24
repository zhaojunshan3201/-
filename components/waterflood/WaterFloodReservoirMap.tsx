import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { WaterFloodWell, WaterFloodWellType } from './types';
import { Activity } from 'lucide-react';

interface ReservoirMapProps {
  wells: WaterFloodWell[];
  currentDay: number;
  injectionMultiplier: number;
  viscosity: number;
}

const WaterFloodReservoirMap: React.FC<ReservoirMapProps> = ({ wells, currentDay, injectionMultiplier, viscosity }) => {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current) return;

    const svg = d3.select(svgRef.current);
    const width = 800;
    const height = 600;
    
    svg.selectAll("*").remove();

    const defs = svg.append("defs");
    
    // 浅色背景渐变
    const oilGradient = defs.append("radialGradient")
      .attr("id", "heavy-oil-grad")
      .attr("cx", "50%").attr("cy", "50%").attr("r", "50%");
    oilGradient.append("stop").attr("offset", "0%").attr("stop-color", "#fef3c7");
    oilGradient.append("stop").attr("offset", "100%").attr("stop-color", "#fcd34d");

    svg.append("rect")
      .attr("width", width).attr("height", height)
      .attr("fill", "url(#heavy-oil-grad)")
      .attr("rx", 12);

    // 网格线
    for (let i = 0; i <= width; i += 50) {
      svg.append("line").attr("x1", i).attr("y1", 0).attr("x2", i).attr("y2", height).attr("stroke", "#00000010");
    }
    for (let i = 0; i <= height; i += 50) {
      svg.append("line").attr("x1", 0).attr("y1", i).attr("x2", width).attr("y2", i).attr("stroke", "#00000010");
    }

    // 粘性指进模拟
    wells.filter(w => w.type === WaterFloodWellType.INJECTOR).forEach(well => {
      const centerX = well.x * width / 100;
      const centerY = well.y * height / 100;
      const baseRadius = (Math.log(currentDay + 1) * 22 + (well.rate * injectionMultiplier / 10));
      
      const instability = viscosity / 1000;
      const numFingers = Math.floor(12 + (viscosity / 200));
      const points: [number, number][] = [];
      
      for (let i = 0; i <= numFingers; i++) {
        const angle = (i / numFingers) * Math.PI * 2;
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
      
      // 外围低含水带
      svg.append("path")
        .attr("d", lineGen(points))
        .attr("fill", "none")
        .attr("stroke", "rgba(59, 130, 246, 0.3)")
        .attr("stroke-width", 15)
        .attr("stroke-linejoin", "round")
        .style("filter", "blur(4px)");

      // 主指进带
      svg.append("path")
        .attr("d", lineGen(points))
        .attr("fill", "rgba(59, 130, 246, 0.25)")
        .attr("stroke", "rgba(59, 130, 246, 0.6)")
        .attr("stroke-width", 2)
        .attr("stroke-dasharray", "4 2");

      // 核心高冲刷区
      const innerPoints = points.map(([px, py]) => [
        centerX + (px - centerX) * 0.55,
        centerY + (py - centerY) * 0.55
      ] as [number, number]);

      svg.append("path")
        .attr("d", lineGen(innerPoints))
        .attr("fill", "rgba(59, 130, 246, 0.4)");
    });

    // 绘制井位
    wells.forEach(well => {
      const g = svg.append("g")
        .attr("transform", `translate(${well.x * width / 100}, ${well.y * height / 100})`);

      const color = well.type === WaterFloodWellType.INJECTOR ? "#3b82f6" : "#dc2626";
      
      g.append("circle")
        .attr("r", 15)
        .attr("fill", "rgba(0,0,0,0.1)")
        .style("filter", "blur(2px)");

      g.append("circle")
        .attr("r", 10)
        .attr("fill", "#ffffff")
        .attr("stroke", color)
        .attr("stroke-width", 2);
      
      if (well.type === WaterFloodWellType.INJECTOR) {
        g.append("path").attr("d", "M-4,0 L4,0 M0,-4 L0,4").attr("stroke", color).attr("stroke-width", 2);
      } else {
        g.append("circle").attr("r", 4).attr("fill", color);
      }

      g.append("text")
        .text(well.name)
        .attr("y", 24)
        .attr("text-anchor", "middle")
        .attr("fill", "#374151")
        .attr("font-size", "10px")
        .attr("font-weight", "bold");
    });

  }, [wells, currentDay, injectionMultiplier, viscosity]);

  return (
    <div className="w-full h-full flex flex-col gap-4">
      {/* 主图框 - 占据大部分空间 */}
      <div className="relative flex-1 flex items-center justify-center bg-amber-50 rounded-lg overflow-hidden border border-gray-200 shadow min-h-[400px]">
        <svg ref={svgRef} viewBox="0 0 800 600" className="w-full h-full" preserveAspectRatio="xMidYMid meet" />
      </div>
      
      {/* 参数信息 - 放在图下方 */}
      <div className="flex gap-4">
        <div className="flex-1 bg-white p-3 rounded-lg border border-gray-200 text-[10px] shadow-sm">
          <h4 className="font-bold mb-2 text-red-700 uppercase tracking-widest flex items-center gap-1">
            <Activity className="w-3 h-3" /> 演化监测图例
          </h4>
          <div className="flex gap-4">
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 bg-blue-500/50 rounded-full border border-blue-400"></div>
              <span className="text-gray-700">粘性指进演化区</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 bg-amber-300 rounded-full border border-amber-400"></div>
              <span className="text-gray-700">滞留高粘稠油区</span>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-3 rounded-lg border border-gray-200 text-[10px] shadow-sm">
          <div className="text-gray-600 font-bold mb-1">当前物理参数:</div>
          <div className="flex gap-4 font-mono">
            <span><span className="text-gray-500">水油流度比:</span> <span className="text-red-700 font-bold">{(viscosity / 50).toFixed(1)}</span></span>
            <span><span className="text-gray-500">指进边缘复杂度:</span> <span className="text-blue-600 font-bold">{(viscosity / 400).toFixed(1)}</span></span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WaterFloodReservoirMap;
