
import { GoogleGenAI } from "@google/genai";

export async function askGeminiAboutTagging(topic: string) {
  try {
    // Initializing GoogleGenAI inside the function to ensure the most up-to-date API key is used
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `你是一名资深的石油采油工程师。请针对以下关于“油井碰泵”或“抽油泵工作原理”的问题提供专业、简洁的解答：\n\n问题：${topic}`,
      config: {
        systemInstruction: "你是一个专业的采油工程助手。回答应包含技术要点，如阀门动作（固定阀、游离阀）、防垢原理、冲程利用率等。语言专业但易懂。",
      }
    });
    return response.text;
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "抱歉，暂时无法获取专家建议。请检查您的网络连接或稍后再试。";
  }
}
