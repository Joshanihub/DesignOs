"use client"

import { useState, useCallback, useRef, useEffect } from 'react'
import { gsap } from 'gsap'

// Types for animation timeline
export type AnimationType = 'entrance' | 'hover' | 'scroll' | 'loop' | 'manual'

export interface AnimationKeyframe {
  id: string
  time: number
  duration: number
  easing: string
  properties: AnimationProperties
  target: string
  type: AnimationType
  label?: string
}

export interface AnimationProperties {
  x?: number
  y?: number
  scale?: number
  rotation?: number
  opacity?: number
  skewX?: number
  skewY?: number
  transformOrigin?: string
  filter?: string
  color?: string
  backgroundColor?: string
  borderColor?: string
  boxShadow?: string
  borderRadius?: string
  width?: string
  height?: string
  custom?: Record<string, any>
}

export interface AnimationTrack {
  id: string
  targetId: string
  targetName: string
  keyframes: AnimationKeyframe[]
  color: string
  muted: boolean
  solo: boolean
  locked: boolean
}

export interface AnimationTimeline {
  id: string
  name: string
  duration: number
  tracks: AnimationTrack[]
  settings: TimelineSettings
  createdat: number
  updatedat: number
}

export interface TimelineSettings {
  fps: number
  loop: boolean
  autoPlay: boolean
  showMarkers: boolean
  snapToGrid: boolean
  gridSize: number
  zoom: number
  currentTime: number
  isPlaying: boolean
}

export interface LottieAnimation {
  id: string
  name: string
  url: string
  data: any
  duration: number
  fps: number
}

export interface SVGPathAnimation {
  id: string
  pathId: string
  pathData: string
  duration: number
  drawDuration: number
  easing: string
  strokeWidth: number
  strokeColor: string
  fillColor: string
}

// Easing presets
export const EASING_PRESETS = {
  linear: 'linear',
  easeIn: 'power1.in',
  easeOut: 'power1.out',
  easeInOut: 'power1.inOut',
  bounceIn: 'bounce.in',
  bounceOut: 'bounce.out',
  elasticIn: 'elastic.in',
  elasticOut: 'elastic.out',
  backIn: 'back.in',
  backOut: 'back.out',
  slowMo: 'slow(0.7, 0.7, false)',
  expoIn: 'expo.in',
  expoOut: 'expo.out',
  circIn: 'circ.in',
  circOut: 'circ.out',
  sineIn: 'sine.in',
  sineOut: 'sine.out'
}

// Animation timeline class
export class AnimationTimelineEngine {
  private timelines: Map<string, gsap.core.Timeline> = new Map()
  private currentTimeline: AnimationTimeline | null = null
  private gsapTimeline: gsap.core.Timeline | null = null
  private animationFrame: number | null = null

  constructor() {
    // Register GSAP plugins if needed
    if (typeof window !== 'undefined') {
      // GSAP is already imported, plugins will be registered automatically
    }
  }

