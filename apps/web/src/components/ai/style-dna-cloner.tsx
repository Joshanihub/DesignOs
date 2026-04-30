'use client'

/**
 * DesignOS Style DNA Cloner
 * 
 * Allows users to browse curated Style DNAs and "Clone" them into their own profile.
 * Supports "Replace" or "Merge" modes.
 */

import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { Copy, Merge, Replace, Check, Info, Library } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { useStyleLearning } from '@/hooks/use-style-learning'
import { useToast } from '@/components/ui/use-toast'

interface CuratedStyle {
  id: string
  name: string
  description: string
  thumbnail?: string
  tags: string[]
}

const CURATED_STYLES: CuratedStyle[] = [
  { id: 'minimalist-pro', name: 'Minimalist Pro', description: 'Focus on whitespace, lean grids, and typography.', tags: ['MINIMAL', 'SANS', 'WHITE'] },
  { id: 'dark-luxury-gold', name: 'Dark Luxury Gold', description: 'Deep blacks with premium gold accents.', tags: ['DARK', 'GOLD', 'PREMIUM'] },
  { id: 'bento-master', name: 'Bento Grid Master', description: 'Apple-style grid layouts with smooth shadows.', tags: ['BENTO', 'GRID', 'MODERN'] },
  { id: 'glass-future', name: 'Glass Future', description: 'Advanced glassmorphism and aurora effects.', tags: ['GLASS', 'AURORA', 'VIBRANT'] },
]

export const StyleDNACloner: React.FC = () => {
  const { cloneStyle, isLearning } = useStyleLearning()
  const { toast } = useToast()
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [cloneMode, setCloneMode] = useState<'merge' | 'replace'>('merge')

  const handleClone = async () => {
    if (!selectedId) return

    try {
      await cloneStyle(selectedId, cloneMode)
      toast({
        title: 'Style DNA Cloned',
        description: `Successfully ${cloneMode === 'merge' ? 'merged' : 'replaced'} your profile with ${CURATED_STYLES.find(s => s.id === selectedId)?.name}.`,
      })
    } catch (error) {
      toast({
        title: 'Cloning Failed',
        description: 'There was an error adopting this style.',
        variant: 'destructive'
      })
    }
  }

  return (
    <Card className="bg-[var(--dark2)]/60 border-[var(--gold)]/20 backdrop-blur-2xl">
      <CardHeader>
        <CardTitle className="text-lg font-bold flex items-center gap-2 text-[var(--text)]">
          <Library className="w-5 h-5 text-[var(--gold)]" />
          Style DNA Library
        </CardTitle>
        <CardDescription className="text-[var(--text-muted)] text-xs">
          Adopt world-class visual fingerprints into your own profile
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 gap-3">
          {CURATED_STYLES.map((style) => (
            <motion.div
              key={style.id}
              whileHover={{ scale: 1.02 }}
              className={`p-3 rounded-xl border transition-all cursor-pointer ${
                selectedId === style.id 
                  ? 'bg-[var(--gold)]/10 border-[var(--gold)] shadow-[0_0_20px_rgba(212,175,55,0.1)]' 
                  : 'bg-[var(--dark)]/50 border-[var(--border)] hover:border-[var(--gold)]/40'
              }`}
              onClick={() => setSelectedId(style.id)}
            >
              <div className="flex justify-between items-start">
                <div className="space-y-1">
                  <h4 className="text-sm font-bold text-[var(--text)] mb-1">{style.name}</h4>
                  <p className="text-[10px] text-[var(--text-muted)] leading-relaxed">{style.description}</p>
                </div>
                {selectedId === style.id && <Check className="w-4 h-4 text-[var(--gold)]" />}
              </div>
              <div className="flex gap-1.5 mt-3">
                {style.tags.map(tag => (
                  <span key={tag} className="px-1.5 py-0.5 rounded-sm bg-[var(--dark)]/60 text-[8px] text-[var(--gold)]/60 font-mono border border-[var(--gold)]/10">
                    {tag}
                  </span>
                ))}
              </div>
            </motion.div>
          ))}
        </div>

        <div className="space-y-3 pt-2">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setCloneMode('merge')}
              className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-[10px] font-bold transition-all ${
                cloneMode === 'merge' ? 'bg-[var(--gold)]/20 text-[var(--gold)] border border-[var(--gold)]/30' : 'bg-[var(--dark)]/50 text-[var(--text-muted)] border border-[var(--border)]'
              }`}
            >
              <Merge className="w-3 h-3" />
              INTELLIGENT MERGE
            </button>
            <button 
              onClick={() => setCloneMode('replace')}
              className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-[10px] font-bold transition-all ${
                cloneMode === 'replace' ? 'bg-red-500/20 text-red-400 border border-red-500/30' : 'bg-[var(--dark)]/50 text-[var(--text-muted)] border border-[var(--border)]'
              }`}
            >
              <Replace className="w-3 h-3" />
              TOTAL REPLACE
            </button>
          </div>
          <p className="text-[9px] text-white/30 px-1 flex items-start gap-1.5">
            <Info className="w-3 h-3 flex-shrink-0 mt-0.5" />
            Merge intelligently combines your existing patterns with the new DNA. Replace completely resets your visual signature.
          </p>
        </div>

        <button
          disabled={!selectedId || isLearning}
          onClick={handleClone}
          className="w-full py-3 rounded-xl bg-[var(--gold)] text-[var(--dark)] font-bold text-xs hover:bg-[var(--gold-light)] disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-[0_4px_15px_rgba(212,175,55,0.3)] uppercase tracking-widest flex items-center justify-center gap-2"
        >
          {isLearning ? (
            <>
              <div className="w-3 h-3 border-2 border-black/20 border-t-black rounded-full animate-spin" />
              CLONING DNA...
            </>
          ) : (
            <>
              <Copy className="w-4 h-4" />
              CLONE SELECTED DNA
            </>
          )}
        </button>
      </CardContent>
    </Card>
  )
}

