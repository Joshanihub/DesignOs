"use client"

import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Zap, 
  Check, 
  Loader2, 
  Code, 
  FileJson, 
  Image as ImageIcon,
  CheckCircle2,
  Lock
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface ExportProgressModalProps {
  isOpen: boolean
  progress: number
  isComplete?: boolean
}

const STEPS = [
  { id: 1, label: 'Initializing Engine', icon: <Zap className="w-4 h-4" /> },
  { id: 2, label: 'Generating Semantic CSS', icon: <Code className="w-4 h-4" /> },
  { id: 3, label: 'Compiling Assets', icon: <ImageIcon className="w-4 h-4" /> },
  { id: 4, label: 'Encapsulating Bundle', icon: <Lock className="w-4 h-4" /> }
]

export function ExportProgressModal({ isOpen, progress, isComplete }: ExportProgressModalProps) {
  const currentStep = Math.min(Math.floor(progress / 25) + 1, 4)

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/90 backdrop-blur-3xl"
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            className="w-full max-w-sm library-card bg-dark border border-white/10 p-8 rounded-[40px] text-center relative overflow-hidden"
          >
            {/* Background Glow */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-40 h-40 bg-gold/10 blur-[80px] -z-10 rounded-full" />

            <div className="mb-8 relative inline-block">
               <div className="w-20 h-20 rounded-3xl bg-gold/10 flex items-center justify-center border border-gold/20 transform rotate-12">
                  {progress >= 100 ? (
                    <CheckCircle2 className="w-10 h-10 text-gold animate-bounce" />
                  ) : (
                    <Loader2 className="w-10 h-10 text-gold animate-spin" />
                  )}
               </div>
            </div>

            <h2 className="text-xl font-black gold-gradient-text uppercase tracking-tight mb-2">
              {progress >= 100 ? 'Bundle Ready' : 'Engineering Export'}
            </h2>
            <p className="text-xs text-text-muted uppercase tracking-widest font-bold mb-8">
              {progress >= 100 ? 'Your industrial design package is ready' : 'Crafting standalone production bundle'}
            </p>

            <div className="space-y-4 text-left mb-8">
               {STEPS.map((step) => {
                 const isDone = progress > (step.id * 25)
                 const isActive = currentStep === step.id && progress < 100
                 
                 return (
                    <div key={step.id} className="flex items-center gap-4">
                       <div className={cn(
                         "w-8 h-8 rounded-xl flex items-center justify-center transition-colors",
                         isDone || progress >= 100 ? "bg-green-500/20 text-green-400" : 
                         isActive ? "bg-gold/20 text-gold" : "bg-white/5 text-text-muted"
                       )}>
                          {isDone || progress >= 100 ? <Check className="w-4 h-4" /> : step.icon}
                       </div>
                       <span className={cn(
                         "text-[10px] font-black uppercase tracking-widest",
                         isDone || progress >= 100 ? "text-green-400" : 
                         isActive ? "text-gold" : "text-text-muted"
                       )}>
                          {step.label}
                       </span>
                    </div>
                 )
               })}
            </div>

            {/* Progress Bar */}
            <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden mb-2">
               <motion.div 
                 className="h-full bg-gold shadow-[0_0_20px_rgba(255,184,0,0.5)]"
                 initial={{ width: 0 }}
                 animate={{ width: `${progress}%` }}
               />
            </div>
            <div className="flex justify-between text-[8px] font-black uppercase tracking-[0.2em] text-text-muted">
               <span>Deploy Status</span>
               <span className="text-gold">{Math.round(progress)}%</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
