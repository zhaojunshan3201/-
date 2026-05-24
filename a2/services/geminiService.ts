import { GoogleGenAI } from "@google/genai";

export const getGeminiResponse = async (prompt: string, context: string) => {
  // Fix: Directly check process.env.API_KEY as per guidelines
  if (!process.env.API_KEY) return "API Key not configured.";

  try {
    // Fix: Always use named parameter and pass process.env.API_KEY directly
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      // Fix: Use simple string for contents for text-only tasks
      contents: `你是一位稠油开发专家。稠油注水面临的主要挑战是粘性指进和高含水。当前模拟状态如下：\n${context}\n\n请回答用户关于稠油开发、降粘措施或指进治理的问题：${prompt}`,
      config: {
        systemInstruction: "你是一个专业的稠油油气田开发AI助手。深谙非牛顿流体特性、粘性指进理论及化学驱降粘技术。请用专业、精准的中文提供优化建议。",
        temperature: 0.7,
      },
    });

    // Fix: Access .text property directly (it's a getter, not a method)
    return response.text;
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "抱歉，稠油专家系统暂时离线。";
  }
};