import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { Eye, Fuel, Info, BookOpen, LayoutDashboard, ShieldCheck, Flame, Activity, Gauge, Thermometer, Database, ChevronRight, Play, Square, RotateCcw, Pause, Settings2, Zap, TrendingUp, Droplets, Waves, Box, Layers } from 'lucide-react';
import { SimulationPhase, ReservoirState } from '../components/ttu/types';
import ReservoirVisual from '../components/ttu/ReservoirVisual';
import StatsPanel from '../components/ttu/StatsPanel';
import ControlPanel from '../components/ttu/ControlPanel';
import Charts from '../components/ttu/Charts';
// 火驱组件
import { FireFloodSimulationState, ProductionPoint } from '../components/huoqu/types';
import { FIRE_FLOOD_ZONES, INITIAL_FIRE_FLOOD_PRODUCTION_DATA } from '../components/huoqu/constants';
import FireFloodReservoirAnimation from '../components/huoqu/FireFloodReservoirAnimation';
import FireFloodTemperatureProfile from '../components/huoqu/FireFloodTemperatureProfile';
import FireFloodControlPanel from '../components/huoqu/FireFloodControlPanel';
import FireFloodZoneCard from '../components/huoqu/FireFloodZoneCard';
import FireFloodProductionChart from '../components/huoqu/FireFloodProductionChart';

// 氮气辅助蒸汽吞吐组件
import { NitrogenSimulationPhase } from '../components/nitrogen/types';
import { NITROGEN_MECHANISMS } from '../components/nitrogen/constants';
import NitrogenSimulationCanvas from '../components/nitrogen/NitrogenSimulationCanvas';

// 注水开发组件
import { WaterFloodSimulationState, WaterFloodProductionData } from '../components/waterflood/types';
import { INITIAL_WATERFLOOD_WELLS, INITIAL_WATERFLOOD_HISTORY } from '../components/waterflood/constants';
import WaterFloodReservoirMap from '../components/waterflood/WaterFloodReservoirMap';
import WaterFloodDashboard from '../components/waterflood/WaterFloodDashboard';

// 碰泵系统组件
import { PumpStrokePhase, PumpSimulationState, DynamometerDataPoint } from '../components/pengbeng/types';
import PumpWellSchematic from '../components/pengbeng/PumpWellSchematic';
import PumpDynamometerCard from '../components/pengbeng/PumpDynamometerCard';

// a4 - 稠油藏亏空块注水开发
import { KuikongSimulationState, KuikongSimulationParams, KuikongMetricPoint } from '../components/kuikong/types';
import KuikongReservoirCanvas from '../components/kuikong/KuikongReservoirCanvas';

// a5 - 注氮气辅助蒸汽吞吐仿真系统
import { N2HuffSimulationPhase, N2HuffInjectionMode } from '../components/n2huff/types';
import { N2HUFF_PHASES, N2HUFF_PRODUCTION_DATA } from '../components/n2huff/constants';
import N2HuffSimulationVisualizer from '../components/n2huff/N2HuffSimulationVisualizer';

// a6 - 压裂防沙技术
import { FracShaSimulationStage, FracShaSensorData, FRACSHA_STAGES_CONFIG } from '../components/fracsha/types';
import FracShaSimulationCanvas from '../components/fracsha/FracShaSimulationCanvas';
import FracShaDashboard from '../components/fracsha/FracShaDashboard';

// a7 - 压裂注汽开采模拟器
import { FracSteamSimulationStep, FRACSTEAM_STEPS } from '../components/fracsteam/types';
import FracSteamPetroVisualizer from '../components/fracsteam/FracSteamPetroVisualizer';

// a8 - 微生物降粘助排
import { MeorParticle } from '../components/meor/types';
import MeorSimulationCanvas from '../components/meor/MeorSimulationCanvas';
import MeorDashboard from '../components/meor/MeorDashboard';

// a9 - 洗井工艺
import { WellWashMode, WellWashStats } from '../components/wellwash/types';
import WellWashVisualizer from '../components/wellwash/WellWashVisualizer';

// 初始仿真状态
const INITIAL_STATE: ReservoirState = {
  temperature: 65,
  pressure: 8.5,
  oilViscosity: 50000,
  productionRate: 0,
  cumulativeOil: 0,
  cycleCount: 0
};

// TrendingUp图标组件
const TrendingUpIcon = ({ className }: { className?: string }) => (
  <svg className={className} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"></polyline>
    <polyline points="17 6 23 6 23 12"></polyline>
  </svg>
);

