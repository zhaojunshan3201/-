
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

export const getTechnicalExplanation = async (userPrompt: string): Promise<string> => {
  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: userPrompt,
      config: {
        systemInstruction: `你是一个资深的石油工程专家，专门研究稠油热采和注气辅助开发技术。
        请用专业、通俗易懂的中文回答关于“注氮气辅助蒸汽吞吐”的问题。
        重点解释氮气的物理化学作用，如：增压、隔热、重力分异、改善波及体积等。`,
        temperature: 0.7,
      },
    });
    return response.text || "抱歉，我暂时无法回答这个问题。";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "咨询服务暂时不可用，请稍后再试。";
  }
};
