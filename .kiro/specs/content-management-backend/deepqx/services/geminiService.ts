import { AnalysisResult, DataPoint, MetricConfig } from "../types";

// DeepSeek API Configuration
const API_KEY = "sk-e77b627c80f849fb96b8c7946cf09d97";
const API_URL = "https://api.deepseek.com/chat/completions";

export const analyzeData = async (
  data: DataPoint[],
  metrics: MetricConfig[],
  xAxisKey: string
): Promise<AnalysisResult> => {
  try {
    // 1. Prepare Data Summary (Limit to last 20 records to save tokens)
    const recentData = data.slice(-20);
    
    // 2. Contextualize Thresholds
    const thresholdInfo = metrics
      .filter(m => m.enabled)
      .map(m => {
        let info = `- 指标名称 "${m.key}":`;
        if (m.minThreshold !== undefined) info += ` 下限报警值 ${m.minThreshold}`;
        if (m.maxThreshold !== undefined) info += ` 上限报警值 ${m.maxThreshold}`;
        return info;
      })
      .join('\n');

    // 3. Construct Prompts for DeepSeek
    const systemPrompt = `
      你是一位中国石油行业的资深数据分析专家。
      你的任务是根据提供的“旬度指标统计表”数据进行深度分析，并给出专业的操作建议。
      
      请务必返回纯净的 JSON 格式数据，不要包含 Markdown 代码块标记（如 \`\`\`json）。
      
      返回的 JSON 对象必须包含且仅包含以下三个字段：
      1. "trendAnalysis" (string): 描述曲线的整体走势（上升、下降、平稳），以及指标之间的关联性。请使用专业的工业术语。
      2. "anomalyDetection" (string): 识别是否有点位超出了设定的[上限/下限]，或者在统计学上表现出异常（如突增、骤降）。明确指出异常的时间点和数值。
      3. "recommendations" (string): 针对上述趋势和异常，给现场技术员提出具体的操作建议或整改措施。
    `;

    const userPrompt = `
      **配置与报警阈值:**
      ${thresholdInfo}
      
      **时间轴/周期:** ${xAxisKey}
      
      **近期数据 (JSON):**
      ${JSON.stringify(recentData)}
    `;

    // 4. Call DeepSeek API
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${API_KEY}`
      },
      body: JSON.stringify({
        model: "deepseek-chat",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt }
        ],
        // DeepSeek supports JSON mode to ensure valid output
        response_format: { type: "json_object" },
        temperature: 1.0,
        stream: false
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`DeepSeek API Error: ${response.status} - ${errorText}`);
    }

    const json = await response.json();
    
    // 5. Parse Response
    const content = json.choices?.[0]?.message?.content;
    
    if (!content) {
      throw new Error("AI 返回内容为空");
    }

    // Try to parse the content as JSON
    try {
      return JSON.parse(content) as AnalysisResult;
    } catch (e) {
      console.error("JSON Parse Error", content);
      throw new Error("AI 返回格式错误，无法解析为报告。");
    }

  } catch (error: any) {
    console.error("DeepSeek Service Error:", error);
    // Return a graceful error message to the UI
    throw new Error(error.message || "生成分析报告失败，请检查网络或重试。");
  }
};