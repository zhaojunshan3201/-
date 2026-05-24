
import React, { useState, useRef, useEffect } from 'react';
import { getGeminiExpertAdvice } from '../services/geminiService';
import { Message, SimulationPhase, ReservoirState } from '../types';
import { Send, User, Bot, Loader2 } from 'lucide-react';

interface Props {
  phase: SimulationPhase;
  stats: ReservoirState;
}

const ChatBot: React.FC<Props> = ({ phase, stats }) => {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: '您好！我是油田开发专家。关于稠油蒸汽吞吐的原理、三个阶段的作用或者如何提高采收率，您可以随时向我咨询。' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMsg = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setLoading(true);

    const response = await getGeminiExpertAdvice(userMsg, { phase, stats });
    setMessages(prev => [...prev, { role: 'assistant', content: response }]);
    setLoading(false);
  };

  return (
    <div className="glass-panel rounded-2xl flex flex-col h-[400px]">
      <div className="p-3 border-b border-slate-700 flex items-center space-x-2">
        <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
        <h4 className="text-sm font-bold">专家技术支持 (AI)</h4>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 text-sm">
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`flex max-w-[85%] space-x-2 ${m.role === 'user' ? 'flex-row-reverse space-x-reverse' : 'flex-row'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${m.role === 'user' ? 'bg-blue-600' : 'bg-slate-700'}`}>
                {m.role === 'user' ? <User size={16} /> : <Bot size={16} />}
              </div>
              <div className={`p-3 rounded-2xl ${m.role === 'user' ? 'bg-blue-600 text-white rounded-tr-none' : 'bg-slate-800 text-slate-200 rounded-tl-none'}`}>
                {m.content}
              </div>
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="flex space-x-2">
               <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center">
                 <Loader2 className="animate-spin" size={16} />
               </div>
               <div className="p-3 bg-slate-800 rounded-2xl rounded-tl-none">
                 正在思考中...
               </div>
            </div>
          </div>
        )}
      </div>

      <div className="p-3 border-t border-slate-700 flex space-x-2">
        <input 
          type="text" 
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleSend()}
          placeholder="提问，例如：为什么焖井很重要？"
          className="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button 
          onClick={handleSend}
          className="bg-blue-600 p-2 rounded-xl hover:bg-blue-500 transition-colors"
        >
          <Send size={18} />
        </button>
      </div>
    </div>
  );
};

export default ChatBot;