  // Create new timeline
  createTimeline(name: string, duration: number = 5000): AnimationTimeline {
    const timeline: AnimationTimeline = {
      id: `timeline_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      name,
      duration,
      tracks: [],
      settings: {
        fps: 60,
        loop: false,
        autoPlay: false,
        showMarkers: true,
        snapToGrid: true,
        gridSize: 100,
        zoom: 1,
        currentTime: 0,
        isPlaying: false
      },
      createdat: Date.now(),
      updatedat: Date.now()
    }

    this.currentTimeline = timeline
    this.createGSAPTimeline(timeline)
    
    return timeline
  }

  // Create GSAP timeline from animation timeline
  private createGSAPTimeline(timeline: AnimationTimeline) {
    const tl = gsap.timeline({
      paused: true,
      onUpdate: () => {
        if (this.currentTimeline) {
          this.currentTimeline.settings.currentTime = tl.time() as number
        }
      }
    })

    // Add tracks to timeline
    timeline.tracks.forEach(track => {
      if (!track.muted) {
        this.addTrackToGSAP(tl, track)
      }
    })

    this.gsapTimeline = tl
    this.timelines.set(timeline.id, tl)
  }

  // Add track to GSAP timeline
  private addTrackToGSAP(tl: gsap.core.Timeline, track: AnimationTrack) {
    const target = document.querySelector(`[data-animation-id="${track.targetId}"]`) as HTMLElement
    if (!target) return

    track.keyframes.forEach(keyframe => {
      const props = this.convertProperties(keyframe.properties)
      
      tl.to(target, {
        ...props,
        duration: keyframe.duration / 1000,
        ease: keyframe.easing,
        delay: keyframe.time / 1000
      })
    })
  }

  // Convert animation properties to GSAP format
  private convertProperties(properties: AnimationProperties) {
    const gsapProps: any = {}

    Object.entries(properties).forEach(([key, value]) => {
      switch (key) {
        case 'x':
        case 'y':
        case 'scale':
        case 'rotation':
        case 'skewX':
        case 'skewY':
        case 'opacity':
          gsapProps[key] = value
          break
        case 'transformOrigin':
          gsapProps.transformOrigin = value
          break
        case 'filter':
          gsapProps.filter = value
          break
        case 'color':
          gsapProps.color = value
          break
        case 'backgroundColor':
          gsapProps.backgroundColor = value
          break
        case 'borderColor':
          gsapProps.borderColor = value
          break
        case 'boxShadow':
          gsapProps.boxShadow = value
          break
        case 'borderRadius':
          gsapProps.borderRadius = value
          break
        case 'width':
        case 'height':
          gsapProps[key] = value
          break
        default:
          gsapProps[key] = value
      }
    })

    return gsapProps
  }

  // Add track to timeline
  addTrack(targetId: string, targetName: string): AnimationTrack {
    if (!this.currentTimeline) {
      throw new Error('No active timeline')
    }

    const track: AnimationTrack = {
      id: `track_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      targetId,
      targetName,
      keyframes: [],
      color: this.getRandomTrackColor(),
      muted: false,
      solo: false,
      locked: false
    }

    this.currentTimeline.tracks.push(track)
    this.updateGSAPTimeline()
    
    return track
  }

