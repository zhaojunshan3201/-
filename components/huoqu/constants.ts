import { ZoneData } from './types';

export const FIRE_FLOOD_ZONES: ZoneData[] = [
  {
    id: 'burned',
    name: '已燃区 (Burned Zone)',
    color: '#94a3b8',
    description: '燃烧后的区域，主要由干净的砂岩组成，孔隙中充满注入的空气。',
    temperature: '100°C - 300°C',
    chemicalProcess: '热交换与预热注入空气'
  },
  {
    id: 'combustion',
    name: '燃烧带 (Combustion Zone)',
    color: '#ef4444',
    description: '核心反应区，原油中的重质组分（焦炭）在这里与氧气发生氧化放热反应。',
    temperature: '400°C - 700°C',
    chemicalProcess: '剧烈氧化反应 (C + O2 -> CO2 + Q)'
  },
  {
    id: 'cracking',
    name: '裂解结焦带 (Coking/Cracking)',
    color: '#7c2d12',
    description: '受前端高温影响，原油发生热裂解，轻质组分气化，留下重质焦炭作为燃料。',
    temperature: '300°C - 450°C',
    chemicalProcess: '热裂解、蒸馏、结焦'
  },
  {
    id: 'steam',
    name: '蒸汽及热水带 (Steam/Hot Water)',
    color: '#38bdf8',
    description: '燃烧产生的水蒸气和地层水冷凝形成带。热量降低粘度，通过重力泄油和蒸汽驱动推动原油。',
    temperature: '100°C - 250°C',
    chemicalProcess: '相变、粘度降低、蒸汽驱动'
  },
  {
    id: 'oil_bank',
    name: '油墙 (Oil Bank)',
    color: '#b45309',
    description: '由前端各种效应推集而成的原油富集区，饱和度最高。',
    temperature: '40°C - 80°C',
    chemicalProcess: '压力传递、物理位移'
  },
  {
    id: 'cold_oil',
    name: '冷原油区 (Cold Oil)',
    color: '#1e293b',
    description: '尚未受热力波及的原始油藏区域。',
    temperature: '地层原始温度',
    chemicalProcess: '原始储层状态'
  }
];

export const INITIAL_FIRE_FLOOD_PRODUCTION_DATA = [
  { time: 0, oilRate: 10, cumulativeOil: 0, temperature: 30 }
];
