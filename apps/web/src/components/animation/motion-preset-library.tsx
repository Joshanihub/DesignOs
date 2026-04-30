'use client'

import React from 'react'
import { Sparkles, Zap, MoveUp, RotateCw, Maximize, Ghost } from 'lucide-react'
import { EasingType } from '@/lib/animation/easing'

interface MotionPreset {
  id: string
  name: string
  icon: React.ReactNode
  description: string
  keyframes: Array<{
    property: string
    time: number
    value: any
    easing: EasingType
  }>
}

const PRESETS: MotionPreset[] = [
  {
    id: 'bounce-in',
    name: 'Dynamic Bounce',
    icon: <Zap className="w-4 h-4" />,
    description: 'High-energy scale bounce animation',
    keyframes: [
      { property: 'scale', time: 0, value: 0, easing: 'linear' },
      { property: 'scale', time: 0.6, value: 1.2, easing: 'bounceOut' },
      { property: 'scale', time: 1, value: 1, easing: 'sineOut' }
    ]
  },
  {
    id: 'float-cinematic',
    name: 'Cinematic Float',
    icon: <Ghost className="w-4 h-4" />,
    description: 'Subtle vertical floating motion',
    keyframes: [
      { property: 'y', time: 0, value: 0, easing: 'sineInOut' },
      { property: 'y', time: 1.5, value: -30, easing: 'sineInOut' },
      { property: 'y', time: 3, value: 0, easing: 'sineInOut' }
    ]
  },
  {
    id: 'glitch-pop',
    name: 'Glitch Pop',
    icon: <Sparkles className="w-4 h-4" />,
    description: 'Rapid scale and opacity glitch',
    keyframes: [
      { property: 'scale', time: 0, value: 1, easing: 'linear' },
      { property: 'scale', time: 0.1, value: 1.5, easing: 'elasticOut' },
      { property: 'opacity', time: 0.1, value: 0.5, easing: 'linear' },
      { property: 'scale', time: 0.2, value: 1, easing: 'sineOut' },
      { property: 'opacity', time: 0.2, value: 1, easing: 'linear' }
    ]
  },
  {
    id: 'smooth-reveal',
    name: 'Gold Reveal',
    icon: <MoveUp className="w-4 h-4" />,
    description: 'Slide up and fade in',
    keyframes: [
      { property: 'y', time: 0, value: 50, easing: 'linear' },
      { property: 'opacity', time: 0, value: 0, easing: 'linear' },
      { property: 'y', time: 0.8, value: 0, easing: 'cubicOut' },
      { property: 'opacity', time: 0.8, value: 1, easing: 'sineOut' }
    ]
  }
]

interface MotionPresetLibraryProps {
  onApplyPreset: (preset: MotionPreset) => void
}

export default function MotionPresetLibrary({ onApplyPreset }: MotionPresetLibraryProps) {
  return (
    <div className="space-y-4">
      <h3 className="text-xs font-bold uppercase tracking-widest text-[var(--text-muted)] mb-3">Motion Presets</h3>
      <div className="space-y-2">
        {PRESETS.map((preset) => (
          <button
            key={preset.id}
            onClick={() => onApplyPreset(preset)}
            className="w-full flex items-start gap-3 p-3 bg-[var(--dark1)] hover:bg-[var(--mid)] rounded-xl border border-[var(--border)] transition-all group text-left"
          >
            <div className="p-2 bg-[var(--dark2)] rounded-lg text-[var(--gold)] group-hover:scale-110 transition-transform">
              {preset.icon}
            </div>
            <div>
              <div className="text-xs font-bold text-[var(--text)]">{preset.name}</div>
              <div className="text-[10px] text-[var(--text-muted)] leading-tight mt-0.5">{preset.description}</div>
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}
