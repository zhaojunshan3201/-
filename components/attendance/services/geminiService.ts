const DEEPSEEK_API_KEY = "sk-e77b627c80f849fb96b8c7946cf09d97";
const DEEPSEEK_BASE_URL = "https://api.deepseek.com/chat/completions";

export async function analyzeAttendanceData(data: any) {
  try {
    const response = await fetch(DEEPSEEK_BASE_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${DEEPSEEK_API_KEY}`
      },
      body: JSON.stringify({
        model: "deepseek-chat",
        messages: [
          { 
            role: "system", 
            content: "你是一个严格、专业且具有深厚石油工业现场管理背景的行政专家。" 
          },
          { 
            role: "user", 
            content: `分析以下措施班组月度考勤与工作量数据，并给出中文总结建议。数据内容：${JSON.stringify(data)}` 
          }
        ],
        temperature: 0.6
      })
    });

    if (!response.ok) throw new Error("DeepSeek API 请求失败");
    const result = await response.json();
    return result.choices[0].message.content;
  } catch (error) {
    console.error("DeepSeek Analysis Error:", error);
    return "AI 引擎目前繁忙，请稍后再试。";
  }
}

export async function fetchChineseHolidays(year: number) {
  try {
    const response = await fetch(DEEPSEEK_BASE_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${DEEPSEEK_API_KEY}`
      },
      body: JSON.stringify({
        model: "deepseek-chat",
        messages: [
          { 
            role: "system", 
            content: "你是一个行政助手。返回必须是纯 JSON 格式，不要包含任何 Markdown 代码块。" 
          },
          { 
            role: "user", 
            content: `请提供 ${year} 年中国法定节假日和调休安排。必须返回如下结构的 JSON 对象: {"holidays": [{"date": "YYYY-MM-DD", "name": "节日名"}], "shifts": [{"date": "YYYY-MM-DD", "name": "补班"}]}` 
          }
        ],
        response_format: { type: "json_object" },
        temperature: 0.2
      })
    });

    if (!response.ok) throw new Error("Network response was not ok");
    const result = await response.json();
    const content = result.choices[0].message.content;
    return typeof content === 'string' ? JSON.parse(content) : content;
  } catch (error) {
    console.error("DeepSeek Fetch Error:", error);
    throw error;
  }
}
