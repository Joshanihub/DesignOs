"use client"

import React, { useState, useRef, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
// Using custom useAuth hook
import { useUnifiedAuth } from '@/hooks/use-unified-auth'
import { Button } from "@/components/ui/button"
import { SkipLink } from '@/components/accessibility/skip-link'
import { useScreenReader } from '@/hooks/use-accessibility'
import { useAutoCancelOnNavigation, useSafeFetch } from '@/hooks/use-safe-fetch'
import {
  ArrowLeft,
  Save,
  Undo,
  Redo,
  Copy,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Grid3x3,
  Play,
  Pause,
  Settings,
  Download,
  Upload,
  Share2,
  Eye,
  EyeOff,
  Lock,
  Unlock,
  Layers,
  Palette,
  Code,
  Layout,
  Monitor,
  Tablet,
  Smartphone,
  MoreVertical,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  X
} from "lucide-react"

interface EditorShellProps {
  children: React.ReactNode
  projectData?: any
  onSave?: () => void
  onExport?: (format: string) => void
}

export function EditorShell({ children, projectData, onSave, onExport }: EditorShellProps) {
  const params = useParams()
  const router = useRouter()
  const { user, isSignedIn } = useUnifiedAuth()
  const { announce } = useScreenReader()
  
  // Add cancellation hooks
  useAutoCancelOnNavigation('editor')
  const { safeFetch } = useSafeFetch('editor')
  
  // Editor state
  const [activeView, setActiveView] = useState<'design' | 'code' | 'preview'>('design')
  const [leftPanelTab, setLeftPanelTab] = useState<'layers' | 'components' | 'assets'>('layers')
  const [rightPanelTab, setRightPanelTab] = useState<'design' | 'export' | 'settings'>('design')
  const [zoom, setZoom] = useState(100)
  const [device, setDevice] = useState<'desktop' | 'tablet' | 'mobile'>('desktop')
  const [isPreviewMode, setIsPreviewMode] = useState(false)
  const [showGrid, setShowGrid] = useState(true)
  const [isPlaying, setIsPlaying] = useState(false)
  const [leftPanelCollapsed, setLeftPanelCollapsed] = useState(false)
  const [rightPanelCollapsed, setRightPanelCollapsed] = useState(false)
  
  // History state
  const [historyIndex, setHistoryIndex] = useState(0)
  const [historyLength, setHistoryLength] = useState(0)
  
  const canvasRef = useRef<HTMLDivElement>(null)

  // Device presets
  const devicePresets = {
    desktop: { width: 1280, height: 720, icon: Monitor },
    tablet: { width: 768, height: 1024, icon: Tablet },
    mobile: { width: 375, height: 812, icon: Smartphone }
  }

  // Zoom levels
  const zoomLevels = [25, 50, 75, 100, 125, 150, 200]
  
  const currentDevice = devicePresets[device]
  const DeviceIcon = currentDevice.icon

  // Handle keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey) {
        switch (e.key) {
          case 'z':
            if (!e.shiftKey) {
              e.preventDefault()
              handleUndo()
            } else {
              e.preventDefault()
              handleRedo()
            }
            break
          case 's':
            e.preventDefault()
            handleSave()
            break
          case 'c':
            if (!window.getSelection()?.toString()) {
              e.preventDefault()
              handleCopy()
            }
            break
          case 'v':
            if (!window.getSelection()?.toString()) {
              e.preventDefault()
              handlePaste()
            }
            break
          case '=':
          case '+':
            e.preventDefault()
            handleZoomIn()
            break
          case '-':
            e.preventDefault()
            handleZoomOut()
            break
          case '0':
            e.preventDefault()
            handleZoomReset()
            break
        }
      }
      
      // View shortcuts
      if (e.altKey) {
        switch (e.key) {
          case '1':
            setActiveView('design')
            announce('Switched to design view')
            break
          case '2':
            setActiveView('code')
            announce('Switched to code view')
            break
          case '3':
            setActiveView('preview')
            announce('Switched to preview view')
            break
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [historyIndex, historyLength, zoom])

  const handleSave = async () => {
    try {
      announce('Saving project...')
      if (onSave) {
        await onSave()
        announce('Project saved successfully')
      }
    } catch (error) {
      console.error('Failed to save:', error)
      announce('Failed to save project')
    }
  }

  const handleUndo = () => {
    if (historyIndex > 0) {
      setHistoryIndex(historyIndex - 1)
      announce('Undo')
    }
  }

  const handleRedo = () => {
    if (historyIndex < historyLength - 1) {
      setHistoryIndex(historyIndex + 1)
      announce('Redo')
    }
  }

  const handleCopy = () => {
    window.dispatchEvent(new CustomEvent('designos:editor-copy-request'))
  }

  const handlePaste = () => {
    window.dispatchEvent(new CustomEvent('designos:editor-paste-request'))
  }

  const handleZoomIn = () => {
    const currentIndex = zoomLevels.indexOf(zoom)
    if (currentIndex < zoomLevels.length - 1) {
      setZoom(zoomLevels[currentIndex + 1])
      announce(`Zoom ${zoomLevels[currentIndex + 1]}%`)
    }
  }

  const handleZoomOut = () => {
    const currentIndex = zoomLevels.indexOf(zoom)
    if (currentIndex > 0) {
      setZoom(zoomLevels[currentIndex - 1])
      announce(`Zoom ${zoomLevels[currentIndex - 1]}%`)
    }
  }

  const handleZoomReset = () => {
    setZoom(100)
    announce('Zoom reset to 100%')
  }

  const handleFitToScreen = () => {
    if (canvasRef.current) {
      window.dispatchEvent(new CustomEvent('designos:editor-fit-to-screen-request'))
    }
  }

  const handleExport = (format: string) => {
    if (onExport) {
      onExport(format)
    }
    announce(`Exporting as ${format}`)
  }

  const handleBack = () => {
    announce('Navigating back to dashboard')
    router.push('/dashboard')
  }

  return (
    <>
      <SkipLink />
      
      {/* Screen reader announcements */}
      <div aria-live="polite" aria-atomic="true" className="sr-only">
        {/* Dynamic announcements will go here */}
      </div>

      <div className="min-h-screen bg-[var(--dark)] text-[var(--text)] flex flex-col" data-page="editor" data-editor="true">
        {/* Top Toolbar */}
        <header className="border-b border-[var(--border)] bg-[var(--dark2)]/50 backdrop-blur-sm" role="banner">
          <div className="flex items-center justify-between h-14 px-4">
            {/* Left Section */}
            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                size="sm"
                className="text-[var(--text-muted)] hover:text-[var(--text)]"
                onClick={handleBack}
                aria-label="Back to dashboard"
              >
                <ArrowLeft className="w-4 h-4" />
              </Button>
              
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 bg-gradient-to-br from-[var(--gold)] to-[var(--gold-light)] rounded flex items-center justify-center" aria-hidden="true">
                  <Layout className="w-4 h-4 text-[var(--dark)]" />
                </div>
                <h1 className="font-semibold text-[var(--text)] truncate max-w-xs">
                  {projectData?.name || 'Untitled Project'}
                </h1>
              </div>

              <div className="h-6 w-px bg-[var(--border)]" aria-hidden="true" />

              {/* History Controls */}
              <div className="flex items-center gap-1" role="toolbar" aria-label="History controls">
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-[var(--text-muted)] hover:text-[var(--text)] disabled:opacity-50"
                  onClick={handleUndo}
                  disabled={historyIndex === 0}
                  aria-label="Undo (Ctrl+Z)"
                >
                  <Undo className="w-4 h-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-[var(--text-muted)] hover:text-[var(--text)] disabled:opacity-50"
                  onClick={handleRedo}
                  disabled={historyIndex >= historyLength - 1}
                  aria-label="Redo (Ctrl+Shift+Z)"
                >
                  <Redo className="w-4 h-4" />
                </Button>
              </div>

              <div className="h-6 w-px bg-[var(--border)]" aria-hidden="true" />

              {/* Edit Controls */}
              <div className="flex items-center gap-1" role="toolbar" aria-label="Edit controls">
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-[var(--text-muted)] hover:text-[var(--text)]"
                  onClick={handleCopy}
                  aria-label="Copy (Ctrl+C)"
                >
                  <Copy className="w-4 h-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-[var(--text-muted)] hover:text-[var(--text)]"
                  onClick={handlePaste}
                  aria-label="Paste (Ctrl+V)"
                >
                  <Copy className="w-4 h-4" />
                </Button>
              </div>
            </div>

            {/* Center Section - View Controls */}
            <div className="flex items-center gap-2">
              {/* View Tabs */}
              <div className="flex gap-1 bg-[var(--dark)] border border-[var(--border)] rounded-lg p-1" role="tablist" aria-label="View modes">
                <Button
                  variant={activeView === 'design' ? 'default' : 'ghost'}
                  size="sm"
                  className={activeView === 'design' ? 'bg-[var(--gold)] text-[var(--dark)]' : 'text-[var(--text-muted)]'}
                  onClick={() => {
                    setActiveView('design')
                    announce('Switched to design view (Alt+1)')
                  }}
                  aria-label="Design view (Alt+1)"
                  aria-selected={activeView === 'design'}
                >
                  <Layout className="w-4 h-4" />
                </Button>
                <Button
                  variant={activeView === 'code' ? 'default' : 'ghost'}
                  size="sm"
                  className={activeView === 'code' ? 'bg-[var(--gold)] text-[var(--dark)]' : 'text-[var(--text-muted)]'}
                  onClick={() => {
                    setActiveView('code')
                    announce('Switched to code view (Alt+2)')
                  }}
                  aria-label="Code view (Alt+2)"
                  aria-selected={activeView === 'code'}
                >
                  <Code className="w-4 h-4" />
                </Button>
                <Button
                  variant={activeView === 'preview' ? 'default' : 'ghost'}
                  size="sm"
                  className={activeView === 'preview' ? 'bg-[var(--gold)] text-[var(--dark)]' : 'text-[var(--text-muted)]'}
                  onClick={() => {
                    setActiveView('preview')
                    announce('Switched to preview view (Alt+3)')
                  }}
                  aria-label="Preview view (Alt+3)"
                  aria-selected={activeView === 'preview'}
                >
                  <Eye className="w-4 h-4" />
                </Button>
              </div>

              {/* Device Selector */}
              <div className="flex gap-1 bg-[var(--dark)] border border-[var(--border)] rounded-lg p-1" role="radiogroup" aria-label="Device presets">
                {Object.entries(devicePresets).map(([key, preset]) => {
                  const Icon = preset.icon
                  return (
                    <Button
                      key={key}
                      variant={device === key ? 'default' : 'ghost'}
                      size="sm"
                      className={device === key ? 'bg-[var(--gold)] text-[var(--dark)]' : 'text-[var(--text-muted)]'}
                      onClick={() => {
                        setDevice(key as keyof typeof devicePresets)
                        announce(`Switched to ${key} view`)
                      }}
                      aria-label={`${key} view`}
                      aria-checked={device === key}
                      role="radio"
                    >
                      <Icon className="w-4 h-4" />
                    </Button>
                  )
                })}
              </div>

              {/* Zoom Controls */}
              <div className="flex items-center gap-1 bg-[var(--dark)] border border-[var(--border)] rounded-lg px-2">
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-[var(--text-muted)] hover:text-[var(--text)]"
                  onClick={handleZoomOut}
                  aria-label="Zoom out (Ctrl+-)"
                >
                  <ZoomOut className="w-4 h-4" />
                </Button>
                <span className="text-sm text-[var(--text)] min-w-[50px] text-center" aria-label={`Current zoom: ${zoom}%`}>
                  {zoom}%
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-[var(--text-muted)] hover:text-[var(--text)]"
                  onClick={handleZoomIn}
                  aria-label="Zoom in (Ctrl+=)"
                >
                  <ZoomIn className="w-4 h-4" />
                </Button>
              </div>

              {/* Additional Controls */}
              <div className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-[var(--text-muted)] hover:text-[var(--text)]"
                  onClick={handleFitToScreen}
                  aria-label="Fit to screen"
                >
                  <Maximize2 className="w-4 h-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className={`${showGrid ? 'text-[var(--gold)]' : 'text-[var(--text-muted]'} hover:text-[var(--text)]`}
                  onClick={() => {
                    setShowGrid(!showGrid)
                    announce(showGrid ? 'Grid hidden' : 'Grid shown')
                  }}
                  aria-label={showGrid ? 'Hide grid' : 'Show grid'}
                  aria-pressed={showGrid}
                >
                  <Grid3x3 className="w-4 h-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className={`${isPreviewMode ? 'text-[var(--gold)]' : 'text-[var(--text-muted]'} hover:text-[var(--text)]`}
                  onClick={() => {
                    setIsPreviewMode(!isPreviewMode)
                    announce(isPreviewMode ? 'Preview mode off' : 'Preview mode on')
                  }}
                  aria-label={isPreviewMode ? 'Exit preview mode' : 'Enter preview mode'}
                  aria-pressed={isPreviewMode}
                >
                  {isPreviewMode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </Button>
              </div>
            </div>

            {/* Right Section */}
            <div className="flex items-center gap-2">
              {/* Save Status */}
              <div className="flex items-center gap-2 text-sm text-[var(--text-muted)]" role="status" aria-live="polite">
                <div className="w-2 h-2 bg-green-500 rounded-full" aria-hidden="true"></div>
                Saved
              </div>

              <div className="h-6 w-px bg-[var(--border)]" aria-hidden="true" />

              {/* Action Buttons */}
              <Button
                variant="ghost"
                size="sm"
                className="text-[var(--text-muted)] hover:text-[var(--text)]"
                onClick={handleSave}
                aria-label="Save project (Ctrl+S)"
              >
                <Save className="w-4 h-4 mr-1" />
                Save
              </Button>

              {/* Export Dropdown */}
              <div className="relative">
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-[var(--text-muted)] hover:text-[var(--text)]"
                  onClick={() => handleExport('png')}
                  aria-label="Export PNG"
                >
                  <Download className="w-4 h-4 mr-1" />
                  Export
                  <ChevronDown className="w-3 h-3 ml-1" />
                </Button>
              </div>

              <Button
                variant="ghost"
                size="sm"
                className="text-[var(--text-muted)] hover:text-[var(--text)]"
                aria-label="Share project"
              >
                <Share2 className="w-4 h-4" />
              </Button>

              <div className="h-6 w-px bg-[var(--border)]" aria-hidden="true" />

              {/* User Menu */}
              <div className="flex items-center gap-2">
                <div className="text-xs text-[var(--text-muted)]">
                  {user?.name || user?.email || 'User'}
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-[var(--text-muted)] hover:text-[var(--text)]"
                  aria-label="Settings"
                >
                  <Settings className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
        </header>

        {/* Main Editor Layout */}
        <div className="flex flex-1 overflow-hidden">
          {/* Left Panel */}
          <aside 
            className={`${leftPanelCollapsed ? 'w-12' : 'w-64'} bg-[var(--dark2)] border-r border-[var(--border)] flex flex-col transition-all duration-200`}
            role="complementary"
            aria-label="Left panel"
          >
            {/* Panel Header */}
            <div className="flex items-center justify-between h-12 px-3 border-b border-[var(--border)]">
              {!leftPanelCollapsed && (
                <nav className="flex gap-1" role="tablist" aria-label="Left panel tabs">
                  <Button
                    variant={leftPanelTab === 'layers' ? 'default' : 'ghost'}
                    size="sm"
                    className={`px-3 py-1 text-xs ${leftPanelTab === 'layers' ? 'bg-[var(--mid)] text-[var(--text)]' : 'text-[var(--text-muted)]'}`}
                    onClick={() => {
                      setLeftPanelTab('layers')
                      announce('Layers panel selected')
                    }}
                    aria-label="Layers"
                    aria-selected={leftPanelTab === 'layers'}
                    role="tab"
                  >
                    <Layers className="w-4 h-4" />
                  </Button>
                  <Button
                    variant={leftPanelTab === 'components' ? 'default' : 'ghost'}
                    size="sm"
                    className={`px-3 py-1 text-xs ${leftPanelTab === 'components' ? 'bg-[var(--mid)] text-[var(--text)]' : 'text-[var(--text-muted)]'}`}
                    onClick={() => {
                      setLeftPanelTab('components')
                      announce('Components panel selected')
                    }}
                    aria-label="Components"
                    aria-selected={leftPanelTab === 'components'}
                    role="tab"
                  >
                    <Layout className="w-4 h-4" />
                  </Button>
                  <Button
                    variant={leftPanelTab === 'assets' ? 'default' : 'ghost'}
                    size="sm"
                    className={`px-3 py-1 text-xs ${leftPanelTab === 'assets' ? 'bg-[var(--mid)] text-[var(--text)]' : 'text-[var(--text-muted)]'}`}
                    onClick={() => {
                      setLeftPanelTab('assets')
                      announce('Assets panel selected')
                    }}
                    aria-label="Assets"
                    aria-selected={leftPanelTab === 'assets'}
                    role="tab"
                  >
                    <Palette className="w-4 h-4" />
                  </Button>
                </nav>
              )}
              
              <Button
                variant="ghost"
                size="sm"
                className="text-[var(--text-muted)] hover:text-[var(--text)]"
                onClick={() => setLeftPanelCollapsed(!leftPanelCollapsed)}
                aria-label={leftPanelCollapsed ? 'Expand left panel' : 'Collapse left panel'}
              >
                {leftPanelCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
              </Button>
            </div>

            {/* Panel Content */}
            <div className="flex-1 overflow-hidden">
              {leftPanelTab === 'layers' && !leftPanelCollapsed && (
                <div className="h-full p-3" role="tabpanel" aria-labelledby="layers-tab">
                  {/* Layers content will go here */}
                  <div className="text-center text-[var(--text-muted)] text-sm mt-8">
                    Layers panel
                  </div>
                </div>
              )}
              
              {leftPanelTab === 'components' && !leftPanelCollapsed && (
                <div className="h-full p-3" role="tabpanel" aria-labelledby="components-tab">
                  {/* Components content will go here */}
                  <div className="text-center text-[var(--text-muted)] text-sm mt-8">
                    Components panel
                  </div>
                </div>
              )}
              
              {leftPanelTab === 'assets' && !leftPanelCollapsed && (
                <div className="h-full p-3" role="tabpanel" aria-labelledby="assets-tab">
                  {/* Assets content will go here */}
                  <div className="text-center text-[var(--text-muted)] text-sm mt-8">
                    Assets panel
                  </div>
                </div>
              )}

              {leftPanelCollapsed && (
                <div className="flex flex-col items-center gap-4 p-3">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-[var(--text-muted)] hover:text-[var(--text)]"
                    aria-label="Layers"
                  >
                    <Layers className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-[var(--text-muted)] hover:text-[var(--text)]"
                    aria-label="Components"
                  >
                    <Layout className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-[var(--text-muted)] hover:text-[var(--text)]"
                    aria-label="Assets"
                  >
                    <Palette className="w-4 h-4" />
                  </Button>
                </div>
              )}
            </div>
          </aside>

          {/* Main Canvas Area */}
          <main className="flex-1 flex flex-col bg-[var(--dark)]" role="main" id="main-content">
            {/* Canvas Toolbar */}
            <div className="h-12 border-b border-[var(--border)] bg-[var(--dark2)]/50 flex items-center justify-between px-4" role="toolbar">
              <div className="flex items-center gap-3">
                {/* Playback Controls */}
                <div className="flex items-center gap-1" role="toolbar" aria-label="Playback controls">
                  <Button
                    variant="ghost"
                    size="sm"
                    className={`${isPlaying ? 'text-[var(--gold)]' : 'text-[var(--text-muted]'} hover:text-[var(--text)]`}
                    onClick={() => {
                      setIsPlaying(!isPlaying)
                      announce(isPlaying ? 'Animation paused' : 'Animation playing')
                    }}
                    aria-label={isPlaying ? 'Pause animation' : 'Play animation'}
                    aria-pressed={isPlaying}
                  >
                    {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  </Button>
                </div>

                {/* Canvas Info */}
                <div className="text-sm text-[var(--text-muted)]">
                  {currentDevice.width} × {currentDevice.height}px
                </div>
              </div>

              <div className="flex items-center gap-3">
                {/* Canvas Actions */}
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-[var(--text-muted)] hover:text-[var(--text)]"
                  aria-label="Canvas settings"
                >
                  <Settings className="w-4 h-4" />
                </Button>
              </div>
            </div>

            {/* Canvas Container */}
            <div className="flex-1 relative overflow-hidden bg-[var(--dark)]" role="region" aria-label="Design canvas">
              <div 
                ref={canvasRef}
                className="absolute inset-0 flex items-center justify-center p-8"
                style={{
                  backgroundImage: showGrid ? 
                    'repeating-linear-gradient(0deg, var(--border) 0px, transparent 1px, transparent 20px, var(--border) 21px), repeating-linear-gradient(90deg, var(--border) 0px, transparent 1px, transparent 20px, var(--border) 21px)' : 
                    'none'
                }}
              >
                <div
                  className="bg-[var(--dark2)] border border-[var(--border)] shadow-2xl transition-transform"
                  style={{
                    width: `${currentDevice.width}px`,
                    height: `${currentDevice.height}px`,
                    transform: `scale(${zoom / 100})`
                  }}
                >
                  {children}
                </div>
              </div>
            </div>
          </main>

          {/* Right Panel */}
          <aside 
            className={`${rightPanelCollapsed ? 'w-12' : 'w-80'} bg-[var(--dark2)] border-l border-[var(--border)] flex flex-col transition-all duration-200`}
            role="complementary"
            aria-label="Right panel"
          >
            {/* Panel Header */}
            <div className="flex items-center justify-between h-12 px-3 border-b border-[var(--border)]">
              {!rightPanelCollapsed && (
                <nav className="flex gap-1" role="tablist" aria-label="Right panel tabs">
                  <Button
                    variant={rightPanelTab === 'design' ? 'default' : 'ghost'}
                    size="sm"
                    className={`px-3 py-1 text-xs ${rightPanelTab === 'design' ? 'bg-[var(--mid)] text-[var(--text)]' : 'text-[var(--text-muted)]'}`}
                    onClick={() => {
                      setRightPanelTab('design')
                      announce('Design properties selected')
                    }}
                    aria-label="Design"
                    aria-selected={rightPanelTab === 'design'}
                    role="tab"
                  >
                    <Palette className="w-4 h-4" />
                  </Button>
                  <Button
                    variant={rightPanelTab === 'export' ? 'default' : 'ghost'}
                    size="sm"
                    className={`px-3 py-1 text-xs ${rightPanelTab === 'export' ? 'bg-[var(--mid)] text-[var(--text)]' : 'text-[var(--text-muted)]'}`}
                    onClick={() => {
                      setRightPanelTab('export')
                      announce('Export options selected')
                    }}
                    aria-label="Export"
                    aria-selected={rightPanelTab === 'export'}
                    role="tab"
                  >
                    <Download className="w-4 h-4" />
                  </Button>
                  <Button
                    variant={rightPanelTab === 'settings' ? 'default' : 'ghost'}
                    size="sm"
                    className={`px-3 py-1 text-xs ${rightPanelTab === 'settings' ? 'bg-[var(--mid)] text-[var(--text)]' : 'text-[var(--text-muted)]'}`}
                    onClick={() => {
                      setRightPanelTab('settings')
                      announce('Settings selected')
                    }}
                    aria-label="Settings"
                    aria-selected={rightPanelTab === 'settings'}
                    role="tab"
                  >
                    <Settings className="w-4 h-4" />
                  </Button>
                </nav>
              )}
              
              <Button
                variant="ghost"
                size="sm"
                className="text-[var(--text-muted)] hover:text-[var(--text)]"
                onClick={() => setRightPanelCollapsed(!rightPanelCollapsed)}
                aria-label={rightPanelCollapsed ? 'Expand right panel' : 'Collapse right panel'}
              >
                {rightPanelCollapsed ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
              </Button>
            </div>

            {/* Panel Content */}
            <div className="flex-1 overflow-hidden">
              {rightPanelTab === 'design' && !rightPanelCollapsed && (
                <div className="h-full p-4" role="tabpanel" aria-labelledby="design-tab">
                  {/* Design properties will go here */}
                  <div className="text-center text-[var(--text-muted)] text-sm mt-8">
                    Design properties
                  </div>
                </div>
              )}
              
              {rightPanelTab === 'export' && !rightPanelCollapsed && (
                <div className="h-full p-4" role="tabpanel" aria-labelledby="export-tab">
                  {/* Export options will go here */}
                  <div className="text-center text-[var(--text-muted)] text-sm mt-8">
                    Export options
                  </div>
                </div>
              )}
              
              {rightPanelTab === 'settings' && !rightPanelCollapsed && (
                <div className="h-full p-4" role="tabpanel" aria-labelledby="settings-tab">
                  {/* Settings will go here */}
                  <div className="text-center text-[var(--text-muted)] text-sm mt-8">
                    Settings
                  </div>
                </div>
              )}

              {rightPanelCollapsed && (
                <div className="flex flex-col items-center gap-4 p-3">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-[var(--text-muted)] hover:text-[var(--text)]"
                    aria-label="Design properties"
                  >
                    <Palette className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-[var(--text-muted)] hover:text-[var(--text)]"
                    aria-label="Export options"
                  >
                    <Download className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-[var(--text-muted)] hover:text-[var(--text)]"
                    aria-label="Settings"
                  >
                    <Settings className="w-4 h-4" />
                  </Button>
                </div>
              )}
            </div>
          </aside>
        </div>

        {/* Status Bar */}
        <footer className="border-t border-[var(--border)] bg-[var(--dark2)]/50 backdrop-blur-sm px-4 py-1" role="status" aria-live="polite">
          <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
            <div className="flex items-center gap-4">
              <span>Ready</span>
              <span>•</span>
              <span>{currentDevice.width} × {currentDevice.height}px</span>
              <span>•</span>
              <span>Zoom: {zoom}%</span>
            </div>
            <div className="flex items-center gap-4">
              <span>Objects: 0</span>
              <span>•</span>
              <span>Performance: 60fps</span>
            </div>
          </div>
        </footer>
      </div>
    </>
  )
}

