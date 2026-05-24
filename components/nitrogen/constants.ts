import { NitrogenMechanismInfo } from './types';

export const NITROGEN_MECHANISMS: NitrogenMechanismInfo[] = [
  {
    title: "降低粘度",
    description: "高温蒸汽加热原油，显著降低稠油粘度，增加流动性。",
    icon: "🔥"
  },
  {
    title: "维持压力",
    description: "氮气作为不凝气，填充油层空间，有效补偿地层压力消耗。",
    icon: "🎈"
  },
  {
    title: "隔热作用",
    description: "氮气在油层顶部形成气帘，减少热量向顶板岩层的损失。",
    icon: "🛡️"
  },
  {
    title: "气驱助产",
    description: "依靠氮气的膨胀能和重力超覆作用，提高驱油效率和波及体积。",
    icon: "🚀"
  }
];

export const NITROGEN_SYSTEM_INSTRUCTION = `你是一位石油工程专家，专门研究增强型原油采收率（EOR）技术，特别是"注氮气辅助蒸汽吞吐"（Nitrogen-Assisted Steam Huff and Puff）。
你的任务是以专业、通俗易懂的方式向用户解释该技术的物理化学原理、应用场景、优缺点以及工程细节。
回复请使用中文，并尽量结构化。如果用户询问数学公式或复杂的流体动力学，请提供准确的专业描述。`;
