"use client"

import React, { useState, useEffect } from 'react'
import { StudioShell } from '@/components/studio/StudioShell'
import { useAutoSave } from '@/hooks/use-auto-save'
import { Button } from '@/components/ui/button'
import { 
  Plus, 
  Trash2, 
  Move, 
  Settings, 
  Link as LinkIcon, 
  Image as ImageIcon,
  LayoutGrid,
  ArrowRightLeft,
  ChevronRight,
  Monitor,
  Smartphone,
  Tablet,
  Copy,
  Zap,
  Globe
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { motion, AnimatePresence, Reorder } from 'framer-motion'
import { useSearchParams } from 'next/navigation'
import { AssetPicker } from '@/components/studio/AssetPicker'

interface LogoItem {
  id: string
  name: string
  url: string
  alt: string
}

interface ShowcaseState {
  title: string
  logos: LogoItem[]
  animationType: 'marquee' | 'grid' | 'fade'
  speed: 'slow' | 'medium' | 'fast'
  grayscale: boolean
  magneticEffect: boolean
  logoSpacing: number
}

const DEFAULT_LOGOS: LogoItem[] = [
  { id: '1', name: 'Google', url: 'https://upload.wikimedia.org/wikipedia/commons/2/2f/Google_2015_logo.svg', alt: 'Google' },
  { id: '2', name: 'Apple', url: 'https://upload.wikimedia.org/wikipedia/commons/f/fa/Apple_logo_black.svg', alt: 'Apple' },
  { id: '3', name: 'Microsoft', url: 'https://upload.wikimedia.org/wikipedia/commons/9/96/Microsoft_logo_%282012%29.svg', alt: 'Microsoft' },
  { id: '4', name: 'Amazon', url: 'https://upload.wikimedia.org/wikipedia/commons/a/a9/Amazon_logo.svg', alt: 'Amazon' },
  { id: '5', name: 'Meta', url: 'https://upload.wikimedia.org/wikipedia/commons/7/7b/Meta_Platforms_Inc._logo.svg', alt: 'Meta' }
]

const DEFAULT_STATE: ShowcaseState = {
  title: "Trusted by World Class Brands",
  logos: DEFAULT_LOGOS,
  animationType: 'marquee',
  speed: 'medium',
  grayscale: true,
  magneticEffect: true,
  logoSpacing: 80
}

export default function ShowcaseStudioPage() {
  const searchParams = useSearchParams()
  const projectId = searchParams.get('projectId') || undefined
  const [state, setState] = useState<ShowcaseState>(DEFAULT_STATE)
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'tablet' | 'mobile'>('desktop')
  const [assetEditorId, setAssetEditorId] = useState<string | null>(null)

  const { triggerSave, status: saveStatus, lastSaved } = useAutoSave(projectId, {
    debounceMs: 1500,
    createName: 'Showcase Studio Project',
    createDescription: 'Brand showcase created in Showcase Studio',
    metadata: { type: 'showcase-studio', designType: 'showcase-studio' },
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
        console.warn('[ShowcaseStudio] Failed to restore project state:', error)
      }
    }

    loadSavedProject()

    return () => {
      cancelled = true
    }
  }, [projectId])

  const updateState = (updates: Partial<ShowcaseState>) => {
    const newState = { ...state, ...updates }
    setState(newState)
    triggerSave({
      componentTree: { type: 'showcase', data: newState },
      canvasState: { type: 'showcase-studio', data: newState, version: '1.0' },
    })
  }

  const addLogo = () => {
    const newLogo: LogoItem = {
      id: Math.random().toString(36).substr(2, 9),
      name: 'New Brand',
      url: '',
      alt: ''
    }
    updateState({ logos: [...state.logos, newLogo] })
  }

  const removeLogo = (id: string) => {
    updateState({ logos: state.logos.filter(l => l.id !== id) })
  }

  const updateLogo = (id: string, updates: Partial<LogoItem>) => {
    updateState({ 
      logos: state.logos.map(l => l.id === id ? { ...l, ...updates } : l) 
    })
  }

  return (
    <StudioShell 
      title="Showcase Studio" 
      subtitle="Brand Social Proof"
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
          <Button variant="ghost" className="studio-btn-ghost gap-2 h-9">
            <Copy className="w-4 h-4" />
            Export Section
          </Button>
          <Button className="studio-btn-primary gap-2 h-9">
            <Zap className="w-4 h-4" />
            Integrate
          </Button>
        </div>
      }
    >
      <div className="flex h-full">
        {/* Editor Panel */}
        <aside className="w-[400px] studio-glass border-r border-white/5 flex flex-col z-10 overflow-hidden">
          <div className="p-6 border-b border-white/5">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-gold/10 rounded-lg text-gold">
                <Globe className="w-5 h-5" />
              </div>
              <h2 className="text-sm font-bold uppercase tracking-widest text-text">Logowall Configuration</h2>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-widest text-text-muted font-bold ml-1">Section Title</label>
                <input 
                  className="studio-input w-full text-sm"
                  value={state.title}
                  onChange={(e) => updateState({ title: e.target.value })}
                />
              </div>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-6 space-y-8">
            {/* Logo Management */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <label className="text-[10px] uppercase tracking-widest text-text-muted font-bold ml-1">Logo List</label>
                <Button 
                  size="sm" 
                  variant="ghost" 
                  onClick={addLogo}
                  className="h-7 text-[10px] font-bold uppercase tracking-wider text-gold hover:text-gold-light hover:bg-gold/5"
                >
                  <Plus className="w-3 h-3 mr-1" />
                  Add Logo
                </Button>
              </div>

              <div className="space-y-3">
                <Reorder.Group axis="y" values={state.logos} onReorder={(newLogos) => updateState({ logos: newLogos })}>
                  {state.logos.map((logo) => (
                    <Reorder.Item 
                      key={logo.id} 
                      value={logo}
                      className="group p-3 bg-white/2 hover:bg-white/5 border border-white/5 rounded-xl transition-all cursor-default"
                    >
                      <div className="flex items-center gap-3">
                        <div className="cursor-grab active:cursor-grabbing text-text-muted hover:text-text">
                          <Move className="w-4 h-4" />
                        </div>
                        <div 
                          className="w-8 h-8 rounded bg-white/5 p-1 flex items-center justify-center overflow-hidden cursor-pointer hover:bg-white/10 border border-white/5"
                          onClick={() => setAssetEditorId(logo.id)}
                        >
                          {logo.url ? (
                            <img src={logo.url} alt={logo.name} className="max-w-full max-h-full object-contain" />
                          ) : (
                            <ImageIcon className="w-4 h-4 text-text-muted" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <input 
                            className="bg-transparent border-none text-xs text-text focus:ring-0 w-full p-0 font-medium"
                            value={logo.name}
                            onChange={(e) => updateLogo(logo.id, { name: e.target.value })}
                            placeholder="Brand Name"
                          />
                          <div className="flex items-center gap-1 mt-0.5">
                             <LinkIcon className="w-2.5 h-2.5 text-text-muted" />
                             <input 
                              className="bg-transparent border-none text-[10px] text-text-muted focus:ring-0 w-full p-0"
                              value={logo.url}
                              onChange={(e) => updateLogo(logo.id, { url: e.target.value })}
                              placeholder="SVG/Image URL"
                            />
                          </div>
                        </div>
                        <button 
                          onClick={() => removeLogo(logo.id)}
                          className="opacity-0 group-hover:opacity-100 p-2 text-text-muted hover:text-red-400 transition-all"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </Reorder.Item>
                  ))}
                </Reorder.Group>
              </div>
            </div>

            {/* Animation Settings */}
            <div className="space-y-4 pt-4 border-t border-white/5">
              <label className="text-[10px] uppercase tracking-widest text-text-muted font-bold ml-1">Animation & Style</label>
              
              <div className="grid grid-cols-3 gap-2">
                {(['marquee', 'grid', 'fade'] as const).map((type) => (
                  <Button
                    key={type}
                    variant="ghost"
                    size="sm"
                    onClick={() => updateState({ animationType: type })}
                    className={cn(
                      "flex flex-col gap-1 h-auto py-3 rounded-lg border uppercase text-[9px] font-bold",
                      state.animationType === type ? "border-gold/50 bg-gold/10 text-gold" : "border-white/5 text-text-muted"
                    )}
                  >
                    {type === 'marquee' ? <ArrowRightLeft className="w-4 h-4" /> : <LayoutGrid className="w-4 h-4" />}
                    {type}
                  </Button>
                ))}
              </div>

              <div className="space-y-4 mt-6">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-text-muted">Grayscale Logos</span>
                  <button 
                    onClick={() => updateState({ grayscale: !state.grayscale })}
                    className={cn(
                      "w-10 h-5 rounded-full transition-all relative",
                      state.grayscale ? "bg-gold" : "bg-white/10"
                    )}
                  >
                    <div className={cn(
                      "absolute top-1 left-1 w-3 h-3 bg-white rounded-full transition-all",
                      state.grayscale ? "translate-x-5" : ""
                    )} />
                  </button>
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="text-xs text-text-muted">Magnetic Hover</span>
                  <button 
                    onClick={() => updateState({ magneticEffect: !state.magneticEffect })}
                    className={cn(
                      "w-10 h-5 rounded-full transition-all relative",
                      state.magneticEffect ? "bg-gold" : "bg-white/10"
                    )}
                  >
                    <div className={cn(
                      "absolute top-1 left-1 w-3 h-3 bg-white rounded-full transition-all",
                      state.magneticEffect ? "translate-x-5" : ""
                    )} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </aside>

        {/* Preview Canvas */}
        <div className="flex-1 overflow-hidden flex flex-col items-center justify-center p-12 bg-grid-pattern relative">
           {/* Preview Device Controls Overlay */}
           <div className="absolute top-6 left-1/2 -translate-x-1/2 flex items-center bg-white/5 rounded-full p-1 border border-white/10 shadow-xl z-20">
              <Button 
                variant="ghost" 
                size="icon" 
                className={cn("h-8 w-8 rounded-full", previewDevice === 'desktop' ? "bg-white/10 text-gold" : "text-text-muted")}
                onClick={() => setPreviewDevice('desktop')}
              >
                <Monitor className="w-4 h-4" />
              </Button>
              <Button 
                variant="ghost" 
                size="icon" 
                className={cn("h-8 w-8 rounded-full", previewDevice === 'tablet' ? "bg-white/10 text-gold" : "text-text-muted")}
                onClick={() => setPreviewDevice('tablet')}
              >
                <Tablet className="w-4 h-4" />
              </Button>
              <Button 
                variant="ghost" 
                size="icon" 
                className={cn("h-8 w-8 rounded-full", previewDevice === 'mobile' ? "bg-white/10 text-gold" : "text-text-muted")}
                onClick={() => setPreviewDevice('mobile')}
              >
                <Smartphone className="w-4 h-4" />
              </Button>
            </div>

          <div 
            className={cn(
              "studio-glass rounded-[2rem] overflow-hidden shadow-[0_40px_100px_rgba(0,0,0,0.6)] border border-white/10 transition-all duration-700 bg-black flex flex-col items-center justify-center",
              previewDevice === 'desktop' ? "w-full h-[50%] max-w-5xl" : 
              previewDevice === 'tablet' ? "w-[768px] h-[40%]" : "w-[375px] h-[60%]"
            )}
          >
            <div className="w-full text-center mb-12">
               <h3 className="text-xl md:text-3xl font-bold gold-gradient-text tracking-tight uppercase">
                 {state.title}
               </h3>
            </div>

            {state.animationType === 'marquee' && (
              <div className="w-full overflow-hidden relative group">
                <div className="absolute inset-y-0 left-0 w-32 bg-gradient-to-r from-black to-transparent z-10" />
                <div className="absolute inset-y-0 right-0 w-32 bg-gradient-to-l from-black to-transparent z-10" />
                
                <motion.div 
                  animate={{ 
                    x: [0, -1000] 
                  }}
                  transition={{ 
                    duration: state.speed === 'slow' ? 40 : state.speed === 'medium' ? 25 : 15,
                    repeat: Infinity,
                    ease: "linear"
                  }}
                  className="flex items-center gap-24 whitespace-nowrap min-w-max px-12"
                >
                  {[...state.logos, ...state.logos, ...state.logos].map((logo, idx) => (
                    <div 
                      key={`${logo.id}-${idx}`} 
                      className={cn(
                        "flex items-center justify-center transition-all duration-500",
                        state.grayscale ? "grayscale opacity-50 hover:grayscale-0 hover:opacity-100" : ""
                      )}
                    >
                      <img src={logo.url} alt={logo.name} className="h-8 md:h-12 w-auto max-w-[140px] object-contain" />
                    </div>
                  ))}
                </motion.div>
              </div>
            )}

            {state.animationType === 'grid' && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-12 px-12">
                 {state.logos.map((logo) => (
                    <motion.div 
                      key={logo.id}
                      whileHover={state.magneticEffect ? { scale: 1.1, rotate: 2 } : {}}
                      className={cn(
                        "flex items-center justify-center p-4 bg-white/2 rounded-2xl border border-white/5",
                        state.grayscale ? "grayscale opacity-40 hover:grayscale-0 hover:opacity-100" : ""
                      )}
                    >
                      <img src={logo.url} alt={logo.name} className="h-8 md:h-10 w-auto object-contain" />
                    </motion.div>
                  ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <AnimatePresence>
        {assetEditorId && (
          <AssetPicker 
            currentUrl={state.logos.find(l => l.id === assetEditorId)?.url}
            onSelect={(url) => {
              updateLogo(assetEditorId, { url })
              setAssetEditorId(null)
            }}
            onClose={() => setAssetEditorId(null)}
          />
        )}
      </AnimatePresence>
    </StudioShell>
  )
}
