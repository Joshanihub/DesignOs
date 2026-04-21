"use client"

import React from 'react'
import { 
  Palette, 
  Type, 
  Square, 
  RefreshCcw, 
  X, 
  Check, 
  Droplets,
  LayoutGrid
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { DesignTokens } from '@/hooks/use-design-tokens'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface DesignTokenPanelProps {
  tokens: DesignTokens
  onChange: (tokens: Partial<DesignTokens>) => void
  isOpen: boolean
  onClose: () => void
}

export function DesignTokenPanel({ 
  tokens, 
  onChange, 
  isOpen, 
  onClose 
}: DesignTokenPanelProps) {
  
  const updateColor = (key: keyof DesignTokens['colors'], value: string) => {
    onChange({ colors: { ...tokens.colors, [key]: value } })
  }

  const updateTypography = (key: keyof DesignTokens['typography'], value: any) => {
    onChange({ typography: { ...tokens.typography, [key]: value } })
  }

  const updateBorder = (key: keyof DesignTokens['border'], value: number) => {
    onChange({ border: { ...tokens.border, [key]: value } })
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-xl"
          onClick={onClose}
        >
          <div 
            className="w-full max-w-2xl studio-glass rounded-[32px] border border-white/5 overflow-hidden flex flex-col max-h-[80vh] shadow-[0_32px_128px_rgba(0,0,0,0.8)]"
            onClick={e => e.stopPropagation()}
          >
            {/* Header */}
            <div className="p-8 border-b border-white/5 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-black tracking-tight gold-gradient-text uppercase">Design Tokens</h2>
                <p className="text-[10px] text-text-muted font-bold tracking-widest uppercase mt-1">Global Branding System</p>
              </div>
              <Button variant="ghost" size="icon" onClick={onClose} className="rounded-full hover:bg-white/5">
                <X className="w-5 h-5 text-text-muted" />
              </Button>
            </div>

            <div className="flex-1 overflow-y-auto p-8 grid grid-cols-1 md:grid-cols-2 gap-12">
              {/* Colors Section */}
              <div className="space-y-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-gold/10 rounded-lg text-gold">
                    <Palette className="w-5 h-5" />
                  </div>
                  <h3 className="text-sm font-bold uppercase tracking-widest">Core Palette</h3>
                </div>

                <div className="space-y-4">
                   {[
                     { label: 'Primary Gold', key: 'primary', value: tokens.colors.primary },
                     { label: 'Deep Base', key: 'background', value: tokens.colors.background },
                     { label: 'Accent Glow', key: 'accent', value: tokens.colors.accent },
                     { label: 'Surface', key: 'surface', value: tokens.colors.surface }
                   ].map((color) => (
                     <div key={color.key} className="flex items-center justify-between p-3 bg-white/5 rounded-2xl border border-white/5">
                        <div className="flex items-center gap-3">
                           <div 
                             className="w-8 h-8 rounded-lg border border-white/10" 
                             style={{ backgroundColor: color.value as string }} 
                           />
                           <span className="text-xs font-medium text-text-muted">{color.label}</span>
                        </div>
                        <input 
                          type="color" 
                          value={color.value as string}
                          onChange={(e) => updateColor(color.key as any, e.target.value)}
                          className="w-6 h-6 bg-transparent border-none cursor-pointer"
                        />
                     </div>
                   ))}
                </div>
              </div>

              {/* Typography Section */}
              <div className="space-y-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-purple-500/10 rounded-lg text-purple-400">
                    <Type className="w-5 h-5" />
                  </div>
                  <h3 className="text-sm font-bold uppercase tracking-widest">Typography</h3>
                </div>

                <div className="space-y-6">
                   <div className="space-y-2">
                      <label className="text-[10px] uppercase font-bold text-text-muted tracking-widest pl-1">Heading Font</label>
                      <select 
                        className="studio-input w-full bg-dark"
                        value={tokens.typography.headingFont}
                        onChange={(e) => updateTypography('headingFont', e.target.value)}
                      >
                         <option>Outfit</option>
                         <option>Poppins</option>
                         <option>Inter</option>
                         <option>Cal Sans</option>
                      </select>
                   </div>

                   <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <label className="text-[10px] uppercase font-bold text-text-muted tracking-widest pl-1">Base Size (px)</label>
                        <span className="text-[10px] font-black text-gold">{tokens.typography.baseSize}px</span>
                      </div>
                      <input 
                        type="range" min="12" max="24" step="1" 
                        value={tokens.typography.baseSize}
                        onChange={(e) => updateTypography('baseSize', parseInt(e.target.value))}
                        className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-gold"
                      />
                   </div>

                   <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <label className="text-[10px] uppercase font-bold text-text-muted tracking-widest pl-1">Border Radius (px)</label>
                        <span className="text-[10px] font-black text-gold">{tokens.border.radius}px</span>
                      </div>
                      <input 
                        type="range" min="0" max="32" step="2" 
                        value={tokens.border.radius}
                        onChange={(e) => updateBorder('radius', parseInt(e.target.value))}
                        className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-gold"
                      />
                   </div>
                </div>
              </div>
            </div>

            {/* Preview Footer */}
            <div className="p-8 bg-white/2 border-t border-white/5 flex items-center justify-between">
               <div className="flex items-center gap-6">
                  <div className="flex flex-col">
                     <span className="text-[10px] uppercase font-bold text-text-muted tracking-widest">Token Count</span>
                     <span className="text-xl font-black">18 Active</span>
                  </div>
                  <div className="h-8 w-[1px] bg-white/10" />
                  <div className="flex items-center gap-2">
                     <div className="w-4 h-4 rounded-full bg-gold" />
                     <div className="w-4 h-4 rounded-full bg-purple-500" />
                     <div className="w-4 h-4 rounded-full bg-blue-500" />
                  </div>
               </div>
               
               <div className="flex items-center gap-4">
                  <Button variant="ghost" onClick={onClose} className="text-[10px] font-black uppercase tracking-[0.2em] hover:bg-white/5 px-6">
                    Cancel
                  </Button>
                  <Button className="studio-btn-primary px-8 h-12 gap-2" onClick={onClose}>
                    Apply System <Check className="w-4 h-4" />
                  </Button>
               </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
