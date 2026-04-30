'use client'

/**
 * DesignOS Style DNA Meter
 * 
 * A premium visualization of the user's design fingerprint.
 * Displays learned preferences for color, complexity, and aesthetic movements.
 */

import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Sparkles, Brain, Zap, Dna, Target, PieChart } from 'lucide-react'
import { Progress } from '@/components/ui/progress'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { useStyleLearning } from '@/hooks/use-style-learning'

export const StyleDNAMeter: React.FC = () => {
  const { profile, isLoading, isLearning } = useStyleLearning()

  if (isLoading) {
    return (
      <Card className="bg-[var(--dark2)]/40 border-[var(--gold)]/20 backdrop-blur-xl">
        <CardContent className="p-6 flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-full border-2 border-[var(--gold)]/20 border-t-[var(--gold)] animate-spin" />
          <p className="text-[var(--gold)]/60 text-sm animate-pulse">Sequencing Style DNA...</p>
        </CardContent>
      </Card>
    )
  }

  // Default values if profile is missing
  const confidence = profile?.confidence || 0
  const complexity = profile?.preferences.complexity.preferred || 'balanced'
  const styles = profile?.preferences.styles.slice(0, 3) || []

  return (
    <Card className="bg-black/60 border-gold/20 backdrop-blur-2xl overflow-hidden group">
      <div className="absolute inset-0 bg-gradient-to-br from-gold/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
      
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-bold flex items-center gap-2 text-[var(--text)]">
            <Dna className="w-5 h-5 text-[var(--gold)] animate-pulse" />
            Style DNA <span className="text-xs font-normal text-[var(--gold)]/40">v2.0</span>
          </CardTitle>
          <div className="px-2 py-0.5 rounded-full bg-[var(--gold)]/10 border border-[var(--gold)]/20 text-[10px] text-[var(--gold)] font-mono">
            {isLearning ? 'LEARNING...' : 'STABLE'}
          </div>
        </div>
        <CardDescription className="text-[var(--text-muted)] text-xs">
          Your visual fingerprint is currently <span className="text-[var(--gold)]/80 font-bold">{Math.round(confidence * 100)}%</span> accurate
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4 pt-2">
        {/* Confidence Meter */}
        <div className="space-y-1.5">
          <div className="flex justify-between text-[10px] text-[var(--text-muted)] uppercase tracking-widest font-bold">
            <span>Synthesis Confidence</span>
            <span className="text-[var(--gold)]">{Math.round(confidence * 100)}%</span>
          </div>
          <div className="relative h-2 rounded-full bg-[var(--dark2)]/20 overflow-hidden">
            <motion.div 
              className="absolute inset-y-0 left-0 bg-gradient-to-r from-[var(--gold)]/40 to-[var(--gold)]"
              initial={{ width: 0 }}
              animate={{ width: `${confidence * 100}%` }}
              transition={{ duration: 1.5, ease: 'easeOut' }}
            >
              <div className="absolute inset-0 bg-[linear-gradient(90deg,transparent_0%,rgba(255,255,255,0.3)_50%,transparent_100%)] animate-[shimmer_2s_infinite]" />
            </motion.div>
          </div>
        </div>

        {/* DNA Attributes */}
        <div className="grid grid-cols-2 gap-3 pt-2">
          <AttributeBox 
            icon={<Zap className="w-3 h-3" />}
            label="Vibe"
            value={complexity}
            color="text-[var(--gold)]"
          />
          <AttributeBox 
            icon={<PieChart className="w-3 h-3" />}
            label="Top Style"
            value={styles[0]?.style || 'Standard'}
            color="text-[var(--gold-light)]"
          />
        </div>

        {/* Aesthetic Movement Tags */}
        <div className="flex flex-wrap gap-2 pt-2">
          {styles.map((s: { style: string; confidence?: number; lastUsed?: number }, idx: number) => (
            <motion.div
              key={s.style}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: idx * 0.1 }}
              className="px-2 py-1 rounded bg-[var(--dark)]/50 border border-[var(--gold)]/10 text-[9px] text-[var(--text-muted)] hover:border-[var(--gold)]/40 hover:text-[var(--gold)] transition-colors cursor-default"
            >
              {s.style.toUpperCase()}
            </motion.div>
          ))}
          {styles.length === 0 && (
            <div className="text-[10px] text-[var(--text-muted)]/20 italic">No preferences detected yet...</div>
          )}
        </div>

        <div className="pt-2 border-t border-[var(--gold)]/5">
          <button className="w-full py-2 flex items-center justify-center gap-2 text-[10px] text-[var(--gold)]/60 hover:text-[var(--gold)] hover:bg-[var(--gold)]/5 rounded-lg transition-all duration-300">
            <Sparkles className="w-3 h-3" />
            EVOLVE STYLE DNA
          </button>
        </div>
      </CardContent>
    </Card>
  )
}

const AttributeBox: React.FC<{ icon: React.ReactNode; label: string; value: string; color: string }> = ({ 
  icon, 
  label, 
  value, 
  color 
}) => (
  <div className="p-2 rounded-xl bg-[var(--dark)]/50 border border-[var(--gold)]/10 space-y-1">
    <div className="flex items-center gap-1.5 text-[9px] text-[var(--text-muted)] uppercase font-bold tracking-tighter">
      <span className={color}>{icon}</span>
      {label}
    </div>
    <div className="text-xs font-bold text-[var(--text)] tracking-tight truncate capitalize">{value}</div>
  </div>
)

