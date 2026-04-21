'use client'

import React, { useState, useRef, useCallback, useEffect, forwardRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useScreenReader } from '@/hooks/use-accessibility'
import { useToast } from '@/hooks/use-toast'
import { Sparkles, Save, Download, Undo, Redo, Grid as GridIcon, Layers as LayersIcon, MousePointer2, Type, Image as ImageIcon, Box, Square, Move } from 'lucide-react'
import { Navigation } from '@/components/navigation'
import { SkipLink } from '@/components/accessibility/skip-link'

interface CanvasElement {
  id: string
  x: number
  y: number
  width: number
  height: number
  type: 'component' | 'text' | 'image' | 'shape' | 'group' | 'frame'
  content?: React.ReactNode
  style?: React.CSSProperties
  zIndex?: number
  locked?: boolean
  visible?: boolean
  rotation?: number
  opacity?: number
  children?: CanvasElement[]
  parentId?: string
  tags?: string[]
  notes?: string
  createdat: number
  updatedat: number
}

interface ViewportState {
  x: number
  y: number
  scale: number
  rotation: number
}

interface GridSettings {
  enabled: boolean
  size: number
  color: string
  opacity: number
  snapToGrid: boolean
  showSubdivisions: boolean
}

interface Layer {
  id: string
  name: string
  visible: boolean
  locked: boolean
  opacity: number
  elements: string[]
  expanded: boolean
}

interface MiniMapState {
  visible: boolean
  scale: number
  position: { x: number, y: number }
}

export type { CanvasElement, ViewportState, GridSettings, Layer, MiniMapState }

