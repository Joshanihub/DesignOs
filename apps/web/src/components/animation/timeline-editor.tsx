'use client'

import React, { useState, useCallback, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useScreenReader } from '@/hooks/use-accessibility'
import { getEasing, EasingType } from '@/lib/animation/easing'
import { Play, Pause, Plus, Trash2, Settings, ZoomIn, ZoomOut, Maximize2, Layers } from 'lucide-react'

interface AnimationKeyframe {
  id: string
  time: number
  properties: Record<string, any>
  easing: EasingType
  label?: string
}

interface AnimationTrack {
  id: string
  name: string
  target: string
  property: string
  keyframes: AnimationKeyframe[]
  enabled: boolean
  color: string
  type: 'position' | 'rotation' | 'scale' | 'opacity' | 'color' | 'custom'
}

interface AnimationLayer {
  id: string
  name: string
  type: 'element' | 'group' | 'camera'
  tracks: AnimationTrack[]
  visible: boolean
  locked: boolean
  color: string
}

interface TimelineEditorProps {
  duration: number
  fps: number
  currentTime: number
  isPlaying: boolean
  onTimeChange: (time: number) => void
  onPlay: () => void
  onPause: () => void
  onKeyframeAdd: (trackId: string, time: number, properties: Record<string, any>) => void
  onKeyframeUpdate: (keyframeId: string, properties: Partial<AnimationKeyframe>) => void
  onKeyframeDelete: (keyframeId: string) => void
  layers: AnimationLayer[]
  onLayersUpdate: (layers: AnimationLayer[]) => void
  enableAudio?: boolean
  enableMarkers?: boolean
}

