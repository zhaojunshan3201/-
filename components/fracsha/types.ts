// a6 - 油田压裂防沙技术原理演示系统类型定义

export enum FracShaSimulationStage {
  INITIAL = 'INITIAL',
  FRACTURING = 'FRACTURING',
  PROPPING = 'PROPPING',
  PRODUCTION = 'PRODUCTION'
}

export interface FracShaSensorData {
  time: number;
  pressure: number;
  flowRate: number;
  sandConcentration: number;
}

export const FRACSHA_STAGES_CONFIG = {
  [FracShaSimulationStage.INITIAL]: {
    title: '初始完井状态',
    description: '油层段已射孔，井筒与地层初步连通，但孔道周围存在污染或细砂产出风险。',
    color: 'text-blue-600'
  },
  [FracShaSimulationStage.FRACTURING]: {
    title: '水力压裂阶段',
    description: '注入高压压裂液，超过地层破裂压力，使地层产生并延伸裂缝，沟通远端油气流道。',
    color: 'text-red-600'
  },
  [FracShaSimulationStage.PROPPING]: {
    title: '支撑剂充填阶段',
    description: '随载液泵入高强度支撑剂（如陶粒、石英砂），充填裂缝并形成高渗透性的防沙屏障。',
    color: 'text-amber-600'
  },
  [FracShaSimulationStage.PRODUCTION]: {
    title: '稳产排液阶段',
    description: '地层压力释放，裂缝闭合在支撑剂上，形成永久高导流通道，同时过滤地层细砂。',
    color: 'text-green-600'
  }
};
