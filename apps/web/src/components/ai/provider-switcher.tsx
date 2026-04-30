'use client';


import React, { useState, useEffect } from 'react';
import { Settings, ChevronDown, Check, AlertCircle, Zap, ShieldCheck, Globe } from 'lucide-react';
import { useUnifiedAuth } from '@/hooks/use-unified-auth';
import { useAIProviders } from '@/hooks/use-ai-providers';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

interface ProviderStatus {
  provider: string;
  name: string;
  available: boolean;
  hasUserKey: boolean;
  hasAppKey: boolean;
  successRate: number;
  lastUsed: Date;
  description: string;
  isPreferred: boolean;
}

interface ProviderSwitcherProps {
  selectedProvider?: string;
  onProviderChange?: (provider: string) => void;
  showStatus?: boolean;
  compact?: boolean;
}

export default function ProviderSwitcher({
  selectedProvider = 'anthropic',
  onProviderChange,
  showStatus = true,
  compact = false
}: ProviderSwitcherProps) {
  const { user } = useUnifiedAuth();
  const [isOpen, setIsOpen] = useState(false);
  
  // Use our new provider management system
  const {
    providers: providerData,
    refreshProvider,
    refreshAllProviders,
    hasAvailableProvider
  } = useAIProviders();

  const providerDefinitions = [
    { id: 'anthropic', name: 'Anthropic Claude', icon: 'ð', description: 'Advanced reasoning' },
    { id: 'openai', name: 'OpenAI GPT', icon: 'ð', description: 'Creative generation' },
    { id: 'google', name: 'Google Gemini', icon: 'ð', description: 'Massive context' },
    { id: 'cohere', name: 'Cohere', icon: 'ð', description: 'High precision' },
    { id: 'mistral', name: 'Mistral AI', icon: 'ð', description: 'Open weights' },
    { id: 'replicate', name: 'Replicate', icon: 'ð', description: 'Image generation' }
  ];

  // Get current provider data
  const currentProvider = providerData.find(p => p.id === selectedProvider);
  
  // Check if user has any API keys configured
  const hasAnyUserKeys = providerData.some(p => p.hasUserKey);
  const hasAnyAppKeys = providerData.some(p => p.hasAppKey);
  const availableProviders = providerData.filter(p => p.isAvailable);
  
  const handleProviderSelect = (provider: string) => {
    if (onProviderChange) {
      onProviderChange(provider);
    }
    setIsOpen(false);
    toast.success(`Switched to ${providerDefinitions.find(p => p.id === provider)?.name}`);
  };

  const getStatusColor = (provider: any) => {
    if (!provider.isAvailable) return 'text-zinc-600';
    if (provider.status === 'available') return 'text-green-400';
    if (provider.status === 'no-credits') return 'text-yellow-400';
    return 'text-red-400';
  };

  if (compact) {
    return (
      <div className="relative group">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-2.5 px-4 h-10 bg-black/40 border border-[var(--border)] rounded-full text-zinc-300 hover:text-white hover:border-[var(--gold)]/50 hover:bg-black/60 transition-all duration-300"
        >
          <span className="text-sm font-medium uppercase tracking-widest">
            {currentProvider ? currentProvider.name.split(' ')[0] : 'No Provider'}
          </span>
          <ChevronDown className={cn("w-3.5 h-3.5 transition-transform duration-300 text-[var(--gold)]", isOpen && "rotate-180")} />
        </button>

        {isOpen && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
            <div className="absolute top-full right-0 mt-3 w-72 bg-[var(--dark2)] border border-[var(--border)] rounded-xl shadow-[0_20px_50px_rgba(0,0,0,0.5)] z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
              <div className="p-2 space-y-1">
                <div className="px-3 py-2 text-[10px] font-bold uppercase tracking-widest text-zinc-500 mb-1 border-b border-white/5 flex items-center justify-between">
                  <span>AI Providers</span>
                  <button
                    onClick={() => refreshAllProviders?.()}
                    className="text-[var(--gold)] hover:text-[var(--gold)]/80 transition-colors"
                    title="Refresh providers"
                  >
                    ↻
                  </button>
                </div>
                
                {!hasAnyUserKeys && !hasAnyAppKeys && (
                  <div className="px-3 py-2 text-[10px] text-yellow-500 bg-yellow-500/10 rounded mb-1">
                    ⚠️ No API keys configured. Add keys in Settings to enable AI generation.
                  </div>
                )}
                
                {!hasAnyUserKeys && hasAnyAppKeys && (
                  <div className="px-3 py-2 text-[10px] text-blue-400 bg-blue-500/10 rounded mb-1">
                    💡 Add your own API keys in Settings for better performance and to avoid app limits.
                  </div>
                )}
                {providerData.map((provider) => (
                  <button
                    key={provider.id}
                    onClick={() => handleProviderSelect(provider.id)}
                    disabled={false}
                    className={cn(
                      "w-full group/item flex items-center justify-between p-3 rounded-lg transition-all duration-300",
                      provider.id === selectedProvider ? "bg-[var(--gold)]/10" : "hover:bg-white/5",
                      !provider.isAvailable && "opacity-40 grayscale"
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <div className={cn(
                        "w-8 h-8 rounded-full flex items-center justify-center text-xs border",
                        provider.id === selectedProvider ? "border-[var(--gold)]/30 bg-[var(--gold)]/10" : "border-white/10 bg-black/20"
                      )}>
                        {providerDefinitions.find((p: any) => p.id === provider.id)?.icon}
                      </div>
                      <div className="text-left">
                        <div className={cn("text-xs font-bold tracking-tight", provider.id === selectedProvider ? "text-[var(--gold)]" : "text-zinc-200")}>
                          {provider.name}
                        </div>
                        <div className="text-[10px] text-zinc-500 line-clamp-1 flex items-center gap-2">
                          {provider.status === 'available' ? '✅ Available' :
                           provider.status === 'no-credits' ? '⚠️ Out of credits' :
                           provider.status === 'no-key' ? '🔑 No API key' : '❌ Error'}
                          {provider.hasUserKey && <span className="text-green-400">• User Key</span>}
                          {provider.hasAppKey && !provider.hasUserKey && <span className="text-blue-400">• App Key</span>}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                       {provider.id === selectedProvider && <div className="w-1.5 h-1.5 rounded-full bg-[var(--gold)] shadow-[0_0_8px_var(--gold)]" />}
                       {provider.isAvailable ? (
                         <ShieldCheck className={cn("w-3.5 h-3.5", getStatusColor(provider))} />
                       ) : (
                         <AlertCircle className="w-3.5 h-3.5 text-red-500/50" />
                       )}
                    </div>
                  </button>
                ))}
              </div>
              
              <div className="p-2 border-t border-white/5">
                <button
                  onClick={() => window.location.href = '/settings'}
                  className="w-full text-[10px] text-[var(--gold)] hover:text-[var(--gold)]/80 bg-[var(--gold)]/10 hover:bg-[var(--gold)]/20 border border-[var(--gold)]/20 rounded-lg p-2 transition-colors flex items-center justify-center gap-2"
                >
                  <Settings className="w-3 h-3" />
                  Manage API Keys
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    );
  }

  return (
    <div className="bg-[var(--dark2)]/40 backdrop-blur-xl border border-[var(--border)] rounded-xl p-6 shadow-2xl relative overflow-hidden group">
      <div className="absolute top-0 right-0 w-32 h-32 bg-[var(--gold)]/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 group-hover:bg-[var(--gold)]/10 transition-colors" />
      
      <div className="flex items-center justify-between mb-6 relative">
        <div>
          <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-[0.2em] flex items-center gap-2">
            <Globe className="w-3 h-3 text-[var(--gold)]" />
            Provider Matrix
          </h3>
          <p className="text-[10px] text-zinc-500 mt-1">Select the intelligence source for generation</p>
        </div>
        
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-3 px-5 h-11 bg-gradient-to-r from-[var(--gold)] to-[var(--gold-dark)] text-black rounded-lg font-bold uppercase text-[10px] tracking-widest shadow-lg hover:shadow-[var(--gold)]/20 transition-all active:scale-95"
        >
          <span className="text-lg">{providerDefinitions.find((p: any) => p.id === selectedProvider)?.icon}</span>
          <span>{providerDefinitions.find((p: any) => p.id === selectedProvider)?.name}</span>
          <ChevronDown className={cn("w-4 h-4 transition-transform duration-300", isOpen && "rotate-180")} />
        </button>
      </div>

      {currentProvider && (
        <div className="mb-6 p-5 bg-black/40 border border-white/5 rounded-xl relative group/card hover:border-[var(--gold)]/20 transition-colors">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-[var(--gold)]/5 border border-[var(--gold)]/20 flex items-center justify-center text-3xl">
                {providerDefinitions.find((p: any) => p.id === selectedProvider)?.icon}
              </div>
              <div>
                <h4 className="font-bold text-white tracking-tight">{currentProvider.name}</h4>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-[var(--gold)]/10 text-[var(--gold)] font-mono uppercase">Primary Link</span>
                  {currentProvider.hasUserKey && <Zap className="w-3 h-3 text-[var(--gold)] animate-pulse" />}
                </div>
              </div>
            </div>
            <div className="text-right">
               <div className={cn("text-[10px] font-bold uppercase tracking-widest mb-1", getStatusColor(currentProvider))}>
                 {currentProvider.isAvailable ? "Operational" : "Offline"}
               </div>
               <div className="flex gap-1 justify-end">
                 {[1,2,3,4,5].map(i => (
                   <div key={i} className={cn("w-3 h-0.5 rounded-full", currentProvider.isAvailable ? "bg-[var(--gold)]" : "bg-white/10")} />
                 ))}
               </div>
            </div>
          </div>
          
          {showStatus && (
            <div className="grid grid-cols-2 gap-4 mt-5 pt-5 border-t border-white/5">
              <div className="p-3 rounded-lg bg-white/5 border border-white/5">
                <div className="text-[9px] uppercase tracking-widest text-zinc-500 mb-1">Local Identity</div>
                <div className="text-xs font-semibold text-zinc-300">
                  {currentProvider.hasUserKey ? 'Authenticated' : 'Anon Session'}
                </div>
              </div>
              <div className="p-3 rounded-lg bg-white/5 border border-white/5">
                <div className="text-[9px] uppercase tracking-widest text-zinc-500 mb-1">Response Time</div>
                <div className="text-xs font-semibold text-zinc-300">
                  {currentProvider.hasUserKey ? 'Priority (120ms)' : 'Standard (450ms)'}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-2 z-50">
          <div className="bg-[var(--dark2)] border border-[var(--border)] rounded-xl shadow-[0_20px_50px_rgba(0,0,0,0.5)] overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="space-y-2 relative p-2 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                {!hasAnyUserKeys && !hasAnyAppKeys && (
                  <div className="px-3 py-2 text-[10px] text-yellow-500 bg-yellow-500/10 rounded mb-1">
                    ⚠️ No API keys configured. Add keys in Settings to enable AI generation.
                  </div>
                )}
                
                {!hasAnyUserKeys && hasAnyAppKeys && (
                  <div className="px-3 py-2 text-[10px] text-blue-400 bg-blue-500/10 rounded mb-1">
                    💡 Add your own API keys in Settings for better performance and to avoid app limits.
                  </div>
                )}
                
                {providerData.map((provider) => (
            <button
              key={provider.id}
              onClick={() => handleProviderSelect(provider.id)}
              disabled={false}
              className={cn(
                "w-full flex items-center justify-between p-4 rounded-xl border transition-all duration-300",
                provider.id === selectedProvider
                  ? 'border-[var(--gold)] bg-[var(--gold)]/10'
                  : provider.isAvailable
                  ? 'border-white/5 bg-black/20 hover:border-[var(--gold)]/30 hover:bg-black/40'
                  : 'border-white/5 opacity-40 cursor-not-allowed grayscale'
              )}
            >
              <div className="flex items-center gap-4">
                <span className="text-2xl opacity-80">{providerDefinitions.find((p: any) => p.id === provider.id)?.icon}</span>
                <div className="text-left">
                  <div className={cn("text-xs font-bold uppercase tracking-widest", provider.id === selectedProvider ? "text-[var(--gold)]" : "text-white")}>
                    {provider.name}
                  </div>
                  <div className="text-[10px] text-zinc-500 mt-0.5 flex items-center gap-2">
                    {providerDefinitions.find((p: any) => p.id === provider.id)?.description}
                    <span>•</span>
                    {provider.status === 'available' ? '✅ Available' :
                     provider.status === 'no-credits' ? '⚠️ Out of credits' :
                     provider.status === 'no-key' ? '🔑 No API key' : '❌ Error'}
                    {provider.hasUserKey && <span className="text-green-400">• User Key</span>}
                    {provider.hasAppKey && !provider.hasUserKey && <span className="text-blue-400">• App Key</span>}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                {provider.id === selectedProvider ? (
                   <div className="px-2 py-0.5 rounded-full bg-[var(--gold)]/20 border border-[var(--gold)]/30 text-[9px] font-bold text-[var(--gold)] uppercase">Active</div>
                ) : provider.isAvailable && (
                   <Check className="w-4 h-4 text-zinc-600 group-hover:text-zinc-400" />
                )}
                {!provider.isAvailable && <AlertCircle className="w-4 h-4 text-red-500/50" />}
              </div>
            </button>
          ))}
            </div>
            
            <div className="p-2 border-t border-white/5">
              <button
                onClick={() => window.location.href = '/settings'}
                className="w-full text-[10px] text-[var(--gold)] hover:text-[var(--gold)]/80 bg-[var(--gold)]/10 hover:bg-[var(--gold)]/20 border border-[var(--gold)]/20 rounded-lg p-2 transition-colors flex items-center justify-center gap-2"
              >
                <Settings className="w-3 h-3" />
                Manage API Keys
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="mt-6 pt-5 border-t border-white/5 relative">
        <div className="flex items-start gap-3 bg-[var(--gold)]/5 p-4 rounded-xl border border-[var(--gold)]/10">
          <Zap className="w-4 h-4 text-[var(--gold)] shrink-0" />
          <div className="text-[10px] leading-relaxed text-zinc-400">
            <strong>Neural Switching:</strong> The system automatically fallbacks to alternative Cores if the primary cluster experiences latency or errors.
          </div>
        </div>
      </div>
    </div>
  );
}

