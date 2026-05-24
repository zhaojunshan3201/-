
import { GoogleGenAI } from "@google/genai";
import { ChatMessage } from "../types";

export class GeminiService {
  /**
   * Explains oil field engineering concepts using Gemini 3 and Search Grounding.
   */
  async explainConcept(query: string, history: ChatMessage[]) {
    try {
      // Create a new GoogleGenAI instance right before making an API call 
      // to ensure it uses the most up-to-date API key as per guidelines.
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

      // Use the complex text tasks model: gemini-3-pro-preview
      const response = await ai.models.generateContent({
        model: 'gemini-3-pro-preview',
        contents: [
          ...history.map(h => ({ 
            role: h.role === 'user' ? 'user' : 'model', 
            parts: [{ text: h.content }] 
          })),
          { role: 'user', parts: [{ text: query }] }
        ],
        config: {
          systemInstruction: `你是一位资深的石油工程专家，擅长解释油田压裂（Hydraulic Fracturing）和注汽热采（Steam Injection/EOR）的物理原理。
          请使用专业且通俗易懂的语言回答。你可以解释以下核心概念：
          1. 压裂原理：如何利用高压流体克服地层应力产生裂缝。
          2. 支撑剂作用：如何保持裂缝开启。
          3. 注汽降粘原理：蒸汽热能如何降低原油粘度（流动性提升）。
          4. 吞吐（CSS）与驱替（SAGD）的区别。
          如果用户询问最新技术，请使用搜索功能。`,
          tools: [{ googleSearch: {} }]
        }
      });

      // Using .text property directly and extracting grounding sources from groundingMetadata
      return {
        text: response.text || "抱歉，我无法生成回复。",
        sources: response.candidates?.[0]?.groundingMetadata?.groundingChunks?.map((chunk: any) => ({
          title: chunk.web?.title || '参考来源',
          uri: chunk.web?.uri || '#'
        })) || []
      };
    } catch (error) {
      console.error("Gemini API Error:", error);
      return { text: "由于网络或API限制，暂时无法连接AI专家。", sources: [] };
    }
  }
}
