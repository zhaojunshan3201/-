import { GoogleGenAI, Type } from "@google/genai";
import { DataSet, AIAnalysisResult } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeData = async (dataSet: DataSet): Promise<AIAnalysisResult> => {
  // We send a sample of the data to avoid token limits, but enough to get context
  const sampleSize = 50;
  const dataSample = dataSet.data.slice(0, sampleSize);
  
  const prompt = `
    你是一个专业的数据分析师，为一个类似中石油这样的大型企业工作。
    请根据以下提供的Excel数据样本进行全面的分析。
    
    文件名: ${dataSet.fileName}
    包含列: ${dataSet.headers.join(', ')}
    数据样本 (前 ${sampleSize} 行):
    ${JSON.stringify(dataSample)}

    请提供以下输出（JSON格式）:
    1. summary: 对数据的整体概览（200字以内）。
    2. keyFindings: 3-5个关键发现，关注趋势、异常值或值得注意的模式。
    3. recommendations: 3-5个基于数据的业务建议或改进措施。

    请用专业的中文回答，语气客观、严谨。
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            keyFindings: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING } 
            },
            recommendations: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING } 
            }
          },
          required: ["summary", "keyFindings", "recommendations"]
        }
      }
    });

    if (response.text) {
      return JSON.parse(response.text) as AIAnalysisResult;
    } else {
      throw new Error("No response from AI");
    }
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    throw error;
  }
};
