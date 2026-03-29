/**
 * DesignOS Animation System - Core Infrastructure
 * 
 * Comprehensive animation system with GSAP integration, performance optimizations,
 * accessibility support, and modular animation categories.
 */

import { useEffect, useRef, useState, useCallback } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { TextPlugin } from 'gsap/TextPlugin'

// Register GSAP plugins
if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger, TextPlugin)
}

// Animation configuration
export const ANIMATION_CONFIG = {
  // Performance settings
  DURATION: {
    FAST: 0.3,
    NORMAL: 0.6,
    SLOW: 1.2,
    VERY_SLOW: 2.0,
  },
  EASING: {
    SMOOTH: 'power2.out',
    BOUNCE: 'back.out(1.7)',
    ELASTIC: 'elastic.out(1, 0.5)',
    SHARP: 'power4.out',
    SMOOTH_IN: 'power2.in',
    SMOOTH_IN_OUT: 'power2.inOut',
  },
  // Stagger settings
  STAGGER: {
    FAST: 0.05,
    NORMAL: 0.1,
    SLOW: 0.2,
    VERY_SLOW: 0.3,
  },
  // Reduced motion settings
  REDUCED_MOTION: {
    DURATION: 0.1,
    EASING: 'none',
    STAGGER: 0,
  },
}

// Accessibility hook for reduced motion
export const useReducedMotion = () => {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false)

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    setPrefersReducedMotion(mediaQuery.matches)

    const handleChange = (e: MediaQueryListEvent) => {
      setPrefersReducedMotion(e.matches)
    }

    mediaQuery.addEventListener('change', handleChange)
    return () => mediaQuery.removeEventListener('change', handleChange)
  }, [])

  return prefersReducedMotion
}

// Performance optimization hook
export const useAnimationPerformance = () => {
  const [isLowPerformanceDevice, setIsLowPerformanceDevice] = useState(false)

  useEffect(() => {
    // Detect low performance devices
    const checkPerformance = () => {
      const connection = (navigator as any).connection
      const memory = (navigator as any).deviceMemory
      const hardwareConcurrency = navigator.hardwareConcurrency

      const isLowEnd = 
        (connection && connection.effectiveType && (
          connection.effectiveType === 'slow-2g' || 
          connection.effectiveType === '2g'
        )) ||
        (memory && memory < 4) ||
        (hardwareConcurrency && hardwareConcurrency < 4)

      setIsLowPerformanceDevice(isLowEnd)
    }

    checkPerformance()
  }, [])

  return { isLowPerformanceDevice }
}

// Core animation hook
export const useAnimation = () => {
  const prefersReducedMotion = useReducedMotion()
  const { isLowPerformanceDevice } = useAnimationPerformance()
  const animationRefs = useRef<Map<string, gsap.core.Tween>>(new Map())

  // Get adjusted animation config based on accessibility and performance
  const getConfig = useCallback((baseConfig: any) => {
    if (prefersReducedMotion) {
      return {
        ...baseConfig,
        duration: ANIMATION_CONFIG.REDUCED_MOTION.DURATION,
        ease: ANIMATION_CONFIG.REDUCED_MOTION.EASING,
        stagger: ANIMATION_CONFIG.REDUCED_MOTION.STAGGER,
      }
    }

    if (isLowPerformanceDevice) {
      return {
        ...baseConfig,
        duration: baseConfig.duration * 0.5,
        stagger: baseConfig.stagger * 0.5,
      }
    }

    return baseConfig
  }, [prefersReducedMotion, isLowPerformanceDevice])

  // Create optimized animation
  const createAnimation = useCallback((
    elements: string | Element | NodeList | HTMLCollection,
    props: gsap.TweenVars,
    id?: string
  ) => {
    const config = getConfig(props)
    
    // Ensure GPU acceleration
    if (config.transform) {
      config.willChange = 'transform'
    }

    const tween = gsap.to(elements, config)
    
    if (id) {
      animationRefs.current.set(id, tween)
    }

    return tween
  }, [getConfig])

  // Kill animation by ID
  const killAnimation = useCallback((id: string) => {
    const tween = animationRefs.current.get(id)
    if (tween) {
      tween.kill()
      animationRefs.current.delete(id)
    }
  }, [])

  // Kill all animations
  const killAllAnimations = useCallback(() => {
    animationRefs.current.forEach(tween => tween.kill())
    animationRefs.current.clear()
  }, [])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      killAllAnimations()
    }
  }, [killAllAnimations])

  return {
    createAnimation,
    killAnimation,
    killAllAnimations,
    prefersReducedMotion,
    isLowPerformanceDevice,
    getConfig,
  }
}

// ScrollTrigger hook
export const useScrollTrigger = () => {
  const scrollTriggers = useRef<Map<string, ScrollTrigger>>(new Map())

  const createScrollTrigger = useCallback((
    elements: string | Element | NodeList | HTMLCollection,
    animationProps: gsap.TweenVars,
    triggerProps: ScrollTrigger.Vars,
    id?: string
  ) => {
    const scrollTrigger = ScrollTrigger.create({
      trigger: triggerProps.trigger,
      start: triggerProps.start || 'top 80%',
      end: triggerProps.end || 'bottom 20%',
      scrub: triggerProps.scrub || 1,
      ...triggerProps,
      animation: gsap.to(elements, animationProps),
    })

    if (id) {
      scrollTriggers.current.set(id, scrollTrigger)
    }

    return scrollTrigger
  }, [])

  const killScrollTrigger = useCallback((id: string) => {
    const trigger = scrollTriggers.current.get(id)
    if (trigger) {
      trigger.kill()
      scrollTriggers.current.delete(id)
    }
  }, [])

  const killAllScrollTriggers = useCallback(() => {
    scrollTriggers.current.forEach(trigger => trigger.kill())
    scrollTriggers.current.clear()
    ScrollTrigger.refresh()
  }, [])

  useEffect(() => {
    return () => {
      killAllScrollTriggers()
    }
  }, [killAllScrollTriggers])

  return {
    createScrollTrigger,
    killScrollTrigger,
    killAllScrollTriggers,
  }
}

