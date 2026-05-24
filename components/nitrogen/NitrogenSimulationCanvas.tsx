import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { NitrogenSimulationPhase } from './types';

interface Props {
  phase: NitrogenSimulationPhase;
}

const NitrogenSimulationCanvas: React.FC<Props> = ({ phase }) => {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    const width = 800;
    const height = 400;
    
    // Draw Earth Layers - 浅色主题
    const layers = [
      { color: '#f1f5f9', label: '覆岩层', h: 100 },
      { color: '#fef3c7', label: '油层', h: 200 },
      { color: '#e5e7eb', label: '底层', h: 100 },
    ];

    let currentY = 0;
    layers.forEach(layer => {
      svg.append('rect')
        .attr('x', 0)
        .attr('y', currentY)
        .attr('width', width)
        .attr('height', layer.h)
        .attr('fill', layer.color)
        .attr('opacity', 0.8);
      
      svg.append('text')
        .attr('x', 20)
        .attr('y', currentY + 30)
        .attr('fill', '#64748b')
        .style('font-size', '12px')
        .style('font-weight', 'bold')
        .text(layer.label);
      
      currentY += layer.h;
    });

    // Draw Wellbore
    const wellX = width / 2;
    svg.append('rect')
      .attr('x', wellX - 10)
      .attr('y', 0)
      .attr('width', 20)
      .attr('height', 300)
      .attr('fill', '#94a3b8');

    // Reservoir Content (Oil)
    const oilGroup = svg.append('g').attr('class', 'oil');
    for (let i = 0; i < 50; i++) {
        oilGroup.append('circle')
            .attr('cx', Math.random() * width)
            .attr('cy', 100 + Math.random() * 200)
            .attr('r', 2 + Math.random() * 3)
            .attr('fill', '#1c1917')
            .attr('opacity', 0.6);
    }

    // Phase Specific Animations
    const particleGroup = svg.append('g').attr('class', 'particles');

    if (phase === NitrogenSimulationPhase.INJECTION) {
      // Steam (Red) and Nitrogen (Blue)
      const timer = d3.timer(() => {
        const isSteam = Math.random() > 0.4;
        const p = particleGroup.append('circle')
          .attr('cx', wellX)
          .attr('cy', 50)
          .attr('r', 3)
          .attr('fill', isSteam ? '#dc2626' : '#3b82f6')
          .attr('opacity', 1);

        p.transition()
          .duration(2000)
          .ease(d3.easeQuadIn)
          .attr('cy', 250)
          .transition()
          .duration(2000)
          .attr('cx', wellX + (Math.random() - 0.5) * 400)
          .attr('cy', 200 + (Math.random() - 0.5) * 100)
          .attr('opacity', 0)
          .remove();
      }, 100);
      return () => timer.stop();
    }

    if (phase === NitrogenSimulationPhase.SOAKING) {
        // Glowing halo in the reservoir
        const gradient = svg.append('defs')
            .append('radialGradient')
            .attr('id', 'heat-gradient');
        gradient.append('stop').attr('offset', '0%').attr('stop-color', '#f59e0b').attr('stop-opacity', 0.6);
        gradient.append('stop').attr('offset', '100%').attr('stop-color', '#f59e0b').attr('stop-opacity', 0);

        svg.append('circle')
            .attr('cx', wellX)
            .attr('cy', 200)
            .attr('r', 10)
            .attr('fill', 'url(#heat-gradient)')
            .transition()
            .duration(3000)
            .attr('r', 250);
        
        // Nitrogen Blanket at top of reservoir
        svg.append('rect')
            .attr('x', 0)
            .attr('y', 100)
            .attr('width', width)
            .attr('height', 30)
            .attr('fill', '#3b82f6')
            .attr('opacity', 0)
            .transition()
            .duration(3000)
            .attr('opacity', 0.3);
    }

    if (phase === NitrogenSimulationPhase.PRODUCTION) {
        // Oil and mixed fluids moving up
        const timer = d3.timer(() => {
            const p = particleGroup.append('circle')
              .attr('cx', wellX + (Math.random() - 0.5) * 100)
              .attr('cy', 200 + (Math.random() - 0.5) * 50)
              .attr('r', 4)
              .attr('fill', '#1c1917')
              .attr('opacity', 0.8);
    
            p.transition()
              .duration(2000)
              .attr('cx', wellX)
              .attr('cy', 150)
              .transition()
              .duration(1500)
              .attr('cy', 0)
              .attr('opacity', 0)
              .remove();
          }, 150);
          return () => timer.stop();
    }

  }, [phase]);

  return (
    <div className="w-full bg-white rounded-lg overflow-hidden shadow border border-gray-200">
      <svg 
        ref={svgRef} 
        viewBox="0 0 800 400" 
        className="w-full h-auto"
        preserveAspectRatio="xMidYMid meet"
      />
    </div>
  );
};

export default NitrogenSimulationCanvas;
