'use client'

import { useState, useEffect, useRef, useCallback, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { useUnifiedAuth } from '@/hooks/use-unified-auth'
import { useScreenReader, useKeyboardNavigation } from '@/hooks/use-accessibility'
import { useToast } from '@/components/ui/use-toast'
import { useAutoCancelOnNavigation, useSafeFetch } from '@/hooks/use-safe-fetch'
import * as fabric from 'fabric'
import { motion, AnimatePresence } from 'framer-motion'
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
  Share2,
  Eye,
  EyeOff,
  Layers,
  Palette,
  Code,
  Layout,
  Monitor,
  Tablet,
  Smartphone,
  MoreVertical,
  X,
  Plus,
  Minus,
  RotateCw,
  FlipHorizontal,
  FlipVertical,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Lock,
  Unlock,
  Trash2,
  MousePointer,
  Move,
  Square,
  Circle,
  Type,
  Image as ImageIcon,
  Sliders,
  FileText,
  FolderOpen,
  Zap,
  Sparkles,
  Wand2,
  Box,
  Package,
  Shapes,
  PenTool,
  Eraser,
  Hand,
  Scissors,
  Crop,
  Filter,
  Sun,
  Moon,
  Globe,
  Users,
  MessageSquare,
  Bell,
  Search,
  Menu,
  Fullscreen,
  RefreshCw,
  Clock,
  TrendingUp,
  BarChart3,
  PieChart,
  Activity,
  Target,
  Award,
  Star,
  Heart,
  Bookmark,
  Tag,
  Hash,
  Link,
  Unlink,
  CheckCircle,
  AlertCircle,
  Info,
  HelpCircle,
  ChevronUp,
  ChevronDown as ChevronDownIcon,
  ChevronLeft as ChevronLeftIcon,
  ChevronRight as ChevronRightIcon,
} from 'lucide-react'

// Types
interface EditorState {
  project: Project | null
  canvas: fabric.Canvas | null
  selectedTool: string
  selectedObjects: fabric.Object[]
  layers: Layer[]
  zoom: number
  device: DevicePreset
  isModified: boolean
  isPlaying: boolean
  showGrid: boolean
  isPreviewMode: boolean
  leftPanelTab: 'layers' | 'components' | 'assets' | 'templates'
  rightPanelTab: 'properties' | 'design' | 'export' | 'ai' | 'collaboration'
  history: HistoryState[]
  historyIndex: number
  aiSuggestions: AISuggestion[]
  collaborators: Collaborator[]
  notifications: Notification[]
  templates: Template[]
  assets: Asset[]
  components: Component[]
}

interface Project {
  id: string
  name: string
  description?: string
  thumbnail?: string
  componentTree?: any
  designTokens?: any
  metadata?: any
  framework: string
  isPublished: boolean
  userId: string
  createdAt: string
  updatedAt: string
}

interface Layer {
  id: string
  name: string
  type: string
  visible: boolean
  locked: boolean
  opacity: number
  blendMode: string
  object: fabric.Object
  children?: Layer[]
}

interface DevicePreset {
  name: string
  width: number
  height: number
  icon: React.ReactNode
  dpi: number
}

interface HistoryState {
  data: any
  timestamp: number
  description: string
}

interface AISuggestion {
  id: string
  type: 'layout' | 'color' | 'typography' | 'component' | 'animation'
  title: string
  description: string
  preview?: string
  confidence: number
  applied: boolean
}

interface Collaborator {
  id: string
  name: string
  email: string
  avatar?: string
  status: 'online' | 'offline' | 'away'
  cursor?: { x: number; y: number }
  color: string
  permissions: string[]
}

interface Notification {
  id: string
  type: 'info' | 'success' | 'warning' | 'error'
  title: string
  message: string
  timestamp: number
  read: boolean
}

interface Template {
  id: string
  name: string
  description: string
  thumbnail: string
  category: string
  tags: string[]
  data: any
  isPro: boolean
}

interface Asset {
  id: string
  name: string
  type: 'image' | 'icon' | 'font' | 'color' | 'gradient' | 'pattern'
  url?: string
  data?: any
  metadata?: any
  tags: string[]
}

interface Component {
  id: string
  name: string
  description: string
  category: string
  props: any
  preview: string
  code: string
  framework: string
}

// Device presets
const DEVICE_PRESETS: DevicePreset[] = [
  { name: 'Desktop', width: 1920, height: 1080, icon: <Monitor className="w-4 h-4" />, dpi: 96 },
  { name: 'Laptop', width: 1366, height: 768, icon: <Monitor className="w-4 h-4" />, dpi: 96 },
  { name: 'Tablet', width: 768, height: 1024, icon: <Tablet className="w-4 h-4" />, dpi: 264 },
  { name: 'Mobile', width: 375, height: 812, icon: <Smartphone className="w-4 h-4" />, dpi: 326 },
]

// Tool categories
const TOOL_CATEGORIES = {
  select: { icon: MousePointer, name: 'Select', tools: ['select', 'move'] },
  draw: { icon: PenTool, name: 'Draw', tools: ['pen', 'pencil', 'brush', 'eraser'] },
  shapes: { icon: Shapes, name: 'Shapes', tools: ['rectangle', 'circle', 'triangle', 'polygon', 'star'] },
  text: { icon: Type, name: 'Text', tools: ['text', 'heading', 'paragraph'] },
  assets: { icon: ImageIcon, name: 'Assets', tools: ['image', 'icon', 'svg'] },
  effects: { icon: Sparkles, name: 'Effects', tools: ['filter', 'blur', 'shadow', 'glow'] },
}