// Intersection Observer hook for scroll animations
export const useIntersectionObserver = () => {
  const observers = useRef<Map<string, IntersectionObserver>>(new Map())

  const createObserver = useCallback((
    callback: (entries: IntersectionObserverEntry[]) => void,
    options: IntersectionObserverInit = {},
    id?: string
  ) => {
    const observer = new IntersectionObserver(callback, {
      threshold: options.threshold || 0.1,
      rootMargin: options.rootMargin || '0px',
      ...options,
    })

    if (id) {
      observers.current.set(id, observer)
    }

    return observer
  }, [])

  const disconnectObserver = useCallback((id: string) => {
    const observer = observers.current.get(id)
    if (observer) {
      observer.disconnect()
      observers.current.delete(id)
    }
  }, [])

  const disconnectAllObservers = useCallback(() => {
    observers.current.forEach(observer => observer.disconnect())
    observers.current.clear()
  }, [])

  useEffect(() => {
    return () => {
      disconnectAllObservers()
    }
  }, [disconnectAllObservers])

  return {
    createObserver,
    disconnectObserver,
    disconnectAllObservers,
  }
}

// Animation utilities
export const animationUtils = {
  // GPU-accelerated properties only
  gpuOnly: {
    x: 0,
    y: 0,
    z: 0,
    scale: 1,
    scaleX: 1,
    scaleY: 1,
    rotation: 0,
    rotationX: 0,
    rotationY: 0,
    rotationZ: 0,
    skewX: 0,
    skewY: 0,
    opacity: 1,
  },

  // Common animation presets
  presets: {
    fadeIn: {
      from: { opacity: 0 },
      to: { opacity: 1 },
    },
    fadeInUp: {
      from: { opacity: 0, y: 30 },
      to: { opacity: 1, y: 0 },
    },
    fadeInDown: {
      from: { opacity: 0, y: -30 },
      to: { opacity: 1, y: 0 },
    },
    fadeInLeft: {
      from: { opacity: 0, x: -30 },
      to: { opacity: 1, x: 0 },
    },
    fadeInRight: {
      from: { opacity: 0, x: 30 },
      to: { opacity: 1, x: 0 },
    },
    scaleUp: {
      from: { opacity: 0, scale: 0.8 },
      to: { opacity: 1, scale: 1 },
    },
    slideInUp: {
      from: { y: '100%' },
      to: { y: 0 },
    },
    slideInDown: {
      from: { y: '-100%' },
      to: { y: 0 },
    },
    rotateIn: {
      from: { opacity: 0, rotation: -180 },
      to: { opacity: 1, rotation: 0 },
    },
  },

  // Stagger presets
  staggerPresets: {
    cascade: { each: 0.1, from: 'start' },
    reverseCascade: { each: 0.1, from: 'end' },
    centerOut: { each: 0.05, from: 'center' },
    random: { each: 0.1, from: 'random' },
  },

  // Performance helpers
  setWillChange: (elements: string | Element | NodeList, properties: string[]) => {
    gsap.set(elements, { willChange: properties.join(', ') })
  },

  clearWillChange: (elements: string | Element | NodeList) => {
    gsap.set(elements, { willChange: 'auto' })
  },

  // Batch DOM queries for performance
  querySelectorAll: (selector: string) => {
    return document.querySelectorAll(selector)
  },

  // RAF-based throttling
  rafThrottle: <T extends (...args: any[]) => any>(fn: T): T => {
    let rafId: number
    return ((...args: any[]) => {
      if (rafId) cancelAnimationFrame(rafId)
      rafId = requestAnimationFrame(() => fn(...args))
    }) as T
  },
}

// Global animation manager
export class AnimationManager {
  private static instance: AnimationManager
  private animations: Map<string, gsap.core.Tween> = new Map()
  private scrollTriggers: Map<string, ScrollTrigger> = new Map()

  static getInstance(): AnimationManager {
    if (!AnimationManager.instance) {
      AnimationManager.instance = new AnimationManager()
    }
    return AnimationManager.instance
  }

  addAnimation(id: string, animation: gsap.core.Tween) {
    this.animations.set(id, animation)
  }

  addScrollTrigger(id: string, trigger: ScrollTrigger) {
    this.scrollTriggers.set(id, trigger)
  }

  killAnimation(id: string) {
    const animation = this.animations.get(id)
    if (animation) {
      animation.kill()
      this.animations.delete(id)
    }
  }

  killScrollTrigger(id: string) {
    const trigger = this.scrollTriggers.get(id)
    if (trigger) {
      trigger.kill()
      this.scrollTriggers.delete(id)
    }
  }

  killAll() {
    this.animations.forEach(animation => animation.kill())
    this.scrollTriggers.forEach(trigger => trigger.kill())
    this.animations.clear()
    this.scrollTriggers.clear()
    ScrollTrigger.refresh()
  }

  refresh() {
    ScrollTrigger.refresh()
  }
}

export default {
  ANIMATION_CONFIG,
  useAnimation,
  useScrollTrigger,
  useIntersectionObserver,
  useReducedMotion,
  useAnimationPerformance,
  animationUtils,
  AnimationManager,
}
