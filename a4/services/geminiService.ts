
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getEngineeringInsight = async (params: {
  viscosity: number,
  voidage: number,
  currentRecovery: number,
  waterCut: number
}) => {
  const prompt = `
    As a senior reservoir engineer, analyze the following status of a heavy oil waterflooding project:
    - Oil Viscosity: ${params.viscosity} mPa·s
    - Current Voidage: ${Math.round(params.voidage * 100)}% (Pressure depletion)
    - Current Recovery Factor: ${Math.round(params.currentRecovery * 100)}%
    - Current Water Cut: ${Math.round(params.waterCut * 100)}%

    Explain the physics occurring in this depleted heavy oil reservoir. Discuss:
    1. The 'Fill-up' period (filling voidage).
    2. Viscous fingering risk given the viscosity ratio.
    3. Recommendations for injection optimization.
    Keep the tone professional and the explanation concise (under 250 words). Provide the answer in Chinese.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    return response.text;
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "无法获取专家建议，请检查网络或API配置。";
  }
};
