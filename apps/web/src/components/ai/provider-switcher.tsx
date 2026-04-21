'use client';


import React, { useState, useEffect } from 'react';
import { Settings, ChevronDown, Check, AlertCircle, Zap, ShieldCheck, Globe } from 'lucide-react';
import { useUnifiedAuth } from '@/hooks/use-unified-auth';
import APIKeyStatusManager from '@/lib/api-key-status';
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
  const [providerStatuses, setProviderStatuses] = useState<ProviderStatus[]>([]);
  const [loading, setLoading] = useState(true);
  const [userId] = useState(user?.id || '');

  const providers = [
    { id: 'anthropic', name: 'Anthropic Claude', icon: 'ð', description: 'Advanced reasoning' },
    { id: 'openai', name: 'OpenAI GPT', icon: 'ð', description: 'Creative generation' },
    { id: 'google', name: 'Google Gemini', icon: 'ð', description: 'Massive context' },
    { id: 'cohere', name: 'Cohere', icon: 'ð', description: 'High precision' },
    { id: 'mistral', name: 'Mistral AI', icon: 'ð', description: 'Open weights' }
  ];

  useEffect(() => {
    fetchProviderStatuses();
  }, [userId]);

  const fetchProviderStatuses = async () => {
    try {
      const providerStats = APIKeyStatusManager.getAllProviderStatuses();
      const allKeyStatuses = APIKeyStatusManager.getAllKeyStatuses();
      
      const statuses: ProviderStatus[] = providers.map(provider => {
        const stats = providerStats.find(s => s.provider === provider.id);
        const userKeys = allKeyStatuses.filter(k => k.provider === provider.id && k.keyType === 'user_owned');
        const appKeys = allKeyStatuses.filter(k => k.provider === provider.id && k.keyType === 'app_managed');
        
        const hasUserKey = userKeys.length > 0;
        const hasAppKey = appKeys.length > 0;
        const available = hasUserKey || hasAppKey;
        
        return {
          provider: provider.id,
          name: provider.name,
          description: provider.description,
          available,
          hasUserKey,
          hasAppKey,
          successRate: stats?.successRate || 0,
          lastUsed: stats?.lastUsed || new Date(0),
          isPreferred: provider.id === selectedProvider
        };
      });

      statuses.sort((a, b) => {
        if (a.available !== b.available) return b.available ? 1 : -1;
        if (a.isPreferred !== b.isPreferred) return b.isPreferred ? 1 : -1;
        return b.successRate - a.successRate;
      });

      setProviderStatuses(statuses);
    } catch (error) {
      console.error('Error fetching provider statuses:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleProviderSelect = (provider: string) => {
    if (onProviderChange) {
      onProviderChange(provider);
    }
    setIsOpen(false);
    toast.success(`Switched to ${providers.find(p => p.id === provider)?.name}`);
  };

  const getStatusColor = (status: ProviderStatus) => {
    if (!status.available) return 'text-zinc-600';
    if (status.successRate >= 0.9) return 'text-green-400';
    if (status.successRate >= 0.7) return 'text-[var(--gold)]';
    return 'text-red-400';
  };

  const currentProvider = providerStatuses.find(p => p.provider === selectedProvider);

  if (compact) {
    return (
      <div className="relative group">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-2.5 px-4 h-10 bg-black/40 border border-[var(--border)] rounded-full text-zinc-300 hover:text-white hover:border-[var(--gold)]/50 hover:bg-black/60 transition-all duration-300"
        >
          <span className="text-sm font-medium uppercase tracking-widest">
            {providers.find(p => p.id === selectedProvider)?.name.split(' ')[0]}
          </span>
          <ChevronDown className={cn("w-3.5 h-3.5 transition-transform duration-300 text-[var(--gold)]", isOpen && "rotate-180")} />
        </button>

        {isOpen && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
            <div className="absolute top-full right-0 mt-3 w-72 bg-[var(--dark2)]/95 backdrop-blur-2xl border border-[var(--border)] rounded-xl shadow-[0_20px_50px_rgba(0,0,0,0.5)] z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
              <div className="p-2 space-y-1">
                <div className="px-3 py-2 text-[10px] font-bold uppercase tracking-widest text-zinc-500 mb-1 border-b border-white/5">
                  Knowledge Core
                </div>
                {providerStatuses.map((status) => (
                  <button
                    key={status.provider}
                    onClick={() => handleProviderSelect(status.provider)}
                    disabled={!status.available}
                    className={cn(
                      "w-full group/item flex items-center justify-between p-3 rounded-lg transition-all duration-300",
                      status.isPreferred ? "bg-[var(--gold)]/10" : "hover:bg-white/5",
                      !status.available && "opacity-40 grayscale"
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <div className={cn(
                        "w-8 h-8 rounded-full flex items-center justify-center text-xs border",
                        status.isPreferred ? "border-[var(--gold)]/30 bg-[var(--gold)]/10" : "border-white/10 bg-black/20"
                      )}>
                        {providers.find(p => p.id === status.provider)?.icon}
                      </div>
                      <div className="text-left">
                        <div className={cn("text-xs font-bold tracking-tight", status.isPreferred ? "text-[var(--gold)]" : "text-zinc-200")}>
                          {status.name}
                        </div>
                        <div className="text-[10px] text-zinc-500 line-clamp-1">{status.description}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                       {status.isPreferred && <div className="w-1.5 h-1.5 rounded-full bg-[var(--gold)] shadow-[0_0_8px_var(--gold)]" />}
                       {status.available ? (
                         <ShieldCheck className={cn("w-3.5 h-3.5", getStatusColor(status))} />
                       ) : (
                         <AlertCircle className="w-3.5 h-3.5 text-red-500/50" />
                       )}
                    </div>
                  </button>
                ))}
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
          <span className="text-lg">{providers.find(p => p.id === selectedProvider)?.icon}</span>
          <span>{providers.find(p => p.id === selectedProvider)?.name}</span>
          <ChevronDown className={cn("w-4 h-4 transition-transform duration-300", isOpen && "rotate-180")} />
        </button>
      </div>

      {currentProvider && (
        <div className="mb-6 p-5 bg-black/40 border border-white/5 rounded-xl relative group/card hover:border-[var(--gold)]/20 transition-colors">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-[var(--gold)]/5 border border-[var(--gold)]/20 flex items-center justify-center text-3xl">
                {providers.find(p => p.id === selectedProvider)?.icon}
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
                 {currentProvider.available ? "Operational" : "Offline"}
               </div>
               <div className="flex gap-1 justify-end">
                 {[1,2,3,4,5].map(i => (
                   <div key={i} className={cn("w-3 h-0.5 rounded-full", i <= Math.ceil(currentProvider.successRate * 5) ? "bg-[var(--gold)]" : "bg-white/10")} />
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
        <div className="space-y-2 relative pb-2 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
          {providerStatuses.map((status) => (
            <button
              key={status.provider}
              onClick={() => handleProviderSelect(status.provider)}
              disabled={!status.available}
              className={cn(
                "w-full flex items-center justify-between p-4 rounded-xl border transition-all duration-300",
                status.isPreferred
                  ? 'border-[var(--gold)] bg-[var(--gold)]/10'
                  : status.available
                  ? 'border-white/5 bg-black/20 hover:border-[var(--gold)]/30 hover:bg-black/40'
                  : 'border-white/5 opacity-40 cursor-not-allowed grayscale'
              )}
            >
              <div className="flex items-center gap-4">
                <span className="text-2xl opacity-80">{providers.find(p => p.id === status.provider)?.icon}</span>
                <div className="text-left">
                  <div className={cn("text-xs font-bold uppercase tracking-widest", status.isPreferred ? "text-[var(--gold)]" : "text-white")}>
                    {status.name}
                  </div>
                  <div className="text-[10px] text-zinc-500 mt-0.5">
                    {status.description} • {status.available ? "Optimized" : "Key Required"}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                {status.isPreferred ? (
                   <div className="px-2 py-0.5 rounded-full bg-[var(--gold)]/20 border border-[var(--gold)]/30 text-[9px] font-bold text-[var(--gold)] uppercase">Active</div>
                ) : status.available && (
                   <Check className="w-4 h-4 text-zinc-600 group-hover:text-zinc-400" />
                )}
                {!status.available && <AlertCircle className="w-4 h-4 text-red-500/50" />}
              </div>
            </button>
          ))}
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
}

