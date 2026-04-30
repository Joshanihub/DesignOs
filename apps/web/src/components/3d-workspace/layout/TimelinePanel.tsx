'use client'

import React, { useEffect, useRef } from 'react'
import { useWorkspaceStore } from '../store/workspace-store'
import { Play, Pause, SkipBack, SkipForward, ChevronLeft, ChevronRight } from 'lucide-react'

export function TimelinePanel() {
  const isPlaying = useWorkspaceStore(s => s.isPlaying)
  const currentFrame = useWorkspaceStore(s => s.currentFrame)
  const startFrame = useWorkspaceStore(s => s.startFrame)
  const endFrame = useWorkspaceStore(s => s.endFrame)
  const fps = useWorkspaceStore(s => s.fps)
  const setTimelineState = useWorkspaceStore(s => s.setTimelineState)
  const activeObjectId = useWorkspaceStore(s => s.activeObjectId)
  const objects = useWorkspaceStore(s => s.objects)

  // ─── Playback Engine ───
  const lastTimeRef = useRef(0)
  const frameAccumulator = useRef(0)
  const requestRef = useRef<number | null>(null)

  const animate = (time: number) => {
    if (lastTimeRef.current !== undefined) {
      const deltaTime = (time - lastTimeRef.current) / 1000 // in seconds
      frameAccumulator.current += deltaTime * fps

      if (frameAccumulator.current >= 1) {
        const framesToAdvance = Math.floor(frameAccumulator.current)
        frameAccumulator.current -= framesToAdvance

        setTimelineState({
          currentFrame: (useWorkspaceStore.getState().currentFrame + framesToAdvance) > endFrame 
            ? startFrame 
            : useWorkspaceStore.getState().currentFrame + framesToAdvance
        })
      }
    }
    lastTimeRef.current = time
    requestRef.current = requestAnimationFrame(animate)
  }

  useEffect(() => {
    if (isPlaying) {
      lastTimeRef.current = performance.now()
      requestRef.current = requestAnimationFrame(animate)
    } else {
      if (requestRef.current) cancelAnimationFrame(requestRef.current)
    }
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current)
    }
  }, [isPlaying, fps, endFrame, startFrame])

  // ─── Visual Keyframes ───
  const activeObj = objects.find(o => o.id === activeObjectId)
  const allKeyframes = new Set<number>()
  if (activeObj?.animationTracks) {
    activeObj.animationTracks.forEach(track => {
      track.keyframes.forEach(k => allKeyframes.add(k.frame))
    })
  }
  const keyframesArray = Array.from(allKeyframes)

  return (
    <div className="blender-timeline">
      {/* Transport controls */}
      <div className="blender-timeline-transport">
        <button className="blender-timeline-btn" onClick={() => setTimelineState({ currentFrame: startFrame })} title="Jump to Start">
          <SkipBack className="w-3 h-3" />
        </button>
        <button className="blender-timeline-btn" onClick={() => setTimelineState({ currentFrame: Math.max(startFrame, currentFrame - 1) })} title="Previous Frame">
          <ChevronLeft className="w-3 h-3" />
        </button>
        <button className="blender-timeline-btn play-btn" onClick={() => setTimelineState({ isPlaying: !isPlaying })} title={isPlaying ? 'Pause' : 'Play (Space)'}>
          {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
        </button>
        <button className="blender-timeline-btn" onClick={() => setTimelineState({ currentFrame: Math.min(endFrame, currentFrame + 1) })} title="Next Frame">
          <ChevronRight className="w-3 h-3" />
        </button>
        <button className="blender-timeline-btn" onClick={() => setTimelineState({ currentFrame: endFrame })} title="Jump to End">
          <SkipForward className="w-3 h-3" />
        </button>

        <div className="blender-separator" />

        <div className="blender-timeline-frame-input">
          <input
            type="number"
            value={currentFrame}
            onChange={e => setTimelineState({ currentFrame: parseInt(e.target.value) || 1 })}
            className="blender-input-num"
            style={{ width: 56 }}
          />
        </div>

        <div className="blender-separator" />

        <span className="blender-timeline-label">Start</span>
        <input type="number" value={startFrame} onChange={e => setTimelineState({ startFrame: parseInt(e.target.value) || 1 })} className="blender-input-num" style={{ width: 48 }} />
        <span className="blender-timeline-label">End</span>
        <input type="number" value={endFrame} onChange={e => setTimelineState({ endFrame: parseInt(e.target.value) || 250 })} className="blender-input-num" style={{ width: 48 }} />
        <span className="blender-timeline-label">FPS</span>
        <input type="number" value={fps} onChange={e => setTimelineState({ fps: parseInt(e.target.value) || 24 })} className="blender-input-num" style={{ width: 40 }} />
      </div>

      {/* Timeline ruler / tracks */}
      <div className="blender-timeline-ruler">
        <div className="blender-timeline-track">
          {/* Frame numbers */}
          <div className="blender-timeline-numbers">
            {Array.from({ length: Math.min(50, endFrame - startFrame + 1) }, (_, i) => {
              const frame = startFrame + i * Math.ceil((endFrame - startFrame) / 50)
              return (
                <span
                  key={i}
                  className="blender-timeline-frame-marker"
                  style={{ left: `${((frame - startFrame) / (endFrame - startFrame)) * 100}%` }}
                  onClick={() => setTimelineState({ currentFrame: frame })}
                >
                  {frame % 10 === 0 ? frame : ''}
                </span>
              )
            })}
          </div>

          {/* Keyframes */}
          {keyframesArray.map(frame => {
            if (frame < startFrame || frame > endFrame) return null
            return (
              <div
                key={`kf-${frame}`}
                className="blender-timeline-keyframe"
                style={{ left: `${((frame - startFrame) / (endFrame - startFrame)) * 100}%` }}
                onClick={() => setTimelineState({ currentFrame: frame })}
                title={`Keyframe at ${frame}`}
              >
                <div className="blender-diamond" />
              </div>
            )
          })}

          {/* Playhead */}
          <div
            className="blender-timeline-playhead"
            style={{ left: `${((currentFrame - startFrame) / (endFrame - startFrame)) * 100}%` }}
          />
        </div>
      </div>
    </div>
  )
}