const HeavyOilVision: React.FC = () => {
  // 标签页状态
  const [activeTab, setActiveTab] = useState<'simulation' | 'fireflooding' | 'nitrogen' | 'waterflood' | 'pengbeng' | 'kuikong' | 'n2huff' | 'fracsha' | 'fracsteam' | 'meor' | 'wellwash'>('simulation');

  // 导航项配置
  const tabs = [
    { id: 'simulation' as const, label: '蒸汽吞吐仿真', icon: <Fuel size={14} /> },
    { id: 'fireflooding' as const, label: '火驱开发仿真', icon: <Flame size={14} /> },
    { id: 'nitrogen' as const, label: '氮气辅助蒸汽吞吐', icon: <Zap size={14} /> },
    { id: 'waterflood' as const, label: '注水开发模拟', icon: <Droplets size={14} /> },
    { id: 'kuikong' as const, label: '亏空块注水开发', icon: <Database size={14} /> },
    { id: 'n2huff' as const, label: '氮气辅助吞吐仿真', icon: <Layers size={14} /> },
    { id: 'fracsha' as const, label: '压裂防沙技术', icon: <ShieldCheck size={14} /> },
    { id: 'fracsteam' as const, label: '压裂注汽开采', icon: <Box size={14} /> },
    { id: 'meor' as const, label: '微生物降粘助排', icon: <TrendingUp size={14} /> },
    { id: 'wellwash' as const, label: '洗井工艺演示', icon: <Waves size={14} /> },
    { id: 'pengbeng' as const, label: '碰泵原理演示', icon: <Activity size={14} /> },
  ];

  // 蒸汽吞吐仿真状态
  const [phase, setPhase] = useState<SimulationPhase>(SimulationPhase.IDLE);
  const [stats, setStats] = useState<ReservoirState>(INITIAL_STATE);
  const [history, setHistory] = useState<any[]>([]);
  const [timer, setTimer] = useState(0);
  const [soakTicks, setSoakTicks] = useState(0);
  const [simulationSpeed, setSimulationSpeed] = useState(1.0);

  // 火驱仿真状态
  const [fireFloodState, setFireFloodState] = useState<FireFloodSimulationState>({
    progress: 0,
    isRunning: false,
    speed: 1,
    temperature: 30,
    oilRecovery: 0,
    airInjectionRate: 5000,
    thermalDiffusivity: 1.0,
  });
  const [fireFloodProductionData, setFireFloodProductionData] = useState<ProductionPoint[]>(INITIAL_FIRE_FLOOD_PRODUCTION_DATA);
  const [activeZoneIndex, setActiveZoneIndex] = useState(0);
  const [displayPressure, setDisplayPressure] = useState(12.55);
  const [displayPeakTemp, setDisplayPeakTemp] = useState(400);
  const fireFloodTimerRef = useRef<number | null>(null);

  // 氮气辅助蒸汽吞吐状态
  const [nitrogenPhase, setNitrogenPhase] = useState<NitrogenSimulationPhase>(NitrogenSimulationPhase.INJECTION);

  // 注水开发模拟状态
  const [waterFloodState, setWaterFloodState] = useState<WaterFloodSimulationState>({
    wells: INITIAL_WATERFLOOD_WELLS,
    currentDay: 30,
    history: INITIAL_WATERFLOOD_HISTORY,
    isSimulating: false,
    globalInjectionMultiplier: 1.0,
  });
  const [waterFloodViscosity, setWaterFloodViscosity] = useState(800);

  // 碰泵系统状态
  const [pumpState, setPumpState] = useState<PumpSimulationState>({
    isRunning: false,
    phase: PumpStrokePhase.IDLE,
    position: 0,
    speed: 1,
    strokeLength: 4.5,
    isTaggingEnabled: false,
    lastTagTime: null,
    efficiency: 100,
    scalingLevel: 0,
  });
  const [pumpDynoData, setPumpDynoData] = useState<DynamometerDataPoint[]>([]);
  const [isPumpTaggingTriggered, setIsPumpTaggingTriggered] = useState(false);
  const pumpRequestRef = useRef<number | undefined>(undefined);
  const pumpStartTimeRef = useRef<number | undefined>(undefined);

  // a4 - 亏空块注水开发状态
  const [kuikongParams, setKuikongParams] = useState<KuikongSimulationParams>({
    viscosity: 500, initialVoidage: 0.15, injectionRate: 5, porosity: 0.25, permeability: 200, waterViscosity: 1
  });
  const [kuikongState, setKuikongState] = useState<KuikongSimulationState>(KuikongSimulationState.IDLE);
  const [kuikongMetrics, setKuikongMetrics] = useState<Omit<KuikongMetricPoint, 'time'>>({
    pressure: 85, oilRecovery: 0, waterCut: 0, voidage: 15
  });
  const [kuikongHistory, setKuikongHistory] = useState<KuikongMetricPoint[]>([]);

  // a5 - 氮气辅助吞吐仿真状态
  const [n2huffPhase, setN2huffPhase] = useState<N2HuffSimulationPhase>(N2HuffSimulationPhase.INJECTION);
  const [n2huffInjectionMode, setN2huffInjectionMode] = useState<N2HuffInjectionMode>(N2HuffInjectionMode.CO_INJECTION);

  // a6 - 压裂防沙状态
  const [fracShaStage, setFracShaStage] = useState<FracShaSimulationStage>(FracShaSimulationStage.INITIAL);
  const [fracShaSensorData, setFracShaSensorData] = useState<FracShaSensorData[]>([]);
  const [fracShaTimer, setFracShaTimer] = useState(0);
  const [fracShaIsRunning, setFracShaIsRunning] = useState(false);

  // a7 - 压裂注汽开采状态
  const [fracSteamStep, setFracSteamStep] = useState<FracSteamSimulationStep>(FracSteamSimulationStep.INITIAL);
  const [fracSteamIsPlaying, setFracSteamIsPlaying] = useState(false);

  // a8 - 微生物降粘状态
  const [meorInjectionActive, setMeorInjectionActive] = useState(false);
  const [meorStats, setMeorStats] = useState({ viscosity: 100, production: 0, microbes: 0 });
  const [meorHistory, setMeorHistory] = useState<Array<{ time: number; viscosity: number; production: number }>>([]);
  const [meorTime, setMeorTime] = useState(0);
  const meorStatsRef = useRef(meorStats);

  // a9 - 洗井工艺状态
  const [wellWashMode, setWellWashMode] = useState<WellWashMode>(WellWashMode.IDLE);
  const [wellWashStats, setWellWashStats] = useState<WellWashStats>({
    pumpPressure: 0, flowRate: 0, temperature: 25, debrisLevel: 80, casingPressure: 2.1
  });

  // 火驱仿真更新函数
  const updateFireFloodSimulation = useCallback(() => {
    setFireFloodState(prev => {
      if (!prev.isRunning) return prev;
      
      const newProgress = Math.min(100, prev.progress + (0.1 * prev.speed));
      
      let newOilRate = 10;
      if (newProgress > 20 && newProgress < 85) {
        newOilRate = 10 + (newProgress - 20) * 1.5;
      } else if (newProgress >= 85) {
        newOilRate = Math.max(5, 107.5 - (newProgress - 85) * 15);
      }

      const zoneIdx = Math.floor((newProgress / 100) * FIRE_FLOOD_ZONES.length);
      if (zoneIdx !== activeZoneIndex) {
        setActiveZoneIndex(Math.min(zoneIdx, FIRE_FLOOD_ZONES.length - 1));
      }

      if (Math.floor(newProgress * 10) % 5 === 0) {
        setFireFloodProductionData(history => {
          const last = history[history.length - 1];
          const newTime = last.time + 1;
          const newCumulative = last.cumulativeOil + (newOilRate / 10);
          return [...history, { time: newTime, oilRate: newOilRate, cumulativeOil: newCumulative, temperature: 400 + newProgress * 3 }].slice(-50);
        });
      }

      const basePressure = 12.5 + (newProgress / 100) * 1.8;
      const noise = (Math.random() - 0.5) * 0.05;
      setDisplayPressure(parseFloat((basePressure + noise).toFixed(2)));
      setDisplayPeakTemp(Math.round(400 + newProgress * 3));

      return {
        ...prev,
        progress: newProgress,
        isRunning: newProgress < 100,
      };
    });
  }, [fireFloodState.speed, activeZoneIndex]);

  useEffect(() => {
    if (fireFloodState.isRunning) {
      fireFloodTimerRef.current = window.setInterval(updateFireFloodSimulation, 50);
    } else {
      if (fireFloodTimerRef.current) clearInterval(fireFloodTimerRef.current);
    }
    return () => { if (fireFloodTimerRef.current) clearInterval(fireFloodTimerRef.current); };
  }, [fireFloodState.isRunning, updateFireFloodSimulation]);

  const handleFireFloodToggle = () => setFireFloodState(s => ({ ...s, isRunning: !s.isRunning }));
  const handleFireFloodReset = () => {
    setFireFloodState({
      progress: 0,
      isRunning: false,
      speed: 1,
      temperature: 30,
      oilRecovery: 0,
      airInjectionRate: 5000,
      thermalDiffusivity: 1.0,
    });
    setFireFloodProductionData(INITIAL_FIRE_FLOOD_PRODUCTION_DATA);
    setActiveZoneIndex(0);
    setDisplayPressure(12.55);
    setDisplayPeakTemp(400);
  };

  // 仿真计算函数
  const calculateViscosity = (temp: number) => {
    const v = 50000 * Math.exp(-0.035 * (temp - 65));
    return Math.max(v, 15);
  };

  const updateSimulation = useCallback(() => {
    setStats(prev => {
      let next = { ...prev };
      const cycleEfficiency = Math.max(1 - (prev.cycleCount * 0.05), 0.6);
      const depletionFactor = 1 + (prev.cumulativeOil / 1000);

      switch (phase) {
        case SimulationPhase.INJECTION:
          next.temperature = Math.min(next.temperature + (5 * cycleEfficiency), 320);
          next.pressure = Math.min(next.pressure + (0.3 * cycleEfficiency), 18 - (prev.cycleCount * 0.5));
          break;
        case SimulationPhase.SOAKING:
          next.temperature = Math.max(next.temperature - 0.5, 250); 
          next.pressure = Math.max(next.pressure - 0.05, 10);
          setSoakTicks(s => s + 1);
          break;
        case SimulationPhase.PRODUCTION:
          next.temperature = Math.max(next.temperature - 0.8, 65);
          next.pressure = Math.max(next.pressure - (0.12 * depletionFactor), 4.5);
          const prodPower = (220000 / next.oilViscosity) * (next.pressure / 8) * cycleEfficiency;
          next.productionRate = Math.max(prodPower, 0);
          next.cumulativeOil += next.productionRate / 24;
          break;
        default:
          next.productionRate = 0;
      }

      next.oilViscosity = calculateViscosity(next.temperature);
      return next;
    });

    setTimer(t => t + 1);
  }, [phase]);

  const currentProgress = useMemo(() => {
    switch (phase) {
      case SimulationPhase.INJECTION:
        const tRange = 320 - 65;
        const tCurrent = Math.max(stats.temperature - 65, 0);
        return Math.min(Math.round((tCurrent / tRange) * 100), 100);
      case SimulationPhase.SOAKING:
        return Math.min(Math.round((soakTicks / 60) * 100), 100);
      case SimulationPhase.PRODUCTION:
        const pRange = 12 - 5;
        const pCurrent = Math.max(stats.pressure - 5, 0);
        return Math.min(Math.round((1 - pCurrent / pRange) * 100), 100);
      default:
        return 0;
    }
  }, [phase, stats.temperature, stats.pressure, soakTicks]);

  useEffect(() => {
    if (activeTab !== 'simulation') return;
    const baseInterval = 500;
    const intervalTime = baseInterval / simulationSpeed;
    const interval = setInterval(() => {
      updateSimulation();
    }, intervalTime);
    return () => clearInterval(interval);
  }, [updateSimulation, simulationSpeed, activeTab]);

  useEffect(() => {
    if (activeTab === 'simulation') {
      setHistory(prev => [...prev, { ...stats, time: timer }].slice(-100));
    }
  }, [stats, timer, activeTab]);

  const handlePhaseChange = (newPhase: SimulationPhase) => {
    if (newPhase === SimulationPhase.INJECTION && (phase === SimulationPhase.IDLE || phase === SimulationPhase.PRODUCTION)) {
      setStats(prev => ({ ...prev, cycleCount: prev.cycleCount + 1 }));
    }
    if (newPhase === SimulationPhase.SOAKING) {
      setSoakTicks(0);
    }
    setPhase(newPhase);
  };

  const resetAll = () => {
    setPhase(SimulationPhase.IDLE);
    setStats(INITIAL_STATE);
    setHistory([]);
    setTimer(0);
    setSoakTicks(0);
    setSimulationSpeed(1.0);
  };

  // 注水开发模拟逻辑
  const runWaterFloodSimulationStep = useCallback(() => {
    setWaterFloodState(prev => {
      const last = prev.history[prev.history.length - 1];
      const newDay = prev.currentDay + 1;
      
      const injectionTotal = prev.wells.reduce((sum, w) => sum + (w.type === 'INJECTOR' ? w.rate : 0), 0) * prev.globalInjectionMultiplier;
      const productionTotal = prev.wells.reduce((sum, w) => sum + (w.type === 'PRODUCER' ? w.rate : 0), 0);
      const vrr = injectionTotal / (productionTotal || 1);
      
      const fingerEffect = (waterFloodViscosity / 200) * 0.08;
      const waterCutRise = (0.04 + fingerEffect) * prev.globalInjectionMultiplier;
      const newWaterCut = Math.min(99.5, last.waterCut + waterCutRise);
      
      const oilDecline = 0.01 + (waterFloodViscosity / 15000);
      const newOilRate = Math.max(2, last.oilRate * (1 - oilDecline));
      
      const newWaterRate = (newOilRate / (1 - newWaterCut/100)) - newOilRate;
      const newPressure = Math.max(10, last.reservoirPressure + (vrr - 1.15) * 0.1);

      const newData: WaterFloodProductionData = {
        time: newDay,
        oilRate: newOilRate,
        waterRate: newWaterRate,
        injectionRate: injectionTotal,
        reservoirPressure: newPressure,
        waterCut: newWaterCut
      };

      return {
        ...prev,
        currentDay: newDay,
        history: [...prev.history, newData].slice(-100),
      };
    });
  }, [waterFloodViscosity]);

  useEffect(() => {
    let interval: number;
    if (waterFloodState.isSimulating) {
      interval = window.setInterval(runWaterFloodSimulationStep, 200);
    }
    return () => clearInterval(interval);
  }, [waterFloodState.isSimulating, runWaterFloodSimulationStep]);

  const waterFloodCurrentFingeringIndex = Math.min(100, (waterFloodViscosity / 2000) * 40 + (waterFloodState.history[waterFloodState.history.length-1].waterCut * 0.6));

  // 碰泵系统逻辑
  const generatePumpDynoData = useCallback(() => {
    const points: DynamometerDataPoint[] = [];
    const eff = pumpState.efficiency / 100;
    
    for (let i = 0; i <= 50; i++) {
      const displacement = i * 2;
      let load = 75 * eff + (Math.random() * 1.5); 
      if (i < 5) load = 40 + i * 7; 
      points.push({ displacement, load });
    }
    
    for (let i = 50; i >= 0; i--) {
      const displacement = i * 2;
      let load = 30 * eff + (Math.random() * 1.5);
      
      if (pumpState.isTaggingEnabled && i === 0) {
        load = 120;
      } else if (i > 45) {
        load = 60 - (50 - i) * 6; 
      }
      
      points.push({ displacement, load });
    }
    setPumpDynoData(points);
  }, [pumpState.isTaggingEnabled, pumpState.efficiency]);

  useEffect(() => {
    generatePumpDynoData();
  }, [generatePumpDynoData]);

  useEffect(() => {
    if (!pumpState.isRunning) return;

    const interval = setInterval(() => {
      setPumpState(prev => {
        if (prev.isTaggingEnabled) {
          return {
            ...prev,
            scalingLevel: Math.max(0, prev.scalingLevel - 2.5),
            efficiency: Math.min(100, prev.efficiency + 0.5)
          };
        } else {
          return {
            ...prev,
            scalingLevel: Math.min(100, prev.scalingLevel + 0.2),
            efficiency: Math.max(50, prev.efficiency - 0.08)
          };
        }
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [pumpState.isRunning, pumpState.isTaggingEnabled]);

  const animatePump = useCallback((time: number) => {
    if (!pumpStartTimeRef.current) pumpStartTimeRef.current = time;
    const elapsed = time - pumpStartTimeRef.current;
    
    const cycleDuration = 4000 / pumpState.speed;
    const progress = (elapsed % cycleDuration) / cycleDuration;
    
    let currentPhase: PumpStrokePhase;
    let normalizedPos: number;

    if (progress < 0.5) {
      currentPhase = PumpStrokePhase.UPSTROKE;
      normalizedPos = progress * 2;
    } else {
      currentPhase = PumpStrokePhase.DOWNSTROKE;
      normalizedPos = (progress - 0.5) * 2;
    }

    const isAtBottom = currentPhase === PumpStrokePhase.DOWNSTROKE && normalizedPos > 0.97;
    if (pumpState.isTaggingEnabled && isAtBottom && !isPumpTaggingTriggered) {
      setIsPumpTaggingTriggered(true);
      setTimeout(() => setIsPumpTaggingTriggered(false), 150);
    }

    setPumpState(prev => ({
      ...prev,
      phase: currentPhase,
      position: normalizedPos
    }));

    pumpRequestRef.current = requestAnimationFrame(animatePump);
  }, [pumpState.speed, pumpState.isTaggingEnabled, isPumpTaggingTriggered]);

  useEffect(() => {
    if (pumpState.isRunning) {
      pumpRequestRef.current = requestAnimationFrame(animatePump);
    } else {
      if (pumpRequestRef.current) cancelAnimationFrame(pumpRequestRef.current);
    }
    return () => {
      if (pumpRequestRef.current) cancelAnimationFrame(pumpRequestRef.current);
    };
  }, [pumpState.isRunning, animatePump]);

  const togglePumpSimulation = () => {
    setPumpState(prev => ({ 
      ...prev, 
      isRunning: !prev.isRunning,
      phase: !prev.isRunning ? PumpStrokePhase.UPSTROKE : PumpStrokePhase.IDLE
    }));
  };

  const resetPumpSystem = () => {
    if (pumpRequestRef.current) cancelAnimationFrame(pumpRequestRef.current);
    pumpStartTimeRef.current = undefined;
    setPumpState({
      isRunning: false,
      phase: PumpStrokePhase.IDLE,
      position: 0,
      speed: 1,
      strokeLength: 4.5,
      isTaggingEnabled: false,
      lastTagTime: null,
      efficiency: 100,
      scalingLevel: 0,
    });
    setIsPumpTaggingTriggered(false);
  };

  const getCurrentPumpLoad = () => {
    const idx = pumpState.phase === PumpStrokePhase.UPSTROKE 
      ? Math.floor(pumpState.position * 50) 
      : 100 - Math.floor(pumpState.position * 50);
    return pumpDynoData[idx]?.load || 0;
  };

  return (
    <div className="flex flex-col md:flex-row gap-6">
      {/* 左侧边栏导航 */}
      <div className="w-full md:w-56 flex-shrink-0">
        <div className="bg-white rounded shadow-sm border border-gray-200 overflow-hidden">
          <div className="bg-red-800 text-white font-bold p-4 text-center text-lg">
            稠油视界
          </div>
          <div className="flex flex-col p-2 space-y-1 bg-gray-50 min-h-[200px]">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center justify-between w-full text-left px-4 py-3 text-sm font-medium transition-all rounded
                  ${activeTab === tab.id 
                    ? 'bg-red-700 text-white shadow-md' 
                    : 'text-gray-700 hover:bg-white hover:shadow-sm'
                  }
                `}
              >
                <span className="flex items-center gap-2">
                  {tab.icon}
                  {tab.label}
                </span>
                {activeTab === tab.id && <ChevronRight size={16} />}
              </button>
            ))}
          </div>
          
          {/* 简介区域 */}
          <div className="p-4 border-t border-gray-200 bg-white">
            <div className="flex items-center gap-2 mb-2">
              <Eye size={16} className="text-red-700" />
              <span className="font-bold text-gray-800 text-sm">平台简介</span>
            </div>
            <p className="text-xs text-gray-500 leading-relaxed">
              稠油视界是稠油开发技术仿真演示平台，提供蒸汽吞吐、火驱开发、氮气辅助、注水开发和碰泵原理等多种技术的可视化演示。
            </p>
          </div>
        </div>
      </div>

      {/* 右侧主内容区 */}
      <div className="flex-grow">
        {/* 标题栏 */}
        <div className="bg-white p-4 mb-4 border-l-4 border-yellow-500 shadow-sm rounded-sm flex justify-between items-center">
          <h2 className="text-xl font-bold text-gray-800">{tabs.find(t => t.id === activeTab)?.label}</h2>
          <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">技术演示版</span>
        </div>

        {/* 蒸汽吞吐仿真板块 */}
        {activeTab === 'simulation' && (
          <div className="bg-white rounded-sm shadow border space-y-6">
          {/* 仿真头部信息 */}
          <div className="flex items-center justify-between bg-gradient-to-r from-red-800 to-red-700 text-white p-4 rounded-t-sm border-b-4 border-yellow-500">
            <div className="flex items-center space-x-4">
              <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                <Fuel size={20} className="text-yellow-400" />
              </div>
              <div>
                <h2 className="text-xl font-bold tracking-tight">稠油蒸汽吞吐仿真系统</h2>
                <div className="flex items-center text-[10px] opacity-80 space-x-2">
                   <ShieldCheck size={12} />
                   <span>多轮次衰减分析模式 | 技术演示版</span>
                </div>
              </div>
            </div>
            
            <div className="hidden md:flex items-center space-x-6">
              <div className="flex flex-col items-end">
                 <span className="text-[10px] uppercase opacity-70">当前轮次</span>
                 <span className="text-sm font-bold text-yellow-400">第 {stats.cycleCount} 轮 | 状态正常</span>
              </div>
              <div className="h-8 w-[1px] bg-white/20"></div>
              <div className="bg-white/10 px-3 py-1 rounded border border-white/20">
                 <span className="text-xs font-mono">速度: {simulationSpeed.toFixed(1)}x</span>
              </div>
            </div>
          </div>

          <div className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-8 space-y-5">
              <ReservoirVisual phase={phase} temp={stats.temperature} pressure={stats.pressure} />
              
              <div className="space-y-3">
                 <h3 className="flex items-center space-x-2 text-base font-bold text-gray-800 border-l-4 border-red-700 pl-3">
                   <BookOpen size={18} className="text-red-700" />
                   <span>生产运行参数实时监测</span>
                 </h3>
                 <StatsPanel state={stats} phase={phase} />
              </div>

              {/* 多轮次生产动态分析图 */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold flex items-center space-x-2 text-gray-800 border-l-4 border-red-700 pl-3">
                    <TrendingUpIcon className="text-red-700" />
                    <span>多轮次生产动态分析图</span>
                  </h3>
                  <div className="flex items-center space-x-3 text-[10px] font-bold text-gray-500">
                     <span className="flex items-center gap-1"><div className="w-2 h-2 bg-red-600 rounded-full"></div> 温度</span>
                     <span className="flex items-center gap-1"><div className="w-2 h-2 bg-yellow-500 rounded-full"></div> 压力</span>
                     <span className="flex items-center gap-1"><div className="w-2 h-2 bg-blue-500 rounded-full"></div> 累产</span>
                  </div>
                </div>
                <Charts data={history} />
              </div>
            </div>

            <div className="lg:col-span-4 space-y-6">
              <div className="space-y-4">
                 <h3 className="flex items-center space-x-2 text-lg font-bold text-gray-800 border-l-4 border-yellow-500 pl-3">
                   <LayoutDashboard size={20} className="text-yellow-600" />
                   <span>吞吐控制台</span>
                 </h3>
                 <ControlPanel 
                    phase={phase} 
                    progress={currentProgress}
                    simulationSpeed={simulationSpeed}
                    onPhaseChange={handlePhaseChange} 
                    onSpeedChange={setSimulationSpeed}
                    onReset={resetAll} 
                 />
                 <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg text-xs text-gray-600 leading-relaxed">
                    <p className="font-bold mb-2 text-red-700 flex items-center gap-1">
                      <Info size={14} /> 多轮次开发提示
                    </p>
                    <ul className="space-y-1.5 list-disc pl-4">
                      <li>随着吞吐轮次增加，<strong>地层能量衰减</strong>加速，注汽周期需适当延长。</li>
                      <li><strong>油汽比 (OSR)</strong> 会随轮次增加而下降，属于热采后期正常物理现象。</li>
                      <li>观察历史曲线中的<strong>锯齿状压力波</strong>，波峰高度反映了地层吞吐能力。</li>
                    </ul>
                 </div>
              </div>

            </div>
          </div>

          {/* 工艺阶段技术标准 - 放在最下面 */}
          <div className="px-6 pb-6">
            <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
              <h3 className="text-sm font-bold text-gray-800 flex items-center space-x-2 mb-3">
                <Fuel className="text-red-700" size={16} />
                <span>工艺阶段技术标准</span>
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded bg-white border border-gray-200">
                  <p className="text-yellow-600 font-bold mb-1">注汽强度 (Injection Intensity)</p>
                  <p className="text-gray-600">推荐注汽压力：15-18 MPa。过高压力可能导致盖层损坏。</p>
                </div>
                <div className="p-3 rounded bg-white border border-gray-200">
                  <p className="text-red-700 font-bold mb-1">产油效率 (OSR)</p>
                  <p className="text-gray-600">第一轮产油效率最高。后期需关注含水率上升带来的成本压力。</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 火驱开发仿真板块 */}
      {activeTab === 'fireflooding' && (
        <div className="bg-white rounded-sm shadow border">
          {/* 火驱仿真头部 */}
          <header className="border-b-4 border-yellow-500 bg-gradient-to-r from-red-800 to-red-700 rounded-t-sm">
            <div className="px-6 h-20 flex items-center justify-between">
              <div className="flex items-center gap-6">
                <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
                  <Flame className="text-yellow-400" size={24} />
                </div>
                <div>
                  <h2 className="text-2xl font-bold tracking-tight text-white">火驱油藏物理仿真平台</h2>
                  <p className="text-[11px] text-white/80 font-medium">火烧油层技术演示 | 多区带流体分布模拟</p>
                </div>
              </div>
              
              <div className="hidden lg:flex items-center gap-8">
                <div className="flex flex-col items-end border-r border-white/20 pr-6">
                  <div className="flex items-center gap-1.5 text-white/70">
                    <Gauge size={14} />
                    <span className="text-[10px] font-bold uppercase">注气压力 (MPa)</span>
                  </div>
                  <span className="text-lg font-mono text-white min-w-[70px] text-right">
                    {fireFloodState.isRunning ? displayPressure.toFixed(2) : (fireFloodState.progress > 0 ? displayPressure.toFixed(2) : '12.55')}
                  </span>
                </div>
                <div className="flex flex-col items-end border-r border-white/20 pr-6">
                  <div className="flex items-center gap-1.5 text-white/70">
                    <Thermometer size={14} />
                    <span className="text-[10px] font-bold uppercase">前缘最高温</span>
                  </div>
                  <span className="text-lg font-mono text-white min-w-[70px] text-right">
                    {fireFloodState.isRunning ? `${displayPeakTemp}.0` : (fireFloodState.progress > 0 ? `${displayPeakTemp}.0` : '400.0')}°C
                  </span>
                </div>
                <div className="flex flex-col items-end">
                  <div className="flex items-center gap-1.5 text-white/70">
                    <ShieldCheck size={14} />
                    <span className="text-[10px] font-bold uppercase">工况安全等级</span>
                  </div>
                  <span className="text-lg font-bold text-yellow-400">甲级安全</span>
                </div>
              </div>
            </div>
          </header>

          <main className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-9 space-y-6">
              <div className="flex items-center justify-between border-b border-gray-200 pb-4">
                <h3 className="text-xl font-bold flex items-center gap-3 text-gray-800">
                  <Database size={22} className="text-red-700" />
                  储层多相流动态模拟
                </h3>
                <div className="flex items-center gap-2 bg-green-50 border border-green-200 px-3 py-1.5 rounded text-xs font-bold text-green-700">
                  <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                  实时计算引擎在线
                </div>
              </div>

              <div className="space-y-6">
                <FireFloodReservoirAnimation progress={fireFloodState.progress} thermalDiffusivity={fireFloodState.thermalDiffusivity} />
                <FireFloodTemperatureProfile progress={fireFloodState.progress} thermalDiffusivity={fireFloodState.thermalDiffusivity} />
              </div>

              <FireFloodProductionChart data={fireFloodProductionData} />

              <section className="space-y-4 pt-4 border-t border-gray-200">
                <div className="flex items-center gap-3 text-gray-800 mb-2">
                  <div className="w-1 h-5 bg-red-700" />
                  <h3 className="text-base font-bold">地层物理化学分区技术解析</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                  {FIRE_FLOOD_ZONES.map((zone, idx) => (
                    <FireFloodZoneCard 
                      key={zone.id} 
                      zone={zone} 
                      isActive={idx === activeZoneIndex && fireFloodState.progress > 0} 
                    />
                  ))}
                </div>
              </section>
            </div>

            <div className="lg:col-span-3 space-y-6">
              <FireFloodControlPanel 
                state={fireFloodState} 
                onToggle={handleFireFloodToggle} 
                onReset={handleFireFloodReset} 
                onSetSpeed={(s) => setFireFloodState(prev => ({ ...prev, speed: s }))}
                onSetDiffusivity={(d) => setFireFloodState(prev => ({ ...prev, thermalDiffusivity: d }))}
              />

              <div className="bg-gray-50 p-5 rounded-lg border-l-4 border-red-700 space-y-6">
                <div className="flex items-center justify-between border-b border-gray-200 pb-3">
                  <h3 className="font-bold text-gray-800 text-base">生产关键指标 (KPI)</h3>
                  <Activity size={18} className="text-red-700" />
                </div>

                <div className="space-y-5">
                  <div>
                    <p className="text-gray-500 text-xs font-bold uppercase tracking-widest mb-1">当前累计采油量</p>
                    <div className="flex items-baseline gap-2">
                      <span className="text-3xl font-black font-mono text-red-700">{(fireFloodProductionData[fireFloodProductionData.length-1].cumulativeOil).toFixed(2)}</span>
                      <span className="text-xs text-gray-500 font-bold">10⁴ m³</span>
                    </div>
                  </div>

                  <div>
                    <p className="text-gray-500 text-xs font-bold uppercase tracking-widest mb-1">注采比 (I/P Ratio)</p>
                    <div className="flex items-baseline gap-2">
                      <span className="text-2xl font-bold font-mono text-gray-800">1.24</span>
                      <span className="text-xs text-gray-500 font-bold">m³/m³</span>
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between items-end mb-2">
                      <p className="text-gray-500 text-xs font-bold uppercase">预测采收率</p>
                      <span className="text-xl font-bold font-mono text-red-700">45.8%</span>
                    </div>
                    <div className="h-2.5 w-full bg-gray-200 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-gradient-to-r from-red-700 to-yellow-500 transition-all duration-1000" 
                        style={{ width: '45.8%' }} 
                      />
                    </div>
                  </div>
                </div>

                <div className="p-3 bg-white border border-gray-200 rounded-lg">
                  <p className="text-xs text-gray-600 leading-relaxed">
                    当前燃烧状态评价：<span className="text-green-600 font-bold">稳定</span>。前缘波及效率符合预期，建议维持注气强度。
                  </p>
                </div>
              </div>
            </div>
          </main>
        </div>
      )}

      {/* 氮气辅助蒸汽吞吐模拟系统 */}
      {activeTab === 'nitrogen' && (
        <div className="bg-white rounded-sm shadow border">
          {/* 头部 */}
          <header className="border-b-4 border-yellow-500 bg-gradient-to-r from-red-800 to-red-700 rounded-t-sm">
            <div className="px-6 h-20 flex items-center justify-between">
              <div className="flex items-center gap-6">
                <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
                  <Zap className="text-yellow-400" size={24} />
                </div>
                <div>
                  <h2 className="text-2xl font-bold tracking-tight text-white">氮气辅助蒸汽吞吐仿真平台</h2>
                  <p className="text-[11px] text-white/80 font-medium">Nitrogen-Assisted Steam Huff and Puff</p>
                </div>
              </div>
              <div className="hidden lg:flex items-center gap-4">
                <div className="flex items-center gap-2 px-3 py-1.5 bg-white/10 rounded border border-white/20">
                  <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
                  <span className="text-xs text-white font-bold">NODES: ACTIVE</span>
                </div>
              </div>
            </div>
          </header>

          <main className="p-6 space-y-6">
            {/* 可视化与信息 */}
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
              {/* 视觉化 */}
              <div className="xl:col-span-8">
                <NitrogenSimulationCanvas phase={nitrogenPhase} />
                <div className="flex gap-4 mt-3 bg-gray-50 p-2 rounded-lg border border-gray-200 text-[10px] text-gray-600 font-bold">
                  <div className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-red-600"></span> 蒸汽</div>
                  <div className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-blue-500"></span> 氮气</div>
                  <div className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-gray-800"></span> 原油</div>
                </div>
              </div>

              {/* 阶段描述卡片 */}
              <div className="xl:col-span-4 h-full">
                <div className="h-full flex flex-col p-6 rounded-lg border-2 border-gray-200 bg-gray-50 shadow">
                  <div className="flex items-center gap-3 mb-4">
                    <div className={`px-3 py-1 rounded text-[10px] font-black uppercase tracking-widest ${
                      nitrogenPhase === NitrogenSimulationPhase.INJECTION ? 'bg-blue-100 text-blue-600' :
                      nitrogenPhase === NitrogenSimulationPhase.SOAKING ? 'bg-amber-100 text-amber-600' :
                      'bg-green-100 text-green-600'
                    }`}>
                      Phase {nitrogenPhase === NitrogenSimulationPhase.INJECTION ? '01' : nitrogenPhase === NitrogenSimulationPhase.SOAKING ? '02' : '03'}
                    </div>
                    <h3 className="text-xl font-black text-gray-800">
                      {nitrogenPhase === NitrogenSimulationPhase.INJECTION ? '注气期' : nitrogenPhase === NitrogenSimulationPhase.SOAKING ? '焖井期' : '回采期'}
                    </h3>
                  </div>
                  <p className="text-gray-600 text-sm leading-relaxed mb-6 flex-1">
                    {nitrogenPhase === NitrogenSimulationPhase.INJECTION 
                      ? '同时或交替注入高温蒸汽与高纯度氮气。蒸汽负责加热降低粘度，氮气负责增加驱动力并进入孔隙。'
                      : nitrogenPhase === NitrogenSimulationPhase.SOAKING 
                      ? '关井使蒸汽充分换热。氮气向地层顶部超覆形成绝热层，减少热量向顶板岩层的散失。'
                      : '稀油在氮气膨胀力和地层压力作用下流向井筒。氮气具有助排作用，提高举升效率。'
                    }
                  </p>
                  <div className="space-y-4 pt-4 border-t border-gray-200">
                    <h4 className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">关键参数监测</h4>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-white p-3 rounded-lg border border-gray-200">
                        <div className="text-[10px] text-gray-500 mb-1">地层压力</div>
                        <div className="text-xl font-mono font-bold text-blue-600">12.5 <span className="text-xs">MPa</span></div>
                      </div>
                      <div className="bg-white p-3 rounded-lg border border-gray-200">
                        <div className="text-[10px] text-gray-500 mb-1">井底温度</div>
                        <div className="text-xl font-mono font-bold text-red-600">280 <span className="text-xs">℃</span></div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* 阶段切换控制 */}
            <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
              <h4 className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-3">运行阶段切换</h4>
              <div className="grid grid-cols-3 gap-3">
                {Object.values(NitrogenSimulationPhase).map(p => (
                  <button
                    key={p}
                    onClick={() => setNitrogenPhase(p)}
                    className={`flex items-center justify-center px-4 py-3 rounded-lg border transition-all text-sm font-bold ${
                      nitrogenPhase === p
                        ? 'bg-red-700 border-red-700 text-white shadow'
                        : 'bg-white border-gray-200 text-gray-600 hover:border-red-300 hover:bg-red-50'
                    }`}
                  >
                    {p === 'INJECTION' ? '注气阶段' : p === 'SOAKING' ? '焖井阶段' : '生产阶段'}
                  </button>
                ))}
              </div>
            </div>

            {/* 核心机理显示 */}
            <section className="space-y-4">
              <h2 className="text-lg font-bold text-gray-800 flex items-center gap-3">
                <span className="w-1 h-6 bg-red-700 rounded-full"></span>
                核心物理化学机理分析
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {NITROGEN_MECHANISMS.map((m, i) => (
                  <div key={i} className="bg-white p-5 rounded-lg border border-gray-200 hover:border-red-300 hover:shadow transition-all">
                    <div className="text-3xl mb-3">{m.icon}</div>
                    <h4 className="text-base text-gray-800 font-bold mb-2">{m.title}</h4>
                    <p className="text-gray-500 text-sm leading-relaxed">{m.description}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* 效能对比表格 */}
            <section className="bg-gray-50 rounded-lg border border-gray-200 p-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                <div>
                  <h2 className="text-lg font-bold text-gray-800 mb-1">对比分析: 氮气辅助效能</h2>
                  <p className="text-gray-500 text-sm">基于数模分析与现场试验对比数据</p>
                </div>
                <div className="flex gap-2">
                  <div className="px-4 py-2 bg-white border border-gray-200 rounded-lg text-xs font-bold text-blue-600">优化率 +34%</div>
                  <div className="px-4 py-2 bg-white border border-gray-200 rounded-lg text-xs font-bold text-green-600">减碳 -12%</div>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="text-gray-500 border-b border-gray-200">
                    <tr>
                      <th className="pb-4 font-bold uppercase tracking-widest text-[10px]">性能指标</th>
                      <th className="pb-4 px-6 font-bold uppercase tracking-widest text-[10px]">传统蒸汽吞吐</th>
                      <th className="pb-4 px-6 font-bold uppercase tracking-widest text-[10px] text-blue-600">NASHP 氮气辅助</th>
                      <th className="pb-4 text-right font-bold uppercase tracking-widest text-[10px]">增量收益</th>
                    </tr>
                  </thead>
                  <tbody className="text-gray-700 divide-y divide-gray-100">
                    <tr className="hover:bg-white transition-colors">
                      <td className="py-4 font-medium">阶段油汽比 (OSR)</td>
                      <td className="py-4 px-6">0.12</td>
                      <td className="py-4 px-6 text-blue-600 font-bold">0.18</td>
                      <td className="py-4 text-right text-green-600">+50%</td>
                    </tr>
                    <tr className="hover:bg-white transition-colors">
                      <td className="py-4 font-medium">地层热损失率</td>
                      <td className="py-4 px-6">~55%</td>
                      <td className="py-4 px-6 text-blue-600 font-bold">~38%</td>
                      <td className="py-4 text-right text-green-600">-17%</td>
                    </tr>
                    <tr className="hover:bg-white transition-colors">
                      <td className="py-4 font-medium">最终采收率 (EUR)</td>
                      <td className="py-4 px-6">28%</td>
                      <td className="py-4 px-6 text-blue-600 font-bold">39%</td>
                      <td className="py-4 text-right text-green-600">+11%</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>
          </main>
        </div>
      )}

      {/* 稠油注水开发模拟系统 */}
      {activeTab === 'waterflood' && (
        <div className="bg-white rounded-sm shadow border">
          {/* 头部 */}
          <header className="border-b-4 border-yellow-500 bg-gradient-to-r from-red-800 to-red-700 rounded-t-sm">
            <div className="px-6 h-20 flex items-center justify-between">
              <div className="flex items-center gap-6">
                <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
                  <Droplets className="text-yellow-400" size={24} />
                </div>
                <div>
                  <h2 className="text-2xl font-bold tracking-tight text-white">稠油注水·粘性指进演化模拟系统</h2>
                  <p className="text-[11px] text-white/80 font-medium">Viscous Fingering Analysis</p>
                </div>
              </div>
              <div className="hidden lg:flex items-center gap-6">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-white/70 uppercase font-bold tracking-widest">指进发育指数:</span>
                  <div className="w-32 h-2 bg-white/20 rounded-full overflow-hidden border border-white/30">
                    <div className="h-full bg-gradient-to-r from-blue-400 to-amber-400 transition-all duration-300" style={{ width: `${waterFloodCurrentFingeringIndex}%` }}></div>
                  </div>
                  <span className="text-xs font-mono text-white w-8">{waterFloodCurrentFingeringIndex.toFixed(0)}%</span>
                </div>
              </div>
            </div>
          </header>

          <div className="p-6 grid grid-cols-12 gap-6">
            {/* 左侧：油藏地图 */}
            <section className="col-span-12 lg:col-span-7 space-y-4">
              <div className="bg-gray-50 rounded-lg border border-gray-200 overflow-hidden">
                <div className="p-4 border-b border-gray-200 flex items-center justify-between bg-white">
                  <div className="flex items-center gap-2">
                    <Waves className="w-4 h-4 text-blue-600" />
                    <h2 className="text-xs font-bold text-gray-600 uppercase tracking-widest">粘性指进动态追踪</h2>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-3 px-3 py-1 bg-gray-50 rounded-lg border border-gray-200">
                      <span className="text-[10px] text-gray-500">原油粘度 (mPa·s):</span>
                      <input 
                        type="range" min="100" max="5000" step="100" 
                        value={waterFloodViscosity}
                        onChange={(e) => setWaterFloodViscosity(parseInt(e.target.value))}
                        className="w-24 h-1 bg-gray-300 rounded-lg appearance-none cursor-pointer accent-red-700"
                      />
                      <span className="text-xs font-mono text-red-700 w-10">{waterFloodViscosity}</span>
                    </div>
                    <button 
                      onClick={() => setWaterFloodState(s => ({...s, isSimulating: !s.isSimulating}))}
                      className={`flex items-center gap-2 px-5 py-1.5 rounded-full text-xs font-bold transition-all ${waterFloodState.isSimulating ? 'bg-red-100 text-red-700 border border-red-300' : 'bg-red-700 text-white shadow'}`}
                    >
                      {waterFloodState.isSimulating ? <><Pause className="w-3 h-3" /> 停止演化</> : <><Play className="w-3 h-3" /> 开始演化</>}
                    </button>
                    <button onClick={() => setWaterFloodState(s => ({...s, currentDay: 30, history: INITIAL_WATERFLOOD_HISTORY, isSimulating: false}))} className="p-2 hover:bg-gray-100 rounded-lg text-gray-500">
                      <RotateCcw className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <div className="h-[400px] p-4">
                  <WaterFloodReservoirMap 
                    wells={waterFloodState.wells} 
                    currentDay={waterFloodState.currentDay} 
                    injectionMultiplier={waterFloodState.globalInjectionMultiplier}
                    viscosity={waterFloodViscosity}
                  />
                </div>
              </div>
            </section>

            {/* 右侧：生产指标与图表 */}
            <section className="col-span-12 lg:col-span-5 space-y-4 overflow-auto max-h-[700px]">
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                  <p className="text-[10px] text-gray-500 uppercase font-bold mb-1">当前生产天数</p>
                  <p className="text-2xl font-mono font-bold text-gray-800">{waterFloodState.currentDay} <span className="text-sm font-normal text-gray-500">Day</span></p>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                  <p className="text-[10px] text-red-700 uppercase font-bold mb-1">流度比 (M)</p>
                  <p className="text-2xl font-mono font-bold text-red-700">{(waterFloodViscosity / 50).toFixed(1)}</p>
                </div>
              </div>
              
              <WaterFloodDashboard data={waterFloodState.history} />
              
              {/* 指进演化阶段分析卡片 */}
              <div className="p-5 bg-gray-50 rounded-lg border border-gray-200">
                <h3 className="text-xs font-bold text-gray-700 mb-4 flex items-center gap-2">
                  <Info className="w-4 h-4 text-red-700" />
                  指进发育阶段评估
                </h3>
                <div className="space-y-3">
                  <div className={`p-3 rounded-lg border ${waterFloodCurrentFingeringIndex < 30 ? 'bg-green-50 border-green-200' : 'bg-gray-100 border-gray-200 opacity-50'}`}>
                    <h4 className="text-xs font-bold text-green-600">1. 均匀推进期</h4>
                    <p className="text-[10px] text-gray-500 mt-1">注入水受毛管力控制，前缘相对平整。含水上升缓慢。</p>
                  </div>
                  <div className={`p-3 rounded-lg border ${waterFloodCurrentFingeringIndex >= 30 && waterFloodCurrentFingeringIndex < 70 ? 'bg-amber-50 border-amber-200' : 'bg-gray-100 border-gray-200 opacity-50'}`}>
                    <h4 className="text-xs font-bold text-amber-600">2. 指进形成期</h4>
                    <p className="text-[10px] text-gray-500 mt-1">流度比失调导致扰动放大，水相开始沿高渗或优势通道突破。</p>
                  </div>
                  <div className={`p-3 rounded-lg border ${waterFloodCurrentFingeringIndex >= 70 ? 'bg-red-50 border-red-200' : 'bg-gray-100 border-gray-200 opacity-50'}`}>
                    <h4 className="text-xs font-bold text-red-600">3. 恶性突破期</h4>
                    <p className="text-[10px] text-gray-500 mt-1">大孔道形成，注水沿指进流道无效循环。含水陡增，产油锐减。</p>
                  </div>
                </div>
              </div>
            </section>
          </div>
        </div>
      )}

      {/* 碰泵原理演示系统 */}
      {activeTab === 'pengbeng' && (
        <div className="bg-white rounded-sm shadow border space-y-6">
          {/* 头部 - 与蒸汽吞吐仿真一致 */}
          <div className="flex items-center justify-between bg-gradient-to-r from-red-800 to-red-700 text-white p-4 rounded-t-sm border-b-4 border-yellow-500">
            <div className="flex items-center space-x-4">
              <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                <Activity size={20} className="text-yellow-400" />
              </div>
              <div>
                <h2 className="text-xl font-bold tracking-tight">抽油泵碰泵原理演示系统</h2>
                <div className="flex items-center text-[10px] opacity-80 space-x-2">
                  <ShieldCheck size={12} />
                  <span>机械防垢清洗工艺 | 技术演示版</span>
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <div className="hidden md:flex items-center space-x-6 mr-4">
                <div className="flex flex-col items-end">
                  <span className="text-[10px] uppercase opacity-70">泵效状态</span>
                  <span className="text-sm font-bold text-yellow-400">{pumpState.efficiency.toFixed(1)}% | {pumpState.isTaggingEnabled ? '碰泵中' : '正常'}</span>
                </div>
              </div>
              <button 
                onClick={resetPumpSystem}
                className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg border border-white/20 transition-all group"
              >
                <RotateCcw size={16} className="transition-transform duration-500 group-hover:rotate-[-180deg]" />
                <span className="text-xs font-bold">重置</span>
              </button>
              
              <button 
                onClick={togglePumpSimulation}
                className={`flex items-center gap-2 px-6 py-2 rounded-lg font-bold transition-all ${
                  pumpState.isRunning 
                    ? 'bg-yellow-500 text-red-900 hover:bg-yellow-400' 
                    : 'bg-white text-red-800 hover:bg-gray-100'
                }`}
              >
                {pumpState.isRunning ? <Square size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" />}
                {pumpState.isRunning ? '停止' : '启动'}
              </button>
            </div>
          </div>

          <div className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* 左侧统计与控制 */}
            <div className="lg:col-span-4 space-y-5">
              {/* 生产实时指标 */}
              <div className="space-y-3">
                <h3 className="flex items-center space-x-2 text-base font-bold text-gray-800 border-l-4 border-red-700 pl-3">
                  <TrendingUp size={18} className="text-red-700" />
                  <span>生产运行参数实时监测</span>
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                    <div className="text-[10px] text-gray-500 uppercase font-bold mb-1">当前泵效</div>
                    <div className={`text-2xl font-black font-mono ${pumpState.efficiency > 90 ? 'text-green-600' : pumpState.efficiency > 70 ? 'text-yellow-600' : 'text-red-600'}`}>{pumpState.efficiency.toFixed(1)}%</div>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                    <div className="text-[10px] text-gray-500 uppercase font-bold mb-1">积垢水平</div>
                    <div className={`text-2xl font-black font-mono ${pumpState.scalingLevel > 50 ? 'text-red-600' : 'text-gray-700'}`}>{pumpState.scalingLevel.toFixed(1)}%</div>
                  </div>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                  <div className="flex justify-between text-[10px] text-gray-500 font-bold uppercase mb-2">
                    <span>实时冲程位置</span>
                    <span className="text-red-700 font-mono">
                      {pumpState.phase === PumpStrokePhase.UPSTROKE ? '上冲程 ↑' : pumpState.phase === PumpStrokePhase.DOWNSTROKE ? '下冲程 ↓' : '待机'}
                    </span>
                  </div>
                  <div className="h-2 w-full bg-gray-200 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full transition-all duration-300 ${pumpState.phase === PumpStrokePhase.UPSTROKE ? 'bg-red-600' : 'bg-yellow-500'}`}
                      style={{ width: `${pumpState.position * 100}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* 设备控制 */}
              <div className="space-y-3">
                <h3 className="flex items-center space-x-2 text-base font-bold text-gray-800 border-l-4 border-yellow-500 pl-3">
                  <Settings2 size={18} className="text-yellow-600" />
                  <span>吞吐控制台</span>
                </h3>
                <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 space-y-4">
                  <div>
                    <div className="flex justify-between text-xs font-bold text-gray-600 mb-2">
                      <span>冲次调节 (SPM)</span>
                      <span className="font-mono text-red-700">{pumpState.speed.toFixed(1)} min⁻¹</span>
                    </div>
                    <input 
                      type="range" min="0.2" max="3" step="0.1" value={pumpState.speed}
                      onChange={(e) => setPumpState(prev => ({ ...prev, speed: parseFloat(e.target.value) }))}
                      className="w-full accent-red-700 h-2 rounded-lg appearance-none cursor-pointer"
                    />
                  </div>

                  <div 
                    onClick={() => setPumpState(prev => ({ ...prev, isTaggingEnabled: !prev.isTaggingEnabled }))}
                    className={`group cursor-pointer p-4 rounded-lg border-2 transition-all duration-300 ${
                      pumpState.isTaggingEnabled 
                        ? 'bg-yellow-50 border-yellow-500' 
                        : 'bg-white border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className={`p-2 rounded-lg transition-all ${pumpState.isTaggingEnabled ? 'bg-yellow-500 text-white' : 'bg-gray-100 text-gray-500'}`}>
                        <Zap size={18} fill={pumpState.isTaggingEnabled ? "currentColor" : "none"} />
                      </div>
                      <div className={`h-3 w-3 rounded-full ${pumpState.isTaggingEnabled ? 'bg-yellow-500 animate-pulse' : 'bg-gray-300'}`}></div>
                    </div>
                    <h4 className={`text-sm font-bold ${pumpState.isTaggingEnabled ? 'text-yellow-700' : 'text-gray-700'}`}>
                      {pumpState.isTaggingEnabled ? '碰泵工艺执行中' : '标准生产模式'}
                    </h4>
                    <p className="text-[10px] text-gray-500 mt-1">
                      {pumpState.isTaggingEnabled ? '正在利用物理撞击动能清理结垢...' : '点击启用碰泵清洗工艺'}
                    </p>
                  </div>
                </div>
              </div>

              {/* 提示信息 */}
              <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg text-xs text-gray-600 leading-relaxed">
                <p className="font-bold mb-2 text-red-700 flex items-center gap-1">
                  <Info size={14} /> 碰泵工艺提示
                </p>
                <ul className="space-y-1.5 list-disc pl-4">
                  <li>碰泵可有效清除泵筒内壁<strong>结垢沉积物</strong>。</li>
                  <li>启用碰泵后，<strong>泵效</strong>会逐步恢复，积垢水平下降。</li>
                  <li>观察示功图左下角的<strong>载荷尖峰</strong>，即为碰撞能量释放。</li>
                </ul>
              </div>
            </div>

            {/* 中间井筒示意图 */}
            <div className="lg:col-span-5 space-y-5">
              <div className="h-[480px]">
                <PumpWellSchematic 
                  position={pumpState.position} 
                  phase={pumpState.phase} 
                  isTagging={isPumpTaggingTriggered}
                  isTaggingMode={pumpState.isTaggingEnabled}
                  scalingLevel={pumpState.scalingLevel}
                />
              </div>
            </div>

            {/* 右侧图表与分析 */}
            <div className="lg:col-span-3 space-y-5">
              <PumpDynamometerCard 
                data={pumpDynoData} 
                currentDisplacement={pumpState.phase === PumpStrokePhase.UPSTROKE ? pumpState.position * 100 : (1 - pumpState.position) * 100}
                currentLoad={getCurrentPumpLoad()}
                isTaggingMode={pumpState.isTaggingEnabled}
              />

              <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                <h3 className="text-sm font-bold text-gray-800 flex items-center space-x-2 mb-3">
                  <Activity className="text-red-700" size={16} />
                  <span>工业工艺分析</span>
                </h3>
                <ul className="space-y-3">
                  <li className="flex gap-3">
                    <div className="w-1 h-5 rounded-full bg-red-600 shrink-0 mt-0.5" />
                    <p className="text-xs text-gray-600 leading-relaxed">
                      <span className="text-gray-800 font-bold block mb-0.5">面积功损耗</span>
                      示功图围成区域的缩小直观反映了泵效的流失。
                    </p>
                  </li>
                  <li className="flex gap-3">
                    <div className="w-1 h-5 rounded-full bg-yellow-500 shrink-0 mt-0.5" />
                    <p className="text-xs text-gray-600 leading-relaxed">
                      <span className="text-gray-800 font-bold block mb-0.5">动能转换</span>
                      碰泵瞬间动能集中释放，结垢被震碎。
                    </p>
                  </li>
                </ul>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-lg bg-white border border-gray-200 hover:shadow-md transition-all">
                  <Activity size={16} className="text-red-600 mb-2" />
                  <div className="text-xs font-bold text-gray-700 mb-1">风险预警</div>
                  <div className="text-[10px] text-gray-500">结垢导致摩阻升高</div>
                </div>
                <div className="p-3 rounded-lg bg-white border border-gray-200 hover:shadow-md transition-all">
                  <ShieldCheck size={16} className="text-green-600 mb-2" />
                  <div className="text-xs font-bold text-gray-700 mb-1">工艺建议</div>
                  <div className="text-[10px] text-gray-500">定期碰泵维护效率</div>
                </div>
              </div>
            </div>
          </div>

          {/* 工艺阶段技术标准 - 底部 */}
          <div className="px-6 pb-6">
            <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
              <h3 className="text-sm font-bold text-gray-800 flex items-center space-x-2 mb-3">
                <Activity className="text-red-700" size={16} />
                <span>碰泵工艺技术标准</span>
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded bg-white border border-gray-200">
                  <p className="text-yellow-600 font-bold mb-1">常规周期 (Normal Cycle)</p>
                  <p className="text-gray-600">流体中矿物质逐渐附着在泵筒内壁，结垢增厚阻塞阀门通道，降低泵效。</p>
                </div>
                <div className="p-3 rounded bg-white border border-gray-200">
                  <p className="text-red-700 font-bold mb-1">碰泵效应 (Tagging Effect)</p>
                  <p className="text-gray-600">调整防冲距使活塞与固定阀座受控碰撞，机械震动有效震松硬质结垢。</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* a4 - 亏空块注水开发 */}
      {activeTab === 'kuikong' && (
        <div className="bg-white rounded-sm shadow border space-y-6">
          {/* 头部 - 与蒸汽吞吐仿真一致 */}
          <div className="flex items-center justify-between bg-gradient-to-r from-red-800 to-red-700 text-white p-4 rounded-t-sm border-b-4 border-yellow-500">
            <div className="flex items-center space-x-4">
              <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                <Database size={20} className="text-yellow-400" />
              </div>
              <div>
                <h2 className="text-xl font-bold tracking-tight">稠油藏亏空块注水开发原理演示</h2>
                <div className="flex items-center text-[10px] opacity-80 space-x-2">
                  <ShieldCheck size={12} />
                  <span>注水开发机理仿真 | 技术演示版</span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => {
                  if (kuikongState === KuikongSimulationState.RUNNING) {
                    setKuikongState(KuikongSimulationState.PAUSED);
                  } else {
                    setKuikongState(KuikongSimulationState.RUNNING);
                  }
                }}
                className={`px-5 py-2 rounded-lg text-xs font-bold flex items-center gap-2 transition-all ${
                  kuikongState === KuikongSimulationState.RUNNING 
                    ? 'bg-yellow-500 text-red-900 hover:bg-yellow-400' 
                    : 'bg-white text-red-800 hover:bg-gray-100'
                }`}
              >
                {kuikongState === KuikongSimulationState.RUNNING ? <><Pause size={14}/> 暂停</> : <><Play size={14}/> 启动</>}
              </button>
              <button
                onClick={() => {
                  setKuikongState(KuikongSimulationState.IDLE);
                  setKuikongMetrics({ pressure: 85, oilRecovery: 0, waterCut: 0, voidage: 15 });
                  setKuikongHistory([]);
                }}
                className="px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white border border-white/20"
              >
                <RotateCcw size={14}/> 重置
              </button>
            </div>
          </div>
          
          <div className="p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* 左侧: Canvas + 参数设置 */}
            <div className="lg:col-span-2 flex flex-col gap-4">
              <div className="space-y-3">
                <h3 className="flex items-center space-x-2 text-base font-bold text-gray-800 border-l-4 border-red-700 pl-3">
                  <Database size={18} className="text-red-700" />
                  <span>油藏剖面可视化</span>
                </h3>
              <div className="bg-gray-50 rounded-lg border border-gray-200 p-4 flex flex-col">
                <div className="flex-1 flex items-center justify-center">
                  <KuikongReservoirCanvas 
                    isRunning={kuikongState === KuikongSimulationState.RUNNING}
                    params={kuikongParams}
                    onMetricsUpdate={(m) => {
                      setKuikongMetrics(m);
                      setKuikongHistory(prev => [...prev.slice(-99), { ...m, time: prev.length }]);
                    }}
                  />
                </div>
              </div>
              </div>
              
              {/* 参数设置 */}
              <div className="bg-gray-50 rounded-lg border border-gray-200 p-4">
                <h3 className="text-sm font-bold text-gray-800 mb-3">基础参数设置</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div>
                    <label className="text-[10px] text-gray-500 block mb-1">稠油粘度 (mPa·s)</label>
                    <input type="range" min="10" max="2000" step="10" value={kuikongParams.viscosity} 
                      onChange={(e) => setKuikongParams(p => ({...p, viscosity: Number(e.target.value)}))}
                      className="w-full accent-red-700" />
                    <span className="text-xs font-bold text-gray-700">{kuikongParams.viscosity}</span>
                  </div>
                  <div>
                    <label className="text-[10px] text-gray-500 block mb-1">初始亏空度 (%)</label>
                    <input type="range" min="0" max="50" value={kuikongParams.initialVoidage * 100}
                      onChange={(e) => setKuikongParams(p => ({...p, initialVoidage: Number(e.target.value)/100}))}
                      className="w-full accent-red-700" />
                    <span className="text-xs font-bold text-gray-700">{(kuikongParams.initialVoidage * 100).toFixed(0)}%</span>
                  </div>
                  <div>
                    <label className="text-[10px] text-gray-500 block mb-1">注入速度</label>
                    <input type="range" min="1" max="20" value={kuikongParams.injectionRate}
                      onChange={(e) => setKuikongParams(p => ({...p, injectionRate: Number(e.target.value)}))}
                      className="w-full accent-red-700" />
                    <span className="text-xs font-bold text-gray-700">{kuikongParams.injectionRate}</span>
                  </div>
                  <div>
                    <label className="text-[10px] text-gray-500 block mb-1">地层渗透率 (mD)</label>
                    <input type="range" min="10" max="2000" step="10" value={kuikongParams.permeability}
                      onChange={(e) => setKuikongParams(p => ({...p, permeability: Number(e.target.value)}))}
                      className="w-full accent-red-700" />
                    <span className="text-xs font-bold text-gray-700">{kuikongParams.permeability}</span>
                  </div>
                </div>
                <div className="mt-3 p-3 bg-amber-50 rounded-lg border border-amber-200">
                  <p className="text-[10px] text-amber-800">
                    <span className="font-bold">提示:</span> 稠油粘度越高，水油流度比越差，越容易发生“水指进”。注水初期需先填补亏空空间，地层压力才会缓慢回升。
                  </p>
                </div>
              </div>
            </div>

            {/* 右侧: 指标 + 图表 */}
            <div className="flex flex-col gap-4">
              <div className="space-y-3">
                <h3 className="flex items-center space-x-2 text-base font-bold text-gray-800 border-l-4 border-yellow-500 pl-3">
                  <TrendingUp size={18} className="text-yellow-600" />
                  <span>实时动态指标</span>
                </h3>
              <div className="bg-gray-50 rounded-lg border border-gray-200 p-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-gray-50 p-3 rounded-lg text-center border border-gray-100">
                    <div className="text-[10px] text-gray-500 uppercase">地层压力</div>
                    <div className="text-xl font-black text-blue-600">{kuikongMetrics.pressure.toFixed(1)}</div>
                  </div>
                  <div className="bg-gray-50 p-3 rounded-lg text-center border border-gray-100">
                    <div className="text-[10px] text-gray-500 uppercase">采收率 (%)</div>
                    <div className="text-xl font-black text-green-600">{kuikongMetrics.oilRecovery.toFixed(1)}%</div>
                  </div>
                  <div className="bg-gray-50 p-3 rounded-lg text-center border border-gray-100">
                    <div className="text-[10px] text-gray-500 uppercase">综合含水</div>
                    <div className="text-xl font-black text-cyan-600">{kuikongMetrics.waterCut.toFixed(1)}%</div>
                  </div>
                  <div className="bg-gray-50 p-3 rounded-lg text-center border border-gray-100">
                    <div className="text-[10px] text-gray-500 uppercase">当前亏空度</div>
                    <div className="text-xl font-black text-gray-500">{kuikongMetrics.voidage.toFixed(1)}%</div>
                  </div>
                </div>
              </div>
              </div>
              
              {/* 趋势图表 */}
              <div className="bg-gray-50 rounded-lg border border-gray-200 p-4 flex-1">
                <h3 className="text-sm font-bold text-gray-800 mb-3">生产动态曲线</h3>
                <div className="h-48">
                  {kuikongHistory.length > 0 ? (
                    <div className="w-full h-full flex flex-col">
                      <div className="flex-1 flex items-end gap-0.5">
                        {kuikongHistory.slice(-50).map((d, i) => (
                          <div key={i} className="flex-1 flex flex-col gap-0.5">
                            <div className="bg-blue-500 rounded-t" style={{ height: `${d.pressure}%` }} title={`压力: ${d.pressure.toFixed(1)}`}></div>
                          </div>
                        ))}
                      </div>
                      <div className="flex gap-4 mt-2 justify-center text-[10px]">
                        <span className="flex items-center gap-1"><span className="w-2 h-2 bg-blue-500 rounded"></span> 压力</span>
                        <span className="flex items-center gap-1"><span className="w-2 h-2 bg-green-500 rounded"></span> 采收率</span>
                        <span className="flex items-center gap-1"><span className="w-2 h-2 bg-cyan-500 rounded"></span> 含水</span>
                      </div>
                    </div>
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs">
                      启动仿真后显示趋势图
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* a5 - 氮气辅助吞吐仿真 */}
      {activeTab === 'n2huff' && (
        <div className="bg-white rounded-sm shadow border space-y-6">
          {/* 头部 */}
          <div className="flex items-center justify-between bg-gradient-to-r from-red-800 to-red-700 text-white p-4 rounded-t-sm border-b-4 border-yellow-500">
            <div className="flex items-center space-x-4">
              <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                <Layers size={20} className="text-yellow-400" />
              </div>
              <div>
                <h2 className="text-xl font-bold tracking-tight">油田注氮气辅助蒸汽吞吐仿真系统</h2>
                <div className="flex items-center text-[10px] opacity-80 space-x-2">
                  <ShieldCheck size={12} />
                  <span>氮气辅助热采技术 | 技术演示版</span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {Object.values(N2HuffInjectionMode).map(mode => (
                <button
                  key={mode}
                  onClick={() => setN2huffInjectionMode(mode)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    n2huffInjectionMode === mode 
                      ? 'bg-yellow-500 text-red-900' 
                      : 'bg-white/10 text-white hover:bg-white/20 border border-white/20'
                  }`}
                >
                  {mode === N2HuffInjectionMode.CO_INJECTION ? '氮气与蒸汽混注' : 
                   mode === N2HuffInjectionMode.PRE_INJECTION ? '氮气前置注入' : '氮气后置注入'}
                </button>
              ))}
            </div>
          </div>
          
          <div className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* 左侧：仿真可视化 + 生产曲线 */}
            <div className="lg:col-span-8 space-y-5">
              <h3 className="flex items-center space-x-2 text-base font-bold text-gray-800 border-l-4 border-red-700 pl-3">
                  <Fuel size={18} className="text-red-700" />
                  <span>交互式吞吐周期仿真</span>
                </h3>
              <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
                <div className="flex flex-col gap-2">
                  <div className="flex gap-2 p-1 bg-gray-200 rounded-lg border border-gray-300 self-end">
                    {N2HUFF_PHASES.map((p) => (
                      <button
                        key={p.id}
                        onClick={() => setN2huffPhase(p.id)}
                        className={`px-4 py-2 rounded-md text-xs font-semibold transition-all ${
                          n2huffPhase === p.id 
                            ? 'bg-blue-600 text-white shadow-md' 
                            : 'text-gray-600 hover:text-gray-800'
                        }`}
                      >
                        {p.id === N2HuffSimulationPhase.INJECTION ? '1. 注入' : p.id === N2HuffSimulationPhase.SOAKING ? '2. 焖井' : '3. 回采'}
                      </button>
                    ))}
                  </div>
                  {n2huffPhase === N2HuffSimulationPhase.INJECTION && (
                    <div className="flex gap-2 p-1 bg-white rounded-lg border border-gray-200 self-end">
                      <button
                        onClick={() => setN2huffInjectionMode(N2HuffInjectionMode.PRE_INJECTION)}
                        className={`px-3 py-1.5 rounded text-xs font-medium transition-all ${
                          n2huffInjectionMode === N2HuffInjectionMode.PRE_INJECTION 
                            ? 'bg-amber-100 text-amber-700 border border-amber-400' 
                            : 'text-gray-500 hover:text-gray-700'
                        }`}
                      >
                        氮气前置
                      </button>
                      <button
                        onClick={() => setN2huffInjectionMode(N2HuffInjectionMode.CO_INJECTION)}
                        className={`px-3 py-1.5 rounded text-xs font-medium transition-all ${
                          n2huffInjectionMode === N2HuffInjectionMode.CO_INJECTION 
                            ? 'bg-red-100 text-red-700 border border-red-400' 
                            : 'text-gray-500 hover:text-gray-700'
                        }`}
                      >
                        氮气同注
                      </button>
                    </div>
                  )}
                </div>
              </div>
              
              {/* 仿真可视化 */}
              <div className="bg-gray-50 rounded-lg border border-gray-200 p-4 flex flex-col">
                <div className="flex-1">
                  <N2HuffSimulationVisualizer 
                    phase={n2huffPhase}
                    injectionMode={n2huffInjectionMode}
                    onPhaseChange={setN2huffPhase}
                  />
                </div>
              </div>
              
              {/* 生产曲线对比 + 技术经济指标 */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* 生产曲线折线图 */}
                <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 h-[280px] flex flex-col">
                  <div className="flex justify-between items-center mb-4 px-2">
                    <h4 className="text-sm font-medium text-gray-600">周期产油量对比 (单位: t/d)</h4>
                    <span className="text-[10px] text-gray-400 bg-gray-100 px-2 py-0.5 rounded border border-gray-200">
                      点击图例切换视图
                    </span>
                  </div>
                  <div className="flex-grow">
                    <svg viewBox="0 0 300 180" className="w-full h-full">
                      {/* 网格线 */}
                      {[0, 1, 2, 3, 4].map(i => (
                        <line key={i} x1="40" y1={20 + i * 35} x2="290" y2={20 + i * 35} stroke="#e5e7eb" strokeDasharray="3 3" />
                      ))}
                      {/* Y轴 */}
                      <line x1="40" y1="20" x2="40" y2="160" stroke="#d1d5db" />
                      {['80', '60', '40', '20', '0'].map((v, i) => (
                        <text key={i} x="35" y={25 + i * 35} textAnchor="end" className="text-[10px] fill-gray-500">{v}</text>
                      ))}
                      {/* X轴 */}
                      <line x1="40" y1="160" x2="290" y2="160" stroke="#d1d5db" />
                      {N2HUFF_PRODUCTION_DATA.map((d, i) => (
                        <text key={i} x={50 + i * 35} y="175" textAnchor="middle" className="text-[10px] fill-gray-500">{d.day}</text>
                      ))}
                      <text x="290" y="175" textAnchor="end" className="text-[9px] fill-gray-400">天</text>
                      {/* 注氮气辅助曲线 (绿色) */}
                      <polyline
                        points={N2HUFF_PRODUCTION_DATA.map((d, i) => `${50 + i * 35},${160 - d.assisted * 1.6}`).join(' ')}
                        fill="none"
                        stroke="#10b981"
                        strokeWidth="2.5"
                      />
                      {N2HUFF_PRODUCTION_DATA.map((d, i) => (
                        <circle key={`a-${i}`} cx={50 + i * 35} cy={160 - d.assisted * 1.6} r="4" fill="#10b981" />
                      ))}
                      {/* 常规蒸汽曲线 (红色虚线) */}
                      <polyline
                        points={N2HUFF_PRODUCTION_DATA.map((d, i) => `${50 + i * 35},${160 - d.steamOnly * 1.6}`).join(' ')}
                        fill="none"
                        stroke="#ef4444"
                        strokeWidth="2"
                        strokeDasharray="5 5"
                      />
                      {N2HUFF_PRODUCTION_DATA.map((d, i) => (
                        <circle key={`s-${i}`} cx={50 + i * 35} cy={160 - d.steamOnly * 1.6} r="3" fill="#ef4444" />
                      ))}
                      {/* 图例 */}
                      <g transform="translate(150, 5)">
                        <line x1="0" y1="8" x2="20" y2="8" stroke="#10b981" strokeWidth="2.5" />
                        <circle cx="10" cy="8" r="3" fill="#10b981" />
                        <text x="25" y="11" className="text-[10px] fill-gray-600 font-bold">注氮气辅助</text>
                        <line x1="90" y1="8" x2="110" y2="8" stroke="#ef4444" strokeWidth="2" strokeDasharray="5 5" />
                        <circle cx="100" cy="8" r="2.5" fill="#ef4444" />
                        <text x="115" y="11" className="text-[10px] fill-gray-600">常规蒸汽</text>
                      </g>
                    </svg>
                  </div>
                </div>
                
                {/* 技术经济指标 */}
                <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 flex flex-col justify-center">
                  <h4 className="text-sm font-bold text-gray-700 mb-4 flex items-center gap-2">
                    <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
                    技术经济指标预测
                  </h4>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-gray-50 p-3 rounded-lg border border-gray-200">
                      <p className="text-[10px] text-gray-500 uppercase">周期产油增幅</p>
                      <p className="text-xl font-bold text-emerald-600">+25~40%</p>
                    </div>
                    <div className="bg-gray-50 p-3 rounded-lg border border-gray-200">
                      <p className="text-[10px] text-gray-500 uppercase">油汽比提升</p>
                      <p className="text-xl font-bold text-blue-600">0.12 ↑</p>
                    </div>
                    <div className="bg-gray-50 p-3 rounded-lg border border-gray-200">
                      <p className="text-[10px] text-gray-500 uppercase">热损失降低</p>
                      <p className="text-xl font-bold text-amber-600">-15%</p>
                    </div>
                    <div className="bg-gray-50 p-3 rounded-lg border border-gray-200">
                      <p className="text-[10px] text-gray-500 uppercase">回采期延长</p>
                      <p className="text-xl font-bold text-purple-600">+12 Days</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            {/* 右侧：工艺阶段详情 */}
            <div className="lg:col-span-4 flex flex-col gap-5">
              <h3 className="flex items-center space-x-2 text-base font-bold text-gray-800 border-l-4 border-yellow-500 pl-3">
                <Info size={18} className="text-yellow-600" />
                <span>工艺阶段详情</span>
              </h3>
              {(() => {
                const currentPhaseInfo = N2HUFF_PHASES.find(p => p.id === n2huffPhase) || N2HUFF_PHASES[0];
                return (
                  <div className="p-5 bg-gray-50 rounded-lg border border-gray-200 h-full flex flex-col">
                    <h3 className="text-xl font-bold text-blue-600 mb-2">{currentPhaseInfo.title}</h3>
                    <p className="text-gray-600 mb-6 italic text-sm">{currentPhaseInfo.description}</p>
                    
                    <div className="space-y-4 flex-grow">
                      <h4 className="text-base font-semibold text-gray-800 flex items-center gap-2">
                        <span className="w-1.5 h-5 bg-blue-500 rounded-full"></span>
                        核心机理
                      </h4>
                      <ul className="space-y-3">
                        {currentPhaseInfo.benefits.map((benefit, index) => (
                          <li key={index} className="flex items-start gap-3 text-gray-600 leading-relaxed text-sm">
                            <span className="text-blue-500 font-bold mt-0.5">✓</span>
                            {benefit}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-6 pt-4 border-t border-gray-200 text-xs text-gray-500">
                      注氮气技术不仅能通过增压提高驱油效率，更能在蒸汽吞吐的中后期有效抑制水锥和热量扩散，提高周期产油量。
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>
          
          {/* 底部技术总结 */}
          <div className="px-6 pb-6">
          <section className="p-6 bg-gray-50 rounded-lg border border-gray-200">
            <h2 className="text-lg font-bold mb-5 text-center text-gray-800">注氮气辅助蒸汽吞吐的四大关键作用</h2>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="text-center">
                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3 border border-blue-400">
                   <span className="text-blue-600 font-bold">1</span>
                </div>
                <h5 className="font-bold mb-1 text-gray-800 text-sm">提高地层压力</h5>
                <p className="text-xs text-gray-500">利用氮气不凝析的特性提供弹性能量，弥补蒸汽冷凝造成的压力损失。</p>
              </div>
              <div className="text-center">
                <div className="w-10 h-10 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-3 border border-amber-400">
                   <span className="text-amber-600 font-bold">2</span>
                </div>
                <h5 className="font-bold mb-1 text-gray-800 text-sm">隔热减损</h5>
                <p className="text-xs text-gray-500">在蒸汽带上方形成气层，降低蒸汽向顶盖层散热的速度，提高热利用率。</p>
              </div>
              <div className="text-center">
                <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-3 border border-emerald-400">
                   <span className="text-emerald-600 font-bold">3</span>
                </div>
                <h5 className="font-bold mb-1 text-gray-800 text-sm">抑制水锥/窜</h5>
                <p className="text-xs text-gray-500">氮气堆积在油层顶部，有效抑制边底水上窜或上方水层下漏。</p>
              </div>
              <div className="text-center">
                <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-3 border border-purple-400">
                   <span className="text-purple-600 font-bold">4</span>
                </div>
                <h5 className="font-bold mb-1 text-gray-800 text-sm">增加溶胀降粘</h5>
                <p className="text-xs text-gray-500">部分氮气溶解在原油中，使其体积膨胀并进一步降低粘度。</p>
              </div>
            </div>
          </section>
          </div>
        </div>
      )}

      {/* a6 - 压裂防沙技术 */}
      {activeTab === 'fracsha' && (
        <div className="bg-white rounded-sm shadow border space-y-6">
          {/* 头部 */}
          <div className="flex items-center justify-between bg-gradient-to-r from-red-800 to-red-700 text-white p-4 rounded-t-sm border-b-4 border-yellow-500">
            <div className="flex items-center space-x-4">
              <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                <ShieldCheck size={20} className="text-yellow-400" />
              </div>
              <div>
                <h2 className="text-xl font-bold tracking-tight">油田压裂防沙技术原理演示系统</h2>
                <div className="flex items-center text-[10px] opacity-80 space-x-2">
                  <span className={`inline-block w-2 h-2 rounded-full ${fracShaIsRunning ? 'bg-green-400 animate-pulse' : 'bg-white/50'}`}></span>
                  <span>{fracShaIsRunning ? '自动化演示运行中' : '自动化演示已就绪'}</span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => {
                  setFracShaIsRunning(!fracShaIsRunning);
                  if (!fracShaIsRunning) {
                    setFracShaStage(FracShaSimulationStage.FRACTURING);
                  }
                }}
                className={`px-5 py-2 rounded-lg text-xs font-bold flex items-center gap-2 transition-all ${
                  fracShaIsRunning ? 'bg-yellow-500 text-red-900 hover:bg-yellow-400' : 'bg-white text-red-800 hover:bg-gray-100'
                }`}
              >
                {fracShaIsRunning ? <><Pause size={14}/> 暂停演示</> : <><Play size={14}/> 启动自动演示</>}
              </button>
              <button
                onClick={() => {
                  setFracShaIsRunning(false);
                  setFracShaStage(FracShaSimulationStage.INITIAL);
                  setFracShaTimer(0);
                  setFracShaSensorData([]);
                }}
                className="px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white border border-white/20"
              >
                重置系统 <RotateCcw size={14}/>
              </button>
            </div>
          </div>

          <div className="p-6 space-y-6">
          {/* 进度条 */}
          <div className="relative h-2 bg-gray-200 rounded-full overflow-hidden">
            <div 
              className="absolute top-0 left-0 h-full bg-red-600 transition-all duration-500"
              style={{ width: `${Math.min(100, (fracShaTimer / 100) * 100)}%` }}
            ></div>
          </div>
          
          <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
            {/* 左侧：阶段选择 + 仿真可视化 */}
            <div className="xl:col-span-3 space-y-4">
              <h3 className="flex items-center space-x-2 text-base font-bold text-gray-800 border-l-4 border-red-700 pl-3">
                <Waves size={18} className="text-red-700" />
                <span>压裂防沙工艺仿真</span>
              </h3>
              {/* 阶段选择卡片 */}
              <div className="flex bg-gray-50 p-1 rounded-lg border border-gray-200">
                {Object.values(FracShaSimulationStage).map((s) => (
                  <button
                    key={s}
                    onClick={() => {
                      setFracShaStage(s);
                      if (s === FracShaSimulationStage.INITIAL) setFracShaTimer(0);
                      if (s === FracShaSimulationStage.FRACTURING) setFracShaTimer(10);
                      if (s === FracShaSimulationStage.PROPPING) setFracShaTimer(40);
                      if (s === FracShaSimulationStage.PRODUCTION) setFracShaTimer(80);
                      if (!fracShaIsRunning) setFracShaIsRunning(true);
                    }}
                    className={`flex-1 py-2.5 px-4 rounded-lg text-xs font-bold transition-all ${
                      fracShaStage === s ? 'bg-blue-600 text-white shadow-md' : 'text-gray-500 hover:text-gray-800'
                    }`}
                  >
                    {FRACSHA_STAGES_CONFIG[s].title}
                  </button>
                ))}
              </div>

              {/* 仿真可视化 */}
              <div className="bg-gray-50 rounded-lg border border-gray-200 p-4">
                <FracShaSimulationCanvas 
                  stage={fracShaStage}
                  isRunning={fracShaIsRunning}
                  timer={fracShaTimer}
                  onTimerUpdate={setFracShaTimer}
                  onStageChange={setFracShaStage}
                  onSensorDataUpdate={(data) => {
                    setFracShaSensorData(prev => [...prev.slice(-59), data]);
                  }}
                />
              </div>
            </div>
            
            {/* 右侧：工艺阶段详情卡片 */}
            <div className="xl:col-span-1">
              <h3 className="flex items-center space-x-2 text-base font-bold text-gray-800 border-l-4 border-yellow-500 pl-3 mb-4">
                <Info size={18} className="text-yellow-600" />
                <span>工艺阶段详情</span>
              </h3>
              <div className="bg-gray-50 border border-gray-200 p-5 rounded-lg h-full flex flex-col">
                <div className={`p-3 rounded-xl inline-block w-fit mb-4 ${FRACSHA_STAGES_CONFIG[fracShaStage].color} bg-gray-100`}>
                  {fracShaStage === FracShaSimulationStage.INITIAL && <Settings2 className="w-7 h-7" />}
                  {fracShaStage === FracShaSimulationStage.FRACTURING && <Waves className="w-7 h-7" />}
                  {fracShaStage === FracShaSimulationStage.PROPPING && <Info className="w-7 h-7" />}
                  {fracShaStage === FracShaSimulationStage.PRODUCTION && <ShieldCheck className="w-7 h-7" />}
                </div>
                <h3 className={`text-xl font-bold mb-3 ${FRACSHA_STAGES_CONFIG[fracShaStage].color}`}>
                  {FRACSHA_STAGES_CONFIG[fracShaStage].title}
                </h3>
                <p className="text-gray-600 leading-relaxed text-sm flex-grow">
                  {FRACSHA_STAGES_CONFIG[fracShaStage].description}
                </p>
                
                <div className="mt-5 pt-5 border-t border-gray-200">
                   <h4 className="text-gray-500 text-xs font-bold uppercase tracking-wider mb-4">技术核心点</h4>
                   <div className="space-y-3">
                     <div className="flex items-center gap-3 text-xs text-gray-700">
                       <div className="w-1.5 h-1.5 rounded-full bg-blue-500"></div>
                       <span>裂缝几何形状控制</span>
                     </div>
                     <div className="flex items-center gap-3 text-xs text-gray-700">
                       <div className="w-1.5 h-1.5 rounded-full bg-amber-500"></div>
                       <span>支撑剂有效导流能力</span>
                     </div>
                     <div className="flex items-center gap-3 text-xs text-gray-700">
                       <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                       <span>长期产砂风险监控</span>
                     </div>
                   </div>
                </div>
              </div>
            </div>
          </div>

          {/* Dashboard图表 */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
              <h3 className="text-sm font-semibold mb-4 text-gray-600">泵注压力与排量曲线 (Pressure & Rate)</h3>
              <div className="h-[180px]">
                <svg viewBox="0 0 300 120" className="w-full h-full">
                  {/* 网格线 */}
                  {[0, 1, 2, 3].map(i => (
                    <line key={i} x1="30" y1={15 + i * 30} x2="290" y2={15 + i * 30} stroke="#e5e7eb" strokeDasharray="3 3" />
                  ))}
                  <line x1="30" y1="105" x2="290" y2="105" stroke="#d1d5db" />
                  {/* Y轴标签 */}
                  {['50', '35', '20', '5'].map((v, i) => (
                    <text key={i} x="25" y={20 + i * 30} textAnchor="end" className="text-[9px] fill-gray-500">{v}</text>
                  ))}
                  {/* 压力曲线 (红色) */}
                  {fracShaSensorData.length > 1 && (
                    <polyline
                      points={fracShaSensorData.map((d, i) => `${30 + i * (260 / Math.max(fracShaSensorData.length - 1, 1))},${105 - d.pressure * 1.8}`).join(' ')}
                      fill="none"
                      stroke="#dc2626"
                      strokeWidth="2"
                    />
                  )}
                  {/* 排量曲线 (蓝色) */}
                  {fracShaSensorData.length > 1 && (
                    <polyline
                      points={fracShaSensorData.map((d, i) => `${30 + i * (260 / Math.max(fracShaSensorData.length - 1, 1))},${105 - d.flowRate * 20}`).join(' ')}
                      fill="none"
                      stroke="#3b82f6"
                      strokeWidth="2"
                    />
                  )}
                  {/* 图例 */}
                  <g transform="translate(180, 8)">
                    <line x1="0" y1="4" x2="15" y2="4" stroke="#dc2626" strokeWidth="2" />
                    <text x="20" y="7" className="text-[8px] fill-gray-600">压力(MPa)</text>
                    <line x1="70" y1="4" x2="85" y2="4" stroke="#3b82f6" strokeWidth="2" />
                    <text x="90" y="7" className="text-[8px] fill-gray-600">排量(m³/min)</text>
                  </g>
                </svg>
              </div>
            </div>

            <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
              <h3 className="text-sm font-semibold mb-4 text-gray-600">支撑剂浓度监测 (Proppant Conc.)</h3>
              <div className="h-[180px]">
                <svg viewBox="0 0 300 120" className="w-full h-full">
                  {/* 网格线 */}
                  {[0, 1, 2, 3].map(i => (
                    <line key={i} x1="30" y1={15 + i * 30} x2="290" y2={15 + i * 30} stroke="#e5e7eb" strokeDasharray="3 3" />
                  ))}
                  <line x1="30" y1="105" x2="290" y2="105" stroke="#d1d5db" />
                  {/* Y轴标签 */}
                  {['600', '400', '200', '0'].map((v, i) => (
                    <text key={i} x="25" y={20 + i * 30} textAnchor="end" className="text-[9px] fill-gray-500">{v}</text>
                  ))}
                  {/* 砂浓度面积图 (橙色) */}
                  {fracShaSensorData.length > 1 && (
                    <>
                      <polygon
                        points={`30,105 ${fracShaSensorData.map((d, i) => `${30 + i * (260 / Math.max(fracShaSensorData.length - 1, 1))},${105 - d.sandConcentration * 0.15}`).join(' ')} ${30 + (fracShaSensorData.length - 1) * (260 / Math.max(fracShaSensorData.length - 1, 1))},105`}
                        fill="#f59e0b"
                        fillOpacity="0.2"
                      />
                      <polyline
                        points={fracShaSensorData.map((d, i) => `${30 + i * (260 / Math.max(fracShaSensorData.length - 1, 1))},${105 - d.sandConcentration * 0.15}`).join(' ')}
                        fill="none"
                        stroke="#f59e0b"
                        strokeWidth="2"
                      />
                    </>
                  )}
                  {/* 图例 */}
                  <g transform="translate(200, 8)">
                    <rect x="0" y="0" width="15" height="8" fill="#f59e0b" fillOpacity="0.3" stroke="#f59e0b" strokeWidth="1" />
                    <text x="20" y="7" className="text-[8px] fill-gray-600">砂浓度(kg/m³)</text>
                  </g>
                </svg>
              </div>
            </div>
          </div>

          {/* 底部状态栏 */}
          <footer className="py-4 border-t border-gray-200 flex flex-col md:flex-row justify-between items-center text-xs text-gray-500 gap-4">
            <div className="flex items-center gap-6">
              <span className="flex items-center gap-1">演示系统状态: <span className={`font-bold ${fracShaIsRunning ? 'text-green-600' : 'text-gray-500'}`}>{fracShaIsRunning ? '运行中' : '已停止'}</span></span>
              <span className="flex items-center gap-1">地层压力: <span className="text-gray-800 font-bold">24.5 MPa</span></span>
              <span className="flex items-center gap-1">井筒深度: <span className="text-gray-800 font-bold">3,500 m</span></span>
            </div>
            <div className="text-gray-400">
              © 2025 石油采收率国家重点实验室 - 压裂防沙模拟演示平台
            </div>
          </footer>
          </div>
        </div>
      )}

      {/* a7 - 压裂注汽开采 */}
      {activeTab === 'fracsteam' && (
        <div className="bg-white rounded-sm shadow border space-y-6">
          {/* 头部 */}
          <div className="flex items-center justify-between bg-gradient-to-r from-red-800 to-red-700 text-white p-4 rounded-t-sm border-b-4 border-yellow-500">
            <div className="flex items-center space-x-4">
              <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                <Box size={20} className="text-yellow-400" />
              </div>
              <div>
                <h2 className="text-xl font-bold tracking-tight">油田压裂注汽开采模拟器</h2>
                <div className="flex items-center text-[10px] opacity-80 space-x-2">
                  <ShieldCheck size={12} />
                  <span>压裂蒸汽联合采油 | 技术演示版</span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setFracSteamIsPlaying(!fracSteamIsPlaying)}
                className={`px-5 py-2 rounded-lg text-xs font-bold flex items-center gap-2 transition-all ${
                  fracSteamIsPlaying 
                    ? 'bg-yellow-500 text-red-900 hover:bg-yellow-400' 
                    : 'bg-white text-red-800 hover:bg-gray-100'
                }`}
              >
                {fracSteamIsPlaying ? <><Pause size={14}/> 暂停模拟</> : <><Play size={14}/> 继续播放</>}
              </button>
              <button
                onClick={() => {
                  setFracSteamIsPlaying(false);
                  setFracSteamStep(FracSteamSimulationStep.INITIAL);
                }}
                className="px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white border border-white/20"
              >
                <RotateCcw size={14}/> 重置
              </button>
            </div>
          </div>
          
          <div className="p-6 space-y-5">
            <h3 className="flex items-center space-x-2 text-base font-bold text-gray-800 border-l-4 border-red-700 pl-3">
              <Fuel size={18} className="text-red-700" />
              <span>压裂注汽过程仿真</span>
            </h3>
            {/* 仿真视口 */}
            <section className="relative aspect-video w-full rounded-lg overflow-hidden shadow-sm border border-gray-200 bg-gray-50">
              <FracSteamPetroVisualizer 
                step={fracSteamStep}
                isPlaying={fracSteamIsPlaying}
                onStepChange={setFracSteamStep}
              />
              
              {/* 状态HUD */}
              <div className="absolute top-4 left-4 bg-white/95 backdrop-blur-sm p-3 rounded-lg border border-gray-200 shadow-md">
                <div className="flex items-center gap-2 mb-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-sky-500 animate-ping"></span>
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Live Telemetry</span>
                </div>
                <h2 className="text-xl font-black text-gray-800">
                  {FRACSTEAM_STEPS.find(s => s.id === fracSteamStep)?.label || '初始地层'}
                </h2>
              </div>

              {/* 步骤进度条 */}
              <div className="absolute bottom-0 left-0 w-full h-1.5 bg-gray-200">
                <div 
                  className="h-full bg-red-600 transition-all duration-1000 ease-out"
                  style={{ width: `${((FRACSTEAM_STEPS.findIndex(s => s.id === fracSteamStep) + 1) / FRACSTEAM_STEPS.length) * 100}%` }}
                ></div>
              </div>
            </section>

            {/* 控制器标签 */}
            <nav className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
              {FRACSTEAM_STEPS.map((step, idx) => (
                <button
                  key={step.id}
                  onClick={() => {
                    setFracSteamStep(step.id);
                    setFracSteamIsPlaying(false);
                  }}
                  className={`group p-3 rounded-lg border flex flex-col items-center gap-2 transition-all relative overflow-hidden ${
                    fracSteamStep === step.id 
                      ? 'bg-white border-red-500 text-gray-800 shadow-md' 
                      : 'bg-gray-50 border-gray-200 text-gray-500 hover:border-gray-300 hover:bg-white'
                  }`}
                >
                  {fracSteamStep === step.id && (
                    <div className="absolute top-0 left-0 w-full h-0.5 bg-red-600"></div>
                  )}
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors text-sm font-bold ${
                     fracSteamStep === step.id ? 'bg-red-600 text-white' : 'bg-gray-200 text-gray-500 group-hover:bg-gray-300'
                  }`}>
                    {idx + 1}
                  </div>
                  <div className="flex flex-col items-center">
                    <span className="text-[9px] opacity-50 font-bold mb-0.5">STEP {idx + 1}</span>
                    <span className="text-[10px] font-bold uppercase">{step.label}</span>
                  </div>
                </button>
              ))}
            </nav>

            {/* 技术分析区 */}
            <article className="bg-gray-50 p-6 rounded-lg border border-gray-200 grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-3">
                <div className="inline-block px-3 py-1 rounded-md bg-red-50 text-red-700 text-[10px] font-bold uppercase tracking-widest border border-red-200">
                  Technical Briefing
                </div>
                <h3 className="text-2xl font-black text-gray-800">
                  {FRACSTEAM_STEPS.find(s => s.id === fracSteamStep)?.label || '初始地层'} 工艺解析
                </h3>
                <p className="text-gray-600 text-base leading-relaxed">
                  {FRACSTEAM_STEPS.find(s => s.id === fracSteamStep)?.desc || ''}
                  {' '}针对<strong>稠油粘度大、常规注水难</strong>的问题，我们采用热力辅助采油技术。通过压裂构建的高渗通道，蒸汽可以迅速穿透油层，实现深部降粘。
                </p>
              </div>
              
              <div className="space-y-3">
                <div className="p-4 rounded-lg bg-white border border-gray-200 flex justify-between items-center group hover:border-red-400 transition-colors">
                  <div>
                    <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mb-1">Pressure / 施工压力</p>
                    <p className="text-xl font-mono font-bold text-sky-600">72.4 MPa</p>
                  </div>
                  <Gauge className="w-5 h-5 text-gray-400 group-hover:text-red-500 transition-colors" />
                </div>
                <div className="p-4 rounded-lg bg-white border border-gray-200 flex justify-between items-center group hover:border-amber-400 transition-colors">
                  <div>
                    <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mb-1">Temperature / 地层温度</p>
                    <p className="text-xl font-mono font-bold text-amber-600">320 °C</p>
                  </div>
                  <Thermometer className="w-5 h-5 text-gray-400 group-hover:text-amber-500 transition-colors" />
                </div>
                <div className="p-4 rounded-lg bg-white border border-gray-200 flex justify-between items-center group hover:border-emerald-400 transition-colors">
                  <div>
                    <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mb-1">Efficiency / 采收率增幅</p>
                    <p className="text-xl font-mono font-bold text-emerald-600">+18.5%</p>
                  </div>
                  <TrendingUp className="w-5 h-5 text-gray-400 group-hover:text-emerald-500 transition-colors" />
                </div>
              </div>
            </article>
          </div>
        </div>
      )}

      {/* a8 - 微生物降粘助排 */}
      {activeTab === 'meor' && (
        <div className="bg-white rounded-sm shadow border space-y-6">
          {/* 头部 */}
          <div className="flex items-center justify-between bg-gradient-to-r from-red-800 to-red-700 text-white p-4 rounded-t-sm border-b-4 border-yellow-500">
            <div className="flex items-center space-x-4">
              <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                <TrendingUp size={20} className="text-yellow-400" />
              </div>
              <div>
                <h2 className="text-xl font-bold tracking-tight">油田微生物降粘助排原理演示</h2>
                <div className="flex items-center text-[10px] opacity-80 space-x-2">
                  <ShieldCheck size={12} />
                  <span>MEOR生物采油技术 | 技术演示版</span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setMeorInjectionActive(!meorInjectionActive)}
                className={`px-5 py-2 rounded-lg text-xs font-bold flex items-center gap-2 transition-all ${
                  meorInjectionActive ? 'bg-yellow-500 text-red-900 hover:bg-yellow-400' : 'bg-white text-red-800 hover:bg-gray-100'
                }`}
              >
                {meorInjectionActive ? <><Pause size={14}/> 停止注入</> : <><Play size={14}/> 开始注入</>}
              </button>
              <button
                onClick={() => {
                  setMeorInjectionActive(false);
                  setMeorStats({ viscosity: 100, production: 0, microbes: 0 });
                  setMeorHistory([]);
                  setMeorTime(0);
                }}
                className="px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white border border-white/20"
              >
                <RotateCcw size={14}/> 重置
              </button>
            </div>
          </div>
          
          <div className="p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-3">
              <h3 className="flex items-center space-x-2 text-base font-bold text-gray-800 border-l-4 border-red-700 pl-3">
                <Fuel size={18} className="text-red-700" />
                <span>油藏微生物降粘过程可视化</span>
              </h3>
            <div className="bg-gray-50 rounded-lg border border-gray-200 p-4 flex flex-col">
              <div className="flex-1">
                <MeorSimulationCanvas 
                  isInjecting={meorInjectionActive}
                  onStatsUpdate={(s) => {
                    setMeorStats(s);
                    meorStatsRef.current = s;
                    setMeorTime(prev => {
                      const newTime = prev + 1;
                      setMeorHistory(h => [...h.slice(-99), { time: newTime, viscosity: s.viscosity, production: s.production }]);
                      return newTime;
                    });
                  }}
                />
              </div>
            </div>
            </div>
            
            <div className="space-y-4">
              <h3 className="flex items-center space-x-2 text-base font-bold text-gray-800 border-l-4 border-yellow-500 pl-3">
                <Info size={18} className="text-yellow-600" />
                <span>实时监测与原理</span>
              </h3>
              <MeorDashboard 
                stats={meorStats}
                history={meorHistory}
              />
              
              <div className="bg-gray-50 rounded-lg border border-gray-200 p-4">
                <h3 className="text-sm font-bold text-gray-800 mb-3">技术原理</h3>
                <ul className="space-y-2 text-[11px] text-gray-600">
                  <li className="flex gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-green-500 mt-1.5 shrink-0"></div>
                    微生物代谢产生生物表面活性剂，降低油水界面张力
                  </li>
                  <li className="flex gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-1.5 shrink-0"></div>
                    生物酶分解稠油大分子，有效降低原油粘度
                  </li>
                  <li className="flex gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-1.5 shrink-0"></div>
                    产生气体(CO₂/CH₄)增加地层能量，助推原油流动
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* a9 - 洗井工艺演示 */}
      {activeTab === 'wellwash' && (
        <div className="bg-white rounded-sm shadow border space-y-6">
          {/* 头部 */}
          <div className="flex items-center justify-between bg-gradient-to-r from-red-800 to-red-700 text-white p-4 rounded-t-sm border-b-4 border-yellow-500">
            <div className="flex items-center space-x-4">
              <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                <Waves size={20} className="text-yellow-400" />
              </div>
              <div>
                <h2 className="text-xl font-bold tracking-tight">油田洗井工艺原理演示</h2>
                <div className="flex items-center text-[10px] opacity-80 space-x-2">
                  <ShieldCheck size={12} />
                  <span>正洗/反洗工艺 | 技术演示版</span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {Object.values(WellWashMode).filter(m => m !== WellWashMode.IDLE).map(mode => (
                <button
                  key={mode}
                  onClick={() => setWellWashMode(wellWashMode === mode ? WellWashMode.IDLE : mode)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    wellWashMode === mode 
                      ? 'bg-yellow-500 text-red-900' 
                      : 'bg-white/10 text-white hover:bg-white/20 border border-white/20'
                  }`}
                >
                  {mode === WellWashMode.POSITIVE ? '正洗' : 
                   mode === WellWashMode.REVERSE ? '反洗' : '生产'}
                </button>
              ))}
              <button
                onClick={() => {
                  setWellWashMode(WellWashMode.IDLE);
                  setWellWashStats({ pumpPressure: 0, flowRate: 0, temperature: 25, debrisLevel: 80, casingPressure: 2.1 });
                }}
                className="px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white border border-white/20"
              >
                <RotateCcw size={14}/> 重置
              </button>
            </div>
          </div>
          
          <div className="p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-3">
              <h3 className="flex items-center space-x-2 text-base font-bold text-gray-800 border-l-4 border-red-700 pl-3">
                <Fuel size={18} className="text-red-700" />
                <span>井筒洗井过程可视化</span>
              </h3>
            <div className="bg-gray-50 rounded-lg border border-gray-200 p-4 flex flex-col">
              <div className="flex-1">
                <WellWashVisualizer 
                  mode={wellWashMode}
                  onStatsUpdate={setWellWashStats}
                />
              </div>
            </div>
            </div>
            
            <div className="space-y-4">
              <h3 className="flex items-center space-x-2 text-base font-bold text-gray-800 border-l-4 border-yellow-500 pl-3">
                <Info size={18} className="text-yellow-600" />
                <span>实时监测数据</span>
              </h3>
              <div className="bg-gray-50 rounded-lg border border-gray-200 p-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-gray-50 p-3 rounded-lg">
                    <div className="text-[10px] text-gray-500">泵压</div>
                    <div className="text-lg font-black text-red-700">{wellWashStats.pumpPressure.toFixed(1)} <span className="text-xs text-gray-500">MPa</span></div>
                  </div>
                  <div className="bg-gray-50 p-3 rounded-lg">
                    <div className="text-[10px] text-gray-500">流量</div>
                    <div className="text-lg font-black text-blue-600">{wellWashStats.flowRate.toFixed(0)} <span className="text-xs text-gray-500">L/min</span></div>
                  </div>
                  <div className="bg-gray-50 p-3 rounded-lg">
                    <div className="text-[10px] text-gray-500">温度</div>
                    <div className="text-lg font-black text-amber-600">{wellWashStats.temperature.toFixed(0)} <span className="text-xs text-gray-500">°C</span></div>
                  </div>
                  <div className="bg-gray-50 p-3 rounded-lg">
                    <div className="text-[10px] text-gray-500">杂质度</div>
                    <div className="text-lg font-black text-gray-700">{wellWashStats.debrisLevel.toFixed(0)} <span className="text-xs text-gray-500">%</span></div>
                  </div>
                </div>
              </div>
              
              <div className="bg-gray-50 rounded-lg border border-gray-200 p-4">
                <h3 className="text-sm font-bold text-gray-800 mb-3">工艺说明</h3>
                <div className="space-y-3 text-[11px] text-gray-600">
                  <div className="flex gap-2">
                    <div className="w-8 h-8 rounded bg-blue-100 flex items-center justify-center text-blue-700 font-bold shrink-0">正</div>
                    <p><span className="font-bold text-gray-800">正洗:</span> 洗井液从油管注入，从油套环形空间返出，清洗井筒内的油砂和沉积物</p>
                  </div>
                  <div className="flex gap-2">
                    <div className="w-8 h-8 rounded bg-amber-100 flex items-center justify-center text-amber-700 font-bold shrink-0">反</div>
                    <p><span className="font-bold text-gray-800">反洗:</span> 洗井液从油套环形空间注入，从油管返出，适用于清除近井地带堵塞</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      </div>
    </div>
  );
};

export default HeavyOilVision;
