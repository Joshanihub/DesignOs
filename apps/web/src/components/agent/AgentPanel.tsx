'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Send, Loader2, Bot, Sparkles, CheckCircle, AlertCircle, X } from 'lucide-react';

interface AgentMessage {
  id: string;
  type: 'user' | 'agent' | 'system';
  content: string;
  timestamp: Date;
  metadata?: {
    skill?: string;
    execution_time?: number;
    score?: number;
    tools_used?: string[];
    suggestions?: string[];
    steps?: Array<{
      step: string;
      status: 'pending' | 'running' | 'completed' | 'failed';
      result?: any;
    }>;
  };
}

interface AgentPanelProps {
  isOpen: boolean;
  onClose: () => void;
  onExecuteSkill?: (prompt: string, skill?: string) => void;
}

export default function AgentPanel({ isOpen, onClose, onExecuteSkill }: AgentPanelProps) {
  const [messages, setMessages] = useState<AgentMessage[]>([]);
  const [input, setInput] = useState('');
  const [isExecuting, setIsExecuting] = useState(false);
  const [availableSkills, setAvailableSkills] = useState<string[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Load available skills
    const loadSkills = async () => {
      try {
        const response = await fetch('/api/agent');
        const data = await response.json();
        setAvailableSkills(data.skills || []);
      } catch (error) {
        console.error('Failed to load skills:', error);
      }
    };

    if (isOpen) {
      loadSkills();
    }
  }, [isOpen]);

  useEffect(() => {
    // Scroll to bottom when new messages arrive
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const executePrompt = async (prompt: string, selectedSkill?: string) => {
    if (!prompt.trim() || isExecuting) return;

    // Add user message
    const userMessage: AgentMessage = {
      id: Date.now().toString(),
      type: 'user',
      content: prompt,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsExecuting(true);

    // Add thinking message
    const thinkingMessage: AgentMessage = {
      id: (Date.now() + 1).toString(),
      type: 'system',
      content: '🤔 Analyzing request and selecting appropriate skill...',
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, thinkingMessage]);

    try {
      const response = await fetch('/api/agent', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt,
          skill: selectedSkill,
        }),
      });

      const result = await response.json();

      // Remove thinking message
      setMessages(prev => prev.filter(msg => msg.id !== thinkingMessage.id));

      // Add agent response
      const agentMessage: AgentMessage = {
        id: (Date.now() + 2).toString(),
        type: 'agent',
        content: result.success ? '✅ Task completed successfully!' : '❌ Task failed',
        timestamp: new Date(),
        metadata: {
          skill: selectedSkill || 'auto-detected',
          execution_time: result.execution_time,
          score: result.score,
          tools_used: result.tools_used,
          suggestions: result.suggestions,
          steps: result.multi_step_results?.map((stepResult: any, index: number) => ({
            step: stepResult.metadata?.title || `Step ${index + 1}`,
            status: stepResult.success ? 'completed' : 'failed',
            result: stepResult,
          })) || [{
            step: 'Execute task',
            status: result.success ? 'completed' : 'failed',
            result,
          }],
        },
      };

      setMessages(prev => [...prev, agentMessage]);

      // If there's HTML content, add it as a separate message
      if (result.html) {
        const htmlMessage: AgentMessage = {
          id: (Date.now() + 3).toString(),
          type: 'agent',
          content: '📄 Generated HTML code:',
          timestamp: new Date(),
        };

        setMessages(prev => [...prev, htmlMessage]);

        // Add code block with HTML
        const codeMessage: AgentMessage = {
          id: (Date.now() + 4).toString(),
          type: 'agent',
          content: `\`\`\`html\n${result.html}\n\`\`\``,
          timestamp: new Date(),
        };

        setMessages(prev => [...prev, codeMessage]);
      }

      // Show suggestions if any
      if (result.suggestions && result.suggestions.length > 0) {
        const suggestionsMessage: AgentMessage = {
          id: (Date.now() + 5).toString(),
          type: 'agent',
          content: '💡 **Suggestions for improvement:**\n' + result.suggestions.map((s: string) => `- ${s}`).join('\n'),
          timestamp: new Date(),
        };

        setMessages(prev => [...prev, suggestionsMessage]);
      }
    } catch (error) {
      // Remove thinking message
      setMessages(prev => prev.filter(msg => msg.id !== thinkingMessage.id));

      // Add error message
      const errorMessage: AgentMessage = {
        id: (Date.now() + 2).toString(),
        type: 'agent',
        content: '❌ Error executing task. Please try again.',
        timestamp: new Date(),
      };

      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsExecuting(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    executePrompt(input);
  };

  const clearMessages = () => {
    setMessages([]);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-[var(--dark)] border border-[var(--border)] rounded-lg w-full max-w-4xl max-h-[80vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-[var(--border)]">
          <div className="flex items-center gap-3">
            <Bot className="w-5 h-5 text-[var(--gold)]" />
            <h2 className="text-lg font-semibold text-[var(--text)]">DesignOS Agent</h2>
            <Sparkles className="w-4 h-4 text-[var(--gold-light)]" />
          </div>
          <button
            onClick={onClose}
            className="text-[var(--text-muted)] hover:text-[var(--text)] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.length === 0 && (
            <div className="text-center py-8">
              <Bot className="w-12 h-12 text-[var(--gold)] mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-[var(--text)] mb-2">
                Welcome to DesignOS Agent
              </h3>
              <p className="text-[var(--text-muted)] mb-4">
                I can help you with design generation, accessibility fixes, code conversion, and more.
              </p>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2 text-sm">
                {availableSkills.slice(0, 6).map(skill => (
                  <span
                    key={skill}
                    className="bg-[var(--mid)] text-[var(--text-muted)] px-2 py-1 rounded border border-[var(--border)]"
                  >
                    {skill.replace('-', ' ')}
                  </span>
                ))}
              </div>
            </div>
          )}

          {messages.map(message => (
            <div
              key={message.id}
              className={`flex gap-3 ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {message.type !== 'user' && (
                <div className="flex-shrink-0">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    message.type === 'agent' 
                      ? 'bg-[var(--gold)] text-[var(--dark)]' 
                      : 'bg-[var(--mid)] text-[var(--text-muted)]'
                  }`}>
                    {message.type === 'agent' ? (
                      <Bot className="w-4 h-4" />
                    ) : (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    )}
                  </div>
                </div>
              )}
              
              <div className={`max-w-[70%] ${
                message.type === 'user' 
                  ? 'bg-[var(--gold)] text-[var(--dark)]' 
                  : 'bg-[var(--mid)] text-[var(--text)]'
              } rounded-lg p-3`}>
                <div className="text-sm opacity-75 mb-1">
                  {message.timestamp.toLocaleTimeString()}
                </div>
                <div className="prose prose-invert prose-sm max-w-none">
                  {message.content.startsWith('```') ? (
                    <pre className="bg-[var(--dark2)] p-3 rounded overflow-x-auto">
                      <code>{message.content.replace(/```\w*/g, '')}</code>
                    </pre>
                  ) : (
                    <div dangerouslySetInnerHTML={{ __html: message.content.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }} />
                  )}
                </div>
                
                {/* Metadata */}
                {message.metadata && (
                  <div className="mt-3 pt-3 border-t border-[var(--border)] space-y-2">
                    {message.metadata.skill && (
                      <div className="flex items-center gap-2 text-xs">
                        <span className="text-[var(--text-muted)]">Skill:</span>
                        <span className="bg-[var(--gold)]/20 text-[var(--gold)] px-2 py-1 rounded">
                          {message.metadata.skill}
                        </span>
                      </div>
                    )}
                    
                    {message.metadata.execution_time && (
                      <div className="flex items-center gap-2 text-xs">
                        <span className="text-[var(--text-muted)]">Time:</span>
                        <span>{message.metadata.execution_time}ms</span>
                      </div>
                    )}
                    
                    {message.metadata.score !== undefined && (
                      <div className="flex items-center gap-2 text-xs">
                        <span className="text-[var(--text-muted)]">Score:</span>
                        <span className={`${
                          message.metadata.score >= 80 ? 'text-green-400' :
                          message.metadata.score >= 60 ? 'text-yellow-400' : 'text-red-400'
                        }`}>
                          {message.metadata.score}/100
                        </span>
                      </div>
                    )}
                    
                    {message.metadata.tools_used && message.metadata.tools_used.length > 0 && (
                      <div className="flex items-center gap-2 text-xs">
                        <span className="text-[var(--text-muted)]">Tools:</span>
                        <div className="flex gap-1">
                          {message.metadata.tools_used.map(tool => (
                            <span key={tool} className="bg-[var(--dark2)] px-2 py-1 rounded border border-[var(--border)]">
                              {tool}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                    
                    {/* Multi-step progress */}
                    {message.metadata.steps && (
                      <div className="space-y-2">
                        <div className="text-xs text-[var(--text-muted)] mb-2">Progress:</div>
                        {message.metadata.steps.map((step, index) => (
                          <div key={index} className="flex items-center gap-2 text-xs">
                            <div className={`w-4 h-4 rounded-full flex items-center justify-center ${
                              step.status === 'completed' ? 'bg-green-500' :
                              step.status === 'running' ? 'bg-yellow-500 animate-pulse' :
                              step.status === 'failed' ? 'bg-red-500' : 'bg-gray-500'
                            }`}>
                              {step.status === 'completed' ? (
                                <CheckCircle className="w-3 h-3 text-white" />
                              ) : step.status === 'failed' ? (
                                <AlertCircle className="w-3 h-3 text-white" />
                              ) : (
                                <Loader2 className="w-3 h-3 text-white animate-spin" />
                              )}
                            </div>
                            <span className="flex-1">{step.step}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="p-4 border-t border-[var(--border)]">
          <form onSubmit={handleSubmit} className="flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask me to generate, fix, or analyze anything..."
              disabled={isExecuting}
              className="flex-1 bg-[var(--dark2)] border border-[var(--border)] rounded-lg px-4 py-3 text-[var(--text)] placeholder-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--gold)] disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={isExecuting || !input.trim()}
              className="bg-[var(--gold)] text-[var(--dark)] px-6 py-3 rounded-lg font-semibold hover:bg-[var(--gold-light)] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {isExecuting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Executing...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  Execute
                </>
              )}
            </button>
            {messages.length > 0 && (
              <button
                type="button"
                onClick={clearMessages}
                className="bg-[var(--mid)] text-[var(--text-muted)] px-4 py-3 rounded-lg hover:text-[var(--text)] transition-colors"
              >
                Clear
              </button>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}

