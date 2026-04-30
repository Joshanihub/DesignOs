"use client"

import React, { useState, useEffect } from 'react'
import { 
  Sparkles, 
  ChevronRight, 
  AlertCircle, 
  CheckCircle2, 
  BarChart3, 
  Type, 
  Layout as LayoutIcon, 
  Palette,
  Info,
  ArrowRight
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'

interface Critique {
  category: 'accessibility' | 'typography' | 'layout' | 'color'
  impact: 'high' | 'medium' | 'low'
  message: string
  suggestion: string
}

interface CritiquePanelProps {
  score: number
  critiques: Critique[]
  isOpen: boolean
  onClose: () => void
  isAnalyzing?: boolean
}

export function CritiquePanel({ 
  score, 
  critiques, 
  isOpen, 
  onClose,
  isAnalyzing = false 
}: CritiquePanelProps) {
  const [activeCategory, setActiveCategory] = useState<string | null>(null)

  const getScoreColor = (s: number) => {
    if (s >= 90) return 'text-green-400'
    if (s >= 70) return 'text-gold'
    return 'text-red-400'
  }

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case 'high': return 'bg-red-500/20 text-red-400 border-red-500/30'
      case 'medium': return 'bg-gold/20 text-gold border-gold/30'
      case 'low': return 'bg-blue-500/20 text-blue-400 border-blue-500/30'
      default: return 'bg-white/10 text-text-muted'
    }
  }

  const getCategoryIcon = (cat: string) => {
    switch (cat) {
      case 'accessibility': return <Info className="w-4 h-4" />
      case 'typography': return <Type className="w-4 h-4" />
      case 'layout': return <LayoutIcon className="w-4 h-4" />
      case 'color': return <Palette className="w-4 h-4" />
      default: return <Sparkles className="w-4 h-4" />
    }
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.aside
          initial={{ x: 400, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: 400, opacity: 0 }}
          className="fixed top-20 right-6 bottom-6 w-80 studio-glass rounded-3xl border border-white/5 z-[60] flex flex-col overflow-hidden shadow-[0_32px_64px_rgba(0,0,0,0.5)]"
        >
          {/* Header */}
          <div className="p-6 border-b border-white/5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gold/10 rounded-lg text-gold group">
                <Sparkles className={cn("w-5 h-5", isAnalyzing && "animate-pulse")} />
              </div>
              <div>
                <h3 className="text-sm font-bold tracking-tight gold-gradient-text uppercase">AI Intelligence</h3>
                <p className="text-[10px] text-text-muted font-medium uppercase tracking-widest">Design Critique</p>
              </div>
            </div>
            <Button variant="ghost" size="icon" onClick={onClose} className="hover:bg-white/5 h-8 w-8">
              <ChevronRight className="w-4 h-4 rotate-90 md:rotate-0" />
            </Button>
          </div>

          <div className="flex-1 overflow-y-auto px-6 py-8 space-y-8">
            {/* Design Score Gauge */}
            <div className="flex flex-col items-center text-center">
              <div className="relative w-32 h-32 flex items-center justify-center mb-4">
                <svg className="w-full h-full -rotate-90">
                  <circle
                    cx="64"
                    cy="64"
                    r="58"
                    fill="none"
                    stroke="rgba(255,255,255,0.05)"
                    strokeWidth="8"
                  />
                  <motion.circle
                    cx="64"
                    cy="64"
                    r="58"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="8"
                    strokeDasharray="364"
                    initial={{ strokeDashoffset: 364 }}
                    animate={{ strokeDashoffset: 364 - (364 * score) / 100 }}
                    className={cn("transition-all duration-1000", getScoreColor(score))}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className={cn("text-3xl font-black tracking-tighter", getScoreColor(score))}>{score}</span>
                  <span className="text-[10px] text-text-muted font-bold uppercase tracking-widest">Health</span>
                </div>
              </div>
              <p className="text-xs text-text-muted max-w-[200px]">
                {score >= 90 ? "Excellent work! Your design is production-ready." : 
                 score >= 70 ? "Good start. A few adjustments could improve impact." : 
                 "Needs attention. Follow the AI suggestions below."}
              </p>
            </div>

            {/* Critique List */}
            <div className="space-y-4">
              <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-widest text-text-muted">
                <span>Critical Insights</span>
                <span className="bg-white/5 px-2 py-0.5 rounded">{critiques.length}</span>
              </div>
              
              <div className="space-y-3">
                {critiques.length > 0 ? (
                  critiques.map((item, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.1 }}
                      className="p-4 bg-white/2 border border-white/5 rounded-2xl group hover:border-gold/30 transition-all hover:bg-white/4 cursor-default"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <div className={cn("p-1.5 rounded-lg", getImpactColor(item.impact).split(' ')[0])}>
                            {getCategoryIcon(item.category)}
                          </div>
                          <span className="text-[10px] font-bold uppercase tracking-widest opacity-80">{item.category}</span>
                        </div>
                        <span className={cn("text-[9px] font-black uppercase tracking-[0.2em] px-2 py-0.5 rounded-full border", getImpactColor(item.impact))}>
                          {item.impact}
                        </span>
                      </div>
                      <h4 className="text-xs font-bold text-text mb-1 group-hover:text-gold transition-colors">{item.message}</h4>
                      <p className="text-[11px] text-text-muted leading-relaxed mb-3">{item.suggestion}</p>
                      
                      <Button variant="ghost" className="h-8 w-full bg-white/3 border border-white/5 text-[10px] uppercase font-black tracking-widest hover:bg-gold hover:text-dark transition-all gap-2">
                         Apply Suggestion <ArrowRight className="w-3 h-3 text-gold group-hover:text-dark" />
                      </Button>
                    </motion.div>
                  ))
                ) : (
                  <div className="p-8 bg-white/2 rounded-2xl border border-dashed border-white/10 flex flex-col items-center text-center">
                    <CheckCircle2 className="w-8 h-8 text-green-400/50 mb-3" />
                    <p className="text-xs text-text-muted font-medium">No issues detected. Perfect score!</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Footer Stats */}
          <div className="p-6 bg-white/2 border-t border-white/5 grid grid-cols-2 gap-4">
             <div className="flex flex-col">
                <span className="text-[10px] uppercase font-bold text-text-muted tracking-widest">A11y Score</span>
                <span className="text-sm font-bold text-green-400">AA / Passed</span>
             </div>
             <div className="flex flex-col items-end">
                <span className="text-[10px] uppercase font-bold text-text-muted tracking-widest">Intelligence</span>
                <span className="text-sm font-bold text-gold">V3.5 Agentic</span>
             </div>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  )
}
