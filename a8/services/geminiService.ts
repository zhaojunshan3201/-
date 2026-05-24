
import { GoogleGenAI } from "@google/genai";

/**
 * Fetches expert advice on MEOR using the Gemini 3 Pro model.
 * Uses the latest @google/genai initialization patterns.
 */
export const getGeminiResponse = async (prompt: string) => {
  // Always use a new GoogleGenAI instance with the process.env.API_KEY direct reference
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const response = await ai.models.generateContent({
    // Using gemini-3-pro-preview for high-quality STEM/engineering reasoning
    model: 'gemini-3-pro-preview',
    contents: prompt,
    config: {
      systemInstruction: "你是一位资深的油田工程专家，专门研究微生物采油(MEOR)。请用专业、通俗易懂的中文回答关于微生物降粘、助排、生物表面活性剂、生物气体产生以及驱油效率提升的问题。保持回答的科学性和实用性。"
    }
  });
  // Access the text property directly as per latest guidelines
  return response.text || "无法获取AI响应。";
};
