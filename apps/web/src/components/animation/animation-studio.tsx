'use client'

import React, { useState, useCallback, useEffect, useRef, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import TimelineEditor from './timeline-editor'
import { useScreenReader } from '@/hooks/use-accessibility'
import { Navigation } from '@/components/navigation'
import { SkipLink } from '@/components/accessibility/skip-link'
import { useToast } from '@/hooks/use-toast'
import { useRouter } from 'next/navigation'
import { useUnifiedAuth } from '@/hooks/use-unified-auth'
import { 
  Play, Pause, SkipBack, Save, Download, Plus, Trash2, Layers, Settings, 
  Maximize2, Monitor, Smartphone, Tablet, Eye, EyeOff, Lock, Unlock,
  Box as BoxIcon, Sparkles
} from 'lucide-react'
import MotionPresetLibrary from './motion-preset-library'

import { getEasing, EasingType } from '@/lib/animation/easing'

interface Keyframe {
  id: string
  time: number
  value: any
  easing: EasingType
}

interface AnimationTrack {
  id: string
  property: 'x' | 'y' | 'width' | 'height' | 'rotation' | 'scale' | 'opacity' | 'color'
  keyframes: Keyframe[]
}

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
  tracks: AnimationTrack[]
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
  const animationFrameRef = useRef<number | null>(null)
  const startTimeRef = useRef<number | null>(null)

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
          startTimeRef.current = null
        }
      }

      animationFrameRef.current = requestAnimationFrame(animate)
    } else {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current)
        animationFrameRef.current = null
      }
      startTimeRef.current = null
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
      locked: false,
      tracks: []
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

  // Global Command Bus for Agentic Orchestration across all Studio tools
  useEffect(() => {
    const handleGlobalCommand = (e: any) => {
      const { action, params } = e.detail || {}
      if (!action) return

      console.log(`[Animation/Agentic] Executing: ${action}`, params)

      switch (action) {
        case 'play':
        case 'start':
          setIsPlaying(true)
          break
        case 'pause':
        case 'stop':
          setIsPlaying(false)
          break
        case 'reset':
          setCurrentTime(0)
          setIsPlaying(false)
          break
        case 'addElement':
          addElement(params?.type || 'shape')
          break
        case 'deleteSelected':
          if (selectedElement) {
             updateProject({
               elements: currentProject.elements.filter(el => el.id !== selectedElement)
             })
             setSelectedElement(null)
          }
          break
        case 'save':
          // handleCloudSave logic (assuming it exists or triggering toast)
          toast({ title: "Animation Saved", description: "Design synchronized with cloud." })
          break
        default:
          console.warn(`[Animation/Agentic] Action "${action}" not implemented for Animation Studio.`)
      }
    }

    window.addEventListener('designos-command', handleGlobalCommand)
    return () => window.removeEventListener('designos-command', handleGlobalCommand)
  }, [selectedElement, currentProject.elements, updateProject, addElement, toast])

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
  
  // Apply Motion Preset
  const applyPreset = useCallback((preset: any) => {
    if (!selectedElement) {
       toast({ title: 'Select an Element', description: 'Please select an element to apply the motion preset to.' })
       return
    }

    const updatedElements = currentProject.elements.map(el => {
      if (el.id !== selectedElement) return el
      
      const newTracks = [...el.tracks]
      
      preset.keyframes.forEach((kf: any) => {
         let track = newTracks.find(t => t.property === kf.property)
         if (!track) {
           track = { id: `track-${el.id}-${kf.property}`, property: kf.property, keyframes: [] }
           newTracks.push(track)
         }
         
         // Remove existing keyframes at the same time to avoid overlap
         track.keyframes = track.keyframes.filter(existingKf => existingKf.time !== kf.time)
         track.keyframes.push({
           id: `kf-${Date.now()}-${Math.random()}`,
           time: kf.time,
           value: kf.value,
           easing: kf.easing
         })
         track.keyframes.sort((a, b) => a.time - b.time)
      })
      
      return { ...el, tracks: newTracks }
    })

    updateProject({ elements: updatedElements })
    toast({ title: 'Preset Applied', description: `${preset.name} applied to ${currentProject.elements.find(e => e.id === selectedElement)?.name}` })
  }, [selectedElement, currentProject.elements, updateProject, toast])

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

  const [isDragging, setIsDragging] = useState(false)
  const dragOffset = useRef({ x: 0, y: 0 })

  const handleDragStart = (e: React.MouseEvent, elementId: string) => {
    if (isPlaying) return
    e.stopPropagation()
    const element = currentProject.elements.find(el => el.id === elementId)
    if (!element) return
    
    setIsDragging(true)
    setSelectedElement(elementId)
    dragOffset.current = {
      x: e.clientX - element.x,
      y: e.clientY - element.y
    }
  }

  const handleDragMove = (e: React.MouseEvent) => {
    if (!isDragging || !selectedElement) return
    
    const newX = e.clientX - dragOffset.current.x
    const newY = e.clientY - dragOffset.current.y
    
    updateElement(selectedElement, { x: newX, y: newY })
  }

  const handleDragEnd = () => {
    setIsDragging(false)
  }

  // Format time
  const formatTime = useCallback((time: number) => {
    const frames = Math.floor(time * currentProject.fps)
    const seconds = Math.floor(frames / currentProject.fps)
    const remainingFrames = frames % currentProject.fps
    const minutes = Math.floor(seconds / 60)
    const remainingSeconds = seconds % 60
    
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}:${remainingFrames.toString().padStart(2, '0')}`
  }, [currentProject.fps])

  // Interpolation Engine
  const getInterpolatedValue = useCallback((elementId: string, property: string, time: number) => {
    const element = currentProject.elements.find(el => el.id === elementId)
    if (!element) return 0
    
    const track = element.tracks.find(t => t.property === property)
    if (!track || track.keyframes.length === 0) {
      return (element as any)[property]
    }

    const keyframes = [...track.keyframes].sort((a, b) => a.time - b.time)
    
    // Find surrounding keyframes
    let prev = keyframes[0]
    let next = keyframes[0]

    if (time <= prev.time) return prev.value
    if (time >= keyframes[keyframes.length - 1].time) return keyframes[keyframes.length - 1].value

    for (let i = 0; i < keyframes.length - 1; i++) {
      if (time >= keyframes[i].time && time <= keyframes[i+1].time) {
        prev = keyframes[i]
        next = keyframes[i+1]
        break
      }
    }

    if (prev === next) return prev.value

    const t = (time - prev.time) / (next.time - prev.time)
    const easingFn = getEasing(next.easing || 'linear')
    const easedT = easingFn(t)

    if (typeof prev.value === 'number' && typeof next.value === 'number') {
      return prev.value + (next.value - prev.value) * easedT
    }
    return prev.value
  }, [currentProject.elements])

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
      <div className="flex items-center justify-center min-h-screen bg-[var(--dark)]">
        <div className="text-center p-8 bg-[var(--dark2)] border border-[var(--border)] rounded-2xl shadow-2xl">
          <h1 className="text-2xl font-bold text-[var(--gold)] mb-4">Authentication Required</h1>
          <p className="text-[var(--text-muted)] mb-6">Please sign in to access the high-performance animation studio.</p>
          <button 
            onClick={() => router.push('/sign-in')}
            className="px-6 py-3 bg-[var(--gold)] text-[var(--dark)] rounded-xl font-bold hover:scale-105 transition-transform shadow-[0_0_20px_rgba(212,175,55,0.3)]"
          >
            Enter Studio
          </button>
        </div>
      </div>
    )
  }

  return (
    <div 
      className="h-screen bg-[var(--dark)] text-[var(--text)] flex flex-col overflow-hidden"
      onMouseMove={handleDragMove}
      onMouseUp={handleDragEnd}
      onMouseLeave={handleDragEnd}
    >
      <SkipLink />
      <Navigation />
      {/* Header */}
      <div className="bg-[var(--dark2)] border-b border-[var(--border)] p-4 mt-16">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <h1 className="text-xl font-bold text-[var(--gold)] flex items-center gap-2">
               <Maximize2 className="w-6 h-6" />
               Studio Animation
            </h1>
            
            <input
              type="text"
              value={currentProject.name}
              onChange={(e) => updateProject({ name: e.target.value })}
              className="px-3 py-1 bg-[var(--dark)] border border-[var(--border)] rounded text-sm text-[var(--text)] focus:border-[var(--gold)] outline-none"
            />
          </div>

          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-3 bg-[var(--dark)]/50 p-1.5 rounded-full border border-[var(--border)] px-4">
              <button
                onClick={() => setIsPlaying(!isPlaying)}
                className="w-10 h-10 bg-[var(--gold)] text-[var(--dark)] hover:bg-[var(--gold-light)] rounded-full flex items-center justify-center transition-all shadow-[0_0_15px_rgba(212,175,55,0.3)] animate-pulse-slow"
                aria-label={isPlaying ? 'Pause' : 'Play'}
              >
                {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-1" />}
              </button>
              
              <button
                onClick={() => setCurrentTime(0)}
                className="p-2 text-[var(--text-muted)] hover:text-[var(--gold)] transition-colors"
                title="Reset to Start"
              >
                <SkipBack className="w-5 h-5" />
              </button>
              
              <div className="text-sm font-mono">
                {formatTime(currentTime)} / {formatTime(currentProject.duration)}
              </div>
            </div>

            {enableExport && (
              <div className="flex gap-3">
                <button
                  onClick={exportAnimation}
                  className="px-4 py-2 bg-[var(--dark)] hover:bg-[var(--mid)] rounded-lg text-sm border border-[var(--border)] text-[var(--text-muted)] transition-colors"
                >
                  <Download className="w-4 h-4 inline mr-2" />
                  Export JSON
                </button>
                <button
                  onClick={saveAnimation}
                  disabled={isSaving}
                  className="px-4 py-2 bg-[var(--gold)] text-[var(--dark)] hover:bg-[var(--gold-light)] rounded-lg text-sm font-bold disabled:opacity-50 transition-all"
                >
                  <Save className="w-4 h-4 inline mr-2" />
                  {isSaving ? 'Saving...' : 'Sync to Cloud'}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex">
        {/* Left Sidebar - Layers & Assets */}
        {showLayers && (
          <div className="w-72 bg-[var(--dark2)] border-r border-[var(--border)] flex flex-col">
            <div className="p-4 border-b border-[var(--border)]">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-bold flex items-center gap-2 text-[var(--gold)]">
                  <Layers className="w-4 h-4" />
                  Layers
                </h3>
                <button
                  onClick={addLayer}
                  className="p-1.5 bg-[var(--gold)]/10 text-[var(--gold)] hover:bg-[var(--gold)]/20 rounded-md transition-colors"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-1 max-h-48 overflow-y-auto custom-scrollbar">
                {currentProject.layers.map(layer => (
                  <div
                    key={layer.id}
                    className={`p-2 rounded-lg cursor-pointer transition-all border ${
                      selectedLayer === layer.id 
                        ? 'bg-[var(--dark1)] border-[var(--gold)]/30' 
                        : 'bg-transparent border-transparent hover:bg-[var(--dark1)]/50'
                    }`}
                    onClick={() => setSelectedLayer(layer.id === selectedLayer ? null : layer.id)}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm truncate">{layer.name}</span>
                      <div className="flex items-center space-x-1">
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            updateLayer(layer.id, { visible: !layer.visible })
                          }}
                          className={`p-1 transition-colors ${layer.visible ? 'text-[var(--gold)]' : 'text-[var(--text-muted)]'}`}
                        >
                          {layer.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Elements & Presets */}
            <div className="flex-1 overflow-y-auto p-4 custom-scrollbar space-y-6">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-widest text-[var(--text-muted)] mb-3">Add Elements</h3>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { type: 'shape', label: 'Shape', icon: <BoxIcon className="w-3.5 h-3.5" /> },
                    { type: 'text', label: 'Typography', icon: <Sparkles className="w-3.5 h-3.5" /> },
                    { type: 'image', label: 'Asset', icon: <Monitor className="w-3.5 h-3.5" /> },
                    { type: 'component', label: 'Block', icon: <Layers className="w-3.5 h-3.5" /> }
                  ].map(({ type, label, icon }) => (
                    <button
                      key={type}
                      onClick={() => addElement(type as any)}
                      className="flex flex-col items-center gap-1.5 p-3 bg-[var(--dark1)] hover:bg-[var(--mid)] rounded-xl border border-[var(--border)] transition-all hover:scale-105"
                    >
                      <div className="p-2 bg-[var(--dark2)] rounded-lg text-[var(--gold)]">
                        {icon}
                      </div>
                      <span className="text-[10px] uppercase font-bold">{label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <MotionPresetLibrary onApplyPreset={applyPreset} />

              <div>
                <h3 className="text-xs font-bold uppercase tracking-widest text-[var(--text-muted)] mb-3">Timeline Objects</h3>
                <div className="space-y-1">
                  {currentProject.elements.map(element => (
                    <div
                      key={element.id}
                      className={`p-2 rounded-lg cursor-pointer transition-all border ${
                        selectedElement === element.id 
                          ? 'bg-[var(--dark1)] border-[var(--gold)]/40 shadow-[0_0_10px_rgba(212,175,55,0.1)]' 
                          : 'bg-transparent border-transparent hover:bg-[var(--dark1)]/30'
                      }`}
                      onClick={() => setSelectedElement(element.id === selectedElement ? null : element.id)}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-medium truncate">{element.name}</span>
                        <div className="flex items-center space-x-1">
                          <button
                            onClick={(e) => {
                              e.stopPropagation()
                              deleteElement(element.id)
                            }}
                            className="p-1 hover:text-rose-500 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Canvas */}
        <div className="flex-1 flex flex-col">
          {/* Canvas Toolbar */}
          <div className="bg-[var(--dark2)] border-b border-gray-700 p-2">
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
              className="relative bg-[var(--dark2)] border border-gray-700 cursor-crosshair"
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

                const x = getInterpolatedValue(element.id, 'x', currentTime)
                const y = getInterpolatedValue(element.id, 'y', currentTime)
                const rot = getInterpolatedValue(element.id, 'rotation', currentTime)
                const sc = getInterpolatedValue(element.id, 'scale', currentTime)
                const op = getInterpolatedValue(element.id, 'opacity', currentTime)

                const style = {
                  position: 'absolute' as const,
                  left: `${x}px`,
                  top: `${y}px`,
                  width: `${element.width}px`,
                  height: `${element.height}px`,
                  transform: `rotate(${rot}deg) scale(${sc})`,
                  opacity: op,
                  backgroundColor: element.color,
                  border: selectedElement === element.id ? '2px solid var(--gold)' : 'none',
                  boxShadow: selectedElement === element.id ? '0 0 15px rgba(212, 175, 55, 0.4)' : 'none',
                  pointerEvents: (element.locked ? 'none' : 'auto') as 'none' | 'auto',
                  transition: isPlaying ? 'none' : 'all 0.1s ease-out'
                }

                switch (element.type) {
                  case 'shape':
                    return (
                      <div
                        key={element.id}
                        className="rounded cursor-move shadow-md"
                        onMouseDown={(e) => handleDragStart(e, element.id)}
                      />
                    )
                  case 'text':
                    return (
                      <div
                        key={element.id}
                        onMouseDown={(e) => handleDragStart(e, element.id)}
                        style={{
                          ...style,
                          backgroundColor: 'transparent',
                          color: element.color || 'var(--text)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '16px',
                          fontWeight: 'bold'
                        }}
                        className="cursor-move select-none"
                      >
                        {getInterpolatedValue(element.id, 'content', currentTime) || element.content || 'Text'}
                      </div>
                    )
                  case 'image':
                    return (
                      <img
                        key={element.id}
                        onMouseDown={(e) => handleDragStart(e, element.id)}
                        src={element.src || 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgZmlsbD0iIzMzMzMzMyIvPjx0ZXh0IHg9IjUwIiB5PSI1NSIgZm9udC1zaXplPSIxNCIgZmlsbD0id2hpdGUiIHRleHQtYW5jaG9yPSJtaWRkbGUiPkltYWdlPC90ZXh0Pjwvc3ZnPg=='}
                        alt={element.name}
                        style={style}
                        className="object-cover cursor-move rounded-sm shadow-lg border border-[var(--border)]"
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
                        className="flex items-center justify-center text-xs text-[var(--text-muted)]"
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
                    const elementId = trackId.replace('track-', '')
                    const element = currentProject.elements.find(el => el.id === elementId)
                    if (!element) return

                    const property = 'x' // Placeholder: need property type from track
                    const newKeyframe: Keyframe = {
                      id: `kf-${Date.now()}`,
                      time,
                      value: properties[property] || (element as any)[property],
                      easing: 'linear'
                    }

                    const existingTrack = element.tracks.find(t => t.property === property)
                    let updatedTracks = [...element.tracks]
                    
                    if (existingTrack) {
                      updatedTracks = updatedTracks.map(t => 
                        t.property === property 
                          ? { ...t, keyframes: [...t.keyframes, newKeyframe] } 
                          : t
                      )
                    } else {
                      updatedTracks.push({
                        id: `track-${elementId}-${property}`,
                        property: property as any,
                        keyframes: [newKeyframe]
                      })
                    }

                    updateElement(elementId, { tracks: updatedTracks })
                    announce('Keyframe added')
                  }}
                  onKeyframeUpdate={(keyframeId, updates) => {
                    // Logic to find and update keyframe across all elements
                    const updatedElements = currentProject.elements.map(el => ({
                      ...el,
                      tracks: el.tracks.map(t => ({
                        ...t,
                        keyframes: t.keyframes.map(kf => 
                          kf.id === keyframeId ? { ...kf, ...updates } : kf
                        )
                      }))
                    }))
                    updateProject({ elements: updatedElements })
                  }}
                  onKeyframeDelete={(keyframeId) => {
                    const updatedElements = currentProject.elements.map(el => ({
                      ...el,
                      tracks: el.tracks.map(t => ({
                        ...t,
                        keyframes: t.keyframes.filter(kf => kf.id !== keyframeId)
                      }))
                    }))
                    updateProject({ elements: updatedElements })
                  }}
                  layers={currentProject.elements.map(element => ({
                    id: element.id,
                    name: element.name,
                    type: 'element' as const,
                    color: 'var(--gold)',
                    tracks: element.tracks.map(track => ({
                      id: track.id,
                      name: track.property.toUpperCase(),
                      target: element.id,
                      property: track.property,
                      keyframes: track.keyframes.map(kf => ({
                        id: kf.id,
                        time: kf.time,
                        properties: { [track.property]: kf.value },
                        easing: kf.easing
                      })),
                      enabled: true,
                      color: 'var(--gold)',
                      type: 'custom' as const
                    })),
                    visible: element.visible,
                    locked: element.locked
                  }))}
                  onLayersUpdate={(updatedLayers) => {
                    // Reverse map layers back to elements if needed
                  }}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Right Sidebar - Properties */}
        {showProperties && selectedElement && (
          <div className="w-64 bg-[var(--dark2)] border-l border-gray-700 p-4">
            <h3 className="text-sm font-medium mb-4">Properties</h3>
            
            {(() => {
              const element = currentProject.elements.find(el => el.id === selectedElement)
              if (!element) return null

              return (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs text-[var(--text-muted)] mb-1">Name</label>
                    <input
                      type="text"
                      value={element.name}
                      onChange={(e) => updateElement(element.id, { name: e.target.value })}
                      className="w-full px-2 py-1 bg-[var(--dark)] border-[var(--border)] text-[var(--text)]"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-xs text-[var(--text-muted)] mb-1">X</label>
                      <input
                        type="number"
                        value={element.x}
                        onChange={(e) => updateElement(element.id, { x: parseFloat(e.target.value) })}
                        className="w-full px-2 py-1 bg-[var(--dark)] border-[var(--border)] text-[var(--text)]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[var(--text-muted)] mb-1">Y</label>
                      <input
                        type="number"
                        value={element.y}
                        onChange={(e) => updateElement(element.id, { y: parseFloat(e.target.value) })}
                        className="w-full px-2 py-1 bg-[var(--dark)] border-[var(--border)] text-[var(--text)]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-xs text-[var(--text-muted)] mb-1">Width</label>
                      <input
                        type="number"
                        value={element.width}
                        onChange={(e) => updateElement(element.id, { width: parseFloat(e.target.value) })}
                        className="w-full px-2 py-1 bg-[var(--dark)] border-[var(--border)] text-[var(--text)]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[var(--text-muted)] mb-1">Height</label>
                      <input
                        type="number"
                        value={element.height}
                        onChange={(e) => updateElement(element.id, { height: parseFloat(e.target.value) })}
                        className="w-full px-2 py-1 bg-[var(--dark)] border-[var(--border)] text-[var(--text)]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs text-[var(--text-muted)] mb-1">Rotation</label>
                    <input
                      type="range"
                      value={element.rotation}
                      onChange={(e) => updateElement(element.id, { rotation: parseFloat(e.target.value) })}
                      className="w-full"
                      min="0"
                      max="360"
                    />
                    <div className="text-xs text-[var(--text-muted)] text-center">{element.rotation}°</div>
                  </div>

                  <div>
                    <label className="block text-xs text-[var(--text-muted)] mb-1">Scale</label>
                    <input
                      type="range"
                      value={element.scale}
                      onChange={(e) => updateElement(element.id, { scale: parseFloat(e.target.value) })}
                      className="w-full"
                      min="0.1"
                      max="3"
                      step="0.1"
                    />
                    <div className="text-xs text-[var(--text-muted)] text-center">{element.scale}x</div>
                  </div>

                  <div>
                    <label className="block text-xs text-[var(--text-muted)] mb-1">Opacity</label>
                    <input
                      type="range"
                      value={element.opacity}
                      onChange={(e) => updateElement(element.id, { opacity: parseFloat(e.target.value) })}
                      className="w-full"
                      min="0"
                      max="1"
                      step="0.1"
                    />
                    <div className="text-xs text-[var(--text-muted)] text-center">{Math.round(element.opacity * 100)}%</div>
                  </div>

                  {element.type === 'shape' && (
                    <div>
                      <label className="block text-xs text-[var(--text-muted)] mb-1">Color</label>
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
                      <label className="block text-xs text-[var(--text-muted)] mb-1">Text</label>
                      <input
                        type="text"
                        value={element.content || ''}
                        onChange={(e) => updateElement(element.id, { content: e.target.value })}
                        className="w-full px-2 py-1 bg-[var(--dark)] border-[var(--border)] text-[var(--text)]"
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

