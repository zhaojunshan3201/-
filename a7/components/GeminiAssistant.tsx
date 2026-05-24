
import React, { useState, useRef, useEffect } from 'react';
import { GeminiService } from '../services/geminiService';
import { ChatMessage, GroundingSource } from '../types';

const GeminiAssistant: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [sources, setSources] = useState<GroundingSource[]>([]);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const gemini = useRef(new GeminiService());

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(scrollToBottom, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const currentInput = input;
    const userMsg: ChatMessage = { role: 'user', content: currentInput };
    
    // Add user message to history immediately for UI feedback
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    // Pass the existing history (before currentInput) to the service
    // which then appends the query to form the full contents
    const result = await gemini.current.explainConcept(currentInput, messages);
    
    setMessages(prev => [...prev, { role: 'assistant', content: result.text }]);
    setSources(result.sources || []);
    setIsLoading(false);
  };

  return (
    <div className="flex flex-col h-full glass-panel rounded-xl overflow-hidden border border-slate-700 shadow-xl">
      <div className="p-4 border-b border-slate-700 bg-slate-800/80 flex justify-between items-center">
        <h3 className="font-bold text-sky-400 flex items-center gap-2">
          <i className="fas fa-robot"></i> AI 技术专家
        </h3>
        {isLoading && <span className="text-xs text-slate-400 animate-pulse font-medium">正在思考...</span>}
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 && (
          <div className="text-slate-500 text-center py-10">
            <div className="bg-sky-500/10 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4">
               <i className="fas fa-comment-dots text-sky-400"></i>
            </div>
            <p className="text-sm font-medium mb-4">您可以询问专家：</p>
            <div className="space-y-2">
              <button onClick={() => setInput("为什么重油开采需要注汽？")} className="w-full text-left text-xs bg-slate-800/50 hover:bg-slate-700 p-2 rounded border border-slate-700 transition-colors">• 为什么重油开采需要注汽？</button>
              <button onClick={() => setInput("水力压裂如何增加地层渗透率？")} className="w-full text-left text-xs bg-slate-800/50 hover:bg-slate-700 p-2 rounded border border-slate-700 transition-colors">• 水力压裂如何增加渗透率？</button>
              <button onClick={() => setInput("蒸汽吞吐和蒸汽驱的区别是什么？")} className="w-full text-left text-xs bg-slate-800/50 hover:bg-slate-700 p-2 rounded border border-slate-700 transition-colors">• 蒸汽吞吐与驱替的区别？</button>
            </div>
          </div>
        )}
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] p-3 rounded-2xl text-sm ${
              msg.role === 'user' ? 'bg-sky-600 text-white rounded-tr-none' : 'bg-slate-700 text-slate-200 rounded-tl-none border border-slate-600'
            }`}>
              {msg.content}
            </div>
          </div>
        ))}
        <div ref={chatEndRef} />
      </div>

      {sources.length > 0 && (
        <div className="px-4 py-2 bg-slate-900/60 border-t border-slate-700">
          <p className="text-[10px] text-slate-500 uppercase tracking-wider mb-2 font-bold flex items-center gap-1">
            <i className="fas fa-link text-[8px]"></i> 搜索结果参考
          </p>
          <div className="flex flex-wrap gap-2">
            {sources.map((s, i) => (
              <a key={i} href={s.uri} target="_blank" rel="noopener noreferrer" 
                 className="text-[10px] bg-slate-800 hover:bg-sky-900/40 text-sky-400 px-2 py-1 rounded transition-colors border border-sky-900/30 truncate max-w-[150px]">
                {s.title}
              </a>
            ))}
          </div>
        </div>
      )}

      <div className="p-4 border-t border-slate-700 bg-slate-800/50">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="输入油田开采相关问题..."
            className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-sky-500 text-slate-200"
          />
          <button 
            onClick={handleSend}
            disabled={isLoading || !input.trim()}
            className="bg-sky-600 hover:bg-sky-500 disabled:bg-slate-700 disabled:text-slate-500 text-white w-10 h-10 flex items-center justify-center rounded-xl transition-all shadow-lg shadow-sky-600/20"
          >
            <i className={`fas ${isLoading ? 'fa-spinner fa-spin' : 'fa-paper-plane'}`}></i>
          </button>
        </div>
      </div>
    </div>
  );
};

export default GeminiAssistant;
