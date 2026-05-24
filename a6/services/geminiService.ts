
import { GoogleGenAI, Type } from "@google/genai";

const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const askEngineeringExpert = async (prompt: string, history: {role: 'user' | 'model', parts: {text: string}[]}[]) => {
  const ai = getAI();
  const model = ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: [
      ...history.map(h => ({ role: h.role, parts: h.parts })),
      { role: 'user', parts: [{ text: prompt }] }
    ],
    config: {
      systemInstruction: `你是一名资深的石油采油工程专家，精通油井压裂防沙技术（Fracturing and Sand Control）。
      你的任务是解答用户关于该技术的原理、工艺、材料选择及现场施工问题的咨询。
      请使用专业且通俗易懂的中文回答，可以结合力学、流体力学知识。
      对于防沙技术，重点强调：挡砂原理、导流能力、裂缝闭合压力、支撑剂强度等核心概念。`,
      temperature: 0.7,
    }
  });

  const response = await model;
  return response.text;
};
