import React, { useState, useEffect, useRef } from 'react';
import { Bot, X, Send, Sparkles, AlertCircle, CheckCircle2, ChevronDown, ChevronUp, Maximize2, Minimize2 } from 'lucide-react';

export default function AIAssistantWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState(null);
  const messagesEndRef = useRef(null);

  const projectId = 1;

  useEffect(() => {
    if (isOpen && !sessionId) {
      initSession();
    }
  }, [isOpen]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const initSession = async () => {
    try {
      const res = await fetch(`http://localhost:8000/api/v1/projects/${projectId}/chat/session`);
      const data = await res.json();
      setSessionId(data.id);
      
      if (data.messages && data.messages.length > 0) {
        setMessages(data.messages);
      } else {
        // Initial greeting
        setMessages([
          {
            id: 'init',
            role: 'assistant',
            content: "Hi! I'm DevLens AI. I have access to your project's current sprint data, risks, and developer metrics. How can I help you today?",
            confidence: 'High'
          }
        ]);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const sendMessage = async () => {
    if (!inputValue.trim()) return;

    const userMessage = {
      id: Date.now(),
      role: 'user',
      content: inputValue
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setLoading(true);

    try {
      const res = await fetch(`http://localhost:8000/api/v1/projects/${projectId}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userMessage.content,
          session_id: sessionId
        })
      });
      
      const aiResponse = await res.json();
      setMessages(prev => [...prev, aiResponse]);
    } catch (err) {
      console.error(err);
      setMessages(prev => [...prev, {
        id: Date.now(),
        role: 'assistant',
        content: "Sorry, I encountered a network error while trying to reach the RAG engine.",
        confidence: 'Low'
      }]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const getConfidenceBadge = (confidence) => {
    if (!confidence) return null;
    switch (confidence.toLowerCase()) {
      case 'high':
        return <span className="inline-flex items-center gap-1 text-[10px] font-medium text-emerald-400 bg-emerald-400/10 px-1.5 py-0.5 rounded ml-2"><CheckCircle2 className="w-3 h-3" /> High Confidence</span>;
      case 'medium':
        return <span className="inline-flex items-center gap-1 text-[10px] font-medium text-amber-400 bg-amber-400/10 px-1.5 py-0.5 rounded ml-2"><AlertCircle className="w-3 h-3" /> Medium Confidence</span>;
      case 'low':
        return <span className="inline-flex items-center gap-1 text-[10px] font-medium text-rose-400 bg-rose-400/10 px-1.5 py-0.5 rounded ml-2"><AlertCircle className="w-3 h-3" /> Low Confidence</span>;
      default:
        return null;
    }
  };

  if (!isOpen) {
    return (
      <button 
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 p-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-full shadow-2xl hover:shadow-indigo-500/50 transition-all z-50 flex items-center justify-center group"
      >
        <Bot className="w-6 h-6 group-hover:scale-110 transition-transform" />
      </button>
    );
  }

  return (
    <div className={`fixed bottom-6 right-6 bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl flex flex-col z-50 transition-all overflow-hidden
      ${isExpanded ? 'w-[800px] h-[80vh]' : 'w-[380px] h-[600px]'}
    `}>
      {/* Header */}
      <div className="bg-indigo-600 p-4 flex justify-between items-center shrink-0">
        <div className="flex items-center gap-3">
          <div className="bg-white/20 p-2 rounded-lg">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="font-bold text-white leading-tight">DevLens AI</h3>
            <p className="text-xs text-indigo-200">Context-Aware Project Assistant</p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-white/80">
          <button onClick={() => setIsExpanded(!isExpanded)} className="p-1 hover:bg-white/20 rounded transition-colors">
            {isExpanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
          <button onClick={() => setIsOpen(false)} className="p-1 hover:bg-white/20 rounded transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-950">
        {messages.map((msg, idx) => (
          <div key={msg.id || idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] rounded-2xl p-3 ${
              msg.role === 'user' 
                ? 'bg-indigo-600 text-white rounded-br-sm' 
                : 'bg-slate-800 text-slate-200 border border-slate-700 rounded-bl-sm'
            }`}>
              {msg.role === 'assistant' && (
                <div className="flex items-center mb-1">
                  <Bot className="w-4 h-4 text-indigo-400 mr-1" />
                  <span className="text-xs font-bold text-indigo-400">AI</span>
                  {getConfidenceBadge(msg.confidence)}
                </div>
              )}
              <div className="text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</div>
              
              {msg.action_taken && (
                <div className="mt-2 text-xs bg-indigo-500/20 text-indigo-300 px-2 py-1 rounded inline-block border border-indigo-500/30">
                  ⚡ Suggested Action: {msg.action_taken}
                </div>
              )}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-slate-800 border border-slate-700 rounded-2xl rounded-bl-sm p-4 flex gap-2 items-center">
              <div className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
              <div className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
              <div className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 bg-slate-900 border-t border-slate-800 shrink-0">
        <div className="relative">
          <textarea
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask about the sprint, risks, or team health..."
            className="w-full bg-slate-800 border border-slate-700 text-slate-200 text-sm rounded-xl pl-4 pr-12 py-3 focus:outline-none focus:border-indigo-500 resize-none h-[52px]"
            rows={1}
          />
          <button 
            onClick={sendMessage}
            disabled={!inputValue.trim() || loading}
            className="absolute right-2 top-2 p-1.5 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-700 text-white rounded-lg transition-colors"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
        <p className="text-[10px] text-center text-slate-500 mt-2">
          AI generated. Check metrics for accuracy.
        </p>
      </div>
    </div>
  );
}
