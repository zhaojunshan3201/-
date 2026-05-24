
import React, { useMemo } from 'react';
import { SimulationPhase } from '../types';

interface Props {
  phase: SimulationPhase;
  temp: number;
  pressure: number;
}

const ReservoirVisual: React.FC<Props> = ({ phase, temp, pressure }) => {
  // 根据温度计算储层颜色（从深褐到橙红）
  const reservoirColor = useMemo(() => {
    const ratio = Math.min((temp - 50) / 250, 1);
    const r = Math.floor(64 + ratio * 150);
    const g = Math.floor(40 + ratio * 50);
    const b = Math.floor(20 + ratio * 10);
    return `rgb(${r}, ${g}, ${b})`;
  }, [temp]);

  // 计算压力强度系数 (0-1)
  const pressureIntensity = useMemo(() => {
    return Math.min(Math.max((pressure - 8.5) / 10, 0), 1);
  }, [pressure]);

  // 计算动态应力线颜色 - 随压力从浅灰白转为明亮的青黄色
  const strainLineColor = useMemo(() => {
    if (pressureIntensity < 0.5) {
      const ratio = pressureIntensity * 2;
      return `rgb(${255}, ${255 - ratio * 50}, ${255 - ratio * 20})`; // White to light blue
    } else {
      const ratio = (pressureIntensity - 0.5) * 2;
      return `rgb(${255 - ratio * 100}, ${255}, ${255})`; // Cyan hint
    }
  }, [pressureIntensity]);

  // 相位视觉效果配置
  const phaseEffects = useMemo(() => {
    switch (phase) {
      case SimulationPhase.INJECTION:
        return { overlayColor: '#ff0000', overlayOpacity: 0.15, filter: 'url(#injection-glow)' };
      case SimulationPhase.PRODUCTION:
        return { overlayColor: '#000000', overlayOpacity: 0.25, filter: 'none' };
      default:
        return { overlayColor: 'transparent', overlayOpacity: 0, filter: 'none' };
    }
  }, [phase]);

  return (
    <div className="relative w-full h-[500px] rounded-2xl overflow-hidden border border-slate-700 shadow-2xl bg-slate-900">
      <svg viewBox="0 0 800 500" className="w-full h-full">
        <defs>
          {/* Enhanced Stress/Strain Pattern */}
          <pattern id="strain-lines" x="0" y="0" width="200" height="100" patternUnits="userSpaceOnUse">
             <path 
               d="M 0 30 Q 50 10 100 30 T 200 30" 
               fill="none" 
               stroke={strainLineColor} 
               strokeWidth={0.5 + pressureIntensity * 1.5} 
               opacity={0.1 + pressureIntensity * 0.5}
               strokeDasharray={`${20 + pressureIntensity * 30}, ${10 + (1 - pressureIntensity) * 20}`}
             >
               <animate 
                 attributeName="stroke-dashoffset" 
                 from="0" to="-200" 
                 dur={`${4 - pressureIntensity * 3}s`} 
                 repeatCount="indefinite" 
               />
             </path>
             <path 
               d="M 0 70 Q 50 90 100 70 T 200 70" 
               fill="none" 
               stroke={strainLineColor} 
               strokeWidth={0.3 + pressureIntensity * 1.2} 
               opacity={0.05 + pressureIntensity * 0.4}
               strokeDasharray={`${15 + pressureIntensity * 25}, ${15}`}
             >
               <animate 
                 attributeName="stroke-dashoffset" 
                 from="0" to="200" 
                 dur={`${6 - pressureIntensity * 4}s`} 
                 repeatCount="indefinite" 
               />
             </path>
          </pattern>

          <pattern id="oil-dots" x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse">
            <circle cx="10" cy="10" r="1.5" fill="black" fillOpacity="0.3" />
            <circle cx="30" cy="25" r="1" fill="black" fillOpacity="0.2" />
          </pattern>
          
          <radialGradient id="heat-glow-inner">
            <stop offset="0%" stopColor="#ff1e00" stopOpacity="1" />
            <stop offset="40%" stopColor="#ff8c00" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#ffbf00" stopOpacity="0" />
          </radialGradient>
          
          <radialGradient id="heat-diffusion-mid">
            <stop offset="0%" stopColor="#ff4d00" stopOpacity="0.8" />
            <stop offset="60%" stopColor="#f97316" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
          </radialGradient>

          <radialGradient id="heat-diffusion-outer">
            <stop offset="0%" stopColor="#f97316" stopOpacity="0.4" />
            <stop offset="75%" stopColor="#facc15" stopOpacity="0.05" />
            <stop offset="100%" stopColor="#fef08a" stopOpacity="0" />
          </radialGradient>

          <linearGradient id="boiler-grad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#475569" />
            <stop offset="50%" stopColor="#64748b" />
            <stop offset="100%" stopColor="#475569" />
          </linearGradient>

          <linearGradient id="xmas-tree-grad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#334155" />
            <stop offset="50%" stopColor="#475569" />
            <stop offset="100%" stopColor="#334155" />
          </linearGradient>
          
          <filter id="heat-haze">
            <feTurbulence type="fractalNoise" baseFrequency="0.01 0.05" numOctaves="2" result="noise">
              <animate attributeName="baseFrequency" values="0.01 0.05; 0.01 0.1; 0.01 0.05" dur="3s" repeatCount="indefinite" />
            </feTurbulence>
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="5" />
          </filter>

          <filter id="glow">
            <feGaussianBlur stdDeviation="6" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>

          <filter id="injection-glow">
            <feGaussianBlur stdDeviation="15" result="blur" />
            <feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 0  0 0 0 0 0  0 0 0 0.4 0" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>

          <filter id="bar-glow">
            <feGaussianBlur stdDeviation="2" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>
        
        {/* Sky / Ground Surface */}
        <rect x="0" y="0" width="800" height="80" fill="#0f172a" />
        <line x1="0" y1="80" x2="800" y2="80" stroke="#475569" strokeWidth="2" />
        
        {/* Overburden Layer */}
        <rect x="0" y="80" width="800" height="120" fill="#1e293b" fillOpacity="0.8" />
        
        {/* Reservoir Layer Base */}
        <rect x="0" y="200" width="800" height="300" fill={reservoirColor} className="transition-colors duration-1000" />
        
        {/* Phase-Specific Overlay (Refinement: Injection Tint / Production Depletion) */}
        <rect 
          x="0" y="200" width="800" height="300" 
          fill={phaseEffects.overlayColor} 
          fillOpacity={phaseEffects.overlayOpacity}
          filter={phaseEffects.filter}
          className="transition-all duration-1000 pointer-events-none"
        />
        
        {/* Reservoir Dynamic Textures */}
        <rect x="0" y="200" width="800" height="300" fill="url(#oil-dots)" />
        <rect x="0" y="200" width="800" height="300" fill="url(#strain-lines)" />

        {/* Heat Haze Overlay for high temperature zones */}
        {temp > 150 && (
          <rect x="200" y="300" width="400" height="200" fill="none" filter="url(#heat-haze)" opacity="0.3" />
        )}

        {/* --- Injection Equipment: Boiler --- */}
        {phase === SimulationPhase.INJECTION && (
          <g transform="translate(180, 15)" className="transition-opacity duration-500">
            {/* Ambient Leak Steam (Subtle) */}
            <g>
              {[...Array(6)].map((_, i) => (
                <circle key={`ambient-${i}`} r="3" fill="white" opacity="0">
                  <animate attributeName="cx" values={`${20 + i * 20};${25 + i * 20}`} dur="3s" repeatCount="indefinite" begin={`${i * 0.5}s`} />
                  <animate attributeName="cy" values="60;30" dur="3s" repeatCount="indefinite" begin={`${i * 0.5}s`} />
                  <animate attributeName="opacity" values="0;0.2;0" dur="3s" repeatCount="indefinite" begin={`${i * 0.5}s`} />
                  <animate attributeName="r" values="2;8" dur="3s" repeatCount="indefinite" begin={`${i * 0.5}s`} />
                </circle>
              ))}
            </g>

            {/* Boiler Body */}
            <rect x="0" y="15" width="120" height="50" fill="url(#boiler-grad)" rx="6" />
            <rect x="10" y="10" width="30" height="10" fill="#334155" />
            <rect x="15" y="-10" width="20" height="25" fill="#1e293b" />
            <circle cx="100" cy="40" r="8" fill="#1e293b" />
            <line x1="100" y1="40" x2="105" y2="35" stroke="#ef4444" strokeWidth="1.5" />
            
            {/* Combustion Glow */}
            <rect x="10" y="45" width="15" height="10" fill="#f97316" rx="2">
              <animate attributeName="fill" values="#f97316;#fb923c;#f97316" dur="0.5s" repeatCount="indefinite" />
            </rect>

            {/* Steam from Chimney */}
            <g>
              {[...Array(5)].map((_, i) => (
                <circle key={i} cx="25" cy="-10" r="4" fill="white" opacity="0.6">
                  <animate attributeName="cy" from="-10" to="-50" dur="1.8s" repeatCount="indefinite" begin={`${i * 0.35}s`} />
                  <animate attributeName="cx" values="25;32;18;25" dur="1.8s" repeatCount="indefinite" begin={`${i * 0.35}s`} />
                  <animate attributeName="opacity" from="0.6" to="0" dur="1.8s" repeatCount="indefinite" begin={`${i * 0.35}s`} />
                  <animate attributeName="r" from="4" to="12" dur="1.8s" repeatCount="indefinite" begin={`${i * 0.35}s`} />
                </circle>
              ))}
            </g>
            
            {/* Connecting Pipe and Steam Pulsing */}
            <path d="M 120 40 L 215 40" fill="none" stroke="#64748b" strokeWidth="6" strokeLinecap="round" />
            <path d="M 120 40 L 215 40" fill="none" stroke="#60a5fa" strokeWidth="2" strokeDasharray="8,8">
              <animate attributeName="stroke-dashoffset" from="16" to="0" dur="0.8s" repeatCount="indefinite" />
            </path>
            
            {/* Subtle steam wafting off the pipe */}
            <g>
               {[...Array(4)].map((_, i) => (
                 <circle key={`pipe-steam-${i}`} r="2" fill="white" opacity="0">
                    <animate attributeName="cx" values={`${130 + i * 20};${135 + i * 20}`} dur="2s" repeatCount="indefinite" begin={`${i * 0.4}s`} />
                    <animate attributeName="cy" values="40;20" dur="2s" repeatCount="indefinite" begin={`${i * 0.4}s`} />
                    <animate attributeName="opacity" values="0;0.15;0" dur="2s" repeatCount="indefinite" begin={`${i * 0.4}s`} />
                 </circle>
               ))}
            </g>
          </g>
        )}

        {/* --- Production Equipment: Christmas Tree --- */}
        {(phase === SimulationPhase.SOAKING || phase === SimulationPhase.PRODUCTION) && (
          <g transform="translate(385, 20)" className="transition-opacity duration-500">
            <rect x="10" y="10" width="10" height="60" fill="url(#xmas-tree-grad)" />
            <rect x="5" y="10" width="20" height="5" fill="#1e293b" />
            <rect x="-20" y="30" width="70" height="8" fill="url(#xmas-tree-grad)" rx="2" />
            <circle cx="15" cy="34" r="7" fill="#475569" stroke="#1e293b" strokeWidth="1" />
            <circle cx="-10" cy="34" r="5" fill="#ef4444" stroke="#7f1d1d" strokeWidth="1" />
            <circle cx="40" cy="34" r="5" fill="#22c55e" stroke="#14532d" strokeWidth="1" />
            <circle cx="15" cy="20" r="4" fill="#cbd5e1" stroke="#334155" strokeWidth="1" />
            <line x1="15" y1="20" x2="18" y2="17" stroke="#000" strokeWidth="1" />
            <path d="M 50 34 L 100 34" fill="none" stroke="#475569" strokeWidth="4" />
            {phase === SimulationPhase.PRODUCTION && (
               <g>
                 {[...Array(3)].map((_, i) => (
                   <circle key={i} r="2" fill="#000">
                     <animate attributeName="cx" from="55" to="95" dur="1s" repeatCount="indefinite" begin={`${i * 0.3}s`} />
                     <animate attributeName="cy" from="34" to="34" dur="1s" repeatCount="indefinite" />
                   </circle>
                 ))}
               </g>
            )}
          </g>
        )}

        {/* Wellbore and Wellhead Base */}
        <rect x="395" y="40" width="10" height="380" fill="#94a3b8" />
        <rect x="385" y="75" width="30" height="10" fill="#334155" rx="1" />
        <rect x="390" y="420" width="20" height="40" fill="#64748b" rx="2" /> 
        
        <line x1="390" y1="430" x2="410" y2="430" stroke="#000" strokeWidth="1" strokeDasharray="2,2" />
        <line x1="390" y1="440" x2="410" y2="440" stroke="#000" strokeWidth="1" strokeDasharray="2,2" />
        <line x1="390" y1="450" x2="410" y2="450" stroke="#000" strokeWidth="1" strokeDasharray="2,2" />

        {/* Phase-Specific Animations */}
        {phase === SimulationPhase.INJECTION && (
          <g>
            {[...Array(10)].map((_, i) => (
              <circle key={i} cx="400" cy={40 + i * 38} r="3" fill="#60a5fa">
                <animate attributeName="cy" from={40 + i * 38} to={78 + i * 38} dur="0.8s" repeatCount="indefinite" />
                <animate attributeName="opacity" values="0.2;1;0.2" dur="0.8s" repeatCount="indefinite" />
              </circle>
            ))}
            
            {/* Local Pressure Buildup Animation around perforated zone */}
            {[...Array(3)].map((_, i) => (
              <circle key={i} cx="400" cy="440" r="10" fill="none" stroke="rgba(96, 165, 250, 0.5)" strokeWidth="2">
                <animate attributeName="r" from="10" to={50 + pressureIntensity * 100} dur="1.5s" repeatCount="indefinite" begin={`${i * 0.5}s`} />
                <animate attributeName="opacity" from="0.8" to="0" dur="1.5s" repeatCount="indefinite" begin={`${i * 0.5}s`} />
              </circle>
            ))}

            <circle cx="400" cy="440" r="10" fill="white" opacity="0.4">
              <animate attributeName="r" from="10" to="120" dur="3s" repeatCount="indefinite" />
              <animate attributeName="opacity" from="0.6" to="0" dur="3s" repeatCount="indefinite" />
            </circle>
          </g>
        )}

        {phase === SimulationPhase.SOAKING && (
          <g>
            {/* Refined Thermal Diffusion with Layered Breathing Effect */}
            <circle cx="400" cy="440" r="230" fill="url(#heat-diffusion-outer)" filter="url(#glow)">
               <animate attributeName="r" values="210;250;210" dur="7s" repeatCount="indefinite" />
               <animate attributeName="opacity" values="0.3;0.6;0.3" dur="7s" repeatCount="indefinite" />
            </circle>

            <circle cx="400" cy="440" r="160" fill="url(#heat-diffusion-mid)">
               <animate attributeName="r" values="140;180;140" dur="5s" repeatCount="indefinite" />
               <animate attributeName="opacity" values="0.6;0.9;0.6" dur="5s" repeatCount="indefinite" />
            </circle>

            <circle cx="400" cy="440" r="85" fill="url(#heat-glow-inner)" filter="url(#glow)">
               <animate attributeName="r" values="75;95;75" dur="4s" repeatCount="indefinite" />
               <animate attributeName="opacity" values="0.8;1;0.8" dur="4s" repeatCount="indefinite" />
            </circle>
            
            {/* High Intensity Pulse at Perforation */}
            <circle cx="400" cy="440" r="15" fill="#ff2a00" opacity="0.4">
               <animate attributeName="r" values="15;30;15" dur="2s" repeatCount="indefinite" />
               <animate attributeName="opacity" values="0.4;0.8;0.4" dur="2s" repeatCount="indefinite" />
            </circle>
            
            {/* Subtle heat intensity variation (breathing saturation) */}
            <circle cx="400" cy="440" r="120" fill="none" stroke="#ff4d00" strokeWidth="1" opacity="0">
               <animate attributeName="opacity" values="0;0.1;0" dur="3.5s" repeatCount="indefinite" />
               <animate attributeName="r" values="80;160" dur="3.5s" repeatCount="indefinite" />
            </circle>

            {/* Organic Heat Ripples - Non-concentric for a more natural feel */}
            {[...Array(3)].map((_, i) => (
              <circle 
                key={`ripple-${i}`} 
                cx={400 + (i - 1) * 10} 
                cy={440 + (i - 1) * 10} 
                r="40" 
                fill="none" 
                stroke="#fbbf24" 
                strokeWidth="1.5" 
                opacity="0"
              >
                <animate attributeName="r" from="40" to="300" dur="5s" repeatCount="indefinite" begin={`${i * 1.6}s`} />
                <animate attributeName="opacity" values="0;0.3;0" dur="5s" repeatCount="indefinite" begin={`${i * 1.6}s`} />
                <animate attributeName="stroke-width" values="3;0.5" dur="5s" repeatCount="indefinite" begin={`${i * 1.6}s`} />
              </circle>
            ))}

            {/* Enhanced Thermal Convection Paths with Saturation shifts */}
            {[...Array(14)].map((_, i) => {
              const angle = (i / 14) * Math.PI * 2;
              const xStart = 400 + Math.cos(angle) * 35;
              const yStart = 440 + Math.sin(angle) * 35;
              const xEnd = 400 + Math.cos(angle) * 220;
              const yEnd = 440 + Math.sin(angle) * 220;
              const cx = 400 + Math.cos(angle + 0.35) * 130;
              const cy = 440 + Math.sin(angle + 0.35) * 130;
              
              return (
                <path
                  key={`heat-path-${i}`}
                  d={`M ${xStart} ${yStart} Q ${cx} ${cy} ${xEnd} ${yEnd}`}
                  fill="none"
                  stroke={i % 2 === 0 ? "#f59e0b" : "#dc2626"}
                  strokeWidth={1.2 + pressureIntensity}
                  strokeLinecap="round"
                  opacity="0"
                >
                  <animate attributeName="stroke-dasharray" from="0,350" to="350,0" dur="3.5s" repeatCount="indefinite" begin={`${i * 0.25}s`} />
                  <animate attributeName="opacity" values="0;0.4;0" dur="3.5s" repeatCount="indefinite" begin={`${i * 0.25}s`} />
                </path>
              );
            })}
          </g>
        )}

        {phase === SimulationPhase.PRODUCTION && (
          <g>
            {/* Drawdown area pulsing ring */}
            <circle cx="400" cy="440" r="30" fill="none" stroke="rgba(0,0,0,0.4)" strokeWidth="2">
              <animate attributeName="r" from="10" to="60" dur="1.5s" repeatCount="indefinite" />
              <animate attributeName="opacity" from="0.5" to="0" dur="1.5s" repeatCount="indefinite" />
            </circle>

            {/* Organic Oil Streamlines - Enhanced Variations */}
            {[...Array(16)].map((_, i) => {
              const angle = (i / 16) * Math.PI * 2;
              const outerR = 180 + pressureIntensity * 50 + (Math.random() * 40);
              const ctrlR = 90 + pressureIntensity * 20 + (Math.random() * 30);
              const x1 = 400 + Math.cos(angle) * outerR;
              const y1 = 440 + Math.sin(angle) * outerR;
              const curveOffset = (i % 2 === 0 ? 0.3 + Math.random() * 0.3 : -0.3 - Math.random() * 0.3);
              const cx = 400 + Math.cos(angle + curveOffset) * ctrlR;
              const cy = 440 + Math.sin(angle + curveOffset) * ctrlR;
              
              const baseDur = 3 - pressureIntensity;
              const particleColor = i % 3 === 0 ? "#0a0600" : i % 3 === 1 ? "#1a0f00" : "#2a1a00";

              return (
                <g key={`stream-${i}`}>
                  <path
                    d={`M ${x1} ${y1} Q ${cx} ${cy} 400 440`}
                    fill="none"
                    stroke={particleColor}
                    strokeWidth="0.8"
                    strokeOpacity="0.05"
                  />
                  {/* Primary heavy particle */}
                  <circle fill={particleColor}>
                    <animateMotion
                      dur={`${baseDur * (0.6 + Math.random() * 0.8)}s`}
                      repeatCount="indefinite"
                      path={`M ${x1} ${y1} Q ${cx} ${cy} 400 440`}
                      begin={`${i * 0.12}s`}
                    />
                    <animate attributeName="r" values={`${3 + Math.random() * 2};${1.5 + Math.random()};1`} dur={`${baseDur}s`} repeatCount="indefinite" />
                    <animate attributeName="opacity" values="0;0.9;0.9;0" dur={`${baseDur}s`} repeatCount="indefinite" />
                  </circle>
                  {/* Secondary subtle particle trail */}
                  <circle fill={particleColor}>
                    <animateMotion
                      dur={`${baseDur * (0.9 + Math.random() * 1.2)}s`}
                      repeatCount="indefinite"
                      path={`M ${x1} ${y1} Q ${cx} ${cy} 400 440`}
                      begin={`${i * 0.12 + 0.3}s`}
                    />
                    <animate attributeName="r" values={`${1.5 + Math.random()};0.8;0.3`} dur={`${baseDur}s`} repeatCount="indefinite" />
                    <animate attributeName="opacity" values="0;0.5;0.5;0" dur={`${baseDur}s`} repeatCount="indefinite" />
                  </circle>
                </g>
              );
            })}

            {/* Organic Rising oil in the wellbore */}
            {[...Array(22)].map((_, i) => {
              const r = 1.2 + Math.random() * 3.2;
              const speed = 1.0 + Math.random() * 1.5;
              const color = i % 4 === 0 ? "#000" : "#111";
              return (
                <circle key={`well-rise-${i}`} cx={396 + Math.random() * 8} r={r} fill={color}>
                  <animate attributeName="cy" from="440" to="40" dur={`${speed}s`} repeatCount="indefinite" begin={`${i * 0.08}s`} />
                  <animate attributeName="opacity" values="0;1;1;0" dur={`${speed}s`} repeatCount="indefinite" begin={`${i * 0.08}s`} />
                  <animate attributeName="r" values={`${r};${r * 0.6};${r}`} dur={`${speed}s`} repeatCount="indefinite" />
                </circle>
              );
            })}
          </g>
        )}

        {/* Labels */}
        <text x="10" y="30" fill="#94a3b8" fontSize="12" fontWeight="bold">地表 (Surface)</text>
        
        {phase === SimulationPhase.INJECTION ? (
          <text x="185" y="12" fill="#60a5fa" fontSize="10" fontWeight="bold">注汽锅炉 (Steam Boiler)</text>
        ) : (
          <text x="365" y="12" fill="#22c55e" fontSize="10" fontWeight="bold">采油树 (Christmas Tree)</text>
        )}

        <text x="10" y="150" fill="#64748b" fontSize="12" fontWeight="bold">上覆地层 (Overburden)</text>
        <text x="10" y="230" fill="#f1f5f9" fontSize="12" fontWeight="bold">稠油储层 (Reservoir)</text>
        
        {/* Dynamic Pressure Indicator - Optimized with visual separation */}
        <g transform="translate(685, 330)">
           {/* Dark translucent backplate for contrast */}
           <rect x="-10" y="-10" width="105" height="150" fill="rgba(15, 23, 42, 0.85)" rx="8" stroke="rgba(253, 196, 0, 0.4)" strokeWidth="1" />
           
           {/* Progress bar track */}
           <rect x="35" y="15" width="15" height="100" fill="#1e293b" rx="4" />
           
           {/* Progress bar fill with glow */}
           <rect 
             x="35" 
             y={115 - (pressureIntensity * 100)} 
             width="15" 
             height={pressureIntensity * 100} 
             fill="#FDC400" 
             rx="4" 
             className="transition-all duration-500"
             filter="url(#bar-glow)"
           />

           {/* Tick marks */}
           {[0, 25, 50, 75, 100].map(tick => (
             <line 
                key={tick} 
                x1="30" y1={115 - tick} 
                x2="35" y2={115 - tick} 
                stroke="#475569" 
                strokeWidth="1" 
              />
           ))}

           {/* Labels */}
           <text x="42" y="132" fill="#FDC400" fontSize="10" fontWeight="black" textAnchor="middle">地层压力强度</text>
           <text x="55" y="25" fill="#94a3b8" fontSize="8" fontWeight="bold">HIGH</text>
           <text x="55" y="115" fill="#94a3b8" fontSize="8" fontWeight="bold">LOW</text>
        </g>
      </svg>

      {/* Surface Facilities Badge */}
      <div className="absolute top-4 right-4 flex space-x-4">
         <div className="flex flex-col items-center">
            <div className={`w-12 h-12 rounded-full border-2 flex items-center justify-center text-xs shadow-lg transition-all duration-500 ${phase === SimulationPhase.INJECTION ? 'bg-blue-600 border-blue-400' : phase === SimulationPhase.PRODUCTION ? 'bg-green-600 border-green-400' : 'bg-slate-800 border-slate-600'}`}>
               {phase === SimulationPhase.INJECTION ? '♨️' : phase === SimulationPhase.PRODUCTION ? '🛢️' : '⏹️'}
            </div>
            <span className="text-[10px] mt-1 font-bold text-slate-400 uppercase tracking-tighter">
               {phase}
            </span>
         </div>
      </div>

      {/* Legend Overlay */}
      <div className="absolute bottom-4 left-4 p-3 glass-panel rounded-lg text-xs space-y-1 border-l-4 border-blue-500/50">
        <div className="flex items-center space-x-2">
           <div className="w-3 h-3 bg-red-600 rounded-sm"></div>
           <span>高温传热核心</span>
        </div>
        <div className="flex items-center space-x-2">
           <div className="w-3 h-3 bg-orange-400 rounded-sm"></div>
           <span>热力波扩散带</span>
        </div>
        <div className="flex items-center space-x-2">
           <div className="w-3 h-3 bg-white opacity-20 rounded-sm"></div>
           <span>地层应力 / 热力响应</span>
        </div>
      </div>
    </div>
  );
};

export default ReservoirVisual;
