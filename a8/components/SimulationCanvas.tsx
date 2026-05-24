
import React, { useRef, useEffect, useState, useCallback } from 'react';
import { Particle } from '../types';

interface Props {
  injectionActive: boolean;
  onStateUpdate: (viscosity: number, production: number, count: number) => void;
}

const MAX_MICROBES = 150;
const MICROBE_BASE_SIZE = 4;
const MICROBE_SPLIT_SIZE = 9;
const GROWTH_RATE_BASE = 0.005;
const GROWTH_RATE_NUTRIENT = 0.02;

const SimulationCanvas: React.FC<Props> = ({ injectionActive, onStateUpdate }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [particles, setParticles] = useState<Particle[]>([]);
  const requestRef = useRef<number>(0);
  
  // Initialize particles
  useEffect(() => {
    const initialParticles: Particle[] = [];
    // Large heavy oil clusters
    for (let i = 0; i < 40; i++) {
      initialParticles.push({
        id: i,
        x: Math.random() * 800,
        y: Math.random() * 500,
        type: 'oil',
        vx: (Math.random() - 0.5) * 0.1,
        vy: (Math.random() - 0.5) * 0.1,
        size: 15 + Math.random() * 20
      });
    }
    setParticles(initialParticles);
  }, []);

  const update = useCallback(() => {
    setParticles(prev => {
      let nextParticles = [...prev];
      const currentMicrobeCount = nextParticles.filter(p => p.type === 'microbe').length;

      // 1. Injection: Manually add new microbes
      if (injectionActive && Math.random() > 0.8 && currentMicrobeCount < MAX_MICROBES) {
        nextParticles.push({
          id: Date.now() + Math.random(),
          x: 20, 
          y: 50 + Math.random() * 400,
          type: 'microbe',
          vx: 1.5 + Math.random(),
          vy: (Math.random() - 0.5) * 0.5,
          size: MICROBE_BASE_SIZE
        });
      }

      // 2. Growth and Metabolism
      const oilParticles = nextParticles.filter(p => p.type === 'oil');
      let offspring: Particle[] = [];

      nextParticles = nextParticles.map(p => {
        let { x, y, vx, vy, type, size, life } = p;
        
        // Microbe-specific logic: Growth and Surfactant production
        if (type === 'microbe') {
          // Check for nearby "nutrients" (oil)
          const isNearOil = oilParticles.some(oil => {
            const dx = x - oil.x;
            const dy = y - oil.y;
            return Math.sqrt(dx*dx + dy*dy) < oil.size + 40;
          });

          // Increase size (Growth)
          const growth = isNearOil ? GROWTH_RATE_NUTRIENT : GROWTH_RATE_BASE;
          size += growth;

          // Binary Fission: Split when large enough
          if (size >= MICROBE_SPLIT_SIZE && nextParticles.length + offspring.length < MAX_MICROBES + 100) {
            size = MICROBE_BASE_SIZE; // Parent shrinks back
            offspring.push({
              id: Date.now() + Math.random(),
              x: x + (Math.random() - 0.5) * 10,
              y: y + (Math.random() - 0.5) * 10,
              type: 'microbe',
              vx: vx * -0.8, // Split in slightly different direction
              vy: vy * -0.8,
              size: MICROBE_BASE_SIZE
            });
          }

          // Metabolism: Produce Surfactants (chance increases with size)
          if (Math.random() > 0.985 - (size * 0.001)) {
            offspring.push({
              id: Date.now() + Math.random(),
              x: x,
              y: y,
              type: 'surfactant',
              vx: vx * 0.3 + (Math.random() - 0.5) * 0.8,
              vy: vy * 0.3 + (Math.random() - 0.5) * 0.8,
              size: 2,
              life: 120 + Math.random() * 150
            });
          }
        }

        // Flow dynamics
        const flowDrive = type === 'oil' ? 0.03 : (type === 'emulsion' ? 0.35 : 0.5);
        vx += flowDrive;

        // Friction/Viscosity effects
        const friction = type === 'oil' ? 0.98 : 0.995;
        vx *= friction;
        vy *= friction;

        x += vx;
        y += vy;

        // Boundaries
        if (y < 0 || y > 500) vy *= -1;
        if (x < 0) x = 0;
        
        // Ageing for surfactants
        let nextLife = life;
        if (type === 'surfactant' && nextLife !== undefined) {
          nextLife -= 1;
        }

        return { ...p, x, y, vx, vy, size, life: nextLife };
      });

      // Add new offspring to the pool
      nextParticles = [...nextParticles, ...offspring];

      // 4. Collision Interaction: Surfactants hit Oil -> Emulsion
      for (let i = nextParticles.length - 1; i >= 0; i--) {
        const p1 = nextParticles[i];
        if (p1.type !== 'surfactant') continue;

        for (let j = 0; j < nextParticles.length; j++) {
          const p2 = nextParticles[j];
          if (p2.type !== 'oil') continue;

          const dx = p1.x - p2.x;
          const dy = p1.y - p2.y;
          const dist = Math.sqrt(dx*dx + dy*dy);

          if (dist < p2.size) {
            p2.type = 'emulsion';
            p2.size *= 0.75;
            nextParticles.splice(i, 1);
            break;
          }
        }
      }

      // 5. Cleanup
      const remaining = nextParticles.filter(p => {
        const isNotDead = p.type !== 'surfactant' || (p.life !== undefined && p.life > 0);
        const isNotProduced = p.x <= 800;
        return isNotDead && isNotProduced;
      });

      const produced = nextParticles.filter(p => p.x > 800);

      // 6. Stats calculation
      const oilInReservoir = remaining.filter(p => p.type === 'oil').length;
      const emulsionInReservoir = remaining.filter(p => p.type === 'emulsion').length;
      const finalMicrobeCount = remaining.filter(p => p.type === 'microbe').length;
      
      const currentViscosity = (oilInReservoir * 100 + emulsionInReservoir * 20) / (oilInReservoir + emulsionInReservoir + 1);
      const productionRate = produced.filter(p => p.type === 'emulsion').length * 8 + produced.filter(p => p.type === 'oil').length * 1;

      onStateUpdate(currentViscosity, productionRate, finalMicrobeCount);

      return remaining;
    });

    requestRef.current = requestAnimationFrame(update);
  }, [injectionActive, onStateUpdate]);

  useEffect(() => {
    requestRef.current = requestAnimationFrame(update);
    return () => cancelAnimationFrame(requestRef.current);
  }, [update]);

  // Drawing
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Rock Matrix Background
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#334155';
    for (let i = 0; i < 100; i++) {
        ctx.beginPath();
        ctx.arc((i * 87) % 800, (i * 123) % 500, 15, 0, Math.PI * 2);
        ctx.fill();
    }

    // Wells
    ctx.fillStyle = '#475569';
    ctx.fillRect(0, 0, 30, 500); 
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(770, 0, 30, 500); 
    
    ctx.fillStyle = '#fbbf24';
    ctx.font = '12px sans-serif';
    ctx.fillText('注入井', 5, 20);
    ctx.fillText('生产井', 730, 20);

    particles.forEach(p => {
      ctx.beginPath();
      ctx.shadowBlur = 0;
      
      if (p.type === 'oil') {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.85)';
        ctx.strokeStyle = '#444';
        ctx.lineWidth = 1;
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (p.type === 'microbe') {
        // Microbes glow based on size (maturity)
        ctx.fillStyle = '#4ade80';
        ctx.shadowBlur = p.size;
        ctx.shadowColor = '#4ade80';
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.type === 'surfactant') {
        ctx.fillStyle = '#22d3ee';
        ctx.shadowBlur = 10;
        ctx.shadowColor = '#22d3ee';
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = '#ca8a04';
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
    });

  }, [particles]);

  return (
    <div className="relative border-4 border-slate-700 rounded-xl overflow-hidden shadow-2xl bg-slate-800">
      <canvas 
        ref={canvasRef} 
        width={800} 
        height={500} 
        className="w-full h-auto cursor-crosshair"
      />
      <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-black/60 px-6 py-2 rounded-full text-[10px] font-mono flex gap-4 border border-white/10 backdrop-blur-sm">
        <span className="flex items-center gap-1"><span className="w-2 h-2 bg-black border border-gray-600 rounded-full"></span>原油</span>
        <span className="flex items-center gap-1"><span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>菌体(生长繁殖)</span>
        <span className="flex items-center gap-1"><span className="w-2 h-2 bg-cyan-400 rounded-full shadow-[0_0_5px_#22d3ee]"></span>生物表面活性剂</span>
        <span className="flex items-center gap-1"><span className="w-2 h-2 bg-amber-600 rounded-full"></span>乳化油</span>
      </div>
    </div>
  );
};

export default SimulationCanvas;
