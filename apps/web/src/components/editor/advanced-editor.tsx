'use client'

import { useState, useEffect, useRef, useCallback, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { useUnifiedAuth } from '@/hooks/use-unified-auth'
import { useScreenReader, useKeyboardNavigation } from '@/hooks/use-accessibility'
import { useToast } from '@/components/ui/use-toast'
import { useAutoCancelOnNavigation, useSafeFetch } from '@/hooks/use-safe-fetch'
import * as fabric from 'fabric'
import { motion, AnimatePresence } from 'framer-motion'
import { DesignMdPanel } from './design-md-panel'
import { ViewportManager } from '@/lib/editor/viewport-manager'
import { LayersPanel } from './layers-panel'
import { PropertiesPanel } from './properties-panel'
import { Button } from '@/components/ui/button'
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
type FabricObject = fabric.Object & { id?: string; name?: string };

interface EditorState {
  project: Project | null
  canvas: fabric.Canvas | null
  selectedTool: string
  selectedObjects: FabricObject[]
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
  htmlContent?: string
  componentTree?: any
  designTokens?: any
  designMd?: string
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
  object: FabricObject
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
  
  // Canvas refs
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const canvasContainerRef = useRef<HTMLDivElement>(null)
  const viewportRef = useRef<ViewportManager | null>(null)
  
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
    if (canvasRef.current && canvasContainerRef.current && !state.canvas) {
      const { clientWidth, clientHeight } = canvasContainerRef.current;

      const fabricCanvas = new fabric.Canvas(canvasRef.current, {
        width: clientWidth,
        height: clientHeight,
        backgroundColor: '#0a0a0a',
        selection: true,
        preserveObjectStacking: true,
        renderOnAddRemove: true,
        skipTargetFind: false,
        allowTouchScrolling: false,
        imageSmoothingEnabled: true,
        enableRetinaScaling: true,
      })

      // Initialize Viewport Manager
      viewportRef.current = new ViewportManager(fabricCanvas);

      setState(prev => ({ ...prev, canvas: fabricCanvas }))
      
      // Setup canvas event listeners
      fabricCanvas.on('selection:created', handleSelectionCreated)
      fabricCanvas.on('selection:updated', handleSelectionUpdated)
      fabricCanvas.on('selection:cleared', handleSelectionCleared)
      fabricCanvas.on('object:modified', handleObjectModified)
      fabricCanvas.on('object:added', handleObjectAdded)
      fabricCanvas.on('object:removed', handleObjectRemoved)

      // Handle window resize
      const handleResize = () => {
        if (canvasContainerRef.current) {
          const { clientWidth, clientHeight } = canvasContainerRef.current;
          fabricCanvas.setDimensions({ width: clientWidth, height: clientHeight });
          fabricCanvas.renderAll();
        }
      };

      window.addEventListener('resize', handleResize);
      
      return () => {
        window.removeEventListener('resize', handleResize);
        fabricCanvas.dispose()
      }
    }
  }, [state.canvas])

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

  const handleUpdateObject = (newProps: any) => {
    if (!state.canvas) return
    const activeObjects = state.canvas.getActiveObjects()
    if (activeObjects.length > 0) {
      activeObjects.forEach(obj => {
        obj.set(newProps)
        // Special case for scaling
        if (newProps.width) {
          obj.set({ scaleX: 1, width: newProps.width })
        }
        if (newProps.height) {
          obj.set({ scaleY: 1, height: newProps.height })
        }
      })
      state.canvas.requestRenderAll()
      setState(prev => ({ ...prev, isModified: true }))
      updateLayers()
    }
  }

  const handleToggleVisibility = (id: string) => {
    const layer = state.layers.find(l => l.id === id)
    if (layer) {
      layer.object.visible = !layer.object.visible
      state.canvas?.renderAll()
      updateLayers()
    }
  }

  const handleToggleLock = (id: string) => {
    const layer = state.layers.find(l => l.id === id)
    if (layer) {
      layer.object.selectable = !layer.object.selectable
      layer.object.evented = !layer.object.evented
      state.canvas?.renderAll()
      updateLayers()
    }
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
          width: 200,
          height: 150,
          fill: '#3b82f6',
          strokeWidth: 0,
          rx: 8,
          ry: 8,
          id,
          name: 'Rectangle'
        })
        break
      case 'circle':
        shape = new fabric.Circle({
          left: 100,
          top: 100,
          radius: 75,
          fill: '#10b981',
          strokeWidth: 0,
          id,
          name: 'Circle'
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

  const addScreen = (preset: DevicePreset) => {
    if (!state.canvas) return

    const id = `screen-${Date.now()}`
    const screen = new fabric.Rect({
      left: 100,
      top: 100,
      width: preset.width,
      height: preset.height,
      fill: '#ffffff',
      shadow: new fabric.Shadow({
        color: 'rgba(0,0,0,0.3)',
        blur: 30,
        offsetX: 0,
        offsetY: 15
      }),
      rx: 12,
      ry: 12,
      id,
      name: `${preset.name} Artboard`,
      selectable: true,
      hasControls: true,
    })

    // Add Label
    const label = new fabric.IText(preset.name, {
      left: 100,
      top: 60,
      fontSize: 14,
      fill: '#9CA3AF',
      fontFamily: 'Inter',
      fontWeight: 'bold',
      selectable: false,
      evented: false,
    })

    state.canvas.add(screen)
    state.canvas.add(label)
    state.canvas.sendObjectToBack(screen)
    state.canvas.setActiveObject(screen)
    state.canvas.renderAll()
    announce(`New ${preset.name} artboard added`)
  }

  const addText = () => {
    if (!state.canvas) return
    
    const text = new fabric.IText('Double click to edit', {
      left: 100,
      top: 100,
      fontSize: 28,
      fill: '#ffffff',
      fontFamily: 'Inter',
      fontWeight: '500',
      id: `text-${Date.now()}`,
      name: 'Text Layer',
    })
    
    state.canvas.add(text)
    state.canvas.setActiveObject(text)
    state.canvas.renderAll()
    announce('Text layer added')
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
    viewportRef.current?.zoomIn()
    if (state.canvas) {
      setState(prev => ({ ...prev, zoom: Math.round(state.canvas!.getZoom() * 100) }))
    }
  }

  const zoomOut = () => {
    viewportRef.current?.zoomOut()
    if (state.canvas) {
      setState(prev => ({ ...prev, zoom: Math.round(state.canvas!.getZoom() * 100) }))
    }
  }

  const fitToScreen = () => {
    viewportRef.current?.resetZoom()
    setState(prev => ({ ...prev, zoom: 100 }))
  }

  // Export functions
  const exportCanvas = (format: string) => {
    if (!state.canvas) return
    
    const dataURL = state.canvas.toDataURL({ 
      format: (format === 'png' ? 'png' : 'jpeg') as any, 
      multiplier: 2,
      quality: format === 'jpg' ? 0.9 : 1
    } as any)
    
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
      
      if (e.key === 'k' && meta) {
        e.preventDefault()
        setShowCommandPalette(true)
      }
      
      if (e.key === 'Delete' || e.key === 'Backspace') {
        if (state.canvas?.getActiveObject() && !(state.canvas.getActiveObject() as any)?.isEditing) {
          deleteSelected()
        }
      }
    }
    
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [state.canvas, state.history, state.historyIndex, state.zoom])

  return (
    <div className={`min-h-screen bg-[#050505] text-white flex flex-col ${isFullscreen ? 'fixed inset-0 z-50' : ''}`} data-page="editor">
      {/* Top Header */}
      <header className="h-14 border-b border-white/5 bg-black/50 backdrop-blur-xl flex items-center justify-between px-4 z-30">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => router.push('/dashboard')}
            className="p-2 hover:bg-white/5 rounded-lg text-gray-400 hover:text-white transition-all"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="h-4 w-px bg-white/10" />
          <div className="flex items-center gap-3">
             <div className="w-8 h-8 bg-gold rounded-lg flex items-center justify-center shadow-lg shadow-gold/20">
                <Layout className="w-5 h-5 text-black" />
             </div>
             <span className="font-bold tracking-tight text-sm">
                {state.project?.name || 'New Design'}
             </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
           <Button variant="ghost" size="sm" onClick={undo} disabled={state.historyIndex <= 0} className="text-gray-400">
              <Undo className="w-4 h-4 mr-2" /> Undo
           </Button>
           <Button variant="ghost" size="sm" onClick={redo} disabled={state.historyIndex >= state.history.length - 1} className="text-gray-400">
              <Redo className="w-4 h-4 mr-2" /> Redo
           </Button>
           <div className="h-4 w-px bg-white/10 mx-2" />
           <Button onClick={saveProject} className="bg-gold text-black hover:bg-gold/90 font-bold px-6 shadow-lg shadow-gold/10">
              <Save className="w-4 h-4 mr-2" /> Save
           </Button>
        </div>
      </header>

      {/* Workspace */}
      <div className="flex-1 flex overflow-hidden">
        {/* Layers Panel (Left) */}
        <aside className={`transition-all duration-300 ${leftPanelCollapsed ? 'w-0' : 'w-72'} border-r border-white/5 bg-[#0A0A0A] overflow-hidden flex flex-col`}>
           <div className="p-4 border-b border-white/5 flex items-center justify-between">
              <h2 className="text-xs font-bold text-gray-500 uppercase tracking-widest">Layers</h2>
              <button onClick={() => setLeftPanelCollapsed(true)} className="text-gray-600 hover:text-white">
                 <ChevronLeftIcon className="w-4 h-4" />
              </button>
           </div>
           <div className="flex-1 overflow-y-auto">
              <LayersPanel 
                layers={state.layers}
                selectedId={state.selectedObjects[0]?.id || null}
                onSelect={(id) => {
                  const layer = state.layers.find(l => l.id === id)
                  if (layer && state.canvas) {
                    state.canvas.setActiveObject(layer.object)
                    state.canvas.renderAll()
                  }
                }}
                onToggleVisibility={handleToggleVisibility}
                onToggleLock={handleToggleLock}
                onDelete={(id) => {
                  const layer = state.layers.find(l => l.id === id)
                  if (layer && state.canvas) {
                    state.canvas.remove(layer.object)
                    state.canvas.renderAll()
                    updateLayers()
                  }
                }}
              />
           </div>
        </aside>

        {/* Canvas Engine */}
        <main 
          ref={canvasContainerRef}
          className="flex-1 relative bg-[#050505] overflow-hidden h-full"
        >
          {/* Toggles */}
          {leftPanelCollapsed && (
            <button 
              onClick={() => setLeftPanelCollapsed(false)}
              className="absolute top-4 left-4 z-40 p-2 bg-black/50 backdrop-blur-md border border-white/5 rounded-lg text-gray-400 hover:text-gold"
            >
              <Layers className="w-5 h-5" />
            </button>
          )}
          {rightPanelCollapsed && (
            <button 
              onClick={() => setRightPanelCollapsed(false)}
              className="absolute top-4 right-4 z-40 p-2 bg-black/50 backdrop-blur-md border border-white/5 rounded-lg text-gray-400 hover:text-gold"
            >
              <Sliders className="w-5 h-5" />
            </button>
          )}

          {/* Canvas Component */}
          <canvas ref={canvasRef} />

          {/* Floating UI Overlay (Bottom Center) */}
          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-40">
             <div className="bg-[#0D0D0D] border border-white/10 rounded-2xl p-2 flex items-center gap-3 shadow-2xl">
                <div className="flex items-center gap-1">
                   <Button variant="ghost" size="icon" onClick={() => addShape('rectangle')} className="text-gray-400 hover:text-gold hover:bg-gold/10">
                      <Square className="w-5 h-5" />
                   </Button>
                   <Button variant="ghost" size="icon" onClick={() => addShape('circle')} className="text-gray-400 hover:text-gold hover:bg-gold/10">
                      <Circle className="w-5 h-5" />
                   </Button>
                   <Button variant="ghost" size="icon" onClick={() => addText()} className="text-gray-400 hover:text-gold hover:bg-gold/10">
                      <Type className="w-5 h-5" />
                   </Button>
                </div>
                <div className="w-px h-6 bg-white/10" />
                <Button variant="ghost" onClick={() => addScreen(DEVICE_PRESETS[0])} className="text-xs font-bold text-gray-400 hover:text-gold flex items-center gap-2 px-3">
                   <Monitor className="w-4 h-4" /> Add Screen
                </Button>
                <div className="w-px h-6 bg-white/10" />
                <div className="flex items-center gap-2 px-2">
                   <Button variant="ghost" size="icon" onClick={zoomOut} className="text-gray-500 hover:text-white p-0 h-6 w-6"><ZoomOut className="w-4 h-4" /></Button>
                   <span className="text-[10px] font-mono font-bold text-gray-500 w-10 text-center">{state.zoom}%</span>
                   <Button variant="ghost" size="icon" onClick={zoomIn} className="text-gray-500 hover:text-white p-0 h-6 w-6"><ZoomIn className="w-4 h-4" /></Button>
                </div>
             </div>
          </div>
        </main>

        {/* Properties Panel (Right) */}
        <aside className={`transition-all duration-300 ${rightPanelCollapsed ? 'w-0' : 'w-80'} border-l border-white/5 bg-[#0A0A0A] overflow-hidden flex flex-col`}>
           <div className="p-4 border-b border-white/5 flex items-center justify-between">
              <h2 className="text-xs font-bold text-gray-500 uppercase tracking-widest">Properties</h2>
              <button onClick={() => setRightPanelCollapsed(true)} className="text-gray-600 hover:text-white">
                 <ChevronRightIcon className="w-4 h-4" />
              </button>
           </div>
           <div className="flex-1 overflow-y-auto">
              <PropertiesPanel 
                selectedObject={state.selectedObjects[0] || null}
                onUpdate={handleUpdateObject}
              />
           </div>
        </aside>
      </div>

      {/* AI Assistant Overlay */}
      <AnimatePresence>
        {showAIPanel && (
           <motion.div 
             initial={{ opacity: 0, scale: 0.95, y: 20 }}
             animate={{ opacity: 1, scale: 1, y: 0 }}
             exit={{ opacity: 0, scale: 0.95, y: 20 }}
             className="fixed bottom-24 right-8 w-96 bg-[#111] border border-white/10 rounded-2xl shadow-3xl z-50 overflow-hidden"
           >
              <div className="p-4 bg-gold/5 border-b border-gold/10 flex items-center justify-between">
                 <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-gold fill-gold/20" />
                    <span className="text-xs font-bold text-gold uppercase tracking-tighter">AI Design Intelligence</span>
                 </div>
                 <button onClick={() => setShowAIPanel(false)} className="text-gray-500 hover:text-white">
                    <X className="w-4 h-4" />
                 </button>
              </div>
              <div className="p-4">
                 <textarea 
                   placeholder="E.g., Generate a minimalist dashboard for a crypto app..."
                   className="w-full bg-black/50 border border-white/5 rounded-xl p-4 text-sm text-gray-300 placeholder:text-gray-600 focus:outline-none focus:border-gold/50 transition-all"
                   rows={4}
                 />
                 <Button className="w-full mt-4 bg-gold text-black hover:bg-gold/90 font-bold">
                    Generate with Agent
                 </Button>
              </div>
           </motion.div>
        )}
      </AnimatePresence>

      {/* Command Palette Overlay */}
      <AnimatePresence>
        {showCommandPalette && (
           <motion.div 
             initial={{ opacity: 0 }}
             animate={{ opacity: 1 }}
             exit={{ opacity: 0 }}
             className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[100] flex items-center justify-center p-4"
             onClick={() => setShowCommandPalette(false)}
           >
              <motion.div 
                initial={{ scale: 0.9, y: -20 }}
                animate={{ scale: 1, y: 0 }}
                className="w-full max-w-2xl bg-[#0F0F0F] border border-white/10 rounded-2xl shadow-3xl overflow-hidden"
                onClick={(e) => e.stopPropagation()}
              >
                 <div className="p-6 flex items-center gap-4">
                    <Search className="w-6 h-6 text-gray-600" />
                    <input 
                      autoFocus
                      placeholder="Type a command or search for layers..."
                      className="flex-1 bg-transparent border-none outline-none text-lg text-white placeholder:text-gray-700"
                    />
                    <div className="px-2 py-1 bg-white/5 border border-white/10 rounded text-[10px] font-mono text-gray-500">ESC</div>
                 </div>
                 <div className="px-6 pb-6 pt-2 border-t border-white/5">
                    <div className="text-[10px] font-bold text-gray-600 uppercase tracking-widest mb-4">Quick Commands</div>
                    <div className="grid grid-cols-2 gap-2">
                       {['Add Screen', 'Export as PNG', 'Toggle Grid', 'Open AI Assistant'].map(cmd => (
                          <button key={cmd} className="flex items-center justify-between p-3 rounded-xl bg-white/5 hover:bg-gold hover:text-black transition-all group text-left">
                             <span className="text-sm font-medium">{cmd}</span>
                             <Zap className="w-4 h-4 text-gray-600 group-hover:text-black/50" />
                          </button>
                       ))}
                    </div>
                 </div>
              </motion.div>
           </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
