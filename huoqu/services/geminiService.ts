
import { GoogleGenAI } from "@google/genai";

const API_KEY = process.env.API_KEY || "";

export async function askGeminiAboutFireFlooding(prompt: string) {
  if (!API_KEY) return "API Key not configured. Please check your environment.";
  
  const ai = new GoogleGenAI({ apiKey: API_KEY });
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `你是一个专业的石油工程专家。请回答关于油田火驱（火烧油层）的问题。用户提问：${prompt}`,
      config: {
        temperature: 0.7,
        maxOutputTokens: 500,
      }
    });
    return response.text || "抱歉，我暂时无法回答这个问题。";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "咨询AI专家时出现错误。";
  }
}
