
import { GoogleGenAI } from "@google/genai";

const MODEL_NAME = 'gemini-3-flash-preview';

export class GeminiService {
  private ai: GoogleGenAI;

  constructor() {
    this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  }

  async getWashingAdvice(context: string, question: string) {
    try {
      const response = await this.ai.models.generateContent({
        model: MODEL_NAME,
        contents: [
          {
            role: 'user',
            parts: [{ text: `你是一个油田工程专家。当前油井状态：${context}。用户提问：${question}` }]
          }
        ],
        config: {
          systemInstruction: "你是一个资深的油田采油工程专家，擅长解释洗井原理（正洗、反洗）、常见问题处理、洗井液选择以及安全规范。请用专业且通俗易懂的方式回答用户关于油井洗井操作的问题。",
          temperature: 0.7,
        }
      });
      return response.text;
    } catch (error) {
      console.error("Gemini API Error:", error);
      return "抱歉，暂时无法获取专家建议。请检查您的网络或API配置。";
    }
  }
}

export const geminiService = new GeminiService();
