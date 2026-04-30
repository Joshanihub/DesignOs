/**
 * Style Preferences Dashboard
 * 
 * Provides an interactive interface for users to refine their Style DNA.
 * Integrated with the Neural Core for real-time design intelligence.
 */

'use client';

import React from 'react';
import { useStyleLearning } from '@/hooks/use-style-learning';
import { StyleDNAVisualization } from '@/components/profile/style-dna-visualization';
import { Sparkles, Brain, History, Settings2, ShieldCheck, Zap } from 'lucide-react';

export function StylePreferences() {
  const { profile, isLoading, isLearning, personalizedInstructions } = useStyleLearning();

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center p-12 space-y-4">
        <Zap className="w-8 h-8 text-[var(--gold)] animate-pulse" />
        <p className="text-[10px] font-black uppercase tracking-widest text-white/40">Synchronizing Genetic Memory...</p>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="p-8 text-center bg-white/5 rounded-2xl border border-dashed border-white/10">
        <Brain className="w-12 h-12 text-white/10 mx-auto mb-4" />
        <h3 className="text-sm font-bold text-white mb-2">Neural Brain Empty</h3>
        <p className="text-xs text-[var(--text-muted)]">Generate 5+ designs to begin sequencing your Style DNA.</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      {/* Visualization Section */}
      <section className="bg-gradient-to-br from-[#0a0a0a] to-[#111] p-8 rounded-3xl border border-white/5 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-12 bg-[var(--gold)]/5 blur-[80px] rounded-full" />
        
        <div className="flex flex-col md:flex-row items-center gap-12 relative z-10">
          <StyleDNAVisualization profile={profile} size={280} />
          
          <div className="flex-1 space-y-6">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Sparkles className="w-4 h-4 text-[var(--gold)]" />
                <h3 className="text-sm font-black uppercase tracking-[0.2em] text-white">Learned Aesthetics</h3>
              </div>
              <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                Your copilot has synchronized with your creative tendencies. These values are automatically applied as bias tokens to every new generation.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <MetricItem label="Dominant Color" value={profile.preferences.colors[0]?.color || '#F5C518'} isColor />
              <MetricItem label="Top Framework" value={profile.preferences.frameworks[0]?.framework || 'HTML'} />
              <MetricItem label="Aesthetic" value={profile.preferences.styles[0]?.style || 'Modern'} />
              <MetricItem label="Interaction" value={profile.preferences.animation.preferred || 'Subtle'} />
            </div>
          </div>
        </div>
      </section>

      {/* Control Toggles */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <PreferenceToggle 
          title="Autonomous Priming" 
          desc="AI expands prompts with deep contextual research before generation."
          icon={<Brain className="w-4 h-4" />}
          active={true}
        />
         <PreferenceToggle 
          title="Genetic Consistency" 
          desc="Ensure all UI matches your previously curated design language."
          icon={<ShieldCheck className="w-4 h-4" />}
          active={profile.confidence > 0.5}
        />
      </section>

      {/* System Prompt View */}
      <section className="bg-black/40 border border-white/10 rounded-2xl p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Settings2 className="w-4 h-4 text-[var(--gold)]" />
            <h4 className="text-xs font-black uppercase tracking-widest text-white/60">Active Neural Instructions</h4>
          </div>
          <div className="text-[10px] font-mono text-[var(--gold)]/40">Read-Only Agent Context</div>
        </div>
        <div className="bg-white/5 rounded-xl p-4 font-mono text-[10px] text-[var(--text-muted)] leading-loose max-h-[120px] overflow-y-auto">
          {personalizedInstructions || "Initializing system prompt expansion based on DNA profile..."}
        </div>
      </section>
    </div>
  );
}

function MetricItem({ label, value, isColor = false }: { label: string, value: string, isColor?: boolean }) {
  return (
    <div className="bg-white/5 border border-white/10 p-3 rounded-xl">
      <div className="text-[9px] font-black text-white/30 uppercase tracking-widest mb-1">{label}</div>
      <div className="flex items-center gap-2">
        {isColor && <div className="w-3 h-3 rounded-full shadow-[0_0_8px_rgba(255,255,255,0.2)]" style={{ backgroundColor: value }} />}
        <span className="text-xs font-bold text-white uppercase">{value}</span>
      </div>
    </div>
  );
}

function PreferenceToggle({ title, desc, icon, active }: { title: string, desc: string, icon: React.ReactNode, active: boolean }) {
  return (
    <div className="flex items-start gap-4 p-5 bg-white/5 border border-white/10 rounded-2xl hover:border-[var(--gold)]/30 transition-all group">
      <div className={`p-2.5 rounded-xl transition-colors ${active ? 'bg-[var(--gold)]/20 text-[var(--gold)]' : 'bg-white/5 text-white/20'}`}>
        {icon}
      </div>
      <div className="flex-1">
        <div className="flex items-center justify-between mb-1">
          <h4 className="text-xs font-bold text-white">{title}</h4>
          <div className={`w-8 h-4 rounded-full relative transition-colors ${active ? 'bg-[var(--gold)]' : 'bg-white/10'}`}>
            <div className={`absolute top-0.5 w-3 h-3 bg-white rounded-full transition-all ${active ? 'left-4.5' : 'left-0.5'}`} />
          </div>
        </div>
        <p className="text-[10px] text-[var(--text-muted)] leading-normal">{desc}</p>
      </div>
    </div>
  );
}
