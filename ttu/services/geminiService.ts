
import { GoogleGenAI } from "@google/genai";

const API_KEY = process.env.API_KEY || "";

export const getGeminiExpertAdvice = async (userPrompt: string, state: any) => {
  if (!API_KEY) return "请配置 API 密钥以使用 AI 助手。";

  const ai = new GoogleGenAI({ apiKey: API_KEY });
  const model = ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `你是一位石油开发工程专家。当前稠油蒸汽吞吐模拟器的状态如下：
    - 阶段: ${state.phase}
    - 储层温度: ${state.stats.temperature}°C
    - 稠油粘度: ${state.stats.oilViscosity} mPa·s
    - 累积产量: ${state.stats.cumulativeOil} m³
    
    用户问题: ${userPrompt}
    
    请用专业且通俗易懂的方式回答用户关于稠油开发原理的问题。`,
    config: {
      temperature: 0.7,
      maxOutputTokens: 500,
    }
  });

  try {
    const response = await model;
    return response.text || "抱歉，我暂时无法回答。";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "咨询专家时发生错误，请稍后再试。";
  }
};
