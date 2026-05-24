import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { FracSteamSimulationStep } from './types';

interface FracSteamPetroVisualizerProps {
  step: FracSteamSimulationStep;
}

const FracSteamPetroVisualizer: React.FC<FracSteamPetroVisualizerProps> = ({ step }) => {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    const width = 800;
    const height = 500;
    const g = svg.append("g");

    // Definitions
    const defs = svg.append("defs");
    
    // Gradients
    const steamGrad = defs.append("radialGradient").attr("id", "steamGradFS");
    steamGrad.append("stop").attr("offset", "0%").attr("stop-color", "#ffffff").attr("stop-opacity", 0.9);
    steamGrad.append("stop").attr("offset", "100%").attr("stop-color", "#bae6fd").attr("stop-opacity", 0);

    const oilGrad = defs.append("radialGradient").attr("id", "oilGradFS");
    oilGrad.append("stop").attr("offset", "0%").attr("stop-color", "#fbbf24").attr("stop-opacity", 1);
    oilGrad.append("stop").attr("offset", "100%").attr("stop-color", "#92400e").attr("stop-opacity", 0);

    // Filter
    const glow = defs.append("filter").attr("id", "softGlowFS")
      .attr("x", "-50%").attr("y", "-50%").attr("width", "200%").attr("height", "200%");
    glow.append("feGaussianBlur").attr("stdDeviation", "2.5").attr("result", "blur");
    const feMerge = glow.append("feMerge");
    feMerge.append("feMergeNode").attr("in", "blur");
    feMerge.append("feMergeNode").attr("in", "SourceGraphic");

    // 浅色地层
    const layers = [
      { color: "#f8fafc", h: 120 },
      { color: "#e5e7eb", h: 40 },
      { color: "#fef3c7", h: 240, id: "res-layer-fs" },
      { color: "#d1d5db", h: 100 }
    ];

    let currentY = 0;
    layers.forEach(layer => {
      const r = g.append("rect")
        .attr("x", 0).attr("y", currentY)
        .attr("width", width).attr("height", layer.h)
        .attr("fill", layer.color)
        .attr("stroke", "#d1d5db").attr("stroke-width", 0.5);
      if (layer.id) r.attr("id", layer.id);
      currentY += layer.h;
    });

    // Wellbore Path (Horizontal Well)
    const wellX = width / 2;
    const path = d3.path();
    path.moveTo(wellX, 0);
    path.lineTo(wellX, 320);
    path.quadraticCurveTo(wellX, 380, wellX + 240, 380);
    const dStr = path.toString();

    const casing = g.append("path")
      .attr("d", dStr)
      .attr("stroke", "#6b7280").attr("stroke-width", 16).attr("fill", "none")
      .attr("stroke-linecap", "round");

    const innerTube = g.append("path")
      .attr("d", dStr)
      .attr("stroke", "#9ca3af").attr("stroke-width", 10).attr("fill", "none")
      .attr("stroke-linecap", "round");

    // ANIMATIONS
    let timer: d3.Timer | null = null;

    if (step === FracSteamSimulationStep.DRILLING) {
      const node = casing.node();
      const l = node?.getTotalLength() || 0;
      [casing, innerTube].forEach(p => {
        p.attr("stroke-dasharray", l).attr("stroke-dashoffset", l)
          .transition().duration(2500).ease(d3.easeCubicInOut)
          .attr("stroke-dashoffset", 0);
      });
    }

    if (step === FracSteamSimulationStep.FRACTURING) {
      const fracPoints = [wellX + 80, wellX + 150, wellX + 220];
      fracPoints.forEach((px, i) => {
        const py = 380;
        [-1, 1].forEach(dir => {
          const frac = g.append("path")
            .attr("stroke", "#3b82f6").attr("stroke-width", 2.5)
            .attr("fill", "none").style("filter", "url(#softGlowFS)");
          
          const fp = d3.path();
          fp.moveTo(px, py);
          let cx = px, cy = py;
          for(let k=0; k<10; k++) {
            cx += (Math.random() - 0.5) * 15;
            cy += dir * (10 + Math.random() * 5);
            fp.lineTo(cx, cy);
          }
          const fD = fp.toString();
          frac.attr("d", fD).attr("stroke-dasharray", 150).attr("stroke-dashoffset", 150)
            .transition().delay(i*400).duration(800).attr("stroke-dashoffset", 0);
        });
      });
    }

    if (step === FracSteamSimulationStep.STEAM_INJECTION) {
      const ex = wellX + 160;
      const ey = 380;
      timer = d3.timer(() => {
        for(let i=0; i<4; i++) {
          const p = g.append("circle")
            .attr("cx", ex).attr("cy", ey).attr("r", 2)
            .attr("fill", "url(#steamGradFS)").attr("opacity", 0.8);
          
          const angle = Math.random() * Math.PI * 2;
          const dist = 40 + Math.random() * 60;
          p.transition().duration(2000 + Math.random() * 1000).ease(d3.easeQuadOut)
            .attr("cx", ex + Math.cos(angle) * dist)
            .attr("cy", ey + Math.sin(angle) * dist)
            .attr("r", 20 + Math.random() * 15).attr("opacity", 0)
            .remove();
        }
      });
    }

    if (step === FracSteamSimulationStep.PRODUCTION) {
      const wellNode = casing.node();
      const length = wellNode?.getTotalLength() || 0;
      timer = d3.timer(() => {
        for(let i=0; i<3; i++) {
          const p = g.append("circle").attr("r", 2.5).attr("fill", "url(#oilGradFS)").style("filter", "url(#softGlowFS)");
          p.transition().duration(3500 + Math.random() * 1000).ease(d3.easeLinear)
            .attrTween("transform", () => (t: number) => {
              const pos = wellNode?.getPointAtLength((1 - t) * length);
              return `translate(${pos?.x || 0}, ${pos?.y || 0})`;
            })
            .on("end", () => p.remove());
        }
      });
    }

    if (step === FracSteamSimulationStep.SOAKING) {
       g.select("#res-layer-fs")
        .transition().duration(3000)
        .attr("fill", "#fed7aa"); // 加热发光
    }

    return () => { if (timer) timer.stop(); };
  }, [step]);

  return (
    <div className="w-full h-full relative bg-white rounded-lg border border-gray-200 shadow overflow-hidden">
      <svg ref={svgRef} viewBox="0 0 800 500" className="w-full h-full" preserveAspectRatio="xMidYMid slice" />
    </div>
  );
};

export default FracSteamPetroVisualizer;
