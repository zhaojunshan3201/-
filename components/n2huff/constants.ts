import { N2HuffSimulationPhase, N2HuffPhaseInfo } from './types';

export const N2HUFF_PHASES: N2HuffPhaseInfo[] = [
  {
    id: N2HuffSimulationPhase.INJECTION,
    title: '注入阶段 (Injection)',
    description: '采用氮气前置或氮气同注策略，优化热能波及范围。',
    benefits: [
      '氮气前置：先注入氮气建立气垫，增加近井地层压力并形成隔热层。',
      '氮气同注：氮气与蒸汽混合注入，降低蒸汽分压，提高蒸汽超临界混合效果。',
      '共同作用：大幅度降低原油粘度，并有效扩大热波及体积。'
    ]
  },
  {
    id: N2HuffSimulationPhase.SOAKING,
    title: '焖井阶段 (Soaking)',
    description: '关闭油井，让热量和氮气充分扩散。',
    benefits: [
      '热量传导：蒸汽潜热释放，使原油受热膨胀。',
      '氮气作用：氮气溶解在原油中，产生原油体积膨胀和降粘作用。',
      '重力分异：氮气向地层顶部聚集，占据顶部无效体积。'
    ]
  },
  {
    id: N2HuffSimulationPhase.PRODUCTION,
    title: '回采阶段 (Production)',
    description: '打开油井，利用地层余压和重力进行排采。',
    benefits: [
      '弹性能量：氮气提供的压力支持使回采期地层压力保持更久。',
      '抑制水锥：氮气在顶部堆积，抑制上方水窜。',
      '重力驱动：加热后的原油在重力作用下向井底流动。'
    ]
  }
];

export const N2HUFF_PRODUCTION_DATA = [
  { day: 1, steamOnly: 10, assisted: 12 },
  { day: 5, steamOnly: 45, assisted: 55 },
  { day: 10, steamOnly: 65, assisted: 85 },
  { day: 15, steamOnly: 50, assisted: 80 },
  { day: 20, steamOnly: 30, assisted: 65 },
  { day: 25, steamOnly: 15, assisted: 45 },
  { day: 30, steamOnly: 5, assisted: 25 },
];