export function AdvancedEditor({ projectId }: { projectId: string }) {
  const router = useRouter()
  const { user, isSignedIn } = useUnifiedAuth()
  const { announce } = useScreenReader()
  const { toast } = useToast()
  const { safeFetch } = useSafeFetch('editor')
  
  // Add cancellation hooks
  useAutoCancelOnNavigation('editor')
  
  // Canvas ref
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const canvasContainerRef = useRef<HTMLDivElement>(null)
  
  // Editor state
  const [state, setState] = useState<EditorState>({
    project: null,
    canvas: null,
    selectedTool: 'select',
    selectedObjects: [],
    layers: [],
    zoom: 100,
    device: DEVICE_PRESETS[0],
    isModified: false,
    isPlaying: false,
    showGrid: true,
    isPreviewMode: false,
    leftPanelTab: 'layers',
    rightPanelTab: 'properties',
    history: [],
    historyIndex: -1,
    aiSuggestions: [],
    collaborators: [],
    notifications: [],
    templates: [],
    assets: [],
    components: [],
  })

  // UI state
  const [leftPanelCollapsed, setLeftPanelCollapsed] = useState(false)
  const [rightPanelCollapsed, setRightPanelCollapsed] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [showCommandPalette, setShowCommandPalette] = useState(false)
  const [showAIPanel, setShowAIPanel] = useState(false)
  const [showCollaborationPanel, setShowCollaborationPanel] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')

  // Initialize canvas
  useEffect(() => {
    if (canvasRef.current && !state.canvas) {
      const fabricCanvas = new fabric.Canvas(canvasRef.current, {
        width: state.device.width,
        height: state.device.height,
        backgroundColor: '#1a1a1a',
        selection: true,
        preserveObjectStacking: true,
        renderOnAddRemove: true,
        skipTargetFind: false,
        allowTouchScrolling: false,
        imageSmoothingEnabled: true,
        enableRetinaScaling: true,
      })

      setState(prev => ({ ...prev, canvas: fabricCanvas }))
      
      // Setup canvas event listeners
      fabricCanvas.on('selection:created', handleSelectionCreated)
      fabricCanvas.on('selection:updated', handleSelectionUpdated)
      fabricCanvas.on('selection:cleared', handleSelectionCleared)
      fabricCanvas.on('object:modified', handleObjectModified)
      fabricCanvas.on('object:added', handleObjectAdded)
      fabricCanvas.on('object:removed', handleObjectRemoved)
      
      return () => {
        fabricCanvas.dispose()
      }
    }
  }, [state.canvas, state.device])

  // Load project data
  useEffect(() => {
    if (projectId && isSignedIn) {
      loadProject()
      loadTemplates()
      loadAssets()
      loadComponents()
    }
  }, [projectId, isSignedIn])

  // Auto-save functionality
  useEffect(() => {
    if (state.isModified && state.project) {
      const timer = setTimeout(() => {
        saveProject()
      }, 2000) // Auto-save after 2 seconds
      
      return () => clearTimeout(timer)
    }
  }, [state.isModified, state.project])

  // Load project
  const loadProject = async () => {
    try {
      const response = await safeFetch(`/api/projects/${projectId}`)
      if (response.ok) {
        const project: Project = await response.json()
        setState(prev => ({ ...prev, project }))
        
        if (project.componentTree && state.canvas) {
          state.canvas.loadFromJSON(project.componentTree, () => {
            state.canvas?.renderAll()
            updateLayers()
            announce(`Project "${project.name}" loaded successfully`)
          })
        }
      }
    } catch (error) {
      console.error('Failed to load project:', error)
      toast({
        title: "Error",
        description: "Failed to load project",
        variant: "destructive",
      })
    }
  }

  // Save project
  const saveProject = async () => {
    if (!state.canvas || !state.project) return
    
    try {
      const canvasData = state.canvas.toJSON()
      const response = await safeFetch(`/api/projects/${projectId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: state.project.name,
          componentTree: JSON.stringify(canvasData),
          updatedAt: new Date().toISOString(),
        }),
      })
      
      if (response.ok) {
        setState(prev => ({ ...prev, isModified: false }))
        announce('Project saved successfully')
        toast({
          title: "Success",
          description: "Project saved successfully",
        })
      }
    } catch (error) {
      console.error('Failed to save project:', error)
      toast({
        title: "Error",
        description: "Failed to save project",
        variant: "destructive",
      })
    }
  }

  // Load templates
  const loadTemplates = async () => {
    try {
      const response = await safeFetch('/api/templates')
      if (response.ok) {
        const templates: Template[] = await response.json()
        setState(prev => ({ ...prev, templates }))
      }
    } catch (error) {
      console.error('Failed to load templates:', error)
    }
  }

  // Load assets
  const loadAssets = async () => {
    try {
      const response = await safeFetch('/api/assets')
      if (response.ok) {
        const assets: Asset[] = await response.json()
        setState(prev => ({ ...prev, assets }))
      }
    } catch (error) {
      console.error('Failed to load assets:', error)
    }
  }

  // Load components
  const loadComponents = async () => {
    try {
      const response = await safeFetch('/api/components')
      if (response.ok) {
        const components: Component[] = await response.json()
        setState(prev => ({ ...prev, components }))
      }
    } catch (error) {
      console.error('Failed to load components:', error)
    }
  }

  // Canvas event handlers
  const handleSelectionCreated = (e: any) => {
    const selected = e.selected?.[0]
    if (selected) {
      setState(prev => ({ 
        ...prev, 
        selectedObjects: e.selected,
        selectedLayer: selected.id || ''
      }))
      announce(`Selected: ${selected.name || 'Object'}`)
    }
  }

  const handleSelectionUpdated = (e: any) => {
    setState(prev => ({ ...prev, selectedObjects: e.selected }))
  }

  const handleSelectionCleared = () => {
    setState(prev => ({ ...prev, selectedObjects: [] }))
  }

  const handleObjectModified = () => {
    setState(prev => ({ ...prev, isModified: true }))
    saveToHistory()
  }

  const handleObjectAdded = () => {
    updateLayers()
    setState(prev => ({ ...prev, isModified: true }))
    saveToHistory()
  }

  const handleObjectRemoved = () => {
    updateLayers()
    setState(prev => ({ ...prev, isModified: true }))
    saveToHistory()
  }

  // Update layers
  const updateLayers = useCallback(() => {
    if (!state.canvas) return
    
    const canvasObjects = state.canvas.getObjects()
    const layers: Layer[] = canvasObjects.map((obj, index) => ({
      id: (obj as any).id || `layer-${index}`,
      name: (obj as any).name || `Layer ${index + 1}`,
      type: obj.type || 'unknown',
      visible: obj.visible,
      locked: obj.selectable === false,
      opacity: obj.opacity || 1,
      blendMode: (obj as any).blendMode || 'normal',
      object: obj,
    }))
    
    setState(prev => ({ ...prev, layers: layers.reverse() }))
  }, [state.canvas])

  // History management
  const saveToHistory = () => {
    if (!state.canvas) return
    
    const currentState = JSON.stringify(state.canvas.toJSON())
    const newHistory = state.history.slice(0, state.historyIndex + 1)
    newHistory.push({
      data: currentState,
      timestamp: Date.now(),
      description: 'Canvas change'
    })
    
    // Keep only last 50 states
    if (newHistory.length > 50) {
      newHistory.shift()
    }
    
    setState(prev => ({
      ...prev,
      history: newHistory,
      historyIndex: newHistory.length - 1
    }))
  }

  const undo = () => {
    if (state.historyIndex > 0) {
      const newIndex = state.historyIndex - 1
      const historyState = state.history[newIndex]
      
      setState(prev => ({ ...prev, historyIndex: newIndex }))
      
      if (state.canvas && historyState.data) {
        state.canvas.loadFromJSON(historyState.data, () => {
          state.canvas?.renderAll()
          updateLayers()
        })
      }
      announce('Undo performed')
    }
  }

  const redo = () => {
    if (state.historyIndex < state.history.length - 1) {
      const newIndex = state.historyIndex + 1
      const historyState = state.history[newIndex]
      
      setState(prev => ({ ...prev, historyIndex: newIndex }))
      
      if (state.canvas && historyState.data) {
        state.canvas.loadFromJSON(historyState.data, () => {
          state.canvas?.renderAll()
          updateLayers()
        })
      }
      announce('Redo performed')
    }
  }

  // Tool functions
  const addShape = (shapeType: string) => {
    if (!state.canvas) return

    let shape: fabric.Object | null = null
    const id = `${shapeType}-${Date.now()}`

    switch (shapeType) {
      case 'rectangle':
        shape = new fabric.Rect({
          left: 100,
          top: 100,
          width: 100,
          height: 100,
          fill: '#3b82f6',
          strokeWidth: 2,
          stroke: '#1e40af',
          id,
          name: 'Rectangle'
        })
        break
      case 'circle':
        shape = new fabric.Circle({
          left: 100,
          top: 100,
          radius: 50,
          fill: '#10b981',
          strokeWidth: 2,
          stroke: '#047857',
          id,
          name: 'Circle'
        })
        break
      case 'triangle':
        shape = new fabric.Triangle({
          left: 100,
          top: 100,
          width: 100,
          height: 100,
          fill: '#f59e0b',
          strokeWidth: 2,
          stroke: '#d97706',
          id,
          name: 'Triangle'
        })
        break
    }

    if (shape) {
      state.canvas.add(shape)
      state.canvas.setActiveObject(shape)
      state.canvas.renderAll()
      announce(`${shapeType} added to canvas`)
    }
  }

  const addText = () => {
    if (!state.canvas) return
    
    const text = new fabric.IText('Edit me', {
      left: 100,
      top: 100,
      fontSize: 24,
      fill: '#ffffff',
      fontFamily: 'Inter',
      id: `text-${Date.now()}`,
      name: 'Text',
    })
    
    state.canvas.add(text)
    state.canvas.setActiveObject(text)
    state.canvas.renderAll()
    announce('Text added to canvas')
  }

  const deleteSelected = () => {
    if (!state.canvas) return
    
    const activeObjects = state.canvas.getActiveObjects()
    if (activeObjects.length > 0) {
      activeObjects.forEach(obj => state.canvas?.remove(obj))
      state.canvas?.discardActiveObject()
      state.canvas?.renderAll()
      announce(`${activeObjects.length} objects deleted`)
    }
  }

  // Zoom functions
  const zoomIn = () => {
    const newZoom = Math.min(state.zoom + 10, 200)
    setState(prev => ({ ...prev, zoom: newZoom }))
    state.canvas?.setZoom(newZoom / 100)
    state.canvas?.renderAll()
    announce(`Zoom: ${newZoom}%`)
  }

  const zoomOut = () => {
    const newZoom = Math.max(state.zoom - 10, 25)
    setState(prev => ({ ...prev, zoom: newZoom }))
    state.canvas?.setZoom(newZoom / 100)
    state.canvas?.renderAll()
    announce(`Zoom: ${newZoom}%`)
  }

  const fitToScreen = () => {
    setState(prev => ({ ...prev, zoom: 100 }))
    state.canvas?.setZoom(1)
    state.canvas?.renderAll()
    announce('Zoom reset to 100%')
  }

  // Device change
  const changeDevice = (device: DevicePreset) => {
    setState(prev => ({ ...prev, device }))
    if (state.canvas) {
      state.canvas.setDimensions({
        width: device.width,
        height: device.height
      })
      state.canvas.renderAll()
    }
    announce(`Canvas size changed to ${device.name}`)
  }

  // Export functions
  const exportCanvas = (format: string) => {
    if (!state.canvas) return
    
    const dataURL = state.canvas.toDataURL({ 
      format: format === 'png' ? 'png' : 'jpeg', 
      multiplier: 2,
      quality: format === 'jpg' ? 0.9 : 1
    })
    
    const link = document.createElement('a')
    link.download = `${state.project?.name || 'design'}.${format}`
    link.href = dataURL
    link.click()
    announce(`Design exported as ${format.toUpperCase()}`)
  }

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const meta = e.metaKey || e.ctrlKey
      const shift = e.shiftKey
      
      // Prevent default for our shortcuts
      if (meta || shift) {
        switch (e.key.toLowerCase()) {
          case 'z':
            if (!shift) {
              e.preventDefault()
              undo()
            } else {
              e.preventDefault()
              redo()
            }
            break
          case 's':
            e.preventDefault()
            saveProject()
            break
          case 'd':
            e.preventDefault()
            // Duplicate logic here
            break
          case 'a':
            if (!shift) {
              e.preventDefault()
              // Select all logic here
            }
            break
          case '=':
          case '+':
            e.preventDefault()
            zoomIn()
            break
          case '-':
            e.preventDefault()
            zoomOut()
            break
          case '0':
            e.preventDefault()
            fitToScreen()
            break
        }
      }
      
      // Command palette
      if (e.key === 'k' && meta) {
        e.preventDefault()
        setShowCommandPalette(true)
      }
      
      // AI panel
      if (e.key === 'i' && meta && shift) {
        e.preventDefault()
        setShowAIPanel(!showAIPanel)
      }
      
      // Fullscreen
      if (e.key === 'f11') {
        e.preventDefault()
        setIsFullscreen(!isFullscreen)
      }
    }
    
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [state.canvas, state.history, state.historyIndex, state.zoom, showAIPanel, isFullscreen])

  return (
    <div className={`min-h-screen bg-[var(--dark)] text-[var(--text)] flex flex-col ${isFullscreen ? 'fixed inset-0 z-50' : ''}`} data-page="editor">
      {/* Top Toolbar */}
      <header className="border-b border-[var(--border)] bg-[var(--dark2)]/50 backdrop-blur-sm">
        <div className="flex items-center justify-between h-14 px-4">
          {/* Left Section */}
          <div className="flex items-center gap-3">
            <button
              className="p-2 text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--mid)] rounded-lg transition-colors"
              onClick={() => router.push('/dashboard')}
              aria-label="Back to dashboard"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 bg-gradient-to-br from-[var(--gold)] to-[var(--gold-light)] rounded flex items-center justify-center">
                <Layout className="w-4 h-4 text-[var(--dark)]" />
              </div>
              <h1 className="font-semibold text-[var(--text)] truncate max-w-xs">
                {state.project?.name || 'Untitled Project'}
              </h1>
              {state.isModified && (
                <div className="w-2 h-2 bg-[var(--gold)] rounded-full" aria-label="Modified" />
              )}
            </div>

            <div className="h-6 w-px bg-[var(--border)]" />

            {/* History Controls */}
            <div className="flex items-center gap-1" role="toolbar" aria-label="History controls">
              <button
                className="p-2 text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--mid)] rounded-lg transition-colors disabled:opacity-50"
                onClick={undo}
                disabled={state.historyIndex === 0}
                aria-label="Undo (Ctrl+Z)"
              >
                <Undo className="w-4 h-4" />
              </button>
              <button
                className="p-2 text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--mid)] rounded-lg transition-colors disabled:opacity-50"
                onClick={redo}
                disabled={state.historyIndex >= state.history.length - 1}
                aria-label="Redo (Ctrl+Shift+Z)"
              >
                <Redo className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Center Section - Device & View Controls */}
          <div className="flex items-center gap-3">
            {/* Device Selector */}
            <div className="flex gap-1 bg-[var(--dark)] border border-[var(--border)] rounded-lg p-1">
              {DEVICE_PRESETS.map((device) => (
                <button
                  key={device.name}
                  className={`p-2 rounded-md transition-colors ${
                    state.device.name === device.name
                      ? 'bg-[var(--gold)] text-[var(--dark)]'
                      : 'text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--mid)]'
                  }`}
                  onClick={() => changeDevice(device)}
                  aria-label={`${device.name} view`}
                >
                  {device.icon}
                </button>
              ))}
            </div>

            {/* Zoom Controls */}
            <div className="flex items-center gap-1 bg-[var(--dark)] border border-[var(--border)] rounded-lg px-2">
              <button
                className="p-1 text-[var(--text-muted)] hover:text-[var(--text)]"
                onClick={zoomOut}
                aria-label="Zoom out (Ctrl+-)"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <span className="text-sm text-[var(--text)] min-w-[50px] text-center">
                {state.zoom}%
              </span>
              <button
                className="p-1 text-[var(--text-muted)] hover:text-[var(--text)]"
                onClick={zoomIn}
                aria-label="Zoom in (Ctrl+=)"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
            </div>

            {/* View Controls */}
            <div className="flex items-center gap-1">
              <button
                className={`p-2 rounded-lg transition-colors ${
                  state.showGrid
                    ? 'text-[var(--gold)] bg-[var(--mid)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--mid)]'
                }`}
                onClick={() => setState(prev => ({ ...prev, showGrid: !prev.showGrid }))}
                aria-label={state.showGrid ? 'Hide grid' : 'Show grid'}
              >
                <Grid3x3 className="w-4 h-4" />
              </button>
              <button
                className={`p-2 rounded-lg transition-colors ${
                  state.isPreviewMode
                    ? 'text-[var(--gold)] bg-[var(--mid)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--mid)]'
                }`}
                onClick={() => setState(prev => ({ ...prev, isPreviewMode: !prev.isPreviewMode }))}
                aria-label={state.isPreviewMode ? 'Exit preview mode' : 'Enter preview mode'}
              >
                {state.isPreviewMode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
              <button
                className="p-2 text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--mid)] rounded-lg transition-colors"
                onClick={fitToScreen}
                aria-label="Fit to screen"
              >
                <Maximize2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Right Section */}
          <div className="flex items-center gap-2">
            {/* AI Assistant */}
            <button
              className={`p-2 rounded-lg transition-colors ${
                showAIPanel
                  ? 'text-[var(--gold)] bg-[var(--mid)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--mid)]'
              }`}
              onClick={() => setShowAIPanel(!showAIPanel)}
              aria-label="AI Assistant (Ctrl+Shift+I)"
            >
              <Sparkles className="w-4 h-4" />
            </button>

            {/* Collaboration */}
            <button
              className="p-2 text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--mid)] rounded-lg transition-colors relative"
              onClick={() => setShowCollaborationPanel(!showCollaborationPanel)}
              aria-label="Collaboration"
            >
              <Users className="w-4 h-4" />
              {state.collaborators.length > 0 && (
                <span className="absolute -top-1 -right-1 w-3 h-3 bg-[var(--gold)] rounded-full text-xs text-[var(--dark)] flex items-center justify-center">
                  {state.collaborators.length}
                </span>
              )}
            </button>

            {/* Export */}
            <div className="relative">
              <button
                className="flex items-center gap-2 px-3 py-2 text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--mid)] rounded-lg transition-colors"
                aria-label="Export options"
              >
                <Download className="w-4 h-4" />
                Export
                <ChevronDownIcon className="w-3 h-3" />
              </button>
              {/* Export dropdown would go here */}
            </div>

            {/* Save */}
            <button
              className="flex items-center gap-2 px-3 py-2 bg-[var(--gold)] text-[var(--dark)] rounded-lg hover:bg-[var(--gold-light)] transition-colors"
              onClick={saveProject}
              aria-label="Save project (Ctrl+S)"
            >
              <Save className="w-4 h-4" />
              Save
            </button>

            {/* User Menu */}
            <div className="flex items-center gap-2">
              <div className="text-xs text-[var(--text-muted)]">
                {user?.name || user?.email || 'User'}
              </div>
              <button
                className="p-2 text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--mid)] rounded-lg transition-colors"
                aria-label="Settings"
              >
                <Settings className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Editor Layout */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left Panel */}
        <aside className={`${leftPanelCollapsed ? 'w-12' : 'w-64'} bg-[var(--dark2)] border-r border-[var(--border)] flex flex-col transition-all duration-200`}>
          {/* Panel Header */}
          <div className="flex items-center justify-between h-12 px-3 border-b border-[var(--border)]">
            {!leftPanelCollapsed && (
              <div className="flex gap-1" role="tablist">
                {(['layers', 'components', 'assets', 'templates'] as const).map((tab) => (
                  <button
                    key={tab}
                    className={`px-3 py-1 text-xs rounded-md transition-colors capitalize ${
                      state.leftPanelTab === tab
                        ? 'bg-[var(--mid)] text-[var(--text)]'
                        : 'text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--mid)]'
                    }`}
                    onClick={() => setState(prev => ({ ...prev, leftPanelTab: tab }))}
                    aria-label={`${tab} panel`}
                    aria-selected={state.leftPanelTab === tab}
                  >
                    {tab === 'layers' && <Layers className="w-4 h-4" />}
                    {tab === 'components' && <Package className="w-4 h-4" />}
                    {tab === 'assets' && <ImageIcon className="w-4 h-4" />}
                    {tab === 'templates' && <Layout className="w-4 h-4" />}
                  </button>
                ))}
              </div>
            )}
            
            <button
              className="p-1 text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--mid)] rounded transition-colors"
              onClick={() => setLeftPanelCollapsed(!leftPanelCollapsed)}
              aria-label={leftPanelCollapsed ? 'Expand left panel' : 'Collapse left panel'}
            >
              {leftPanelCollapsed ? <ChevronRightIcon className="w-4 h-4" /> : <ChevronLeftIcon className="w-4 h-4" />}
            </button>
          </div>

          {/* Panel Content */}
          <div className="flex-1 overflow-hidden">
            {!leftPanelCollapsed && (
              <>
                {/* Layers Panel */}
                {state.leftPanelTab === 'layers' && (
                  <div className="h-full p-3 overflow-y-auto">
                    <div className="space-y-1">
                      {state.layers.map((layer) => (
                        <div
                          key={layer.id}
                          className={`flex items-center gap-2 p-2 rounded cursor-pointer transition-colors ${
                            state.selectedObjects.some(obj => (obj as any).id === layer.id)
                              ? 'bg-[var(--mid)] text-[var(--text)]'
                              : 'text-[var(--text-muted)] hover:bg-[var(--mid)] hover:text-[var(--text)]'
                          }`}
                          onClick={() => {
                            if (state.canvas) {
                              state.canvas.setActiveObject(layer.object)
                              state.canvas.renderAll()
                            }
                          }}
                        >
                          <button
                            className="p-1 hover:bg-[var(--border)] rounded"
                            onClick={(e) => {
                              e.stopPropagation()
                              layer.object.visible = !layer.object.visible
                              state.canvas?.renderAll()
                            }}
                          >
                            {layer.visible ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                          </button>
                          <button
                            className="p-1 hover:bg-[var(--border)] rounded"
                            onClick={(e) => {
                              e.stopPropagation()
                              layer.object.selectable = !layer.object.selectable
                              state.canvas?.renderAll()
                            }}
                          >
                            {layer.locked ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
                          </button>
                          <span className="flex-1 text-sm truncate">{layer.name}</span>
                          <span className="text-xs text-[var(--text-muted)]">{layer.type}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Components Panel */}
                {state.leftPanelTab === 'components' && (
                  <div className="h-full p-3 overflow-y-auto">
                    <div className="mb-4">
                      <input
                        type="text"
                        placeholder="Search components..."
                        className="w-full px-3 py-2 bg-[var(--mid)] border border-[var(--border)] rounded-lg text-[var(--text)] placeholder-[var(--text-muted)] text-sm"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      {state.components
                        .filter(comp => comp.name.toLowerCase().includes(searchQuery.toLowerCase()))
                        .map((component) => (
                          <div
                            key={component.id}
                            className="p-3 bg-[var(--mid)] border border-[var(--border)] rounded-lg cursor-pointer hover:border-[var(--gold)] transition-colors"
                          >
                            <h4 className="text-sm font-medium text-[var(--text)]">{component.name}</h4>
                            <p className="text-xs text-[var(--text-muted)] mt-1">{component.description}</p>
                            <div className="flex items-center gap-2 mt-2">
                              <span className="text-xs bg-[var(--dark)] px-2 py-1 rounded text-[var(--text-muted)]">
                                {component.framework}
                              </span>
                              <span className="text-xs bg-[var(--dark)] px-2 py-1 rounded text-[var(--text-muted)]">
                                {component.category}
                              </span>
                            </div>
                          </div>
                        ))}
                    </div>
                  </div>
                )}

                {/* Assets Panel */}
                {state.leftPanelTab === 'assets' && (
                  <div className="h-full p-3 overflow-y-auto">
                    <div className="grid grid-cols-2 gap-2">
                      {state.assets.map((asset) => (
                        <div
                          key={asset.id}
                          className="aspect-square bg-[var(--mid)] border border-[var(--border)] rounded-lg cursor-pointer hover:border-[var(--gold)] transition-colors flex items-center justify-center"
                        >
                          {asset.type === 'image' && asset.url && (
                            <img src={asset.url} alt={asset.name} className="w-full h-full object-cover rounded" />
                          )}
                          {asset.type === 'icon' && <Box className="w-8 h-8 text-[var(--text-muted)]" />}
                          {asset.type === 'font' && <Type className="w-8 h-8 text-[var(--text-muted)]" />}
                          {asset.type === 'color' && (
                            <div
                              className="w-8 h-8 rounded border border-[var(--border)]"
                              style={{ backgroundColor: asset.data?.color || '#000' }}
                            />
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Templates Panel */}
                {state.leftPanelTab === 'templates' && (
                  <div className="h-full p-3 overflow-y-auto">
                    <div className="grid grid-cols-1 gap-3">
                      {state.templates.map((template) => (
                        <div
                          key={template.id}
                          className="bg-[var(--mid)] border border-[var(--border)] rounded-lg cursor-pointer hover:border-[var(--gold)] transition-colors overflow-hidden"
                        >
                          {template.thumbnail && (
                            <img
                              src={template.thumbnail}
                              alt={template.name}
                              className="w-full h-32 object-cover"
                            />
                          )}
                          <div className="p-3">
                            <h4 className="text-sm font-medium text-[var(--text)]">{template.name}</h4>
                            <p className="text-xs text-[var(--text-muted)] mt-1">{template.description}</p>
                            <div className="flex items-center justify-between mt-2">
                              <span className="text-xs bg-[var(--dark)] px-2 py-1 rounded text-[var(--text-muted)]">
                                {template.category}
                              </span>
                              {template.isPro && (
                                <span className="text-xs bg-[var(--gold)] text-[var(--dark)] px-2 py-1 rounded">
                                  PRO
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}

            {/* Collapsed State */}
            {leftPanelCollapsed && (
              <div className="flex flex-col items-center gap-4 p-3">
                <button
                  className="p-2 text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--mid)] rounded-lg transition-colors"
                  aria-label="Layers"
                >
                  <Layers className="w-4 h-4" />
                </button>
                <button
                  className="p-2 text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--mid)] rounded-lg transition-colors"
                  aria-label="Components"
                >
                  <Package className="w-4 h-4" />
                </button>
                <button
                  className="p-2 text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--mid)] rounded-lg transition-colors"
                  aria-label="Assets"
                >
                  <ImageIcon className="w-4 h-4" />
                </button>
                <button
                  className="p-2 text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--mid)] rounded-lg transition-colors"
                  aria-label="Templates"
                >
                  <Layout className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </aside>

        {/* Main Canvas Area */}
        <main className="flex-1 flex flex-col bg-[var(--dark)]">
          {/* Canvas Toolbar */}
          <div className="h-12 border-b border-[var(--border)] bg-[var(--dark2)]/50 flex items-center justify-between px-4">
            <div className="flex items-center gap-3">
              {/* Tool Categories */}
              <div className="flex gap-1">
                {Object.entries(TOOL_CATEGORIES).map(([category, config]) => (
                  <button
                    key={category}
                    className={`p-2 rounded-lg transition-colors ${
                      state.selectedTool.startsWith(category)
                        ? 'bg-[var(--mid)] text-[var(--text)]'
                        : 'text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--mid)]'
                    }`}
                    aria-label={`${config.name} tools`}
                  >
                    <config.icon className="w-4 h-4" />
                  </button>
                ))}
              </div>

              {/* Individual Tools */}
              <div className="flex gap-1">
                <button
                  className={`p-2 rounded-lg transition-colors ${
                    state.selectedTool === 'select'
                      ? 'bg-[var(--gold)] text-[var(--dark)]'
                      : 'text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--mid)]'
                  }`}
                  onClick={() => setState(prev => ({ ...prev, selectedTool: 'select' }))}
                  aria-label="Select tool"
                >
                  <MousePointer className="w-4 h-4" />
                </button>
                <button
                  className={`p-2 rounded-lg transition-colors ${
                    state.selectedTool === 'rectangle'
                      ? 'bg-[var(--gold)] text-[var(--dark)]'
                      : 'text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--mid)]'
                  }`}
                  onClick={() => addShape('rectangle')}
                  aria-label="Rectangle tool"
                >
                  <Square className="w-4 h-4" />
                </button>
                <button
                  className={`p-2 rounded-lg transition-colors ${
                    state.selectedTool === 'circle'
                      ? 'bg-[var(--gold)] text-[var(--dark)]'
                      : 'text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--mid)]'
                  }`}
                  onClick={() => addShape('circle')}
                  aria-label="Circle tool"
                >
                  <Circle className="w-4 h-4" />
                </button>
                <button
                  className={`p-2 rounded-lg transition-colors ${
                    state.selectedTool === 'text'
                      ? 'bg-[var(--gold)] text-[var(--dark)]'
                      : 'text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--mid)]'
                  }`}
                  onClick={addText}
                  aria-label="Text tool"
                >
                  <Type className="w-4 h-4" />
                </button>
              </div>

              <div className="h-6 w-px bg-[var(--border)]" />

              {/* Canvas Info */}
              <div className="text-sm text-[var(--text-muted)]">
                {state.device.width} × {state.device.height}px
              </div>
            </div>

            <div className="flex items-center gap-3">
              {/* Playback Controls */}
              <button
                className={`p-2 rounded-lg transition-colors ${
                  state.isPlaying
                    ? 'text-[var(--gold)] bg-[var(--mid)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--mid)]'
                }`}
                onClick={() => setState(prev => ({ ...prev, isPlaying: !prev.isPlaying }))}
                aria-label={state.isPlaying ? 'Pause animation' : 'Play animation'}
              >
                {state.isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              </button>

              {/* Fullscreen */}
              <button
                className="p-2 text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--mid)] rounded-lg transition-colors"
                onClick={() => setIsFullscreen(!isFullscreen)}
                aria-label="Toggle fullscreen"
              >
                {isFullscreen ? <Maximize2 className="w-4 h-4" /> : <Fullscreen className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Canvas Container */}
          <div className="flex-1 relative overflow-hidden" ref={canvasContainerRef}>
            <div
              className="absolute inset-0 flex items-center justify-center p-8"
              style={{
                backgroundImage: state.showGrid
                  ? 'repeating-linear-gradient(0deg, var(--border) 0px, transparent 1px, transparent 20px, var(--border) 21px), repeating-linear-gradient(90deg, var(--border) 0px, transparent 1px, transparent 20px, var(--border) 21px)'
                  : 'none'
              }}
            >
              <div
                className="bg-white border border-[var(--border)] shadow-2xl transition-transform"
                style={{
                  width: `${state.device.width}px`,
                  height: `${state.device.height}px`,
                  transform: `scale(${state.zoom / 100})`
                }}
              >
                <canvas ref={canvasRef} />
              </div>
            </div>
          </div>
        </main>

        {/* Right Panel */}
        <aside className={`${rightPanelCollapsed ? 'w-12' : 'w-80'} bg-[var(--dark2)] border-l border-[var(--border)] flex flex-col transition-all duration-200`}>
          {/* Panel Header */}
          <div className="flex items-center justify-between h-12 px-3 border-b border-[var(--border)]">
            {!rightPanelCollapsed && (
              <div className="flex gap-1" role="tablist">
                {(['properties', 'design', 'export', 'ai', 'collaboration'] as const).map((tab) => (
                  <button
                    key={tab}
                    className={`px-3 py-1 text-xs rounded-md transition-colors capitalize ${
                      state.rightPanelTab === tab
                        ? 'bg-[var(--mid)] text-[var(--text)]'
                        : 'text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--mid)]'
                    }`}
                    onClick={() => setState(prev => ({ ...prev, rightPanelTab: tab }))}
                    aria-label={`${tab} panel`}
                    aria-selected={state.rightPanelTab === tab}
                  >
                    {tab === 'properties' && <Sliders className="w-4 h-4" />}
                    {tab === 'design' && <Palette className="w-4 h-4" />}
                    {tab === 'export' && <Download className="w-4 h-4" />}
                    {tab === 'ai' && <Sparkles className="w-4 h-4" />}
                    {tab === 'collaboration' && <Users className="w-4 h-4" />}
                  </button>
                ))}
              </div>
            )}
            
            <button
              className="p-1 text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--mid)] rounded transition-colors"
              onClick={() => setRightPanelCollapsed(!rightPanelCollapsed)}
              aria-label={rightPanelCollapsed ? 'Expand right panel' : 'Collapse right panel'}
            >
              {rightPanelCollapsed ? <ChevronLeftIcon className="w-4 h-4" /> : <ChevronRightIcon className="w-4 h-4" />}
            </button>
          </div>

          {/* Panel Content */}
          <div className="flex-1 overflow-hidden">
            {!rightPanelCollapsed && (
              <>
                {/* Properties Panel */}
                {state.rightPanelTab === 'properties' && (
                  <div className="h-full p-4 overflow-y-auto">
                    <h3 className="text-sm font-medium text-[var(--text)] mb-4">Object Properties</h3>
                    {state.selectedObjects.length > 0 ? (
                      <div className="space-y-4">
                        {/* Position */}
                        <div>
                          <label className="block text-xs text-[var(--text-muted)] mb-2">Position</label>
                          <div className="grid grid-cols-2 gap-2">
                            <input
                              type="number"
                              placeholder="X"
                              className="px-2 py-1 bg-[var(--mid)] border border-[var(--border)] rounded text-sm text-[var(--text)]"
                              value={Math.round(state.selectedObjects[0]?.left || 0)}
                              onChange={(e) => {
                                const value = parseInt(e.target.value)
                                if (state.selectedObjects[0]) {
                                  state.selectedObjects[0].set('left', value)
                                  state.canvas?.renderAll()
                                }
                              }}
                            />
                            <input
                              type="number"
                              placeholder="Y"
                              className="px-2 py-1 bg-[var(--mid)] border border-[var(--border)] rounded text-sm text-[var(--text)]"
                              value={Math.round(state.selectedObjects[0]?.top || 0)}
                              onChange={(e) => {
                                const value = parseInt(e.target.value)
                                if (state.selectedObjects[0]) {
                                  state.selectedObjects[0].set('top', value)
                                  state.canvas?.renderAll()
                                }
                              }}
                            />
                          </div>
                        </div>

                        {/* Size */}
                        <div>
                          <label className="block text-xs text-[var(--text-muted)] mb-2">Size</label>
                          <div className="grid grid-cols-2 gap-2">
                            <input
                              type="number"
                              placeholder="Width"
                              className="px-2 py-1 bg-[var(--mid)] border border-[var(--border)] rounded text-sm text-[var(--text)]"
                              value={Math.round((state.selectedObjects[0] as any)?.width || 0)}
                              onChange={(e) => {
                                const value = parseInt(e.target.value)
                                if (state.selectedObjects[0]) {
                                  state.selectedObjects[0].set('width', value)
                                  state.canvas?.renderAll()
                                }
                              }}
                            />
                            <input
                              type="number"
                              placeholder="Height"
                              className="px-2 py-1 bg-[var(--mid)] border border-[var(--border)] rounded text-sm text-[var(--text)]"
                              value={Math.round((state.selectedObjects[0] as any)?.height || 0)}
                              onChange={(e) => {
                                const value = parseInt(e.target.value)
                                if (state.selectedObjects[0]) {
                                  state.selectedObjects[0].set('height', value)
                                  state.canvas?.renderAll()
                                }
                              }}
                            />
                          </div>
                        </div>

                        {/* Opacity */}
                        <div>
                          <label className="block text-xs text-[var(--text-muted)] mb-2">Opacity</label>
                          <input
                            type="range"
                            min="0"
                            max="100"
                            className="w-full"
                            value={(state.selectedObjects[0]?.opacity || 1) * 100}
                            onChange={(e) => {
                              const value = parseInt(e.target.value) / 100
                              if (state.selectedObjects[0]) {
                                state.selectedObjects[0].set('opacity', value)
                                state.canvas?.renderAll()
                              }
                            }}
                          />
                        </div>

                        {/* Rotation */}
                        <div>
                          <label className="block text-xs text-[var(--text-muted)] mb-2">Rotation</label>
                          <input
                            type="range"
                            min="0"
                            max="360"
                            className="w-full"
                            value={state.selectedObjects[0]?.angle || 0}
                            onChange={(e) => {
                              const value = parseInt(e.target.value)
                              if (state.selectedObjects[0]) {
                                state.selectedObjects[0].set('angle', value)
                                state.canvas?.renderAll()
                              }
                            }}
                          />
                        </div>
                      </div>
                    ) : (
                      <div className="text-center text-[var(--text-muted)] text-sm mt-8">
                        Select an object to edit properties
                      </div>
                    )}
                  </div>
                )}

                {/* Design Panel */}
                {state.rightPanelTab === 'design' && (
                  <div className="h-full p-4 overflow-y-auto">
                    <h3 className="text-sm font-medium text-[var(--text)] mb-4">Design Tokens</h3>
                    <div className="space-y-4">
                      {/* Colors */}
                      <div>
                        <label className="block text-xs text-[var(--text-muted)] mb-2">Colors</label>
                        <div className="grid grid-cols-6 gap-2">
                          {['#FFD700', '#000000', '#FFFFFF', '#3B82F6', '#10B981', '#F59E0B'].map((color) => (
                            <button
                              key={color}
                              className="w-8 h-8 rounded border border-[var(--border)]"
                              style={{ backgroundColor: color }}
                              onClick={() => {
                                if (state.selectedObjects[0]) {
                                  state.selectedObjects[0].set('fill', color)
                                  state.canvas?.renderAll()
                                }
                              }}
                            />
                          ))}
                        </div>
                      </div>

                      {/* Typography */}
                      <div>
                        <label className="block text-xs text-[var(--text-muted)] mb-2">Typography</label>
                        <select className="w-full px-2 py-1 bg-[var(--mid)] border border-[var(--border)] rounded text-sm text-[var(--text)]">
                          <option>Inter</option>
                          <option>Roboto</option>
                          <option>Open Sans</option>
                          <option>Montserrat</option>
                        </select>
                      </div>
                    </div>
                  </div>
                )}

                {/* Export Panel */}
                {state.rightPanelTab === 'export' && (
                  <div className="h-full p-4 overflow-y-auto">
                    <h3 className="text-sm font-medium text-[var(--text)] mb-4">Export Options</h3>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-xs text-[var(--text-muted)] mb-2">Format</label>
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            className="px-3 py-2 bg-[var(--mid)] border border-[var(--border)] rounded text-sm text-[var(--text)] hover:border-[var(--gold)]"
                            onClick={() => exportCanvas('png')}
                          >
                            PNG
                          </button>
                          <button
                            className="px-3 py-2 bg-[var(--mid)] border border-[var(--border)] rounded text-sm text-[var(--text)] hover:border-[var(--gold)]"
                            onClick={() => exportCanvas('jpg')}
                          >
                            JPG
                          </button>
                          <button
                            className="px-3 py-2 bg-[var(--mid)] border border-[var(--border)] rounded text-sm text-[var(--text)] hover:border-[var(--gold)]"
                          >
                            SVG
                          </button>
                          <button
                            className="px-3 py-2 bg-[var(--mid)] border border-[var(--border)] rounded text-sm text-[var(--text)] hover:border-[var(--gold)]"
                          >
                            PDF
                          </button>
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs text-[var(--text-muted)] mb-2">Quality</label>
                        <input
                          type="range"
                          min="1"
                          max="100"
                          className="w-full"
                          defaultValue="90"
                        />
                      </div>

                      <div>
                        <label className="block text-xs text-[var(--text-muted)] mb-2">Scale</label>
                        <select className="w-full px-2 py-1 bg-[var(--mid)] border border-[var(--border)] rounded text-sm text-[var(--text)]">
                          <option>1x</option>
                          <option>2x</option>
                          <option>3x</option>
                        </select>
                      </div>
                    </div>
                  </div>
                )}

                {/* AI Panel */}
                {state.rightPanelTab === 'ai' && (
                  <div className="h-full p-4 overflow-y-auto">
                    <h3 className="text-sm font-medium text-[var(--text)] mb-4">AI Assistant</h3>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-xs text-[var(--text-muted)] mb-2">Generate Suggestions</label>
                        <textarea
                          className="w-full px-3 py-2 bg-[var(--mid)] border border-[var(--border)] rounded text-sm text-[var(--text)] placeholder-[var(--text-muted)]"
                          placeholder="Describe what you want to create..."
                          rows={3}
                        />
                        <button className="w-full mt-2 px-3 py-2 bg-[var(--gold)] text-[var(--dark)] rounded text-sm hover:bg-[var(--gold-light)] transition-colors">
                          Generate
                        </button>
                      </div>

                      <div>
                        <h4 className="text-xs font-medium text-[var(--text)] mb-2">Recent Suggestions</h4>
                        <div className="space-y-2">
                          {state.aiSuggestions.map((suggestion) => (
                            <div
                              key={suggestion.id}
                              className="p-3 bg-[var(--mid)] border border-[var(--border)] rounded-lg"
                            >
                              <h5 className="text-sm font-medium text-[var(--text)]">{suggestion.title}</h5>
                              <p className="text-xs text-[var(--text-muted)] mt-1">{suggestion.description}</p>
                              <div className="flex items-center justify-between mt-2">
                                <span className="text-xs text-[var(--text-muted)]">
                                  {Math.round(suggestion.confidence * 100)}% confidence
                                </span>
                                <button className="text-xs bg-[var(--gold)] text-[var(--dark)] px-2 py-1 rounded">
                                  Apply
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Collaboration Panel */}
                {state.rightPanelTab === 'collaboration' && (
                  <div className="h-full p-4 overflow-y-auto">
                    <h3 className="text-sm font-medium text-[var(--text)] mb-4">Collaboration</h3>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-xs text-[var(--text-muted)] mb-2">Active Collaborators</label>
                        <div className="space-y-2">
                          {state.collaborators.map((collaborator) => (
                            <div key={collaborator.id} className="flex items-center gap-3 p-2 bg-[var(--mid)] rounded-lg">
                              <div className="relative">
                                <div className="w-8 h-8 bg-[var(--gold)] rounded-full flex items-center justify-center">
                                  <span className="text-xs text-[var(--dark)] font-medium">
                                    {collaborator.name.charAt(0).toUpperCase()}
                                  </span>
                                </div>
                                <div className={`absolute -bottom-1 -right-1 w-3 h-3 rounded-full border-2 border-[var(--dark2)] ${
                                  collaborator.status === 'online' ? 'bg-green-500' :
                                  collaborator.status === 'away' ? 'bg-yellow-500' : 'bg-gray-500'
                                }`} />
                              </div>
                              <div className="flex-1">
                                <p className="text-sm text-[var(--text)]">{collaborator.name}</p>
                                <p className="text-xs text-[var(--text-muted)]">{collaborator.status}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div>
                        <button className="w-full px-3 py-2 bg-[var(--gold)] text-[var(--dark)] rounded text-sm hover:bg-[var(--gold-light)] transition-colors">
                          Invite Collaborator
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}

            {/* Collapsed State */}
            {rightPanelCollapsed && (
              <div className="flex flex-col items-center gap-4 p-3">
                <button
                  className="p-2 text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--mid)] rounded-lg transition-colors"
                  aria-label="Properties"
                >
                  <Sliders className="w-4 h-4" />
                </button>
                <button
                  className="p-2 text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--mid)] rounded-lg transition-colors"
                  aria-label="Design"
                >
                  <Palette className="w-4 h-4" />
                </button>
                <button
                  className="p-2 text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--mid)] rounded-lg transition-colors"
                  aria-label="Export"
                >
                  <Download className="w-4 h-4" />
                </button>
                <button
                  className="p-2 text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--mid)] rounded-lg transition-colors"
                  aria-label="AI"
                >
                  <Sparkles className="w-4 h-4" />
                </button>
                <button
                  className="p-2 text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--mid)] rounded-lg transition-colors"
                  aria-label="Collaboration"
                >
                  <Users className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </aside>
      </div>

      {/* AI Assistant Panel (Floating) */}
      <AnimatePresence>
        {showAIPanel && (
          <motion.div
            initial={{ opacity: 0, x: 300 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 300 }}
            className="fixed right-4 top-20 w-80 bg-[var(--dark2)] border border-[var(--border)] rounded-lg shadow-xl z-50"
          >
            <div className="flex items-center justify-between p-4 border-b border-[var(--border)]">
              <h3 className="text-sm font-medium text-[var(--text)]">AI Assistant</h3>
              <button
                className="p-1 text-[var(--text-muted)] hover:text-[var(--text)]"
                onClick={() => setShowAIPanel(false)}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4">
              <textarea
                className="w-full px-3 py-2 bg-[var(--mid)] border border-[var(--border)] rounded text-sm text-[var(--text)] placeholder-[var(--text-muted)]"
                placeholder="Ask AI to help with your design..."
                rows={4}
              />
              <button className="w-full mt-2 px-3 py-2 bg-[var(--gold)] text-[var(--dark)] rounded text-sm hover:bg-[var(--gold-light)] transition-colors">
                Generate
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Command Palette */}
      <AnimatePresence>
        {showCommandPalette && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="fixed inset-0 bg-black/50 flex items-start justify-center pt-20 z-50"
            onClick={() => setShowCommandPalette(false)}
          >
            <motion.div
              className="w-full max-w-2xl bg-[var(--dark2)] border border-[var(--border)] rounded-lg shadow-xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center gap-3 p-4 border-b border-[var(--border)]">
                <Search className="w-4 h-4 text-[var(--text-muted)]" />
                <input
                  type="text"
                  placeholder="Type a command or search..."
                  className="flex-1 bg-transparent border-none outline-none text-[var(--text)] placeholder-[var(--text-muted)]"
                  autoFocus
                />
                <button
                  className="p-1 text-[var(--text-muted)] hover:text-[var(--text)]"
                  onClick={() => setShowCommandPalette(false)}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="max-h-96 overflow-y-auto">
                {/* Command suggestions would go here */}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