export default function TimelineEditor({
  duration,
  fps,
  currentTime,
  isPlaying,
  onTimeChange,
  onPlay,
  onPause,
  onKeyframeAdd,
  onKeyframeUpdate,
  onKeyframeDelete,
  layers,
  onLayersUpdate,
  enableAudio = false,
  enableMarkers = true
}: TimelineEditorProps) {
  const [selectedLayer, setSelectedLayer] = useState<string | null>(null)
  const [selectedTrack, setSelectedTrack] = useState<string | null>(null)
  const [selectedKeyframe, setSelectedKeyframe] = useState<string | null>(null)
  const [zoom, setZoom] = useState(1)
  const [isDragging, setIsDragging] = useState(false)
  const [dragType, setDragType] = useState<'playhead' | 'keyframe' | 'selection' | null>(null)
  const [selectionRange, setSelectionRange] = useState<{ start: number; end: number } | null>(null)
  const [showProperties, setShowProperties] = useState(false)
  const [markers, setMarkers] = useState<Array<{ id: string; time: number; label: string; color: string }>>([])
  
  const { announce } = useScreenReader()
  const timelineRef = useRef<HTMLDivElement>(null)
  const playheadRef = useRef<HTMLDivElement>(null)

  // Time conversion utilities
  const timeToPixels = useCallback((time: number) => (time / duration) * 800 * zoom, [duration, zoom])
  const pixelsToTime = useCallback((pixels: number) => (pixels / (800 * zoom)) * duration, [duration, zoom])

  // Handle playhead drag
  const handlePlayheadDrag = useCallback((e: React.MouseEvent) => {
    if (!timelineRef.current) return
    
    const rect = timelineRef.current.getBoundingClientRect()
    const x = e.clientX - rect.left
    const clampedX = Math.max(0, Math.min(x, 800 * zoom))
    const newTime = pixelsToTime(clampedX)
    
    onTimeChange(newTime)
    announce(`Time: ${newTime.toFixed(2)}s`)
  }, [onTimeChange, pixelsToTime, announce])

  // Handle keyframe drag
  const handleKeyframeDrag = useCallback((e: React.MouseEvent, keyframeId: string, trackId: string) => {
    if (!timelineRef.current) return
    
    const rect = timelineRef.current.getBoundingClientRect()
    const x = e.clientX - rect.left
    const clampedX = Math.max(0, Math.min(x, 800 * zoom))
    const newTime = pixelsToTime(clampedX)
    
    onKeyframeUpdate(keyframeId, { time: newTime })
    announce(`Keyframe moved to ${newTime.toFixed(2)}s`)
  }, [onKeyframeUpdate, pixelsToTime, announce])

  // Add keyframe
  const addKeyframe = useCallback((trackId: string, time: number) => {
    const track = layers.flatMap(l => l.tracks).find(t => t.id === trackId)
    if (!track) return

    const properties: Record<string, any> = {}
    switch (track.type) {
      case 'position':
        properties.x = Math.random() * 100
        properties.y = Math.random() * 100
        break
      case 'rotation':
        properties.rotation = Math.random() * 360
        break
      case 'scale':
        properties.scale = Math.random() * 2
        break
      case 'opacity':
        properties.opacity = Math.random()
        break
      case 'color':
        properties.color = `hsl(${Math.random() * 360}, 70%, 50%)`
        break
    }

    onKeyframeAdd(trackId, time, properties)
    announce('Keyframe added')
  }, [layers, onKeyframeAdd, announce])

  // Delete keyframe
  const deleteKeyframe = useCallback((keyframeId: string) => {
    onKeyframeDelete(keyframeId)
    setSelectedKeyframe(null)
    announce('Keyframe deleted')
  }, [onKeyframeDelete, announce])

  // Add layer
  const addLayer = useCallback(() => {
    const newLayer: AnimationLayer = {
      id: `layer-${Date.now()}`,
      name: `Layer ${layers.length + 1}`,
      type: 'element',
      tracks: [{
        id: `track-${Date.now()}`,
        name: 'Position',
        target: '',
        property: 'position',
        keyframes: [],
        enabled: true,
        color: '#3b82f6',
        type: 'position'
      }],
      visible: true,
      locked: false,
      color: `hsl(${Math.random() * 360}, 70%, 50%)`
    }

    onLayersUpdate([...layers, newLayer])
    announce('Layer added')
  }, [layers, onLayersUpdate, announce])

  // Delete layer
  const deleteLayer = useCallback((layerId: string) => {
    onLayersUpdate(layers.filter(l => l.id !== layerId))
    setSelectedLayer(null)
    announce('Layer deleted')
  }, [layers, onLayersUpdate, announce])

  // Add track
  const addTrack = useCallback((layerId: string, type: AnimationTrack['type']) => {
    const layer = layers.find(l => l.id === layerId)
    if (!layer) return

    const newTrack: AnimationTrack = {
      id: `track-${Date.now()}`,
      name: type.charAt(0).toUpperCase() + type.slice(1),
      target: '',
      property: type,
      keyframes: [],
      enabled: true,
      color: `hsl(${Math.random() * 360}, 70%, 50%)`,
      type
    }

    const updatedLayers = layers.map(l =>
      l.id === layerId
        ? { ...l, tracks: [...l.tracks, newTrack] }
        : l
    )

    onLayersUpdate(updatedLayers)
    announce('Track added')
  }, [layers, onLayersUpdate, announce])

  // Format time display
  const formatTime = useCallback((time: number) => {
    const frames = Math.floor(time * fps)
    const seconds = Math.floor(frames / fps)
    const remainingFrames = frames % fps
    const minutes = Math.floor(seconds / 60)
    const remainingSeconds = seconds % 60
    
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}:${remainingFrames.toString().padStart(2, '0')}`
  }, [fps])

  return (
    <div className="bg-[var(--dark)] text-[var(--text)] p-6 h-full flex flex-col border-t border-[var(--border)] select-none">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-6">
          <button
            onClick={isPlaying ? onPause : onPlay}
            className="w-12 h-12 bg-[var(--gold)] text-[var(--dark)] hover:bg-[var(--gold-light)] rounded-full flex items-center justify-center transition-all shadow-[0_0_15px_rgba(212,175,55,0.2)] hover:scale-105 active:scale-95"
            aria-label={isPlaying ? 'Pause' : 'Play'}
          >
            {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-1" />}
          </button>
          
          <div className="flex flex-col">
             <span className="text-[10px] uppercase font-black tracking-widest text-[var(--text-muted)] mb-0.5">Timecode</span>
             <div className="text-xl font-mono tabular-nums text-[var(--gold)]">
               {formatTime(currentTime)}
             </div>
          </div>
          
          <div className="h-10 w-px bg-[var(--border)] mx-2" />

          <div className="flex items-center space-x-3 bg-[var(--dark1)] p-1 rounded-xl border border-[var(--border)]">
            <button
              onClick={() => setZoom(Math.max(0.1, zoom - 0.1))}
              className="p-1.5 text-[var(--text-muted)] hover:text-[var(--gold)] transition-colors"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <span className="text-[10px] font-bold w-12 text-center">{Math.round(zoom * 100)}%</span>
            <button
              onClick={() => setZoom(Math.min(5, zoom + 0.1))}
              className="p-1.5 text-[var(--text-muted)] hover:text-[var(--gold)] transition-colors"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={addLayer}
            className="px-4 py-2 bg-[var(--dark1)] hover:bg-[var(--mid)] text-[var(--text)] border border-[var(--border)] rounded-xl text-xs font-bold transition-all flex items-center gap-2"
          >
            <Plus className="w-3.5 h-3.5" />
            New Layer
          </button>
          
          <button
            onClick={() => setShowProperties(!showProperties)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 border ${showProperties ? 'bg-[var(--gold)] text-[var(--dark)] border-[var(--gold)]' : 'bg-[var(--dark1)] text-[var(--text)] border-[var(--border)]'}`}
          >
            <Settings className="w-3.5 h-3.5" />
            Config
          </button>
        </div>
      </div>

      {/* Timeline Ruler */}
      <div className="relative h-8 bg-[var(--dark2)] border-b border-gray-700 mb-2">
        <div
          ref={timelineRef}
          className="relative h-full overflow-x-auto"
          style={{ width: `${800 * zoom}px` }}
        >
          {/* Time markers */}
          {Array.from({ length: Math.ceil(duration) + 1 }, (_, i) => (
            <div
              key={i}
              className="absolute top-0 h-full border-l border-gray-600"
              style={{ left: `${timeToPixels(i)}px` }}
            >
              <span className="text-xs text-[var(--text-muted)] absolute -top-5 -left-2">
                {i}s
              </span>
            </div>
          ))}
          
          {/* Frame markers */}
          {Array.from({ length: Math.floor(duration * fps) }, (_, i) => {
            const frameTime = i / fps
            if (frameTime % 1 === 0) return null
            return (
              <div
                key={`frame-${i}`}
                className="absolute top-6 h-2 border-l border-gray-700"
                style={{ left: `${timeToPixels(frameTime)}px` }}
              />
            )
          })}

          {/* Markers */}
          {enableMarkers && markers.map(marker => (
            <div
              key={marker.id}
              className="absolute top-0 h-full w-1"
              style={{ 
                left: `${timeToPixels(marker.time)}px`,
                backgroundColor: marker.color
              }}
            >
              <span className="text-xs absolute -top-5 -left-4" style={{ color: marker.color }}>
                {marker.label}
              </span>
            </div>
          ))}

          {/* Playhead */}
          <div
            ref={playheadRef}
            className="absolute top-0 h-full w-[2px] bg-[var(--gold)] cursor-ew-resize z-20"
            style={{ left: `${timeToPixels(currentTime)}px` }}
            onMouseDown={(e) => {
              setIsDragging(true)
              setDragType('playhead')
              e.preventDefault()
            }}
          >
            <div className="absolute -top-1 -left-[9px] w-5 h-5 bg-[var(--gold)] rounded-full border-2 border-[var(--dark)] shadow-lg" />
          </div>
        </div>
      </div>

      {/* Tracks */}
      <div className="flex-1 overflow-y-auto">
        {layers.map((layer, layerIndex) => (
          <div key={layer.id} className="mb-2">
            {/* Layer Header */}
            <div
              className={`flex items-center px-4 py-2 cursor-pointer transition-colors border-b border-[var(--border)]/10 ${
                selectedLayer === layer.id ? 'bg-[var(--dark1)]' : 'bg-transparent hover:bg-[var(--dark1)]/50'
              }`}
              onClick={() => setSelectedLayer(layer.id === selectedLayer ? null : layer.id)}
            >
              <div
                className="w-3 h-3 rounded-full mr-3 shadow-md"
                style={{ backgroundColor: layer.color }}
              />
              
              <span className="flex-1 text-sm">{layer.name}</span>
              
              <div className="flex items-center space-x-2">
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    onLayersUpdate(layers.map(l =>
                      l.id === layer.id ? { ...l, visible: !l.visible } : l
                    ))
                  }}
                  className="text-xs"
                >
                  {layer.visible ? '👁️' : '👁️‍🗨️'}
                </button>
                
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    onLayersUpdate(layers.map(l =>
                      l.id === layer.id ? { ...l, locked: !l.locked } : l
                    ))
                  }}
                  className="text-xs"
                >
                  {layer.locked ? '🔒' : '🔓'}
                </button>
                
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    deleteLayer(layer.id)
                  }}
                  className="text-xs text-red-400"
                >
                  🗑️
                </button>
              </div>
            </div>

            {/* Layer Tracks */}
            {selectedLayer === layer.id && (
              <div className="bg-[var(--dark2)]">
                {layer.tracks.map(track => (
                  <div key={track.id} className="flex items-center h-8 border-t border-gray-700">
                    {/* Track Header */}
                    <div
                      className={`w-32 px-2 text-xs flex items-center justify-between cursor-pointer ${
                        selectedTrack === track.id ? 'bg-gray-700' : ''
                      }`}
                      onClick={() => setSelectedTrack(track.id === selectedTrack ? null : track.id)}
                    >
                      <span>{track.name}</span>
                      <div className="flex items-center space-x-1">
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            onLayersUpdate(layers.map(l =>
                              l.id === layer.id
                                ? {
                                    ...l,
                                    tracks: l.tracks.map(t =>
                                      t.id === track.id ? { ...t, enabled: !t.enabled } : t
                                    )
                                  }
                                : l
                            ))
                          }}
                          className="text-xs"
                        >
                          {track.enabled ? '👁️' : '👁️‍🗨️'}
                        </button>
                        
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            addTrack(layer.id, track.type)
                          }}
                          className="text-xs"
                        >
                          ➕
                        </button>
                      </div>
                    </div>

                    {/* Track Timeline */}
                    <div
                      className="flex-1 relative h-full"
                      style={{ width: `${800 * zoom}px` }}
                    >
                      {/* Keyframes */}
                      {track.keyframes.map(keyframe => (
                        <div
                          key={keyframe.id}
                          className={`absolute top-1 w-6 h-6 rounded-full cursor-pointer z-5 ${
                            selectedKeyframe === keyframe.id ? 'ring-2 ring-white' : ''
                          }`}
                          style={{
                            left: `${timeToPixels(keyframe.time) - 12}px`,
                            backgroundColor: track.color
                          }}
                          onClick={(e) => {
                            e.stopPropagation()
                            setSelectedKeyframe(keyframe.id === selectedKeyframe ? null : keyframe.id)
                          }}
                          onMouseDown={(e) => {
                            setIsDragging(true)
                            setDragType('keyframe')
                            e.preventDefault()
                          }}
                        >
                          {keyframe.label && (
                            <span className="text-xs absolute -top-5 left-0 whitespace-nowrap">
                              {keyframe.label}
                            </span>
                          )}
                        </div>
                      ))}

                      {/* Add keyframe button */}
                      <button
                        className="absolute top-1 w-6 h-6 rounded-full bg-gray-600 hover:bg-gray-500 text-xs flex items-center justify-center"
                        style={{ left: `${timeToPixels(currentTime) - 12}px` }}
                        onClick={() => addKeyframe(track.id, currentTime)}
                      >
                        +
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Properties Panel */}
      <AnimatePresence>
        {showProperties && selectedKeyframe && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="border-t border-gray-700 p-4 mt-4"
          >
            <h3 className="text-sm font-medium mb-3">Keyframe Properties</h3>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-[var(--text-muted)] mb-1">Time</label>
                <input
                  type="number"
                  value={(() => {
                    const keyframe = layers.flatMap(l => l.tracks.flatMap(t => t.keyframes))
                      .find(k => k.id === selectedKeyframe)
                    return keyframe?.time || 0
                  })()}
                  onChange={(e) => onKeyframeUpdate(selectedKeyframe, { time: parseFloat(e.target.value) })}
                  className="w-full px-2 py-1 bg-[var(--dark2)] border border-gray-700 rounded text-sm"
                  step="0.01"
                  min="0"
                  max={duration}
                />
              </div>
              
              <div>
                <label className="block text-xs text-[var(--text-muted)] mb-1">Easing</label>
                <select
                  value={(() => {
                    const keyframe = layers.flatMap(l => l.tracks.flatMap(t => t.keyframes))
                      .find(k => k.id === selectedKeyframe)
                    return keyframe?.easing || 'linear'
                  })()}
                  onChange={(e) => onKeyframeUpdate(selectedKeyframe, { easing: e.target.value as any })}
                  className="w-full px-2 py-1 bg-[var(--dark2)] border border-gray-700 rounded text-sm"
                >
                  <option value="linear">Linear</option>
                  <option value="ease-in">Ease In</option>
                  <option value="ease-out">Ease Out</option>
                  <option value="ease-in-out">Ease In Out</option>
                  <option value="custom">Custom</option>
                </select>
              </div>
              
              <div>
                <label className="block text-xs text-[var(--text-muted)] mb-1">Label</label>
                <input
                  type="text"
                  value={(() => {
                    const keyframe = layers.flatMap(l => l.tracks.flatMap(t => t.keyframes))
                      .find(k => k.id === selectedKeyframe)
                    return keyframe?.label || ''
                  })()}
                  onChange={(e) => onKeyframeUpdate(selectedKeyframe, { label: e.target.value })}
                  className="w-full px-2 py-1 bg-[var(--dark2)] border border-gray-700 rounded text-sm"
                  placeholder="Keyframe label"
                />
              </div>
              
              <div className="flex items-end">
                <button
                  onClick={() => deleteKeyframe(selectedKeyframe)}
                  className="px-3 py-1 bg-red-600 hover:bg-red-700 rounded text-sm"
                >
                  Delete
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Global mouse handlers */}
      {isDragging && (
        <div
          className="fixed inset-0 z-50"
          onMouseMove={(e) => {
            if (dragType === 'playhead') {
              handlePlayheadDrag(e)
            }
          }}
          onMouseUp={() => {
            setIsDragging(false)
            setDragType(null)
          }}
        />
      )}

      {/* Accessibility */}
      <div className="sr-only" role="status" aria-live="polite">
        Current time: {formatTime(currentTime)}
        {isPlaying ? 'Playing' : 'Paused'}
        {selectedLayer && `Selected layer: ${layers.find(l => l.id === selectedLayer)?.name}`}
        {selectedKeyframe && 'Keyframe selected'}
      </div>
    </div>
  )
}