export default forwardRef(function EnhancedInfiniteCanvas({ initialData }: { initialData?: any }, ref: React.Ref<any>) {
  const [elements, setElements] = useState<CanvasElement[]>(initialData?.content?.elements || [])
  const [viewport, setViewport] = useState<ViewportState>(initialData?.content?.viewport || { x: 0, y: 0, scale: 1, rotation: 0 })
  const [isSaving, setIsSaving] = useState(false)
  const [docId, setDocId] = useState<string | null>(initialData?.id || null)
  const { toast } = useToast()
  const [selectedElements, setSelectedElements] = useState<Set<string>>(new Set())
  const [isDragging, setIsDragging] = useState<string | null>(null)
  const [isPanning, setIsPanning] = useState(false)
  const [canvasSize] = useState({ width: 50000, height: 50000 })
  const [gridSettings, setGridSettings] = useState<GridSettings>({
    enabled: true,
    size: 20,
    color: '#e5e7eb',
    opacity: 0.5,
    snapToGrid: false,
    showSubdivisions: true
  })
  const [layers, setLayers] = useState<Layer[]>([
    { id: 'layer-1', name: 'Main Layer', visible: true, locked: false, opacity: 1, elements: [], expanded: true }
  ])
  const [activeLayer, setActiveLayer] = useState('layer-1')
  const [miniMap, setMiniMap] = useState<MiniMapState>({
    visible: true,
    scale: 0.02,
    position: { x: 0, y: 0 }
  })
  const [showRulers, setShowRulers] = useState(true)
  const [history, setHistory] = useState<CanvasElement[][]>([])
  const [historyIndex, setHistoryIndex] = useState(-1)
  
  const canvasRef = useRef<HTMLDivElement>(null)
  const { announce } = useScreenReader()


  
  // Enhanced element management
  const addElement = useCallback((type: CanvasElement['type'], position?: { x: number, y: number }) => {
    const snapPosition = gridSettings.snapToGrid ? {
      x: Math.round((position?.x || 0) / gridSettings.size) * gridSettings.size,
      y: Math.round((position?.y || 0) / gridSettings.size) * gridSettings.size
    } : { x: position?.x || 0, y: position?.y || 0 }

    const newElement: CanvasElement = {
      id: `element-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      type,
      x: snapPosition.x,
      y: snapPosition.y,
      width: type === 'text' ? 200 : 150,
      height: type === 'text' ? 50 : 150,
      zIndex: elements.length,
      locked: false,
      visible: true,
      rotation: 0,
      opacity: 1,
      createdat: Date.now(),
      updatedat: Date.now()
    }
    
    announce(`Added new ${type} element to canvas`)
    return newElement.id
  }, [elements.length, gridSettings, activeLayer, announce])

  const handleCloudSave = async () => {
    setIsSaving(true)
    try {
      const response = await fetch('/api/ai-docs/save', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          id: docId || undefined,
          title: 'Infinite Canvas Design',
          type: 'infinite_canvas',
          content: {
            elements,
            viewport,
            layers,
            gridSettings
          }
        })
      })

      if (!response.ok) throw new Error('Save failed')
      
      const data = await response.json()
      if (data.success) {
        setDocId(data.id)
        toast({
          title: 'Canvas Saved',
          description: 'Your infinite canvas has been securely saved to the cloud.'
        })
        const url = new URL(window.location.href)
        url.searchParams.set('id', data.id)
        window.history.replaceState({}, '', url.toString())
      }
    } catch (error) {
      toast({
        title: 'Save Failed',
        description: 'Failed to save canvas state. Please try again.',
        variant: 'destructive'
      })
    } finally {
      setIsSaving(false)
    }
  }

  // History management
  const addToHistory = useCallback((newElements: CanvasElement[]) => {
    setHistory(prev => {
      const newHistory = prev.slice(0, historyIndex + 1)
      newHistory.push([...newElements])
      if (newHistory.length > 50) newHistory.shift() // Limit history size
      return newHistory
    })
    setHistoryIndex(prev => Math.min(prev + 1, 49))
  }, [historyIndex])

  const undo = useCallback(() => {
    if (historyIndex > 0) {
      const previousState = history[historyIndex - 1]
      setElements(previousState)
      setHistoryIndex(prev => prev - 1)
      announce('Undo action')
    }
  }, [historyIndex, history, announce])

  const redo = useCallback(() => {
    if (historyIndex < history.length - 1) {
      const nextState = history[historyIndex + 1]
      setElements(nextState)
      setHistoryIndex(prev => prev + 1)
      announce('Redo action')
    }
  }, [historyIndex, history, announce])

  // Multi-selection with shift key
  const handleElementClick = useCallback((elementId: string, e: React.MouseEvent) => {
    e.stopPropagation()
    
    if (e.shiftKey) {
      setSelectedElements(prev => {
        const newSelection = new Set(prev)
        if (newSelection.has(elementId)) {
          newSelection.delete(elementId)
        } else {
          newSelection.add(elementId)
        }
        return newSelection
      })
    } else {
      setSelectedElements(new Set([elementId]))
    }
  }, [])

  // Enhanced dragging with multi-selection
  const handleElementDrag = useCallback((elementIds: string[], deltaX: number, deltaY: number) => {
    const snappedDeltaX = gridSettings.snapToGrid 
      ? Math.round(deltaX / gridSettings.size) * gridSettings.size 
      : deltaX
    const snappedDeltaY = gridSettings.snapToGrid 
      ? Math.round(deltaY / gridSettings.size) * gridSettings.size 
      : deltaY

    setElements(prev => prev.map(el => {
      if (elementIds.includes(el.id)) {
        return { 
          ...el, 
          x: el.x + snappedDeltaX, 
          y: el.y + snappedDeltaY,
          updatedat: Date.now()
        }
      }
      return el
    }))
  }, [gridSettings])

  // Canvas panning with space key
  const handleCanvasMouseDown = useCallback((e: React.MouseEvent) => {
    if (e.target === canvasRef.current) {
      if (e.shiftKey || e.button === 1) {
        setIsPanning(true)
        setSelectedElements(new Set())
      }
    }
  }, [])

  const handleCanvasMouseMove = useCallback((e: React.MouseEvent) => {
    if (isPanning) {
      setViewport(prev => ({
        ...prev,
        x: prev.x + e.movementX,
        y: prev.y + e.movementY
      }))
    }
  }, [isPanning])

  const handleCanvasMouseUp = useCallback(() => {
    if (isPanning) {
      setIsPanning(false)
    }
  }, [isPanning])

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Prevent default for our shortcuts
      if (['Delete', 'Backspace', 'z', 'y', 'd', 'g', 'a', 'c', 'v'].includes(e.key) && 
          (e.ctrlKey || e.metaKey || e.key === 'Delete' || e.key === 'Backspace')) {
        e.preventDefault()
      }

      switch(e.key) {
        case 'Delete':
        case 'Backspace':
          if (selectedElements.size > 0) {
            setElements(prev => prev.filter(el => !selectedElements.has(el.id)))
            announce(`Deleted ${selectedElements.size} element(s)`)
            setSelectedElements(new Set())
          }
          break
        case 'z':
          if (e.ctrlKey || e.metaKey) {
            if (e.shiftKey) {
              redo()
            } else {
              undo()
            }
          }
          break
        case 'y':
          if (e.ctrlKey || e.metaKey) {
            redo()
          }
          break
        case 'd':
          if (e.ctrlKey || e.metaKey) {
            // Duplicate selected elements
            const selectedElementsArray = Array.from(selectedElements)
            const duplicatedElements = selectedElementsArray.map(id => {
              const element = elements.find(el => el.id === id)
              if (!element) return null
              return {
                ...element,
                id: `element-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
                x: element.x + 20,
                y: element.y + 20,
                createdat: Date.now(),
                updatedat: Date.now()
              }
            }).filter(Boolean) as CanvasElement[]
            
            setElements(prev => [...prev, ...duplicatedElements])
            announce(`Duplicated ${duplicatedElements.length} element(s)`)
          }
          break
        case 'g':
          setGridSettings(prev => ({ ...prev, snapToGrid: !prev.snapToGrid }))
          announce(`Grid snapping ${gridSettings.snapToGrid ? 'disabled' : 'enabled'}`)
          break
        case 'a':
          if (e.ctrlKey || e.metaKey) {
            setSelectedElements(new Set(elements.map(el => el.id)))
            announce('Selected all elements')
          }
          break
        case 'Escape':
          setSelectedElements(new Set())
          announce('Deselected all elements')
          break
        case 'ArrowUp':
          if (e.ctrlKey || e.metaKey) {
            setViewport(prev => ({ ...prev, y: prev.y + 100 }))
          } else {
            handleElementDrag(Array.from(selectedElements), 0, -10)
          }
          break
        case 'ArrowDown':
          if (e.ctrlKey || e.metaKey) {
            setViewport(prev => ({ ...prev, y: prev.y - 100 }))
          } else {
            handleElementDrag(Array.from(selectedElements), 0, 10)
          }
          break
        case 'ArrowLeft':
          if (e.ctrlKey || e.metaKey) {
            setViewport(prev => ({ ...prev, x: prev.x + 100 }))
          } else {
            handleElementDrag(Array.from(selectedElements), -10, 0)
          }
          break
        case 'ArrowRight':
          if (e.ctrlKey || e.metaKey) {
            setViewport(prev => ({ ...prev, x: prev.x - 100 }))
          } else {
            handleElementDrag(Array.from(selectedElements), 10, 0)
          }
          break
      }
    }
    
    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.key === ' ') {
        setIsPanning(false)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
    }
  }, [selectedElements, elements, gridSettings.snapToGrid, announce, undo, redo, handleElementDrag])

  // Enhanced zoom with mouse wheel
  const handleWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault()
    const scaleDelta = e.deltaY > 0 ? 0.9 : 1.1
    const newScale = Math.max(0.05, Math.min(10, viewport.scale * scaleDelta))
    
    setViewport(prev => ({
      ...prev,
      scale: newScale
    }))
    
    announce(`Zoom level: ${Math.round(newScale * 100)}%`)
  }, [viewport.scale, announce])

  // Render grid
  const renderGrid = () => {
    if (!gridSettings.enabled) return null

    const gridSize = gridSettings.size * viewport.scale
    const offsetX = (-viewport.x % gridSettings.size) * viewport.scale
    const offsetY = (-viewport.y % gridSettings.size) * viewport.scale

    return (
      <svg 
        className="absolute inset-0 pointer-events-none"
        style={{ width: '100%', height: '100%' }}
      >
        <defs>
          <pattern
            id="grid"
            width={gridSize}
            height={gridSize}
            patternUnits="userSpaceOnUse"
            x={offsetX}
            y={offsetY}
          >
            <path
              d={`M ${gridSize} 0 L 0 0 0 ${gridSize}`}
              fill="none"
              stroke={gridSettings.color}
              strokeWidth={1}
              opacity={gridSettings.opacity}
            />
            {gridSettings.showSubdivisions && (
              <path
                d={`M ${gridSize/2} 0 L ${gridSize/2} ${gridSize} M 0 ${gridSize/2} L ${gridSize} ${gridSize/2}`}
                fill="none"
                stroke={gridSettings.color}
                strokeWidth={0.5}
                opacity={gridSettings.opacity * 0.5}
              />
            )}
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid)" />
      </svg>
    )
  }

  // Render rulers
  const renderRulers = () => {
    if (!showRulers) return null

    return (
      <>
        {/* Horizontal ruler */}
        <div className="absolute top-0 left-20 right-0 h-5 bg-[var(--dark2)] dark:bg-[var(--dark2)] border-b border-[var(--border)]">
          <div className="relative h-full">
            {Array.from({ length: Math.ceil(window.innerWidth / 100) }).map((_, i) => (
              <div
                key={i}
                className="absolute top-0 text-xs text-[var(--text-muted)]"
                style={{ left: `${i * 100}px` }}
              >
                {Math.round((i * 100 - viewport.x) / viewport.scale)}
              </div>
            ))}
          </div>
        </div>
        
        {/* Vertical ruler */}
        <div className="absolute top-5 left-0 bottom-0 w-5 bg-[var(--dark2)] dark:bg-[var(--dark2)] border-r border-[var(--border)]">
          <div className="relative w-full">
            {Array.from({ length: Math.ceil(window.innerHeight / 100) }).map((_, i) => (
              <div
                key={i}
                className="absolute left-0 text-xs text-[var(--text-muted)]"
                style={{ top: `${i * 100}px`, transform: 'rotate(-90deg) transform-origin: left center' }}
              >
                {Math.round((i * 100 - viewport.y) / viewport.scale)}
              </div>
            ))}
          </div>
        </div>
      </>
    )
  }

  // Render minimap
  const renderMiniMap = () => {
    if (!miniMap.visible) return null

    const mapScale = miniMap.scale
    const mapWidth = 200
    const mapHeight = 150

    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        className="absolute bottom-4 right-4 w-48 h-36 bg-[var(--dark2)] border border-[var(--border)] rounded-lg shadow-lg overflow-hidden"
      >
        <div className="relative w-full h-full">
          {/* Minimap content */}
          <div className="absolute inset-0 bg-[var(--dark)] dark:bg-gray-900">
            {elements.map(element => (
              <div
                key={element.id}
                className="absolute bg-blue-500"
                style={{
                  left: `${element.x * mapScale}px`,
                  top: `${element.y * mapScale}px`,
                  width: `${Math.max(2, element.width * mapScale)}px`,
                  height: `${Math.max(2, element.height * mapScale)}px`,
                  opacity: selectedElements.has(element.id) ? 1 : 0.6
                }}
              />
            ))}
          </div>
          
          {/* Viewport indicator */}
          <div
            className="absolute border-2 border-red-500 bg-red-500 bg-opacity-10"
            style={{
              left: `${(-viewport.x / viewport.scale) * mapScale}px`,
              top: `${(-viewport.y / viewport.scale) * mapScale}px`,
              width: `${(window.innerWidth / viewport.scale) * mapScale}px`,
              height: `${(window.innerHeight / viewport.scale) * mapScale}px`
            }}
          />
        </div>
      </motion.div>
    )
  }

  // Global Command Bus Listener for Multi-Agent Orchestration
  useEffect(() => {
    const handleGlobalCommand = (e: any) => {
      const { action, params } = e.detail || {}
      if (!action) return

      console.log(`[Canvas/Agentic] Executing: ${action}`, params)

      switch (action) {
        case 'zoomIn':
          setViewport(prev => ({ ...prev, scale: Math.min(10, prev.scale * 1.2) }))
          break
        case 'zoomOut':
          setViewport(prev => ({ ...prev, scale: Math.max(0.05, prev.scale * 0.8) }))
          break
        case 'zoomTo':
          setViewport(prev => ({ ...prev, scale: (params?.level || 100) / 100 }))
          break
        case 'pan':
          const dist = 100
          if (params?.direction === 'up') setViewport(prev => ({ ...prev, y: prev.y + dist }))
          if (params?.direction === 'down') setViewport(prev => ({ ...prev, y: prev.y - dist }))
          if (params?.direction === 'left') setViewport(prev => ({ ...prev, x: prev.x + dist }))
          if (params?.direction === 'right') setViewport(prev => ({ ...prev, x: prev.x - dist }))
          break
        case 'resetView':
          setViewport({ x: 0, y: 0, scale: 1, rotation: 0 })
          break
        case 'addElement':
          addElement(params?.type || 'shape')
          break
        case 'changeStyle':
          if (selectedElements.size > 0 && params?.property && params?.value) {
            setElements(prev => prev.map(el => 
              selectedElements.has(el.id) 
                ? { ...el, style: { ...el.style, [params.property]: params.value } } 
                : el
            ))
          }
          break
        case 'deleteSelected':
          if (selectedElements.size > 0) {
            setElements(prev => prev.filter(el => !selectedElements.has(el.id)))
            setSelectedElements(new Set())
          }
          break
        case 'save':
          handleCloudSave()
          break
        default:
          console.warn(`[Canvas/Agentic] Unknown action: ${action}`)
      }
    }

    window.addEventListener('designos-command', handleGlobalCommand)
    return () => window.removeEventListener('designos-command', handleGlobalCommand)
  }, [selectedElements, addElement, handleCloudSave])

  return (
    <div className="w-full h-screen bg-[var(--dark)] dark:bg-gray-900 overflow-hidden relative">
      <SkipLink />
      <Navigation />
      
      {/* Toolbar */}
      <motion.div
        initial={{ opacity: 0, y: -50 }}
        animate={{ opacity: 1, y: 0 }}
        className="absolute top-20 left-4 z-50 bg-[var(--dark2)] rounded-lg shadow-lg border border-[var(--border)] p-4 space-y-3"
      >
        <div className="text-sm font-medium text-[var(--text-muted)] mb-2">
          Canvas Tools
        </div>
        
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => addElement('component')}
            className="px-3 py-2 bg-gold text-white rounded-md hover:bg-gold/90 transition-colors text-sm font-medium"
            aria-label="Add component to canvas"
          >
            Component
          </button>
          
          <button
            onClick={() => addElement('text')}
            className="px-3 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors text-sm font-medium"
            aria-label="Add text to canvas"
          >
            Text
          </button>
          
          <button
            onClick={() => addElement('image')}
            className="px-3 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors text-sm font-medium"
            aria-label="Add image to canvas"
          >
            Image
          </button>
          
          <button
            onClick={() => addElement('shape')}
            className="px-3 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors text-sm font-medium"
            aria-label="Add shape to canvas"
          >
            Shape
          </button>
          
          <button
            onClick={() => addElement('frame')}
            className="px-3 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors text-sm font-medium"
            aria-label="Add frame to canvas"
          >
            Frame
          </button>
          
          <button
            onClick={() => addElement('group')}
            className="px-3 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors text-sm font-medium"
            aria-label="Add group to canvas"
          >
            Group
          </button>
        </div>

        <div className="pt-2 border-t border-[var(--border)] space-y-2">
          <button
            onClick={undo}
            disabled={historyIndex <= 0}
            className="w-full px-3 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors text-sm font-medium"
            aria-label="Undo last action"
          >
            Undo (Ctrl+Z)
          </button>
          
          <button
            onClick={redo}
            disabled={historyIndex >= history.length - 1}
            className="w-full px-3 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors text-sm font-medium"
            aria-label="Redo last action"
          >
            Redo (Ctrl+Y)
          </button>

          <button
            onClick={handleCloudSave}
            disabled={isSaving}
            className="w-full px-3 py-2 bg-[var(--gold)] text-[var(--dark)] rounded-md hover:bg-[var(--gold-light)] transition-colors text-sm font-bold flex items-center justify-center gap-2"
          >
            {isSaving ? (
              <div className="w-4 h-4 border-2 border-[var(--dark)] border-t-transparent rounded-full animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4" />
            )}
            {isSaving ? 'Saving...' : 'Save to Cloud'}
          </button>
        </div>

        <div className="pt-2 border-t border-[var(--border)]">
          <label className="flex items-center space-x-2 text-sm">
            <input
              type="checkbox"
              checked={gridSettings.snapToGrid}
              onChange={(e) => {
                setGridSettings(prev => ({ ...prev, snapToGrid: e.target.checked }))
                announce(`Grid snapping ${e.target.checked ? 'enabled' : 'disabled'}`)
              }}
              className="rounded"
            />
            <span className="text-[var(--text-muted)]">Snap to Grid</span>
          </label>
          
          <label className="flex items-center space-x-2 text-sm mt-2">
            <input
              type="checkbox"
              checked={gridSettings.enabled}
              onChange={(e) => setGridSettings(prev => ({ ...prev, enabled: e.target.checked }))}
              className="rounded"
            />
            <span className="text-[var(--text-muted)]">Show Grid</span>
          </label>
          
          <label className="flex items-center space-x-2 text-sm mt-2">
            <input
              type="checkbox"
              checked={showRulers}
              onChange={(e) => setShowRulers(e.target.checked)}
              className="rounded"
            />
            <span className="text-[var(--text-muted)]">Show Rulers</span>
          </label>
          
          <label className="flex items-center space-x-2 text-sm mt-2">
            <input
              type="checkbox"
              checked={miniMap.visible}
              onChange={(e) => setMiniMap(prev => ({ ...prev, visible: e.target.checked }))}
              className="rounded"
            />
            <span className="text-[var(--text-muted)]">Show Minimap</span>
          </label>
        </div>

        <div className="pt-2 border-t border-[var(--border)] text-xs text-[var(--text-muted)]">
          <div>Zoom: {Math.round(viewport.scale * 100)}%</div>
          <div>Position: ({Math.round(-viewport.x)}, {Math.round(-viewport.y)})</div>
          <div>Elements: {elements.length}</div>
          <div>Selected: {selectedElements.size}</div>
        </div>
      </motion.div>

      {/* Layers Panel */}
      <motion.div
        initial={{ opacity: 0, x: 50 }}
        animate={{ opacity: 1, x: 0 }}
        className="absolute top-4 right-4 z-50 bg-[var(--dark2)] rounded-lg shadow-lg border border-[var(--border)] p-4 w-64"
      >
        <div className="text-sm font-medium text-[var(--text-muted)] mb-3">
          Layers
        </div>
        
        <div className="space-y-2">
          {layers.map(layer => (
            <div
              key={layer.id}
              className={`p-2 rounded-md border ${
                layer.id === activeLayer 
                  ? 'border-gold bg-gold/10' 
                  : 'border-[var(--border)]'
              }`}
            >
              <div className="flex items-center justify-between">
                <button
                  onClick={() => setActiveLayer(layer.id)}
                  className="flex items-center space-x-2 flex-1 text-left"
                >
                  <span className="text-sm font-medium">{layer.name}</span>
                  <span className="text-xs text-[var(--text-muted)]">({layer.elements.length})</span>
                </button>
                
                <div className="flex items-center space-x-1">
                  <button
                    onClick={() => {
                      setLayers(prev => prev.map(l => 
                        l.id === layer.id ? { ...l, visible: !l.visible } : l
                      ))
                    }}
                    className="p-1 hover:bg-[var(--dark2)] dark:hover:bg-gray-700 rounded"
                    aria-label={layer.visible ? 'Hide layer' : 'Show layer'}
                  >
                    {layer.visible ? '👁️' : '🙈'}
                  </button>
                  
                  <button
                    onClick={() => {
                      setLayers(prev => prev.map(l => 
                        l.id === layer.id ? { ...l, locked: !l.locked } : l
                      ))
                    }}
                    className="p-1 hover:bg-[var(--dark2)] dark:hover:bg-gray-700 rounded"
                    aria-label={layer.locked ? 'Unlock layer' : 'Lock layer'}
                  >
                    {layer.locked ? '🔒' : '🔓'}
                  </button>
                </div>
              </div>
            </div>
          ))}
          
          <button
            onClick={() => {
              const newLayer: Layer = {
                id: `layer-${Date.now()}`,
                name: `Layer ${layers.length + 1}`,
                visible: true,
                locked: false,
                opacity: 1,
                elements: [],
                expanded: true
              }
              setLayers(prev => [...prev, newLayer])
              setActiveLayer(newLayer.id)
            }}
            className="w-full px-3 py-2 bg-gold text-white rounded-md hover:bg-gold/90 transition-colors text-sm font-medium"
          >
            Add Layer
          </button>
        </div>
      </motion.div>

      {/* Main Canvas */}
      <div 
        ref={canvasRef}
        className={`w-full h-full ${showRulers ? 'ml-5 mt-5' : ''} ${isPanning ? 'cursor-grabbing' : 'cursor-grab'}`}
        onMouseDown={handleCanvasMouseDown}
        onMouseMove={handleCanvasMouseMove}
        onMouseUp={handleCanvasMouseUp}
        onWheel={handleWheel}
        onClick={() => setSelectedElements(new Set())}
        role="application"
        aria-label="Infinite design canvas"
        tabIndex={0}
      >
        <div 
          style={{
            width: `${canvasSize.width * viewport.scale}px`,
            height: `${canvasSize.height * viewport.scale}px`,
            transform: `translate(${-viewport.x}px, ${-viewport.y}px) rotate(${viewport.rotation}deg)`,
            transformOrigin: '0 0'
          }}
          className="relative bg-[var(--dark2)] shadow-2xl"
        >
          {/* Grid */}
          {renderGrid()}
          
          {/* Canvas Elements */}
          <AnimatePresence>
            {elements.map(element => {
              if (!element.visible) return null
              
              const baseStyle: React.CSSProperties = {
                position: 'absolute',
                left: `${element.x - viewport.x}px`,
                top: `${element.y - viewport.y}px`,
                width: `${element.width * viewport.scale}px`,
                height: `${element.height * viewport.scale}px`,
                transform: `scale(${viewport.scale}) rotate(${element.rotation || 0}deg)`,
                transformOrigin: 'top left',
                cursor: element.locked ? 'not-allowed' : 'move',
                zIndex: element.zIndex,
                opacity: element.opacity,
                ...element.style
              }

              return (
                <motion.div
                  key={element.id}
                  style={baseStyle}
                  drag={!element.locked}
                  dragMomentum={false}
                  dragElastic={0}
                  onDragStart={() => {
                    if (!element.locked) {
                      setIsDragging(element.id)
                      handleElementClick(element.id, { 
                        stopPropagation: () => {}, 
                        shiftKey: false 
                      } as React.MouseEvent)
                    }
                  }}
                  onDrag={(event, info) => {
                    if (!element.locked) {
                      handleElementDrag(Array.from(selectedElements).includes(element.id) 
                        ? Array.from(selectedElements) 
                        : [element.id], 
                        info.delta.x, 
                        info.delta.y
                      )
                    }
                  }}
                  onDragEnd={() => setIsDragging(null)}
                  whileHover={{ scale: element.locked ? 1 : 1.02 }}
                  whileTap={{ scale: element.locked ? 1 : 0.98 }}
                  animate={{
                    scale: selectedElements.has(element.id) ? 1.05 : 1,
                    boxShadow: selectedElements.has(element.id) 
                      ? '0 0 20px rgba(255, 215, 0, 0.3)' 
                      : '0 0 10px rgba(0, 0, 0, 0.1)'
                  }}
                  onClick={(e) => handleElementClick(element.id, e)}
                  className={`bg-[var(--dark2)] rounded-lg shadow-lg border ${
                    selectedElements.has(element.id) 
                      ? 'border-gold border-2' 
                      : 'border-[var(--border)]'
                  } ${element.locked ? 'opacity-60' : ''}`}
                >
                  {element.type === 'component' && (
                    <div className="p-4 text-center">
                      <div className="w-8 h-8 bg-gold rounded mb-2 mx-auto"></div>
                      <p className="text-sm font-medium">Component</p>
                    </div>
                  )}
                  
                  {element.type === 'text' && (
                    <div className="p-4">
                      <p className="text-[var(--text)] font-medium">
                        {element.content || 'Sample Text'}
                      </p>
                    </div>
                  )}
                  
                  {element.type === 'image' && (
                    <div className="w-full h-full bg-[var(--dark2)] dark:bg-gray-600 flex items-center justify-center">
                      <svg className="w-8 h-8 text-[var(--text-muted)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0l4.586 4.586M4 16l4.586 4.586a2 2 0 012.828 0l4.586-4.586M12 4l4 4 4 4 0 00-4-4" />
                      </svg>
                    </div>
                  )}
                  
                  {element.type === 'shape' && (
                    <div 
                      className="w-full h-full"
                      style={{
                        backgroundColor: element.style?.backgroundColor || 'var(--gold)',
                        borderRadius: element.style?.borderRadius || '8px'
                      }}
                    />
                  )}
                  
                  {element.type === 'frame' && (
                    <div className="w-full h-full border-2 border-dashed border-gray-400 dark:border-gray-500 rounded-lg flex items-center justify-center">
                      <span className="text-[var(--text-muted)] text-sm">Frame</span>
                    </div>
                  )}
                  
                  {element.type === 'group' && (
                    <div className="w-full h-full border border-[var(--border)] rounded-lg flex items-center justify-center">
                      <span className="text-[var(--text-muted)] text-sm">Group</span>
                    </div>
                  )}
                </motion.div>
              )
            })}
          </AnimatePresence>
        </div>
      </div>

      {/* Rulers */}
      {renderRulers()}
      
      {/* Minimap */}
      {renderMiniMap()}

      {/* Accessibility announcements */}
      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {selectedElements.size > 0 && `Selected: ${selectedElements.size} element(s)`}
        {isDragging && `Dragging: ${isDragging}`}
        {isPanning && 'Panning canvas'}
      </div>
    </div>
  )
})

