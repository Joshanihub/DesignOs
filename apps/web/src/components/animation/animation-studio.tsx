// @ts-nocheck
'use client'

import React, { useState, useCallback, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import TimelineEditor from './timeline-editor'
import { useScreenReader } from '@/hooks/use-accessibility'
import { Navigation } from '@/components/navigation'
import { SkipLink } from '@/components/accessibility/skip-link'
import { useToast } from '@/hooks/use-toast'
import { useRouter } from 'next/navigation'
import { useUnifiedAuth } from '@/hooks/use-unified-auth'

interface AnimationElement {
  id: string
  name: string
  type: 'shape' | 'text' | 'image' | 'component'
  x: number
  y: number
  width: number
  height: number
  rotation: number
  scale: number
  opacity: number
  color?: string
  content?: string
  src?: string
  visible: boolean
  locked: boolean
}

interface AnimationProject {
  id: string
  name: string
  duration: number
  fps: number
  width: number
  height: number
  backgroundColor: string
  elements: AnimationElement[]
  layers: Array<{
    id: string
    name: string
    elements: string[]
    visible: boolean
    locked: boolean
  }>
}

interface AnimationStudioProps {
  project?: AnimationProject
  onProjectUpdate?: (project: AnimationProject) => void
  enableExport?: boolean
  enableCollaboration?: boolean
}

export default function AnimationStudio({
  project,
  onProjectUpdate,
  enableExport = true,
  enableCollaboration = true
}: AnimationStudioProps) {
  const router = useRouter()
  const { isSignedIn, isLoading } = useUnifiedAuth()
  const [currentProject, setCurrentProject] = useState<AnimationProject>(
    project || {
      id: 'project-1',
      name: 'New Animation',
      duration: 10,
      fps: 30,
      width: 1920,
      height: 1080,
      backgroundColor: '#1a1a1a',
      elements: [],
      layers: []
    }
  )

  // Redirect if not authenticated
  useEffect(() => {
    if (!isLoading && !isSignedIn) {
      router.push('/sign-in')
    }
  }, [isLoading, isSignedIn, router])

  // Show loading while checking authentication
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[var(--gold)] mx-auto mb-4"></div>
          <p>Loading animation studio...</p>
        </div>
      </div>
    )
  }

  // Show authentication required if not signed in
  if (!isSignedIn) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-[var(--gold)] mb-4">Authentication Required</h1>
          <p className="mb-4">Please sign in to access the animation studio.</p>
          <button 
            onClick={() => router.push('/sign-in')}
            className="px-4 py-2 bg-[var(--gold)] text-[var(--dark)] rounded hover:bg-[var(--gold-light)]"
          >
            Go to Sign-in
          </button>
        </div>
      </div>
    )
  }

  const [currentTime, setCurrentTime] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [selectedElement, setSelectedElement] = useState<string | null>(null)
  const [selectedLayer, setSelectedLayer] = useState<string | null>(null)
  const [showTimeline, setShowTimeline] = useState(true)
  const [showProperties, setShowProperties] = useState(true)
  const [showLayers, setShowLayers] = useState(true)
  const [activeTab, setActiveTab] = useState<'canvas' | 'timeline' | 'properties'>('canvas')
  const [viewportSize, setViewportSize] = useState({ width: 1920, height: 1080 })

  // Update viewport size on client side
  useEffect(() => {
    const updateViewportSize = () => {
      setViewportSize({
        width: window.innerWidth,
        height: window.innerHeight
      })
    }
    
    updateViewportSize()
    window.addEventListener('resize', updateViewportSize)
    return () => window.removeEventListener('resize', updateViewportSize)
  }, [])
  
  const { announce } = useScreenReader()
  const { toast } = useToast()
  const [isSaving, setIsSaving] = useState(false)
  const animationFrameRef = useRef<number>(null)
  const startTimeRef = useRef<number>(null)

  // Animation loop
  useEffect(() => {
    if (isPlaying) {
      const animate = (timestamp: number) => {
        if (!startTimeRef.current) {
          startTimeRef.current = timestamp
        }

        const elapsed = (timestamp - startTimeRef.current) / 1000
        const newTime = elapsed % currentProject.duration

        setCurrentTime(newTime)

        if (elapsed < currentProject.duration) {
          animationFrameRef.current = requestAnimationFrame(animate)
        } else {
          setIsPlaying(false)
          startTimeRef.current = undefined
        }
      }

      animationFrameRef.current = requestAnimationFrame(animate)
    } else {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current)
        animationFrameRef.current = undefined
      }
      startTimeRef.current = undefined
    }

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current)
      }
    }
  }, [isPlaying, currentProject.duration])

  // Update project
  const updateProject = useCallback((updates: Partial<AnimationProject>) => {
    const updatedProject = { ...currentProject, ...updates }
    setCurrentProject(updatedProject)
    onProjectUpdate?.(updatedProject)
  }, [currentProject, onProjectUpdate])

  // Add element
  const addElement = useCallback((type: AnimationElement['type']) => {
    const newElement: AnimationElement = {
      id: `element-${Date.now()}`,
      name: `${type.charAt(0).toUpperCase() + type.slice(1)} ${currentProject.elements.length + 1}`,
      type,
      x: currentProject.width / 2 - 50,
      y: currentProject.height / 2 - 50,
      width: 100,
      height: 100,
      rotation: 0,
      scale: 1,
      opacity: 1,
      visible: true,
      locked: false
    }

    updateProject({
      elements: [...currentProject.elements, newElement]
    })

    setSelectedElement(newElement.id)
    announce(`Added ${type} element`)
  }, [currentProject, updateProject, announce])

  // Update element
  const updateElement = useCallback((elementId: string, updates: Partial<AnimationElement>) => {
    updateProject({
      elements: currentProject.elements.map(el =>
        el.id === elementId ? { ...el, ...updates } : el
      )
    })
  }, [currentProject, updateProject])

  // Delete element
  const deleteElement = useCallback((elementId: string) => {
    updateProject({
      elements: currentProject.elements.filter(el => el.id !== elementId)
    })
    setSelectedElement(null)
    announce('Element deleted')
  }, [currentProject, updateProject, announce])

  // Add layer
  const addLayer = useCallback(() => {
    const newLayer = {
      id: `layer-${Date.now()}`,
      name: `Layer ${currentProject.layers.length + 1}`,
      elements: [],
      visible: true,
      locked: false
    }

    updateProject({
      layers: [...currentProject.layers, newLayer]
    })

    setSelectedLayer(newLayer.id)
    announce('Layer added')
  }, [currentProject, updateProject, announce])

  // Update layer
  const updateLayer = useCallback((layerId: string, updates: Partial<typeof currentProject.layers[0]>) => {
    updateProject({
      layers: currentProject.layers.map(layer =>
        layer.id === layerId ? { ...layer, ...updates } : layer
      )
    })
  }, [currentProject, updateProject])

  // Delete layer
  const deleteLayer = useCallback((layerId: string) => {
    updateProject({
      layers: currentProject.layers.filter(layer => layer.id !== layerId)
    })
    setSelectedLayer(null)
    announce('Layer deleted')
  }, [currentProject, updateProject, announce])

  // Export animation
  const exportAnimation = useCallback(() => {
    const exportData = {
      project: currentProject,
      exportTime: new Date(),
      format: 'json'
    }

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${currentProject.name.replace(/\s+/g, '-').toLowerCase()}-animation.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)

    announce('Animation exported')
  }, [currentProject, announce])

  // Save to Database
  const saveAnimation = useCallback(async () => {
    setIsSaving(true)
    try {
      const response = await fetch('/api/animation/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId: currentProject.id !== 'project-1' ? currentProject.id : undefined,
          name: currentProject.name,
          duration: currentProject.duration,
          fps: currentProject.fps,
          width: currentProject.width,
          height: currentProject.height,
          backgroundColor: currentProject.backgroundColor,
          elements: currentProject.elements,
          layers: currentProject.layers
        })
      })

      if (!response.ok) throw new Error('Network error')
      const data = await response.json()

      if (data.success) {
        toast({ title: 'Saved!', description: 'Animation saved to your projects securely.' })
        if (currentProject.id === 'project-1' && data.projectId) {
           setCurrentProject(prev => ({ ...prev, id: data.projectId }))
           // Optional: Push URL parameter so page refresh keeps project
           router.replace(`/animation-studio?id=${data.projectId}`)
        }
      }
    } catch (err) {
      toast({ title: 'Save Failed', description: 'Could not reach Supabase endpoint', variant: 'destructive' })
    } finally {
      setIsSaving(false)
    }
  }, [currentProject, toast, router])

  // Get element at position
  const getElementAtPosition = useCallback((x: number, y: number) => {
    for (let i = currentProject.elements.length - 1; i >= 0; i--) {
      const element = currentProject.elements[i]
      if (!element.visible || element.locked) continue

      if (
        x >= element.x &&
        x <= element.x + element.width &&
        y >= element.y &&
        y <= element.y + element.height
      ) {
        return element
      }
    }
    return null
  }, [currentProject.elements])

  // Handle canvas click
  const handleCanvasClick = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top

    const element = getElementAtPosition(x, y)
    if (element) {
      setSelectedElement(element.id)
    } else {
      setSelectedElement(null)
    }
  }, [getElementAtPosition])

  // Format time
  const formatTime = useCallback((time: number) => {
    const frames = Math.floor(time * currentProject.fps)
    const seconds = Math.floor(frames / currentProject.fps)
    const remainingFrames = frames % currentProject.fps
    const minutes = Math.floor(seconds / 60)
    const remainingSeconds = seconds % 60
    
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}:${remainingFrames.toString().padStart(2, '0')}`
  }, [currentProject.fps])

  return (
    <div className="h-screen bg-gray-900 text-white flex flex-col">
      <SkipLink />
      <Navigation />
      {/* Header */}
      <div className="bg-gray-800 border-b border-gray-700 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <h1 className="text-xl font-bold">Animation Studio</h1>
            
            <input
              type="text"
              value={currentProject.name}
              onChange={(e) => updateProject({ name: e.target.value })}
              className="px-3 py-1 bg-gray-700 border border-gray-600 rounded text-sm"
            />
          </div>

          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setIsPlaying(!isPlaying)}
                className="w-10 h-10 bg-blue-600 hover:bg-blue-700 rounded-full flex items-center justify-center"
                aria-label={isPlaying ? 'Pause' : 'Play'}
              >
                {isPlaying ? '⏸️' : '▶️'}
              </button>
              
              <button
                onClick={() => setCurrentTime(0)}
                className="px-3 py-1 bg-gray-700 hover:bg-gray-600 rounded text-sm"
              >
                ⏮️
              </button>
              
              <div className="text-sm font-mono">
                {formatTime(currentTime)} / {formatTime(currentProject.duration)}
              </div>
            </div>

            {enableExport && (
              <div className="flex gap-2">
                <button
                  onClick={exportAnimation}
                  className="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded text-sm"
                >
                  Export JSON
                </button>
                <button
                  onClick={saveAnimation}
                  disabled={isSaving}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded text-sm disabled:opacity-50"
                >
                  {isSaving ? 'Saving...' : 'Save to Cloud'}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex">
        {/* Left Sidebar - Layers */}
        {showLayers && (
          <div className="w-64 bg-gray-800 border-r border-gray-700 p-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-medium">Layers</h3>
              <button
                onClick={addLayer}
                className="px-2 py-1 bg-blue-600 hover:bg-blue-700 rounded text-xs"
              >
                Add Layer
              </button>
            </div>

            <div className="space-y-2">
              {currentProject.layers.map(layer => (
                <div
                  key={layer.id}
                  className={`p-2 rounded cursor-pointer ${
                    selectedLayer === layer.id ? 'bg-gray-700' : 'bg-gray-800'
                  }`}
                  onClick={() => setSelectedLayer(layer.id === selectedLayer ? null : layer.id)}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm">{layer.name}</span>
                    <div className="flex items-center space-x-1">
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          updateLayer(layer.id, { visible: !layer.visible })
                        }}
                        className="text-xs"
                      >
                        {layer.visible ? '👁️' : '👁️‍🗨️'}
                      </button>
                      
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          updateLayer(layer.id, { locked: !layer.locked })
                        }}
                        className="text-xs"
                      >
                        {layer.locked ? '🔒' : '🔓'}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Elements */}
            <div className="mt-6">
              <h3 className="text-sm font-medium mb-4">Elements</h3>
              
              <div className="space-y-2 mb-4">
                {['shape', 'text', 'image', 'component'].map(type => (
                  <button
                    key={type}
                    onClick={() => addElement(type as AnimationElement['type'])}
                    className="w-full px-3 py-2 bg-gray-700 hover:bg-gray-600 rounded text-sm text-left"
                  >
                    Add {type.charAt(0).toUpperCase() + type.slice(1)}
                  </button>
                ))}
              </div>

              <div className="space-y-2">
                {currentProject.elements.map(element => (
                  <div
                    key={element.id}
                    className={`p-2 rounded cursor-pointer ${
                      selectedElement === element.id ? 'bg-gray-700' : 'bg-gray-800'
                    }`}
                    onClick={() => setSelectedElement(element.id === selectedElement ? null : element.id)}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm">{element.name}</span>
                      <div className="flex items-center space-x-1">
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            updateElement(element.id, { visible: !element.visible })
                          }}
                          className="text-xs"
                        >
                          {element.visible ? '👁️' : '👁️‍🗨️'}
                        </button>
                        
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            deleteElement(element.id)
                          }}
                          className="text-xs text-red-400"
                        >
                          🗑️
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Canvas */}
        <div className="flex-1 flex flex-col">
          {/* Canvas Toolbar */}
          <div className="bg-gray-800 border-b border-gray-700 p-2">
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setShowLayers(!showLayers)}
                className={`px-3 py-1 rounded text-sm ${showLayers ? 'bg-blue-600' : 'bg-gray-700'}`}
              >
                Layers
              </button>
              
              <button
                onClick={() => setShowTimeline(!showTimeline)}
                className={`px-3 py-1 rounded text-sm ${showTimeline ? 'bg-blue-600' : 'bg-gray-700'}`}
              >
                Timeline
              </button>
              
              <button
                onClick={() => setShowProperties(!showProperties)}
                className={`px-3 py-1 rounded text-sm ${showProperties ? 'bg-blue-600' : 'bg-gray-700'}`}
              >
                Properties
              </button>
            </div>
          </div>

          {/* Canvas Area */}
          <div className="flex-1 bg-gray-900 flex items-center justify-center overflow-hidden">
            <div
              className="relative bg-gray-800 border border-gray-700 cursor-crosshair"
              style={{
                width: Math.min(currentProject.width, viewportSize.width - 400),
                height: Math.min(currentProject.height, viewportSize.height - 200),
                backgroundColor: currentProject.backgroundColor
              }}
              onClick={handleCanvasClick}
            >
              {/* Render elements */}
              {currentProject.elements.map(element => {
                if (!element.visible) return null

                const style = {
                  position: 'absolute' as const,
                  left: `${element.x}px`,
                  top: `${element.y}px`,
                  width: `${element.width}px`,
                  height: `${element.height}px`,
                  transform: `rotate(${element.rotation}deg) scale(${element.scale})`,
                  opacity: element.opacity,
                  backgroundColor: element.color,
                  border: selectedElement === element.id ? '2px solid #3b82f6' : 'none',
                  pointerEvents: (element.locked ? 'none' : 'auto') as 'none' | 'auto'
                }

                switch (element.type) {
                  case 'shape':
                    return (
                      <div
                        key={element.id}
                        style={style}
                        className="rounded"
                      />
                    )
                  case 'text':
                    return (
                      <div
                        key={element.id}
                        style={{
                          ...style,
                          backgroundColor: 'transparent',
                          color: element.color || 'white',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '16px'
                        }}
                      >
                        {element.content || 'Text'}
                      </div>
                    )
                  case 'image':
                    return (
                      <img
                        key={element.id}
                        src={element.src || 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgZmlsbD0iIzMzMzMzMyIvPjx0ZXh0IHg9IjUwIiB5PSI1NSIgZm9udC1zaXplPSIxNCIgZmlsbD0id2hpdGUiIHRleHQtYW5jaG9yPSJtaWRkbGUiPkltYWdlPC90ZXh0Pjwvc3ZnPg=='}
                        alt={element.name}
                        style={style}
                        className="object-cover"
                      />
                    )
                  case 'component':
                    return (
                      <div
                        key={element.id}
                        style={{
                          ...style,
                          border: '1px dashed #666'
                        }}
                        className="flex items-center justify-center text-xs text-gray-400"
                      >
                        Component
                      </div>
                    )
                  default:
                    return null
                }
              })}
            </div>
          </div>

          {/* Timeline */}
          <AnimatePresence>
            {showTimeline && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="border-t border-gray-700"
              >
                <TimelineEditor
                  duration={currentProject.duration}
                  fps={currentProject.fps}
                  currentTime={currentTime}
                  isPlaying={isPlaying}
                  onTimeChange={setCurrentTime}
                  onPlay={() => setIsPlaying(true)}
                  onPause={() => setIsPlaying(false)}
                  onKeyframeAdd={(trackId, time, properties) => {
                    announce('Keyframe added')
                  }}
                  onKeyframeUpdate={(keyframeId, updates) => {
                    announce('Keyframe updated')
                  }}
                  onKeyframeDelete={(keyframeId) => {
                    announce('Keyframe deleted')
                  }}
                  layers={currentProject.layers.map(layer => ({
                    ...layer,
                    type: 'element' as const,
                    color: '#3b82f6',
                    tracks: layer.elements.map(elementId => {
                      const element = currentProject.elements.find(el => el.id === elementId)
                      return {
                        id: `track-${elementId}`,
                        name: element?.name || 'Unknown',
                        target: elementId,
                        property: 'transform',
                        keyframes: [],
                        enabled: true,
                        color: '#3b82f6',
                        type: 'position' as const
                      }
                    })
                  }))}
                  onLayersUpdate={(layers) => {
                    // Handle layer updates
                  }}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Right Sidebar - Properties */}
        {showProperties && selectedElement && (
          <div className="w-64 bg-gray-800 border-l border-gray-700 p-4">
            <h3 className="text-sm font-medium mb-4">Properties</h3>
            
            {(() => {
              const element = currentProject.elements.find(el => el.id === selectedElement)
              if (!element) return null

              return (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs text-gray-400 mb-1">Name</label>
                    <input
                      type="text"
                      value={element.name}
                      onChange={(e) => updateElement(element.id, { name: e.target.value })}
                      className="w-full px-2 py-1 bg-gray-700 border border-gray-600 rounded text-sm"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-xs text-gray-400 mb-1">X</label>
                      <input
                        type="number"
                        value={element.x}
                        onChange={(e) => updateElement(element.id, { x: parseFloat(e.target.value) })}
                        className="w-full px-2 py-1 bg-gray-700 border border-gray-600 rounded text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-gray-400 mb-1">Y</label>
                      <input
                        type="number"
                        value={element.y}
                        onChange={(e) => updateElement(element.id, { y: parseFloat(e.target.value) })}
                        className="w-full px-2 py-1 bg-gray-700 border border-gray-600 rounded text-sm"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-xs text-gray-400 mb-1">Width</label>
                      <input
                        type="number"
                        value={element.width}
                        onChange={(e) => updateElement(element.id, { width: parseFloat(e.target.value) })}
                        className="w-full px-2 py-1 bg-gray-700 border border-gray-600 rounded text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-gray-400 mb-1">Height</label>
                      <input
                        type="number"
                        value={element.height}
                        onChange={(e) => updateElement(element.id, { height: parseFloat(e.target.value) })}
                        className="w-full px-2 py-1 bg-gray-700 border border-gray-600 rounded text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs text-gray-400 mb-1">Rotation</label>
                    <input
                      type="range"
                      value={element.rotation}
                      onChange={(e) => updateElement(element.id, { rotation: parseFloat(e.target.value) })}
                      className="w-full"
                      min="0"
                      max="360"
                    />
                    <div className="text-xs text-gray-400 text-center">{element.rotation}°</div>
                  </div>

                  <div>
                    <label className="block text-xs text-gray-400 mb-1">Scale</label>
                    <input
                      type="range"
                      value={element.scale}
                      onChange={(e) => updateElement(element.id, { scale: parseFloat(e.target.value) })}
                      className="w-full"
                      min="0.1"
                      max="3"
                      step="0.1"
                    />
                    <div className="text-xs text-gray-400 text-center">{element.scale}x</div>
                  </div>

                  <div>
                    <label className="block text-xs text-gray-400 mb-1">Opacity</label>
                    <input
                      type="range"
                      value={element.opacity}
                      onChange={(e) => updateElement(element.id, { opacity: parseFloat(e.target.value) })}
                      className="w-full"
                      min="0"
                      max="1"
                      step="0.1"
                    />
                    <div className="text-xs text-gray-400 text-center">{Math.round(element.opacity * 100)}%</div>
                  </div>

                  {element.type === 'shape' && (
                    <div>
                      <label className="block text-xs text-gray-400 mb-1">Color</label>
                      <input
                        type="color"
                        value={element.color || '#3b82f6'}
                        onChange={(e) => updateElement(element.id, { color: e.target.value })}
                        className="w-full h-8 bg-gray-700 border border-gray-600 rounded"
                      />
                    </div>
                  )}

                  {element.type === 'text' && (
                    <div>
                      <label className="block text-xs text-gray-400 mb-1">Text</label>
                      <input
                        type="text"
                        value={element.content || ''}
                        onChange={(e) => updateElement(element.id, { content: e.target.value })}
                        className="w-full px-2 py-1 bg-gray-700 border border-gray-600 rounded text-sm"
                      />
                    </div>
                  )}
                </div>
              )
            })()}
          </div>
        )}
      </div>

      {/* Accessibility */}
      <div className="sr-only" role="status" aria-live="polite">
        {isPlaying ? 'Animation playing' : 'Animation paused'}
        {selectedElement && `Selected: ${currentProject.elements.find(el => el.id === selectedElement)?.name}`}
        {currentTime > 0 && `Current time: ${formatTime(currentTime)}`}
      </div>
    </div>
  )
}
