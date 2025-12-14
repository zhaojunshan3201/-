import { GoogleGenAI, Type } from "@google/genai";
import { Dataset, AnalysisResult } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeDataset = async (dataset: Dataset): Promise<AnalysisResult> => {
  const { columns, numericColumns, data } = dataset;
  
  // Sample the data to avoid token limits (first 20 rows + simple stats)
  const sampleData = data.slice(0, 20);
  const totalRows = data.length;
  
  const prompt = `
    Role: You are a Senior Data Analyst at China National Petroleum Corporation (CNPC). 
    Task: Analyze the provided dataset summary and excerpts. Provide professional, objective, and clear insights in SIMPLIFIED CHINESE.
    
    Context:
    - Total Rows: ${totalRows}
    - Columns: ${columns.join(', ')}
    - Numeric Columns: ${numericColumns.join(', ')}
    - Data Sample (First 20 rows): ${JSON.stringify(sampleData)}

    Requirements:
    1. Summary (趋势摘要): Summarize the overall data trends professionally in Chinese.
    2. Key Insights (关键发现): Identify 3 key business insights in Chinese.
    3. Risks (风险预警): Identify 1 potential risk or anomaly in Chinese.
    4. Recommendations (改进建议): Provide 1 strategic recommendation in Chinese.
    
    Output Format: JSON only, strictly matching the schema. All string values MUST be in Chinese.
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
            keyInsights: { 
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            risks: { 
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            recommendations: { 
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          },
          required: ["summary", "keyInsights", "risks", "recommendations"]
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    
    return JSON.parse(text) as AnalysisResult;

  } catch (error) {
    console.error("AI Analysis Failed:", error);
    // Fallback if AI fails
    return {
      summary: "系统无法完成AI智能分析，请检查网络连接或API密钥。",
      keyInsights: ["无法生成见解"],
      risks: ["无法检测风险"],
      recommendations: ["请手动审查数据"]
    };
  }
};