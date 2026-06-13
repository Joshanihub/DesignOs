"use client"

import React, { useState, useEffect } from 'react'
import { StudioShell } from '@/components/studio/StudioShell'
import { useAutoSave } from '@/hooks/use-auto-save'
import { Button } from '@/components/ui/button'
import { 
  Type, 
  Palette, 
  Layout, 
  MousePointer2, 
  Image as ImageIcon, 
  Zap, 
  Plus, 
  Copy, 
  Eye,
  Settings2,
  Sparkles,
  ChevronRight,
  Monitor,
  Smartphone,
  Tablet
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { motion, AnimatePresence } from 'framer-motion'
import { useProjectManagement } from '@/hooks/use-project-management'
import { useRouter, useSearchParams } from 'next/navigation'

// Default template and types
type HeroTheme = 'cinematic' | 'glass' | 'bento' | 'modern'

interface HeroState {
  headline: string
  subheadline: string
  ctaPrimary: { label: string; href: string }
  ctaSecondary: { label: string; href: string }
  theme: HeroTheme
  alignment: 'left' | 'center' | 'right'
  background: {
    type: 'aurora' | 'image' | 'gradient'
    value: string
  }
}

const DEFAULT_STATE: HeroState = {
  headline: "Design Without Limits",
  subheadline: "Create stunning designs with AI. Generate, edit, and export production-ready websites in minutes.",
  ctaPrimary: { label: "Get Started", href: "/sign-up" },
  ctaSecondary: { label: "Live Demo", href: "#" },
  theme: 'cinematic',
  alignment: 'center',
  background: {
    type: 'aurora',
    value: 'gold'
  }
}

export default function HeroBuilderPage() {
  const searchParams = useSearchParams()
  const projectId = searchParams.get('projectId') || undefined
  const [state, setState] = useState<HeroState>(DEFAULT_STATE)
  const [activeTab, setActiveTab] = useState<'content' | 'style' | 'layout'>('content')
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'tablet' | 'mobile'>('desktop')

  const { triggerSave, status: saveStatus, lastSaved } = useAutoSave(projectId, {
    debounceMs: 1500,
    createName: 'Hero Builder Project',
    createDescription: 'Hero section created in Hero Builder',
    metadata: { type: 'hero-builder', designType: 'hero-builder' },
    onSaveSuccess: () => console.log('Hero state saved!'),
    onProjectCreated: (id) => {
      const url = new URL(window.location.href)
      url.searchParams.set('projectId', id)
      window.history.replaceState({}, '', url.toString())
    },
  })

  useEffect(() => {
    if (!projectId) return

    let cancelled = false

    async function loadSavedProject() {
      try {
        const response = await fetch(`/api/projects/${projectId}`, {
          credentials: 'include',
          cache: 'no-store',
        })

        if (!response.ok) return

        const project = await response.json()
        const savedState =
          project.canvasState?.data ||
          project.canvas_state?.data ||
          project.componentTree?.data ||
          project.component_tree?.data

        if (!cancelled && savedState) {
          setState({ ...DEFAULT_STATE, ...savedState })
        }
      } catch (error) {
        console.warn('[HeroBuilder] Failed to restore project state:', error)
      }
    }

    loadSavedProject()

    return () => {
      cancelled = true
    }
  }, [projectId])

  const updateState = (updates: Partial<HeroState>) => {
    const newState = { ...state, ...updates }
    setState(newState)
    triggerSave({
      componentTree: { type: 'hero', data: newState },
      canvasState: { type: 'hero-builder', data: newState, version: '1.0' },
    })
  }

  return (
    <StudioShell 
      title="Hero Builder" 
      subtitle="Cinematic Visual Designer"
      saveStatus={saveStatus}
      lastSaved={lastSaved}
      designState={state}
      projectId={projectId}
      onRestore={(version) => {
        if (version.componentTree?.data) {
          setState(version.componentTree.data)
        }
      }}
      actions={
        <div className="flex items-center gap-2">
          <div className="flex items-center bg-white/5 rounded-lg p-1 mr-2">
            <Button 
              variant="ghost" 
              size="icon" 
              className={cn("h-7 w-7", previewDevice === 'desktop' ? "bg-white/10 text-gold" : "text-text-muted")}
              onClick={() => setPreviewDevice('desktop')}
            >
              <Monitor className="w-4 h-4" />
            </Button>
            <Button 
              variant="ghost" 
              size="icon" 
              className={cn("h-7 w-7", previewDevice === 'tablet' ? "bg-white/10 text-gold" : "text-text-muted")}
              onClick={() => setPreviewDevice('tablet')}
            >
              <Tablet className="w-4 h-4" />
            </Button>
            <Button 
              variant="ghost" 
              size="icon" 
              className={cn("h-7 w-7", previewDevice === 'mobile' ? "bg-white/10 text-gold" : "text-text-muted")}
              onClick={() => setPreviewDevice('mobile')}
            >
              <Smartphone className="w-4 h-4" />
            </Button>
          </div>
          <Button variant="ghost" className="studio-btn-ghost gap-2 h-9">
            <Copy className="w-4 h-4" />
            Copy Code
          </Button>
          <Button className="studio-btn-primary gap-2 h-9">
            <Zap className="w-4 h-4" />
            Publish
          </Button>
        </div>
      }
    >
      <div className="flex h-full">
        {/* Editor Panel */}
        <aside className="w-[380px] studio-glass border-r border-white/5 flex flex-col z-10 overflow-y-auto">
          <div className="p-6 flex flex-col gap-6">
            {/* Tabs */}
            <div className="flex bg-white/5 rounded-xl p-1">
              <button 
                onClick={() => setActiveTab('content')}
                className={cn(
                  "flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-medium transition-all",
                  activeTab === 'content' ? "bg-white/10 text-gold shadow-sm" : "text-text-muted hover:text-text"
                )}
              >
                <Type className="w-3.5 h-3.5" />
                Content
              </button>
              <button 
                onClick={() => setActiveTab('style')}
                className={cn(
                  "flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-medium transition-all",
                  activeTab === 'style' ? "bg-white/10 text-gold shadow-sm" : "text-text-muted hover:text-text"
                )}
              >
                <Palette className="w-3.5 h-3.5" />
                Style
              </button>
              <button 
                onClick={() => setActiveTab('layout')}
                className={cn(
                  "flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-medium transition-all",
                  activeTab === 'layout' ? "bg-white/10 text-gold shadow-sm" : "text-text-muted hover:text-text"
                )}
              >
                <Layout className="w-3.5 h-3.5" />
                Layout
              </button>
            </div>

            {/* Content Tab */}
            {activeTab === 'content' && (
              <motion.div 
                initial={{ opacity: 0, x: -10 }} 
                animate={{ opacity: 1, x: 0 }} 
                className="flex flex-col gap-5"
              >
                <div className="space-y-2">
                  <label className="text-[10px] uppercase tracking-widest text-text-muted font-bold ml-1">Headline</label>
                  <textarea 
                    className="studio-input w-full min-h-[100px] text-lg font-bold resize-none"
                    value={state.headline}
                    onChange={(e) => updateState({ headline: e.target.value })}
                  />
                </div>
                
                <div className="space-y-2">
                  <label className="text-[10px] uppercase tracking-widest text-text-muted font-bold ml-1">Subheadline</label>
                  <textarea 
                    className="studio-input w-full min-h-[120px] text-sm leading-relaxed resize-none text-text-muted"
                    value={state.subheadline}
                    onChange={(e) => updateState({ subheadline: e.target.value })}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase tracking-widest text-text-muted font-bold ml-1">Primary CTA</label>
                    <input 
                      className="studio-input w-full h-10 text-sm"
                      value={state.ctaPrimary.label}
                      onChange={(e) => updateState({ ctaPrimary: { ...state.ctaPrimary, label: e.target.value } })}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase tracking-widest text-text-muted font-bold ml-1">Secondary CTA</label>
                    <input 
                      className="studio-input w-full h-10 text-sm"
                      value={state.ctaSecondary.label}
                      onChange={(e) => updateState({ ctaSecondary: { ...state.ctaSecondary, label: e.target.value } })}
                    />
                  </div>
                </div>
              </motion.div>
            )}

            {/* Style Tab */}
            {activeTab === 'style' && (
              <motion.div 
                initial={{ opacity: 0, x: -10 }} 
                animate={{ opacity: 1, x: 0 }} 
                className="flex flex-col gap-6"
              >
                <div className="space-y-3">
                  <label className="text-[10px] uppercase tracking-widest text-text-muted font-bold ml-1">Theme Preset</label>
                  <div className="grid grid-cols-2 gap-3">
                    {(['cinematic', 'glass', 'bento', 'modern'] as HeroTheme[]).map((t) => (
                      <button
                        key={t}
                        onClick={() => updateState({ theme: t })}
                        className={cn(
                          "flex flex-col items-center gap-2 p-3 rounded-xl border transition-all hover:bg-white/5",
                          state.theme === t ? "border-gold/50 bg-gold/5" : "border-white/5 bg-white/2"
                        )}
                      >
                        <div className={cn(
                          "w-full h-12 rounded-lg bg-cover bg-center mb-1",
                          t === 'cinematic' ? "bg-[url('/images/hero-cinematic.png')]" : 
                          t === 'glass' ? "bg-[url('/images/hero-glass.png')]" :
                          t === 'bento' ? "bg-[url('/images/hero-bento.png')]" : "bg-[url('/images/hero-modern.png')]"
                        )} suppressHydrationWarning />
                        <span className="text-[10px] font-medium capitalize">{t}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="text-[10px] uppercase tracking-widest text-text-muted font-bold ml-1">Background Style</label>
                  <div className="flex gap-2">
                    {['aurora', 'image', 'gradient'].map((bg) => (
                      <Button
                        key={bg}
                        size="sm"
                        variant="ghost"
                        onClick={() => updateState({ background: { ...state.background, type: bg as any } })}
                        className={cn(
                          "flex-1 h-9 rounded-lg border text-[10px] uppercase font-bold",
                          state.background.type === bg ? "border-gold/50 bg-gold/10 text-gold" : "border-white/5 text-text-muted"
                        )}
                      >
                        {bg}
                      </Button>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {/* Layout Tab */}
            {activeTab === 'layout' && (
              <motion.div 
                initial={{ opacity: 0, x: -10 }} 
                animate={{ opacity: 1, x: 0 }} 
                className="flex flex-col gap-6"
              >
                <div className="space-y-3">
                  <label className="text-[10px] uppercase tracking-widest text-text-muted font-bold ml-1">Alignment</label>
                  <div className="flex bg-white/5 rounded-xl p-1">
                    {(['left', 'center', 'right'] as const).map((align) => (
                      <button
                        key={align}
                        onClick={() => updateState({ alignment: align })}
                        className={cn(
                          "flex-1 py-2 rounded-lg text-[10px] font-bold uppercase transition-all",
                          state.alignment === align ? "bg-white/10 text-gold shadow-sm" : "text-text-muted hover:text-text"
                        )}
                      >
                        {align}
                      </button>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </div>
          
          <div className="mt-auto p-6 border-t border-white/5 flex flex-col gap-4">
             <Button className="w-full h-12 bg-white/5 text-text hover:bg-white/10 gap-2 border border-white/10 group">
                <Sparkles className="w-4 h-4 text-gold group-hover:animate-pulse" />
                AI Refine Copy
             </Button>
          </div>
        </aside>

        {/* Preview Canvas */}
        <div className="flex-1 overflow-hidden flex items-center justify-center p-12 bg-grid-pattern">
          <div 
            className={cn(
              "studio-glass rounded-[2rem] overflow-hidden shadow-[0_40px_100px_rgba(0,0,0,0.6)] border border-white/10 transition-all duration-700",
              previewDevice === 'desktop' ? "w-full h-full max-w-6xl aspect-video" : 
              previewDevice === 'tablet' ? "w-[768px] h-[90%] aspect-[3/4]" : "w-[375px] h-[75%] aspect-[9/19.5]"
            )}
          >
            {/* Dynamic Hero Stage */}
            <div className={cn(
              "w-full h-full relative overflow-hidden",
              state.background.type === 'aurora' ? "aurora-bg" : "",
              state.background.type === 'gradient' ? "bg-gradient-to-br from-dark via-[#1a1a1a] to-[#0a0a0a]" : ""
            )}>
              {/* Content Stage */}
              <div className={cn(
                "relative z-10 h-full flex flex-col px-12 md:px-24",
                state.alignment === 'center' ? "items-center text-center justify-center" : 
                state.alignment === 'right' ? "items-end text-end justify-center" : "items-start text-start justify-center"
              )}>
                <motion.div 
                   key={`${state.headline}-${state.alignment}`}
                   initial={{ opacity: 0, y: 20 }}
                   animate={{ opacity: 1, y: 0 }}
                   transition={{ duration: 0.8, ease: "easeOut" }}
                   className={cn(
                     "max-w-4xl",
                     state.theme === 'glass' ? "p-12 studio-glass rounded-3xl" : ""
                   )}
                >
                  <h2 className="text-4xl md:text-7xl font-bold tracking-tight mb-6 gold-gradient-text leading-[1.1]">
                    {state.headline}
                  </h2>
                  <p className="text-lg md:text-xl text-text-muted mb-10 max-w-2xl mx-auto md:mx-0 leading-relaxed">
                    {state.subheadline}
                  </p>
                  <div className="flex flex-wrap gap-4 justify-inherit">
                    <Button className="h-14 px-10 rounded-full studio-btn-primary text-base font-bold shadow-[0_0_30px_rgba(255,184,0,0.3)]">
                      {state.ctaPrimary.label}
                      <ChevronRight className="w-5 h-5 ml-2" />
                    </Button>
                    <Button className="h-14 px-10 rounded-full studio-btn-ghost text-base font-bold">
                      {state.ctaSecondary.label}
                    </Button>
                  </div>
                </motion.div>
                
                {/* Decorative Elements */}
                {state.theme === 'cinematic' && (
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[150%] h-[150%] pointer-events-none opacity-20">
                     <div className="w-full h-full bg-[radial-gradient(circle_at_50%_50%,rgba(255,184,0,0.1),transparent_70%)]" />
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </StudioShell>
  )
}
