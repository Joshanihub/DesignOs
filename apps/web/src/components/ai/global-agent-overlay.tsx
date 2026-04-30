'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Bot, X, Maximize2, Minimize2, Send, Sparkles, Loader2, Cpu, Check, AlertCircle } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { useSafeFetch } from '@/hooks/use-safe-fetch';
import { useUnifiedAuth } from '@/hooks/use-unified-auth';
import { usePerceptionStore } from '@/lib/ai/perception-store';
import { uploadPerceptualSnapshot } from '@/lib/ai/vision-upload';

interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  isStreaming?: boolean;
}

interface PendingCommand {
  action: string;
  params: any;
  rawText: string;
}

export function GlobalAgentOverlay() {
  const { user } = useUnifiedAuth();
  const { requestCapture } = usePerceptionStore();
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
  const [selectedModel, setSelectedModel] = useState('claude-3-5-sonnet-20241022');
  const [pendingCommand, setPendingCommand] = useState<PendingCommand | null>(null);

  // Vision Automation: Trigger capture when agent requests visual sync
  useEffect(() => {
    if (pendingCommand?.action === 'request_visual_inspection') {
      const handleVisualSync = async () => {
        try {
          const snapshot = await requestCapture();
          if (snapshot && user) {
            const url = await uploadPerceptualSnapshot(user.id, snapshot);
            if (url) {
              // Notify Perception API of the new visual state
              await fetch('/api/agents/perceive', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ visual_snapshot_url: url })
              });
              
              setMessages(prev => [...prev, {
                id: Date.now().toString(),
                role: 'system',
                content: '👁️ Workspace visualized. Perceptual engine updated.'
              }]);
            }
          }
        } catch (err) {
          console.error('Visual sync failed:', err);
        } finally {
          setPendingCommand(null);
        }
      };
      handleVisualSync();
    }
  }, [pendingCommand, requestCapture, user]);
  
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

  const parseCommands = (text: string) => {
    const commandRegex = /\[COMMAND:\s*({.*?})\s*\]/g;
    let match;
    let cleanText = text;
    let foundCommand: PendingCommand | null = null;

    while ((match = commandRegex.exec(text)) !== null) {
      try {
        const cmdData = JSON.parse(match[1]);
        foundCommand = {
          action: cmdData.action,
          params: cmdData.params || {},
          rawText: match[0]
        };
        // Remove command tag from visible text
        cleanText = cleanText.replace(match[0], '').trim();
      } catch (e) {
        console.error('Failed to parse command:', e);
      }
    }

    return { cleanText, foundCommand };
  };

  const handleSend = async () => {
    if (!input.trim() || isTyping) return;

    const userMsg: Message = { id: Date.now().toString(), role: 'user', content: input };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput('');
    setIsTyping(true);
    setPendingCommand(null);

    const assistantMsgId = (Date.now() + 1).toString();
    setMessages(prev => [...prev, { id: assistantMsgId, role: 'assistant', content: '', isStreaming: true }]);

    try {
      let accumulatedContent = '';
      
      await safeStreamFetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: newMessages.map(m => ({ role: m.role, content: m.content })),
          context: { pathname },
          model: selectedModel
        }),
        onChunk: (data) => {
          if (data.content) {
            accumulatedContent += data.content;
            
            // Periodically clean and parse for commands
            const { cleanText, foundCommand } = parseCommands(accumulatedContent);
            
            setMessages(prev => prev.map(m => 
              m.id === assistantMsgId ? { ...m, content: cleanText } : m
            ));

            if (foundCommand) {
              setPendingCommand(foundCommand);
            }
          }
        }
      });

      setMessages(prev => prev.map(m => 
        m.id === assistantMsgId ? { ...m, isStreaming: false } : m
      ));
      setIsTyping(false);

    } catch (err) {
      console.error('Chat error:', err);
      setMessages(prev => prev.map(m => 
        m.id === assistantMsgId ? { ...m, content: "Sorry, I lost connection to the neural brain. Please try again.", isStreaming: false } : m
      ));
      setIsTyping(false);
    }
  };

  const executeCommand = () => {
    if (!pendingCommand) return;
    
    window.dispatchEvent(new CustomEvent('designos-command', { 
      detail: { 
        action: pendingCommand.action, 
        params: pendingCommand.params 
      } 
    }));

    setMessages(prev => [...prev, {
      id: Date.now().toString(),
      role: 'system',
      content: `✅ Executed command: ${pendingCommand.action}`
    }]);

    setPendingCommand(null);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const models = [
    { id: 'claude-3-5-sonnet-20241022', name: 'Claude 3.5 Sonnet', provider: 'Anthropic' },
    { id: 'gpt-4o', name: 'GPT-4o', provider: 'OpenAI' },
    { id: 'claude-3-opus-20240229', name: 'Claude 3 Opus', provider: 'Anthropic' },
  ];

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
    <div className={`fixed bottom-6 right-6 flex flex-col bg-[#0a0a0a]/90 backdrop-blur-2xl border border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.5)] rounded-3xl overflow-hidden z-[9999] transition-all duration-500 ease-out ${
      isExpanded ? 'w-[700px] h-[85vh]' : 'w-[420px] h-[650px] max-h-[85vh]'
    }`}>
      {/* Header with Gold Gradient and Glass Effect */}
      <div className="flex items-center justify-between p-5 border-b border-white/5 bg-gradient-to-r from-black via-[#111] to-[#1a1405]">
        <div className="flex items-center gap-4">
          <div className="p-2 bg-gradient-to-br from-[var(--gold)] to-[var(--gold-light)] rounded-xl shadow-[0_0_15px_rgba(212,175,55,0.3)]">
            <Bot className="w-5 h-5 text-black" />
          </div>
          <div>
            <h3 className="font-black text-xs uppercase tracking-[0.2em] text-[var(--gold)]">Neural Copilot</h3>
            <div className="flex items-center gap-2 group cursor-pointer mt-0.5">
              <Cpu className="w-3 h-3 text-white/40" />
              <select 
                value={selectedModel}
                onChange={(e) => setSelectedModel(e.target.value)}
                className="bg-transparent text-[9px] font-black text-[var(--text-muted)] uppercase tracking-widest outline-none border-none cursor-pointer hover:text-[var(--gold)] transition-colors"
              >
                {models.map(m => (
                  <option key={m.id} value={m.id} className="bg-[#0a0a0a] text-white">{m.name}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setIsExpanded(!isExpanded)} className="p-2 text-white/40 hover:text-[var(--gold)] rounded-lg hover:bg-white/5 transition-all">
            {isExpanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
          <button onClick={() => setIsOpen(false)} className="p-2 text-white/40 hover:text-red-500 rounded-lg hover:bg-red-500/10 transition-all">
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Messages with High Contrast Labels */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6 font-sans text-sm custom-scrollbar bg-black/20">
        {messages.map(msg => (
          <div key={msg.id} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
            <span className="text-[10px] font-black uppercase tracking-widest text-white/20 mb-2 px-1">
              {msg.role === 'user' ? user?.name || 'Local Identity' : 'Neural Core'}
            </span>
            <div className={`max-w-[90%] rounded-2xl p-4 ${
              msg.role === 'user' 
                ? 'bg-[var(--gold)] text-black font-medium rounded-tr-sm shadow-[0_5px_15px_rgba(212,175,55,0.2)]' 
                : msg.role === 'system'
                ? 'bg-green-500/10 border border-green-500/20 text-green-400 text-[10px] font-black uppercase tracking-widest w-full text-center p-2 rounded-lg'
                : 'bg-white/5 border border-white/10 text-[var(--text)] rounded-tl-sm leading-relaxed whitespace-pre-wrap'
            }`}>
              {msg.content}
              {msg.isStreaming && <span className="inline-block w-2 h-4 ml-1 bg-[var(--gold)] animate-pulse" />}
            </div>
          </div>
        ))}
        {isTyping && messages[messages.length - 1]?.role === 'user' && (
          <div className="flex flex-col items-start">
             <span className="text-[10px] font-black uppercase tracking-widest text-white/20 mb-2 px-1">Neural Core</span>
            <div className="bg-white/5 border border-white/10 rounded-2xl rounded-tl-sm p-4 flex gap-1.5 shadow-inner">
              <span className="w-1.5 h-1.5 bg-[var(--gold)] rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
              <span className="w-1.5 h-1.5 bg-[var(--gold)] rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
              <span className="w-1.5 h-1.5 bg-[var(--gold)] rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
            </div>
          </div>
        )}
        
        {/* Pending Command UI with Gold Accents */}
        {pendingCommand && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="bg-gradient-to-br from-[#1a1405] to-black border border-[var(--gold)]/40 rounded-2xl p-5 shadow-[0_10px_30px_rgba(212,175,55,0.15)] relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-8 bg-[var(--gold)]/5 blur-3xl rounded-full -mr-4 -mt-4" />
              <div className="flex items-start gap-4 mb-4 relative z-10">
                <div className="p-3 bg-[var(--gold)]/10 rounded-xl">
                  <Sparkles className="w-5 h-5 text-[var(--gold)]" />
                </div>
                <div>
                  <h4 className="font-black text-xs uppercase tracking-widest text-[var(--gold)]">Orchestration Request</h4>
                  <p className="text-[10px] text-white/60 mt-1">Autonomous action suggested: <span className="text-white font-mono bg-white/5 px-1.5 py-0.5 rounded uppercase">{pendingCommand.action}</span></p>
                </div>
              </div>
              <div className="flex gap-3 justify-end relative z-10">
                <button 
                  onClick={() => setPendingCommand(null)}
                  className="px-4 py-2 text-[10px] font-black uppercase tracking-widest text-white/40 hover:text-white transition-colors"
                >
                  Decline
                </button>
                <button 
                  onClick={executeCommand}
                  className="px-6 py-2 bg-[var(--gold)] text-black rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 hover:scale-[1.02] active:scale-[0.98] transition-all shadow-[0_5px_15px_rgba(212,175,55,0.3)]"
                >
                  <Check className="w-3.5 h-3.5" />
                  Commit Change
                </button>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Context Hint with Motion */}
      {!isTyping && !pendingCommand && messages.length < 3 && (
        <div className="px-6 py-3 text-[10px] font-black uppercase tracking-widest text-[var(--gold)]/60 bg-[#1a1405]/30 border-t border-white/5">
          {getContextHint()}
        </div>
      )}

      {/* Input Field with Glass Effect */}
      <div className="p-6 border-t border-white/5 bg-[#0a0a0a]">
        <div className="relative flex items-center">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Interrogate the Neural Core..."
            className="w-full bg-white/5 border border-white/10 text-sm text-white rounded-2xl pl-5 pr-14 py-4 focus:outline-none focus:border-[var(--gold)]/50 focus:ring-1 focus:ring-[var(--gold)]/30 resize-none transition-all placeholder:text-white/20 custom-scrollbar"
            rows={Math.min(4, Math.max(1, input.split('\n').length))}
            style={{ minHeight: '56px', maxHeight: '160px' }}
          />
          <button 
            onClick={handleSend}
            disabled={!input.trim() || isTyping}
            className="absolute right-3 p-3 bg-gradient-to-br from-[var(--gold)] to-[var(--gold-light)] text-black rounded-xl hover:scale-105 active:scale-95 disabled:opacity-50 disabled:bg-white/10 disabled:text-white/20 disabled:scale-100 transition-all shadow-lg"
          >
            {isTyping ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
          </button>
        </div>
        <div className="mt-4 flex justify-center">
          <p className="text-[9px] font-black uppercase tracking-widest text-white/20 flex items-center gap-2">
            <AlertCircle className="w-3 h-3" />
            Supervised Autonomy Active
          </p>
        </div>
      </div>
    </div>
  );
}
