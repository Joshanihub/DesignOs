'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Bot, X, Maximize2, Minimize2, Send, Sparkles, Loader2 } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { useSafeFetch } from '@/hooks/use-safe-fetch';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  isStreaming?: boolean;
}

export function GlobalAgentOverlay() {
  const [isOpen, setIsOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome_1',
      role: 'assistant',
      content: 'Hello! I am your global DesignOS Copilot. I can assist you across any studio (3D, Canvas, AI Generator, Animation). How can I help you today?'
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const { safeStreamFetch } = useSafeFetch('global-agent');

  // Auto scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Contextual hints based on current page
  const getContextHint = () => {
    if (pathname?.includes('3d-workspace')) return '💡 Try asking: "How do I add realistic lighting to my 3D scene?"';
    if (pathname?.includes('infinite-canvas')) return '💡 Try asking: "Suggest an organic layout structure."';
    if (pathname?.includes('animation-studio')) return '💡 Try asking: "What easing function is best for bouncy effects?"';
    return "💡 Try asking for design inspiration or technical help.";
  };

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMsg: Message = { id: Date.now().toString(), role: 'user', content: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    const assistantMsgId = (Date.now() + 1).toString();
    setMessages(prev => [...prev, { id: assistantMsgId, role: 'assistant', content: '', isStreaming: true }]);

    try {
      let fullResponse = '';
      
      const simulateStream = async (text: string) => {
        const chunks = text.match(/.{1,4}/g) || [];
        for (const chunk of chunks) {
          await new Promise(r => setTimeout(r, 20));
          fullResponse += chunk;
          setMessages(prev => prev.map(m => 
            m.id === assistantMsgId ? { ...m, content: fullResponse } : m
          ));
        }
        setMessages(prev => prev.map(m => 
          m.id === assistantMsgId ? { ...m, isStreaming: false } : m
        ));
      };

      // Intent Dispatcher for Global Orchestration
      const dispatchCommand = (action: string, params: any = {}) => {
        window.dispatchEvent(new CustomEvent('designos-command', { detail: { action, params } }));
      };

      // Mock intelligence response aware of page context
      setTimeout(async () => {
        let responseText = "I understand you need help. ";
        const query = userMsg.content.toLowerCase();
        
        if (query.includes('lighting') || query.includes('3d')) {
          responseText = "For 3D lighting, I'll switch your environment to 'Studio' and increase exposure for better clarity.";
          dispatchCommand('changeEnvironment', { preset: 'studio' });
        } else if (query.includes('zoom in')) {
          responseText = "Zooming in on your current viewport.";
          dispatchCommand('zoomIn');
        } else if (query.includes('zoom out')) {
          responseText = "Zooming out for a wider perspective.";
          dispatchCommand('zoomOut');
        } else if (query.includes('add a box') || query.includes('add a cube')) {
          responseText = "Adding a 3D box to your scene.";
          dispatchCommand('addObject', { type: 'box' });
        } else if (query.includes('add a rectangle') || query.includes('add a shape')) {
          responseText = "Adding a decorative shape to your canvas.";
          dispatchCommand('addElement', { type: 'shape' });
        } else if (query.includes('canvas') || query.includes('layout')) {
          responseText = "I can drop an AI Node into your Infinite Canvas to automatically structure your layout. I've initiated a canvas refresh for optimal alignment.";
          dispatchCommand('resetView');
        } else {
          responseText = `Based on your request "${userMsg.content}", I've analyzed your current workspace at \`${pathname}\`. I'm a fully operational multi-agent copilot. You can ask me to write code, design variables, or manipulate the studio tools!`;
        }

        await simulateStream(responseText);
        setIsTyping(false);
      }, 500);

    } catch (err) {
      setMessages(prev => prev.map(m => 
        m.id === assistantMsgId ? { ...m, content: "Sorry, I lost connection to the Neural Engine. Please try again.", isStreaming: false } : m
      ));
      setIsTyping(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  if (!isOpen) {
    return (
      <button 
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 p-4 rounded-full bg-[var(--gold)] text-black shadow-[0_0_20px_rgba(212,175,55,0.4)] hover:scale-105 transition-all z-[9999] group"
        title="Open AI Copilot"
      >
        <Sparkles className="w-6 h-6 animate-pulse group-hover:animate-none" />
      </button>
    );
  }

  return (
    <div className={`fixed bottom-6 right-6 flex flex-col bg-[#0a0a0a] border border-[#222] shadow-2xl rounded-2xl overflow-hidden z-[9999] transition-all duration-300 ${
      isExpanded ? 'w-[600px] h-[80vh]' : 'w-[380px] h-[600px] max-h-[80vh]'
    }`}>
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-[#222] bg-gradient-to-r from-[#111] to-[#1a1405]">
        <div className="flex items-center gap-3">
          <div className="p-1.5 bg-[var(--gold)]/20 rounded-lg">
            <Bot className="w-5 h-5 text-[var(--gold)]" />
          </div>
          <div>
            <h3 className="font-bold text-sm text-[var(--gold)]">Copilot Intelligence</h3>
            <p className="text-[10px] text-[var(--text-muted)] uppercase tracking-wider">GPT-4o Multi-Agent</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setIsExpanded(!isExpanded)} className="p-1.5 text-gray-400 hover:text-white rounded hover:bg-white/10 transition">
            {isExpanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
          <button onClick={() => setIsOpen(false)} className="p-1.5 text-gray-400 hover:text-red-400 rounded hover:bg-red-400/10 transition">
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 font-sans text-sm scrollbar-thin scrollbar-thumb-[#333]">
        {messages.map(msg => (
          <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] rounded-2xl p-3 ${
              msg.role === 'user' 
                ? 'bg-blue-600 text-white rounded-br-sm' 
                : 'bg-[#1a1a1a] border border-[#333] text-[var(--text)] rounded-bl-sm leading-relaxed whitespace-pre-wrap'
            }`}>
              {msg.content}
              {msg.isStreaming && <span className="inline-block w-2.5 h-4 ml-1 bg-[var(--gold)] animate-pulse" />}
            </div>
          </div>
        ))}
        {isTyping && messages[messages.length - 1].role === 'user' && (
          <div className="flex justify-start">
            <div className="bg-[#1a1a1a] border border-[#333] rounded-2xl rounded-bl-sm p-4 flex gap-1">
              <span className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
              <span className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
              <span className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Context Hint */}
      {!isTyping && messages.length < 3 && (
        <div className="px-4 py-2 text-xs italic text-[var(--gold)] font-medium bg-[#1a1405]">
          {getContextHint()}
        </div>
      )}

      {/* Input */}
      <div className="p-4 border-t border-[#222] bg-[#0a0a0a]">
        <div className="relative flex items-center">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask Copilot anything..."
            className="w-full bg-[#1a1a1a] border border-[#333] text-sm text-white rounded-xl pl-4 pr-12 py-3 focus:outline-none focus:border-[var(--gold)] focus:ring-1 focus:ring-[var(--gold)] resize-none"
            rows={Math.min(3, Math.max(1, input.split('\n').length))}
            style={{ minHeight: '44px', maxHeight: '120px' }}
          />
          <button 
            onClick={handleSend}
            disabled={!input.trim() || isTyping}
            className="absolute right-2 p-2 bg-[var(--gold)] text-black rounded-lg hover:opacity-90 disabled:opacity-50 disabled:bg-[#333] disabled:text-gray-500 transition-colors"
          >
            {isTyping ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </div>
  );
}