  // Add keyframe to track
  addKeyframe(
    trackId: string, 
    time: number, 
    properties: AnimationProperties,
    duration: number = 500,
    easing: string = 'power1.out',
    type: AnimationType = 'manual'
  ): AnimationKeyframe {
    if (!this.currentTimeline) {
      throw new Error('No active timeline')
    }

    const track = this.currentTimeline.tracks.find(t => t.id === trackId)
    if (!track) {
      throw new Error('Track not found')
    }

    const keyframe: AnimationKeyframe = {
      id: `keyframe_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      time,
      duration,
      easing,
      properties,
      target: track.targetId,
      type,
      label: `${type} at ${time}ms`
    }

    track.keyframes.push(keyframe)
    track.keyframes.sort((a, b) => a.time - b.time)
    
    this.updateGSAPTimeline()
    
    return keyframe
  }

  // Update GSAP timeline
  private updateGSAPTimeline() {
    if (!this.currentTimeline) return

    const tl = this.timelines.get(this.currentTimeline.id)
    if (tl) {
      tl.clear()
      this.createGSAPTimeline(this.currentTimeline)
    }
  }

  // Play timeline
  play() {
    if (this.gsapTimeline) {
      this.gsapTimeline.play()
      if (this.currentTimeline) {
        this.currentTimeline.settings.isPlaying = true
      }
    }
  }

  // Pause timeline
  pause() {
    if (this.gsapTimeline) {
      this.gsapTimeline.pause()
      if (this.currentTimeline) {
        this.currentTimeline.settings.isPlaying = false
      }
    }
  }

  // Stop timeline
  stop() {
    if (this.gsapTimeline) {
      this.gsapTimeline.pause()
      this.gsapTimeline.seek(0)
      if (this.currentTimeline) {
        this.currentTimeline.settings.isPlaying = false
        this.currentTimeline.settings.currentTime = 0
      }
    }
  }

  // Seek to specific time
  seek(time: number) {
    if (this.gsapTimeline) {
      this.gsapTimeline.seek(time / 1000)
      if (this.currentTimeline) {
        this.currentTimeline.settings.currentTime = time
      }
    }
  }

  // Set timeline zoom
  setZoom(zoom: number) {
    if (this.currentTimeline) {
      this.currentTimeline.settings.zoom = zoom
    }
  }

  // Toggle track mute
  toggleTrackMute(trackId: string) {
    if (!this.currentTimeline) return

    const track = this.currentTimeline.tracks.find(t => t.id === trackId)
    if (track) {
      track.muted = !track.muted
      this.updateGSAPTimeline()
    }
  }

  // Toggle track solo
  toggleTrackSolo(trackId: string) {
    if (!this.currentTimeline) return

    const track = this.currentTimeline.tracks.find(t => t.id === trackId)
    if (track) {
      track.solo = !track.solo
      
      // Mute all other tracks if this one is soloed
      this.currentTimeline.tracks.forEach(t => {
        t.muted = track.solo && t.id !== trackId
      })
      
      this.updateGSAPTimeline()
    }
  }

  // Delete track
  deleteTrack(trackId: string) {
    if (!this.currentTimeline) return

    const index = this.currentTimeline.tracks.findIndex(t => t.id === trackId)
    if (index >= 0) {
      this.currentTimeline.tracks.splice(index, 1)
      this.updateGSAPTimeline()
    }
  }

  // Delete keyframe
  deleteKeyframe(trackId: string, keyframeId: string) {
    if (!this.currentTimeline) return

    const track = this.currentTimeline.tracks.find(t => t.id === trackId)
    if (track) {
      const index = track.keyframes.findIndex(k => k.id === keyframeId)
      if (index >= 0) {
        track.keyframes.splice(index, 1)
        this.updateGSAPTimeline()
      }
    }
  }

  // Get current timeline
  getCurrentTimeline(): AnimationTimeline | null {
    return this.currentTimeline
  }

  // Set current timeline
  setCurrentTimeline(timeline: AnimationTimeline) {
    this.currentTimeline = timeline
    this.createGSAPTimeline(timeline)
  }

  // Export timeline as GSAP code
  exportAsGSAP(): string {
    if (!this.currentTimeline) return ''

    let code = `// GSAP Timeline: ${this.currentTimeline.name}\n`
    code += `const tl = gsap.timeline({\n`
    code += `  paused: true,\n`
    code += `  repeat: ${this.currentTimeline.settings.loop ? -1 : 0}\n`
    code += `});\n\n`

    this.currentTimeline.tracks.forEach(track => {
      if (!track.muted) {
        code += `// Track: ${track.targetName}\n`
        code += `const ${track.targetId} = document.querySelector('[data-animation-id="${track.targetId}"]');\n`
        
        track.keyframes.forEach(keyframe => {
          const props = JSON.stringify(keyframe.properties, null, 2)
          code += `tl.to(${track.targetId}, ${props}, {\n`
          code += `  duration: ${keyframe.duration / 1000},\n`
          code += `  ease: "${keyframe.easing}",\n`
          code += `  delay: ${keyframe.time / 1000}\n`
          code += `});\n`
        })
        code += '\n'
      }
    })

    return code
  }

  // Export timeline as CSS
  exportAsCSS(): string {
    if (!this.currentTimeline) return ''

    let css = `/* CSS Animations: ${this.currentTimeline.name} */\n\n`

    this.currentTimeline.tracks.forEach(track => {
      if (!track.muted) {
        track.keyframes.forEach((keyframe, index) => {
          const animationName = `${track.targetId}_${keyframe.type}_${index}`
          css += `@keyframes ${animationName} {\n`
          css += `  from {\n`
          
          // Add from properties
          Object.entries(keyframe.properties).forEach(([prop, value]) => {
            const cssProp = this.convertToCSSProperty(prop)
            css += `    ${cssProp}: ${value};\n`
          })
          
          css += `  }\n`
          css += `  to {\n`
          
          // Add to properties
          Object.entries(keyframe.properties).forEach(([prop, value]) => {
            const cssProp = this.convertToCSSProperty(prop)
            css += `    ${cssProp}: ${value};\n`
          })
          
          css += `  }\n`
          css += `}\n\n`
          
          css += `[data-animation-id="${track.targetId}"] {\n`
          css += `  animation: ${animationName} ${keyframe.duration}ms ${keyframe.easing} ${keyframe.time}ms;\n`
          css += `}\n\n`
        })
      }
    })

    return css
  }

  // Convert property name to CSS
  private convertToCSSProperty(prop: string): string {
    const cssMap: Record<string, string> = {
      x: 'transform: translateX',
      y: 'transform: translateY',
      scale: 'transform: scale',
      rotation: 'transform: rotate',
      skewX: 'transform: skewX',
      skewY: 'transform: skewY',
      opacity: 'opacity',
      backgroundColor: 'background-color',
      borderColor: 'border-color',
      boxShadow: 'box-shadow',
      borderRadius: 'border-radius'
    }
    
    return cssMap[prop] || prop
  }

  // Get random track color
  private getRandomTrackColor(): string {
    const colors = [
      '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7',
      '#DDA0DD', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E9'
    ]
    return colors[Math.floor(Math.random() * colors.length)]
  }

  // Create entrance animation preset
  createEntranceAnimation(
    targetId: string,
    type: 'fadeIn' | 'slideIn' | 'scaleIn' | 'rotateIn' | 'bounceIn',
    direction?: 'left' | 'right' | 'up' | 'down'
  ): AnimationKeyframe[] {
    const keyframes: AnimationKeyframe[] = []

    switch (type) {
      case 'fadeIn':
        keyframes.push({
          id: `entrance_fade_${Date.now()}`,
          time: 0,
          duration: 800,
          easing: 'power2.out',
          properties: { opacity: 1 },
          target: targetId,
          type: 'entrance',
          label: 'Fade In'
        })
        break

      case 'slideIn':
        const slideProps: AnimationProperties = { opacity: 1 }
        if (direction === 'left') slideProps.x = 0
        if (direction === 'right') slideProps.x = 0
        if (direction === 'up') slideProps.y = 0
        if (direction === 'down') slideProps.y = 0
        
        keyframes.push({
          id: `entrance_slide_${Date.now()}`,
          time: 0,
          duration: 600,
          easing: 'power3.out',
          properties: slideProps,
          target: targetId,
          type: 'entrance',
          label: `Slide In ${direction || ''}`
        })
        break

      case 'scaleIn':
        keyframes.push({
          id: `entrance_scale_${Date.now()}`,
          time: 0,
          duration: 500,
          easing: 'back.out(1.7)',
          properties: { scale: 1, opacity: 1 },
          target: targetId,
          type: 'entrance',
          label: 'Scale In'
        })
        break

      case 'rotateIn':
        keyframes.push({
          id: `entrance_rotate_${Date.now()}`,
          time: 0,
          duration: 700,
          easing: 'power2.out',
          properties: { rotation: 0, scale: 1, opacity: 1 },
          target: targetId,
          type: 'entrance',
          label: 'Rotate In'
        })
        break

      case 'bounceIn':
        keyframes.push({
          id: `entrance_bounce_${Date.now()}`,
          time: 0,
          duration: 1000,
          easing: 'bounce.out',
          properties: { scale: 1, opacity: 1 },
          target: targetId,
          type: 'entrance',
          label: 'Bounce In'
        })
        break
    }

    return keyframes
  }

  // Create hover animation preset
  createHoverAnimation(
    targetId: string,
    type: 'scale' | 'lift' | 'glow' | 'shake' | 'pulse'
  ): AnimationKeyframe[] {
    const keyframes: AnimationKeyframe[] = []

    switch (type) {
      case 'scale':
        keyframes.push({
          id: `hover_scale_${Date.now()}`,
          time: 0,
          duration: 200,
          easing: 'power2.out',
          properties: { scale: 1.05 },
          target: targetId,
          type: 'hover',
          label: 'Hover Scale'
        })
        break

      case 'lift':
        keyframes.push({
          id: `hover_lift_${Date.now()}`,
          time: 0,
          duration: 300,
          easing: 'power2.out',
          properties: { y: -5, scale: 1.02 },
          target: targetId,
          type: 'hover',
          label: 'Hover Lift'
        })
        break

      case 'glow':
        keyframes.push({
          id: `hover_glow_${Date.now()}`,
          time: 0,
          duration: 250,
          easing: 'power2.out',
          properties: { 
            boxShadow: '0 10px 30px rgba(255, 215, 0, 0.3)',
            scale: 1.02
          },
          target: targetId,
          type: 'hover',
          label: 'Hover Glow'
        })
        break

      case 'shake':
        keyframes.push({
          id: `hover_shake_${Date.now()}`,
          time: 0,
          duration: 400,
          easing: 'power2.inOut',
          properties: { x: 5 },
          target: targetId,
          type: 'hover',
          label: 'Hover Shake'
        })
        break

      case 'pulse':
        keyframes.push({
          id: `hover_pulse_${Date.now()}`,
          time: 0,
          duration: 600,
          easing: 'power2.inOut',
          properties: { scale: 1.1 },
          target: targetId,
          type: 'hover',
          label: 'Hover Pulse'
        })
        break
    }

    return keyframes
  }
}

// React hook for animation timeline
export function useAnimationTimeline() {
  const engineRef = useRef<AnimationTimelineEngine | undefined>(undefined)
  const [currentTimeline, setCurrentTimeline] = useState<AnimationTimeline | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)

