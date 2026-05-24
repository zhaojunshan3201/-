// a7 - 油田压裂注汽开采模拟器类型定义

export enum FracSteamSimulationStep {
  INITIAL = 'INITIAL',
  DRILLING = 'DRILLING',
  FRACTURING = 'FRACTURING',
  STEAM_INJECTION = 'STEAM_INJECTION',
  SOAKING = 'SOAKING',
  PRODUCTION = 'PRODUCTION'
}

export const FRACSTEAM_STEPS = [
  { id: FracSteamSimulationStep.INITIAL, label: "初始地层", icon: "mountain", desc: "原始储层状态，原油粘度极高，几乎不具备流动性。" },
  { id: FracSteamSimulationStep.DRILLING, label: "钻井完井", icon: "arrow-down", desc: "构建水平井网，增加泄油面积，为后续热力采油打下物理基础。" },
  { id: FracSteamSimulationStep.FRACTURING, label: "水力压裂", icon: "burst", desc: "利用超高压流体破开坚硬岩层，制造人工裂缝通道。" },
  { id: FracSteamSimulationStep.STEAM_INJECTION, label: "注汽作业", icon: "fire", desc: "注入300℃以上的高温蒸汽，通过热传导降低原油粘度。" },
  { id: FracSteamSimulationStep.SOAKING, label: "焖井阶段", icon: "hourglass-half", desc: "关井待热量充分扩散，实现地层整体均匀升温。" },
  { id: FracSteamSimulationStep.PRODUCTION, label: "排采生产", icon: "faucet-drip", desc: "原油受热变稀后，在压力差驱动下汇聚并被采出。" }
];
