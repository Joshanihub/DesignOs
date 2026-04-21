"use client"

import { useState, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { 
  Shuffle, 
  Palette, 
  Layout, 
  Type, 
  Zap, 
  History, 
  Lock, 
  Unlock,
  RotateCcw,
  RotateCw,
  Eye,
  Download,
  Copy
} from 'lucide-react'
import { useShuffleEngine, ShuffleMode, ShuffleVersion } from '@/lib/shuffle-engine'
import { useScreenReader } from '@/hooks/use-accessibility'

interface ShufflePanelProps {
  currentSnapshot: any
  onShuffleComplete: (version: ShuffleVersion) => void
  className?: string
}

export function ShufflePanel({ 
  currentSnapshot, 
  onShuffleComplete,
  className = ""
}: ShufflePanelProps) {
  const { announce } = useScreenReader()
  const [selectedMode, setSelectedMode] = useState<ShuffleMode>('full')
  const [showHistory, setShowHistory] = useState(false)
  
  const {
    shuffle,
    undo,
    redo,
    navigateToVersion,
    lockVersion,
    unlockVersion,
    currentVersion,
    history,
    isShuffling
  } = useShuffleEngine({
    preserveLocked: true,
    respectHierarchy: true,
    maintainContrast: true,
    animateTransitions: true,
    generateThumbnails: true
  })

  const shuffleModes: Array<{
    mode: ShuffleMode
    label: string
    icon: React.ReactNode
    description: string
    color: string
  }> = [
    {
      mode: 'color',
      label: 'Colors',
      icon: <Palette className="w-4 h-4" />,
      description: 'Shuffle color palettes',
      color: 'bg-purple-500'
    },
    {
      mode: 'layout',
      label: 'Layout',
      icon: <Layout className="w-4 h-4" />,
      description: 'Rearrange layout structure',
      color: 'bg-blue-500'
    },
    {
      mode: 'typography',
      label: 'Typography',
      icon: <Type className="w-4 h-4" />,
      description: 'Change fonts and text styles',
      color: 'bg-green-500'
    },
    {
      mode: 'animation',
      label: 'Animation',
      icon: <Zap className="w-4 h-4" />,
      description: 'Add motion effects',
      color: 'bg-yellow-500'
    },
    {
      mode: 'full',
      label: 'Full Shuffle',
      icon: <Shuffle className="w-4 h-4" />,
      description: 'Complete design transformation',
      color: 'bg-red-500'
    }
  ]

  const handleShuffle = useCallback(async () => {
    if (!currentSnapshot || isShuffling) return
    
    announce(`Starting ${selectedMode} shuffle...`)
    
    try {
      const version = await shuffle(currentSnapshot, selectedMode)
      if (version) {
        announce(`${selectedMode} shuffle completed with ${version.metadata.changesCount} changes`)
        onShuffleComplete(version)
      }
    } catch (error) {
      console.error('Shuffle failed:', error)
      announce('Shuffle failed. Please try again.')
    }
  }, [currentSnapshot, selectedMode, isShuffling, shuffle, announce, onShuffleComplete])

  const handleUndo = useCallback(() => {
    const version = undo()
    if (version) {
      announce('Undo successful')
      onShuffleComplete(version)
    }
  }, [undo, announce, onShuffleComplete])

  const handleRedo = useCallback(() => {
    const version = redo()
    if (version) {
      announce('Redo successful')
      onShuffleComplete(version)
    }
  }, [redo, announce, onShuffleComplete])

  const handleVersionSelect = useCallback((versionId: string) => {
    const version = navigateToVersion(versionId)
    if (version) {
      announce(`Navigated to version from ${new Date(version.timestamp).toLocaleTimeString()}`)
      onShuffleComplete(version)
    }
  }, [navigateToVersion, announce, onShuffleComplete])

  const toggleVersionLock = useCallback((versionId: string, isLocked: boolean) => {
    if (isLocked) {
      unlockVersion(versionId)
      announce('Version unlocked')
    } else {
      lockVersion(versionId)
      announce('Version locked')
    }
  }, [lockVersion, unlockVersion, announce])

  const formatTimestamp = (timestamp: number) => {
    return new Date(timestamp).toLocaleTimeString()
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Shuffle Mode Selection */}
      <Card className="bg-[var(--dark2)] border-[var(--border)]">
        <CardHeader className="pb-4">
          <CardTitle className="text-[var(--text)] flex items-center gap-2">
            <Shuffle className="w-5 h-5 text-[var(--gold)]" />
            Shuffle Engine
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Mode Selection Grid */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {shuffleModes.map(({ mode, label, icon, description, color }) => (
              <Button
                key={mode}
                variant={selectedMode === mode ? "default" : "outline"}
                className={`h-auto p-4 flex flex-col items-center gap-2 ${
                  selectedMode === mode 
                    ? 'bg-[var(--gold)] text-[var(--dark)]' 
                    : 'border-[var(--border)] text-[var(--text)] hover:bg-[var(--mid)]'
                }`}
                onClick={() => {
                  setSelectedMode(mode)
                  announce(`Selected ${label} shuffle mode`)
                }}
                aria-label={`Select ${label} shuffle mode: ${description}`}
                aria-pressed={selectedMode === mode}
              >
                <div className={`p-2 rounded-lg ${selectedMode === mode ? 'bg-[var(--dark)]/20' : color}`}>
                  {icon}
                </div>
                <div className="text-center">
                  <div className="font-medium text-sm">{label}</div>
                  <div className="text-xs opacity-70">{description}</div>
                </div>
              </Button>
            ))}
          </div>

          {/* Shuffle Controls */}
          <div className="flex gap-2 pt-2">
            <Button
              onClick={handleShuffle}
              disabled={isShuffling || !currentSnapshot}
              className="flex-1 bg-[var(--gold)] hover:bg-[var(--gold-light)] text-[var(--dark)]"
              aria-label={`Shuffle ${selectedMode} mode`}
            >
              {isShuffling ? (
                <>
                  <div className="w-4 h-4 border-2 border-[var(--dark)] border-t-transparent rounded-full animate-spin mr-2" />
                  Shuffling...
                </>
              ) : (
                <>
                  <Shuffle className="w-4 h-4 mr-2" />
                  Shuffle {selectedMode}
                </>
              )}
            </Button>
            
            <Button
              variant="outline"
              size="sm"
              onClick={handleUndo}
              disabled={!history.length || currentVersion?.id === history[0]?.id}
              className="border-[var(--border)] text-[var(--text)]"
              aria-label="Undo last shuffle"
            >
              <RotateCcw className="w-4 h-4" />
            </Button>
            
            <Button
              variant="outline"
              size="sm"
              onClick={handleRedo}
              disabled={!history.length || currentVersion?.id === history[history.length - 1]?.id}
              className="border-[var(--border)] text-[var(--text)]"
              aria-label="Redo shuffle"
            >
              <RotateCw className="w-4 h-4" />
            </Button>
            
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowHistory(!showHistory)}
              className="border-[var(--border)] text-[var(--text)]"
              aria-label={showHistory ? "Hide shuffle history" : "Show shuffle history"}
              aria-expanded={showHistory}
            >
              <History className="w-4 h-4" />
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Current Version Info */}
      {currentVersion && (
        <Card className="bg-[var(--dark2)] border-[var(--border)]">
          <CardHeader className="pb-3">
            <CardTitle className="text-[var(--text)] text-sm">Current Version</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Badge 
                  variant="outline" 
                  className="border-[var(--gold)] text-[var(--gold)]"
                >
                  {currentVersion.mode}
                </Badge>
                <span className="text-xs text-[var(--text-muted)]">
                  {formatTimestamp(currentVersion.timestamp)}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-[var(--text-muted)]">
                  {currentVersion.metadata.changesCount} changes
                </span>
                <span className="text-xs text-[var(--text-muted)]">
                  {Math.round(currentVersion.metadata.confidence * 100)}% confidence
                </span>
              </div>
            </div>
            
            <div className="flex gap-2">
              <Button
                variant="ghost"
                size="sm"
                className="text-[var(--text-muted)] hover:text-[var(--text)]"
                aria-label="Preview version"
              >
                <Eye className="w-3 h-3 mr-1" />
                Preview
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="text-[var(--text-muted)] hover:text-[var(--text)]"
                aria-label="Download version"
              >
                <Download className="w-3 h-3 mr-1" />
                Download
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="text-[var(--text-muted)] hover:text-[var(--text)]"
                aria-label="Copy version"
              >
                <Copy className="w-3 h-3 mr-1" />
                Copy
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* History Carousel */}
      {showHistory && history.length > 0 && (
        <Card className="bg-[var(--dark2)] border-[var(--border)]">
          <CardHeader className="pb-3">
            <CardTitle className="text-[var(--text)] text-sm flex items-center justify-between">
              <span>Shuffle History</span>
              <Badge variant="outline" className="border-[var(--border)] text-[var(--text-muted)]">
                {history.length} versions
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {history.map((version, index) => (
                <div
                  key={version.id}
                  className={`p-3 rounded-lg border cursor-pointer transition-all ${
                    currentVersion?.id === version.id
                      ? 'border-[var(--gold)] bg-[var(--gold)]/10'
                      : 'border-[var(--border)] hover:border-[var(--gold)]/50 hover:bg-[var(--mid)]'
                  }`}
                  onClick={() => handleVersionSelect(version.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      handleVersionSelect(version.id)
                    }
                  }}
                  aria-selected={currentVersion?.id === version.id}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Badge 
                        variant="outline" 
                        className="border-[var(--border)] text-[var(--text-muted)] text-xs"
                      >
                        {version.mode}
                      </Badge>
                      <span className="text-xs text-[var(--text-muted)]">
                        {formatTimestamp(version.timestamp)}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-6 w-6 p-0 text-[var(--text-muted)] hover:text-[var(--text)]"
                        onClick={(e) => {
                          e.stopPropagation()
                          toggleVersionLock(version.id, version.locked)
                        }}
                        aria-label={version.locked ? "Unlock version" : "Lock version"}
                      >
                        {version.locked ? (
                          <Lock className="w-3 h-3" />
                        ) : (
                          <Unlock className="w-3 h-3" />
                        )}
                      </Button>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {version.thumbnail && (
                        <div className="w-12 h-8 rounded border border-[var(--border)] overflow-hidden">
                          <img 
                            src={version.thumbnail} 
                            alt="Version thumbnail"
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}
                      <div className="text-xs text-[var(--text-muted)]">
                        <div>{version.metadata.changesCount} elements changed</div>
                        <div>{Math.round(version.metadata.confidence * 100)}% confidence</div>
                      </div>
                    </div>
                    
                    {currentVersion?.id === version.id && (
                      <Badge className="bg-[var(--gold)] text-[var(--dark)] text-xs">
                        Current
                      </Badge>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

