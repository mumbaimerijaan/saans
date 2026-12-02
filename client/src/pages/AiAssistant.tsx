import React, { useState, useRef, useEffect } from 'react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  Bot,
  Send,
  Sparkles,
  ShieldAlert,
  Globe2,
  RefreshCw,
  User
} from 'lucide-react';

interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
  isFallback?: boolean;
  modelUsed?: string;
}

export const AiAssistant: React.FC = () => {
  const { user } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      content: `Hello! I am **AURA AI**, your urban clean-air engineering & resilience copilot across India.

I can help you:
- **3D Room Sizing & DIY Purifiers:** Corsi-Rosenthal blueprints, CADR calculations & MERV 13 selection.
- **Indoor Air Protocols:** Wet mopping routines and window sealing schedules during winter thermal inversions.
- **Location-Tailored Action:** Guidance for Mumbai, Delhi, Pune, Bengaluru, Kolkata, and Chennai.
- **Multilingual:** Chat with me in English, **हिन्दी**, or **मराठी**!

*Note: I provide environmental engineering guidance following CPCB standards, not medical diagnoses.* How can I help today?`,
    }
  ]);

  const [input, setInput] = useState('');
  const [language, setLanguage] = useState<'en' | 'hi' | 'mr'>('en');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const suggestedPrompts = [
    { text: 'What daily clean air routines protect a family with elderly & kids at home?', lang: 'en' as const },
    { text: 'How do students protect cognitive focus during winter exam season?', lang: 'en' as const },
    { text: 'How do I build a DIY Corsi-Rosenthal box purifier with Indian box fans?', lang: 'en' as const },
    { text: 'दिल्ली में स्मॉग और इनवर्जन के दौरान घर को सुरक्षित रखने के उपाय?', lang: 'hi' as const },
    { text: 'मुंबई व पुण्यासाठी घरगुती प्युरिफायर आणि स्वच्छ हवेचे उपाय सांगा.', lang: 'mr' as const },
  ];

  const handleSend = async (contentToSend?: string) => {
    const text = contentToSend || input;
    if (!text.trim() || loading) return;

    const userMsg: ChatMessage = { role: 'user', content: text };
    const newHistory = [...messages, userMsg];
    setMessages(newHistory);
    setInput('');
    setLoading(true);

    let targetCity = user?.city || 'Mumbai';
    const lowerText = text.toLowerCase();
    if (lowerText.includes('delhi') || lowerText.includes('ncr')) targetCity = 'Delhi';
    else if (lowerText.includes('pune')) targetCity = 'Pune';
    else if (lowerText.includes('bengaluru') || lowerText.includes('bangalore')) targetCity = 'Bengaluru';
    else if (lowerText.includes('kolkata')) targetCity = 'Kolkata';
    else if (lowerText.includes('chennai')) targetCity = 'Chennai';

    const outgoingMessages = newHistory
      .filter((_, idx) => idx > 0 || newHistory[0].role === 'user')
      .map(m => ({ role: m.role, content: m.content }));

    try {
      const res = await api.sendAiChat(
        outgoingMessages,
        language,
        185,
        targetCity,
        user?.neighbourhood || 'Bandra West'
      );

      setMessages(prev => [
        ...prev,
        {
          role: 'assistant',
          content: res.content,
          isFallback: res.isFallback,
          modelUsed: res.modelUsed
        }
      ]);
    } catch (err: any) {
      setMessages(prev => [
        ...prev,
        {
          role: 'assistant',
          content: 'Sorry, I encountered an error communicating with the AI service. Please verify your connection or try again.'
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen py-8 text-slate-900 dark:text-slate-100 flex flex-col">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 w-full flex-1 flex flex-col space-y-4">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-violet-700 dark:text-violet-400 uppercase tracking-widest mb-1">
              <Bot className="w-3.5 h-3.5" />
              GenAI Community Clean-Air Copilot
            </div>
            <h1 className="text-2xl font-black text-slate-900 dark:text-white font-display">
              AURA Intelligent Assistant
            </h1>
          </div>

          {/* Language Selector */}
          <div className="flex items-center gap-1.5 bg-white/90 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-1 rounded-2xl text-xs shadow-sm" role="group" aria-label="Language options">
            <Globe2 className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400 ml-1.5" />
            {(['en', 'hi', 'mr'] as const).map(lang => (
              <button
                key={lang}
                onClick={() => setLanguage(lang)}
                aria-label={`Switch response language to ${lang === 'en' ? 'English' : lang === 'hi' ? 'Hindi' : 'Marathi'}`}
                aria-pressed={language === lang}
                className={`btn-streak px-2.5 py-1 rounded-xl font-bold transition-all ${
                  language === lang
                    ? 'bg-gradient-to-r from-cyan-600 to-emerald-500 text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {lang === 'en' ? 'English' : lang === 'hi' ? 'हिन्दी' : 'मराठी'}
              </button>
            ))}
          </div>
        </div>

        {/* Safety Disclaimer Banner */}
        <div className="aura-card p-3.5 rounded-2xl text-[11px] text-slate-600 dark:text-slate-400 flex items-start gap-2.5">
          <ShieldAlert className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
          <div className="leading-relaxed">
            <strong className="text-slate-900 dark:text-slate-200">Public Health &amp; Engineering Guardrails:</strong> AURA AI does not prescribe medication or diagnose symptoms. Recommendations follow CPCB and WHO environmental engineering guidance.
          </div>
        </div>

        {/* Chat Window */}
        <div className="aura-card flex-1 rounded-3xl flex flex-col h-[560px] overflow-hidden">
          
          {/* Messages Container */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.role === 'assistant' && (
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-cyan-500 via-emerald-400 to-violet-500 text-white flex items-center justify-center font-bold flex-shrink-0 mt-0.5 shadow-sm">
                    <Bot className="w-4 h-4" />
                  </div>
                )}

                <div
                  className={`max-w-[85%] rounded-2xl p-4 text-xs leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-gradient-to-r from-cyan-600 to-emerald-500 text-white font-semibold rounded-tr-none shadow-md'
                      : 'bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 rounded-tl-none space-y-2'
                  }`}
                >
                  <div className="whitespace-pre-wrap">{msg.content}</div>

                  {msg.role === 'assistant' && msg.modelUsed && (
                    <div className="mt-2 pt-2 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-[10px] text-slate-500 font-mono">
                      <span>Engine: {msg.modelUsed}</span>
                      {msg.isFallback && <span className="text-cyan-700 dark:text-cyan-400 font-semibold">Grounded Mode</span>}
                    </div>
                  )}
                </div>

                {msg.role === 'user' && (
                  <div className="w-8 h-8 rounded-xl bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200 flex items-center justify-center font-bold text-xs flex-shrink-0 mt-0.5">
                    <User className="w-4 h-4" />
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="flex gap-3 items-center text-slate-500 dark:text-slate-400 text-xs">
                <div className="w-8 h-8 rounded-xl bg-cyan-50 dark:bg-cyan-500/20 text-cyan-600 dark:text-cyan-400 flex items-center justify-center animate-pulse">
                  <Bot className="w-4 h-4" />
                </div>
                <div className="flex items-center gap-1.5 p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                  <RefreshCw className="w-3.5 h-3.5 animate-spin text-cyan-600" />
                  <span>Synthesizing clean air guidance...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Suggested Prompts Pills */}
          <div className="p-3 bg-slate-50/90 dark:bg-slate-900/70 border-t border-slate-200 dark:border-slate-800 overflow-x-auto">
            <div className="flex items-center gap-2 min-w-max text-[11px]">
              <span className="text-slate-600 dark:text-slate-400 flex items-center gap-1 font-bold pl-1">
                <Sparkles className="w-3 h-3 text-violet-500" />
                Suggested:
              </span>
              {suggestedPrompts.map((p, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setLanguage(p.lang);
                    handleSend(p.text);
                  }}
                  className="btn-streak px-3 py-1.5 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 font-medium text-xs shadow-sm"
                >
                  {p.text}
                </button>
              ))}
            </div>
          </div>

          {/* Input Box */}
          <div className="p-3.5 bg-white/95 dark:bg-[#0f1722] border-t border-slate-200 dark:border-slate-800">
            <form
              onSubmit={e => {
                e.preventDefault();
                handleSend();
              }}
              className="flex items-center gap-2"
            >
              <input
                id="ai-prompt-input"
                aria-label="Ask AURA AI assistant about clean air guidance"
                type="text"
                value={input}
                onChange={e => setInput(e.target.value)}
                placeholder={
                  language === 'hi'
                    ? 'AURA AI से पूछें (उदा. DIY प्यूरिफायर, सुरक्षा उपाय)...'
                    : language === 'mr'
                    ? 'AURA AI ला विचारा (उदा. DIY प्युरिफायर, स्वच्छ हवा केंद्रे)...'
                    : 'Ask about 3D purifier CADR, smog mitigation, equipment loans...'
                }
                className="flex-1 bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl px-4 py-2.5 text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500"
              />
              <button
                type="submit"
                disabled={!input.trim() || loading}
                aria-label="Send message to AI assistant"
                className="btn-streak px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-600 to-emerald-500 text-white font-bold text-xs shadow-md flex items-center gap-1.5 disabled:opacity-40"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Send</span>
              </button>
            </form>
          </div>

        </div>

      </div>
    </div>
  );
};
