/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { Sparkles, Send, Bot, User, HelpCircle, FileText, CheckCircle, RefreshCcw, Landmark } from 'lucide-react';

interface Message {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  time: string;
}

export function AICoPilot() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'init_1',
      sender: 'ai',
      text: 'Hello, I am Aura, your Intelligent Hotel Co-Pilot. I am connected directly to your server and live hotel capacity indices. You can ask me to draft a polite late-checkout billing compromise email, generate a welcome note template for an incoming VIP guest of Suite 210, explain our dispute procedures, or review general stats. How can I assist you today?',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || loading) return;

    const userMsg: Message = {
      id: 'user_' + Date.now(),
      sender: 'user',
      text: inputText,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInputText('');
    setLoading(true);

    try {
      const res = await fetch('/api/ai/consult-assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userMsg.text })
      });
      const data = await res.json();
      
      const aiMsg: Message = {
        id: 'ai_' + Date.now(),
        sender: 'ai',
        text: data.reply || data.reply === '' ? data.reply : 'Aura returned an empty response. Verify server status.',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, aiMsg]);
    } catch (err: any) {
      const errorMsg: Message = {
        id: 'error_' + Date.now(),
        sender: 'ai',
        text: 'Aura offline warning: ' + err.message + '. Please ensure your server process in Cloud Run contains valid environment values.',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  const insertPromptHelper = (term: string) => {
    setInputText(term);
  };

  return (
    <div id="ai-copilot-component" className="space-y-6">
      <div>
        <h1 className="text-2xl font-sans font-bold tracking-tight text-slate-900 flex items-center gap-2">
          <Sparkles className="w-6 h-6 text-indigo-600 animate-pulse" />
          Aura Co-Pilot Console
        </h1>
        <p className="text-slate-500 text-sm">Use Gemini API to formulate responses, settle disputes, compose templates, or optimize operations.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        
        {/* Left column info & prompt helper chips */}
        <div className="lg:col-span-1 bg-white p-5 rounded-xl border border-slate-100 shadow-sm space-y-4">
          <span className="text-3xs font-bold text-indigo-700 bg-indigo-50 border border-indigo-100 px-2 py-0.5 rounded uppercase tracking-wider block w-fit">
            Aura AI Utilities
          </span>
          <p className="text-xs text-slate-500 leading-relaxed font-sans">
            Aura matches actual real-time room capacity, arrival schedules, and billing item tallies to help draft letters, guidelines, and notes.
          </p>

          <div className="space-y-2 pt-2 border-t border-slate-50">
            <span className="block text-2xs font-bold text-slate-400 uppercase tracking-widest leading-none mb-1">Interactive Prompts</span>
            
            <button
              onClick={() => insertPromptHelper('Draft a welcome note for a VIP checking in to Penthouse 301 who has requested extra silent working amenities.')}
              className="w-full text-left p-2.5 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-100/50 text-2xs text-slate-700 font-sans cursor-pointer transition-colors block italic"
            >
              "Draft Penthouse Welcome Slip..."
            </button>

            <button
              onClick={() => insertPromptHelper('Create a polite apology response explaining our pet policies for a guest checking in tomorrow who wants to bring multiple large huskies.')}
              className="w-full text-left p-2.5 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-100/50 text-2xs text-slate-700 font-sans cursor-pointer transition-colors block italic"
            >
              "Formulate Husky Pet Policy letter..."
            </button>

            <button
              onClick={() => insertPromptHelper('Generate an email to Alexander Wright politely notifying him regarding the unpaid Spa invoice total of $80.')}
              className="w-full text-left p-2.5 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-100/50 text-2xs text-slate-700 font-sans cursor-pointer transition-colors block italic"
            >
              "Spa balance payment notice email..."
            </button>
          </div>
        </div>

        {/* Live chat panel column */}
        <div className="lg:col-span-3 bg-white border border-slate-100 shadow-sm rounded-xl flex flex-col justify-between h-[520px]">
          
          {/* Main message thread container */}
          <div className="p-5 flex-grow overflow-y-auto space-y-4 scrollbar">
            {messages.map((m) => {
              const isAi = m.sender === 'ai';
              return (
                <div key={m.id} className={`flex items-start gap-3.5 max-w-[85%] ${isAi ? 'mr-auto text-left' : 'ml-auto text-right flex-row-reverse'}`}>
                  <div className={`p-2 rounded-full ${isAi ? 'bg-indigo-50 text-indigo-700' : 'bg-slate-100 text-slate-700'}`}>
                    {isAi ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
                  </div>

                  <div className="space-y-1">
                    <div className={`p-3.5 rounded-2xl text-xs leading-relaxed font-sans ${isAi ? 'bg-slate-50 text-slate-800 rounded-tl-none border border-slate-100' : 'bg-indigo-600 text-white rounded-tr-none'}`}>
                      <p className="whitespace-pre-line font-medium leading-relaxed">{m.text}</p>
                    </div>
                    <span className="block text-4xs text-slate-400 font-mono tracking-wide px-1">
                      {m.time}
                    </span>
                  </div>
                </div>
              );
            })}

            {loading && (
              <div className="flex items-start gap-3.5 max-w-[85%] mr-auto text-left animate-pulse">
                <div className="p-2 bg-indigo-50 text-indigo-750 rounded-full">
                  <Bot className="w-4 h-4 animate-spin" />
                </div>
                <div className="space-y-1">
                  <div className="p-3 bg-slate-50 text-slate-400 text-xs rounded-2xl rounded-tl-none italic border border-slate-50">
                    Aura is reviewing current occupancy charts and synthesizing draft text...
                  </div>
                </div>
              </div>
            )}
            
            <div ref={bottomRef} />
          </div>

          {/* Input control footer */}
          <form onSubmit={handleSendMessage} className="p-4 bg-slate-50 border-t border-slate-100 flex items-center gap-2">
            <input
              type="text"
              required
              disabled={loading}
              placeholder="Ask Aura anything about drafting notes, policies, or checking-in..."
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              className="flex-grow bg-white text-xs border border-slate-205 rounded-xl p-3 focus:ring-1 focus:ring-indigo-400 outline-none pr-10 font-sans"
            />
            <button
              type="submit"
              disabled={loading || !inputText.trim()}
              className="p-3 bg-indigo-605 text-white hover:bg-indigo-500 rounded-xl transition-all cursor-pointer shadow-3xs flex-shrink-0 disabled:bg-slate-200"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>

        </div>

      </div>
    </div>
  );
}
