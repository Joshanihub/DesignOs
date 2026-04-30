'use client'

import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  FileText, 
  Sparkles, 
  Send, 
  Cpu, 
  CheckCircle2, 
  Layers, 
  Target, 
  User, 
  Palette,
  Loader2,
  ChevronDown,
  ArrowRight
} from 'lucide-react'
import { useSafeFetch } from '@/hooks/use-safe-fetch'
import { DesignBrief, AIProviderType } from '@/lib/ai/brief-intelligence'

export const BriefGenerator = () => {
  const [prompt, setPrompt] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)
  const [brief, setBrief] = useState<DesignBrief | null>(null)
  const [provider, setProvider] = useState<AIProviderType>('anthropic')
  const { safeFetch } = useSafeFetch('BriefGenerator')

  const handleGenerate = async () => {
    if (!prompt) return

    setIsGenerating(true)
    try {
      const data = await safeFetch('/api/ai/brief', {
        method: 'POST',
        body: JSON.stringify({ prompt, provider })
      })
      setBrief(data)
    } catch (error) {
      console.error('Failed to generate brief:', error)
    } finally {
      setIsGenerating(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-8">
      {/* Input Header */}
      <div className="bg-[#1A1A1A] border border-white/5 rounded-2xl p-8 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-[0.02]">
          <FileText className="w-48 h-48" />
        </div>

        <div className="relative z-10 space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-[#E2C284]/10 rounded-lg">
                <Sparkles className="w-5 h-5 text-[#E2C284]" />
              </div>
              <h2 className="text-xl font-bold text-white uppercase tracking-tight">AI Brief Architect</h2>
            </div>
            
            <div className="flex items-center space-x-2 bg-black/40 p-1 rounded-lg border border-white/5">
              <button 
                onClick={() => setProvider('anthropic')}
                className={`px-3 py-1.5 rounded-md text-[10px] uppercase font-bold tracking-widest transition-all ${
                  provider === 'anthropic' ? 'bg-[#E2C284] text-black shadow-lg' : 'text-white/40 hover:text-white/60'
                }`}
              >
                Claude 3.5
              </button>
              <button 
                onClick={() => setProvider('openai')}
                className={`px-3 py-1.5 rounded-md text-[10px] uppercase font-bold tracking-widest transition-all ${
                  provider === 'openai' ? 'bg-[#E2C284] text-black shadow-lg' : 'text-white/40 hover:text-white/60'
                }`}
              >
                GPT-4o
              </button>
            </div>
          </div>

          <div className="relative group">
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Describe your design vision (e.g. A minimalist landing page for a futuristic electric vehicle startup)..."
              className="w-full h-32 bg-black/60 border border-white/10 group-hover:border-[#E2C284]/30 rounded-xl p-4 text-white text-sm placeholder:text-white/20 focus:outline-none focus:border-[#E2C284] transition-all resize-none"
            />
            <div className="absolute bottom-4 right-4 flex items-center space-x-4">
              <span className="text-[10px] text-white/20 uppercase tracking-widest">Natural Language Processing Active</span>
              <button
                onClick={handleGenerate}
                disabled={isGenerating || !prompt}
                className="flex items-center space-x-2 px-6 py-2 bg-[#E2C284] hover:bg-[#F3D195] disabled:bg-[#E2C284]/30 disabled:cursor-not-allowed rounded-lg text-black font-bold text-sm transition-all shadow-xl"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Architecting...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>Generate Brief</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Results Display */}
      <AnimatePresence mode="wait">
        {brief && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="space-y-6 pb-20"
          >
            {/* Brief Header */}
            <div className="flex items-center justify-between border-b border-white/5 pb-4">
              <h1 className="text-3xl font-black text-white italic tracking-tighter uppercase underline decoration-[#E2C284]/40 underline-offset-8">
                {brief.title}
              </h1>
              <div className="flex items-center space-x-3">
                <div className="flex items-center space-x-1 text-[10px] text-white/40 font-mono">
                  <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                  <span>Verified by AI Intelligence</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Main Column */}
              <div className="lg:col-span-2 space-y-6">
                <section className="bg-white/[0.02] border border-white/5 rounded-2xl p-6">
                  <h3 className="text-[#E2C284] text-xs font-bold uppercase tracking-[0.2em] mb-4 flex items-center">
                    <Target className="w-4 h-4 mr-2" />
                    Project Overview
                  </h3>
                  <p className="text-white/70 leading-relaxed text-sm">
                    {brief.overview}
                  </p>
                </section>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <section className="bg-white/[0.02] border border-white/5 rounded-2xl p-6">
                    <h3 className="text-[#E2C284] text-xs font-bold uppercase tracking-[0.2em] mb-4 flex items-center">
                      <Layers className="w-4 h-4 mr-2" />
                      Requirements
                    </h3>
                    <ul className="space-y-3">
                      {brief.keyRequirements.map((req, i) => (
                        <li key={i} className="flex items-start text-xs text-white/60">
                          <CheckCircle2 className="w-3 h-3 text-[#E2C284] mr-2 mt-0.5 flex-none" />
                          <span>{req}</span>
                        </li>
                      ))}
                    </ul>
                  </section>

                  <section className="bg-white/[0.02] border border-white/5 rounded-2xl p-6">
                    <h3 className="text-[#E2C284] text-xs font-bold uppercase tracking-[0.2em] mb-4 flex items-center">
                      <Cpu className="w-4 h-4 mr-2" />
                      Style DNA
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {brief.suggestedStyles.map((style, i) => (
                        <span key={i} className="px-3 py-1 bg-[#E2C284]/10 border border-[#E2C284]/20 rounded-full text-[10px] text-[#E2C284] font-medium">
                          {style}
                        </span>
                      ))}
                    </div>
                  </section>
                </div>

                <section className="bg-white/[0.02] border border-white/5 rounded-2xl p-6">
                   <h3 className="text-[#E2C284] text-xs font-bold uppercase tracking-[0.2em] mb-4">Final Deliverables</h3>
                   <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      {brief.deliverables.map((item, i) => (
                        <div key={i} className="p-3 bg-black/40 rounded-xl border border-white/5 text-center transition-transform hover:scale-105">
                          <div className="text-[10px] text-white/80 font-medium truncate">{item}</div>
                        </div>
                      ))}
                   </div>
                </section>
              </div>

              {/* Sidebar */}
              <div className="space-y-6">
                <section className="bg-[#1A1A1A] border border-white/5 rounded-2xl p-6">
                  <h3 className="text-[#E2C284] text-xs font-bold uppercase tracking-[0.2em] mb-6 flex items-center">
                    <User className="w-4 h-4 mr-2" />
                    Audience & Brand
                  </h3>
                  <div className="space-y-6">
                    <div>
                      <div className="text-[10px] text-white/20 uppercase tracking-widest mb-2 font-black">Target Profile</div>
                      <p className="text-xs text-white/60 leading-relaxed">{brief.targetAudience}</p>
                    </div>
                    <div>
                      <div className="text-[10px] text-white/20 uppercase tracking-widest mb-3 font-black">Personality Traits</div>
                      <div className="space-y-2">
                        {brief.brandPersonality.map((trait, i) => (
                          <div key={i} className="flex items-center justify-between group">
                             <span className="text-xs text-white/60">{trait}</span>
                             <div className="w-12 h-1 bg-white/5 rounded-full overflow-hidden">
                                <motion.div 
                                  initial={{ width: 0 }}
                                  animate={{ width: `${80 - (i * 10)}%` }}
                                  className="h-full bg-[#E2C284]"
                                />
                             </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </section>

                <section className="bg-emerald-500/5 border border-emerald-500/10 rounded-2xl p-6">
                  <h3 className="text-emerald-400 text-xs font-bold uppercase tracking-[0.2em] mb-4">Strategic Advice</h3>
                  <div className="text-xs text-emerald-400/80 leading-relaxed italic">
                    "Focus on high-contrast interactions. The {brief.targetAudience} profile values cinematic efficiency and minimalist navigation."
                  </div>
                </section>
                
                <button className="w-full py-4 bg-white/5 hover:bg-white/10 rounded-2xl border border-white/5 flex items-center justify-center space-x-3 transition-all group">
                   <span className="text-xs text-white/60 group-hover:text-white font-bold uppercase tracking-widest">Initialize Canvas</span>
                   <ArrowRight className="w-3 h-3 text-[#E2C284] transition-transform group-hover:translate-x-1" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
