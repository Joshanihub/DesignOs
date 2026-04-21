"use client"

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter, usePathname } from 'next/navigation'
import { 
  ChevronLeft, 
  Save, 
  CloudCheck, 
  RefreshCw, 
  AlertCircle,
  Zap,
  Layout,
  Settings,
  User,
  LogOut,
  Maximize2,
  Share2,
  Sparkles,
  History as HistoryIcon
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { motion, AnimatePresence } from 'framer-motion'
import { SaveStatus } from '@/hooks/use-auto-save'
import { GlobalPresence, ProjectPresenceBar } from '@/components/collaboration/PresenceBar'
import { MultiplayerCursors } from '@/components/collaboration/MultiplayerCursors'
import { CritiquePanel } from '@/components/intelligence/CritiquePanel'
import { designIntelligence } from '@/lib/ai/design-intelligence'
import { DesignTokenPanel } from '@/components/studio/DesignTokenPanel'
import { useDesignTokens } from '@/hooks/use-design-tokens'
import { VersionHistoryPanel } from '@/components/studio/VersionHistoryPanel'

interface StudioShellProps {
  children: React.ReactNode
  title: string
  subtitle?: string
  saveStatus?: SaveStatus
  lastSaved?: Date | null
  actions?: React.ReactNode
  designState?: any
  projectId?: string // Added for versioning
  onRestore?: (state: any) => void // Added for versioning
}

export function StudioShell({
  children,
  title,
  subtitle,
  saveStatus = 'idle',
  lastSaved,
  actions,
  designState,
  projectId,
  onRestore
}: StudioShellProps) {
  const router = useRouter()
  const pathname = usePathname()
  const [isSidebarOpen, setIsSidebarOpen] = useState(true)
  const [isCritiqueOpen, setIsCritiqueOpen] = useState(false)
  const [isTokensOpen, setIsTokensOpen] = useState(false)
  const [isHistoryOpen, setIsHistoryOpen] = useState(false)
  const [critiqueData, setCritiqueData] = useState<{score: number, critiques: any[]}>({ score: 100, critiques: [] })
  const [isAnalyzing, setIsAnalyzing] = useState(false)

  const { tokens, updateTokens } = useDesignTokens()

  // Presence Mock Data
  const [collaborators, setCollaborators] = useState([
    { id: 'me', name: 'You', color: '#FFB800', isMe: true },
    { id: 'u1', name: 'Sarah Chen', color: '#4ECDC4' },
    { id: 'u2', name: 'Marcus Knight', color: '#FF6B6B' }
  ])

  // Multiplayer Cursors Mock Data
  const [cursors, setCursors] = useState([
    { user_id: 'u1', name: 'Sarah', color: '#4ECDC4', x: 450, y: 300 },
    { user_id: 'u2', name: 'Marcus', color: '#FF6B6B', x: 800, y: 550 }
  ])

  // AI Critique Auto-trigger (Every 30 seconds)
  useEffect(() => {
    const runCritique = async () => {
      if (!designState) return
      setIsAnalyzing(true)
      try {
        const result = await designIntelligence.analyzeDesignState(designState)
        setCritiqueData(result)
      } finally {
        setIsAnalyzing(false)
      }
    }

    runCritique() // Initial run
    const interval = setInterval(runCritique, 30000)
    return () => clearInterval(interval)
  }, [designState])

  const getStatusIcon = () => {
    switch (saveStatus) {
      case 'saving': return <RefreshCw className="w-4 h-4 animate-spin text-gold" />
      case 'saved': return <div className="flex items-center gap-2 text-green-400/80"><span className="text-[10px] uppercase font-bold tracking-widest">Saved</span></div>
      case 'error': return <AlertCircle className="w-4 h-4 text-red-500" />
      default: return null
    }
  }

  const formatTime = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      hour: 'numeric',
      minute: 'numeric',
      second: 'numeric',
      hour12: true
    }).format(date)
  }

  return (
    <div className="studio-shell aurora-bg">
      {/* Top Bar */}
      <header className="h-16 studio-glass border-b border-white/5 flex items-center justify-between px-6 z-50">
        <div className="flex items-center gap-4">
          <Button 
            variant="ghost" 
            size="icon" 
            className="hover:bg-white/5 text-text-muted"
            onClick={() => router.back()}
          >
            <ChevronLeft className="w-5 h-5" />
          </Button>
          
          <div className="h-6 w-[1px] bg-white/10" />
          
          <div>
            <h1 className="text-sm font-bold tracking-tight gold-gradient-text">{title}</h1>
            {subtitle && <p className="text-[10px] text-text-muted uppercase tracking-widest">{subtitle}</p>}
          </div>
          
          <div className="ml-4 flex items-center gap-3">
            <AnimatePresence mode="wait">
              <motion.div
                key={saveStatus}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                className="flex items-center gap-2 px-3 py-1 bg-white/5 rounded-full border border-white/5"
              >
                {getStatusIcon()}
                {lastSaved && saveStatus === 'saved' && (
                  <span className="text-[9px] text-text-muted">
                    {formatTime(lastSaved)}
                  </span>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <GlobalPresence />
          <div className="h-6 w-[1px] bg-white/10" />
          <ProjectPresenceBar users={collaborators} />
          {actions}
          <div className="h-6 w-[1px] bg-white/10 mx-2" />
          <Button 
            variant="ghost" 
            size="icon" 
            className={cn("hover:bg-white/5", isCritiqueOpen ? "text-gold bg-gold/10" : "text-text-muted")}
            onClick={() => setIsCritiqueOpen(!isCritiqueOpen)}
          >
            <Sparkles className={cn("w-4 h-4", isAnalyzing && "animate-pulse")} />
          </Button>
          <Button variant="ghost" size="icon" className="hover:bg-white/5 text-text-muted">
            <Share2 className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="icon" className="hover:bg-white/5 text-text-muted">
            <Maximize2 className="w-4 h-4" />
          </Button>
        </div>
      </header>

      <MultiplayerCursors cursors={cursors} />
      
      <CritiquePanel 
        isOpen={isCritiqueOpen}
        onClose={() => setIsCritiqueOpen(false)}
        score={critiqueData.score}
        critiques={critiqueData.critiques}
        isAnalyzing={isAnalyzing}
      />

      <DesignTokenPanel 
        isOpen={isTokensOpen}
        onClose={() => setIsTokensOpen(false)}
        tokens={tokens}
        onChange={updateTokens}
      />

      <VersionHistoryPanel 
        projectId={projectId}
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        onRestore={async (versionId) => {
           // Handle restoration logic
           const res = await fetch(`/api/projects/${projectId}/versions`)
           const versions = await res.json()
           const version = versions.find((v: any) => v.id === versionId)
           if (version && onRestore) {
              onRestore(version)
              setIsHistoryOpen(false)
           }
        }}
        currentDesignState={designState}
      />

      <div className="flex flex-1 overflow-hidden">
        {/* Navigation Sidebar (Mini) */}
        <aside className="w-16 studio-glass border-r border-white/5 flex flex-col items-center py-6 gap-6 z-40">
          <Link href="/hero-builder">
            <div className={cn(
              "p-3 rounded-xl transition-all cursor-pointer",
              pathname === '/hero-builder' ? "bg-gold/10 text-gold shadow-[0_0_20px_rgba(255,184,0,0.2)]" : "text-text-muted hover:text-text hover:bg-white/5"
            )}>
              <Zap className="w-5 h-5" />
            </div>
          </Link>
          
          <Link href="/showcase-studio">
            <div className={cn(
              "p-3 rounded-xl transition-all cursor-pointer",
              pathname === '/showcase-studio' ? "bg-gold/10 text-gold shadow-[0_0_20px_rgba(255,184,0,0.2)]" : "text-text-muted hover:text-text hover:bg-white/5"
            )}>
              <Layout className="w-5 h-5" />
            </div>
          </Link>
          
          <div 
            className={cn(
              "p-3 rounded-xl transition-all cursor-pointer",
              pathname === '/infinite-canvas' ? "bg-gold/10 text-gold shadow-[0_0_20px_rgba(255,184,0,0.2)]" : "text-text-muted hover:text-text hover:bg-white/5"
            )}
          >
            <Sparkles className="w-5 h-5" />
          </div>

          <div 
            className={cn(
              "p-3 rounded-xl transition-all cursor-pointer",
              isHistoryOpen ? "bg-blue-500/10 text-blue-400 shadow-[0_0_20px_rgba(59,130,246,0.2)]" : "text-text-muted hover:text-text hover:bg-white/5"
            )}
            onClick={() => {
              setIsHistoryOpen(!isHistoryOpen)
              setIsTokensOpen(false)
              setIsCritiqueOpen(false)
            }}
          >
            <HistoryIcon className="w-5 h-5" />
          </div>

          <div className="mt-auto flex flex-col gap-4 pb-4">
            <div 
              className={cn(
                "p-3 rounded-xl transition-all cursor-pointer",
                isTokensOpen ? "bg-gold/10 text-gold shadow-[0_0_20px_rgba(255,184,0,0.2)]" : "text-text-muted hover:text-text hover:bg-white/5"
              )}
              onClick={() => setIsTokensOpen(!isTokensOpen)}
            >
              <Settings className="w-5 h-5" />
            </div>
            <div className="p-3 rounded-xl text-text-muted hover:text-text hover:bg-white/5 transition-all cursor-pointer">
              <User className="w-5 h-5" />
            </div>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 relative overflow-hidden bg-[#0a0a0a]">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(255,184,0,0.02),transparent)] pointer-events-none" />
          {children}
        </main>
      </div>
    </div>
  )
}