  useEffect(() => {
    engineRef.current = new AnimationTimelineEngine()
  }, [])

  const createTimeline = useCallback((name: string, duration?: number) => {
    if (!engineRef.current) return null
    
    const timeline = engineRef.current.createTimeline(name, duration)
    setCurrentTimeline(timeline)
    return timeline
  }, [])

  const play = useCallback(() => {
    engineRef.current?.play()
    setIsPlaying(true)
  }, [])

  const pause = useCallback(() => {
    engineRef.current?.pause()
    setIsPlaying(false)
  }, [])

  const stop = useCallback(() => {
    engineRef.current?.stop()
    setIsPlaying(false)
    setCurrentTime(0)
  }, [])

  const seek = useCallback((time: number) => {
    engineRef.current?.seek(time)
    setCurrentTime(time)
  }, [])

  const addTrack = useCallback((targetId: string, targetName: string) => {
    if (!engineRef.current) return null
    
    const track = engineRef.current.addTrack(targetId, targetName)
    setCurrentTimeline(engineRef.current.getCurrentTimeline())
    return track
  }, [])

  const addKeyframe = useCallback((
    trackId: string,
    time: number,
    properties: any,
    duration?: number,
    easing?: string,
    type?: AnimationType
  ) => {
    if (!engineRef.current) return null
    
    const keyframe = engineRef.current.addKeyframe(
      trackId, time, properties, duration, easing, type
    )
    setCurrentTimeline(engineRef.current.getCurrentTimeline())
    return keyframe
  }, [])

  const exportAsGSAP = useCallback(() => {
    return engineRef.current?.exportAsGSAP() || ''
  }, [])

  const exportAsCSS = useCallback(() => {
    return engineRef.current?.exportAsCSS() || ''
  }, [])

  return {
    createTimeline,
    play,
    pause,
    stop,
    seek,
    addTrack,
    addKeyframe,
    exportAsGSAP,
    exportAsCSS,
    currentTimeline,
    isPlaying,
    currentTime
  }
}
