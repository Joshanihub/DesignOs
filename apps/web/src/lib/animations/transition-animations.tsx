/**
 * DesignOS Animation System - Page Transition Animations
 * 
 * Page transitions (morph, slide, fade, scale, flip). 
 * Section transitions with clip-path wipes.
 */

import React, { useEffect, useRef, useState, useCallback } from 'react'
import { gsap } from 'gsap'
import { useAnimation, ANIMATION_CONFIG } from './core'

export const useTransitionAnimations = () => {
  const { createAnimation, prefersReducedMotion } = useAnimation()

  // Morph transition
  const animateMorphTransition = useCallback((
    fromElement: Element,
    toElement: Element,
    duration: number = ANIMATION_CONFIG.DURATION.NORMAL
  ) => {
    if (prefersReducedMotion) {
      gsap.set(toElement, { opacity: 1 })
      gsap.set(fromElement, { opacity: 0 })
      return
    }

    const timeline = gsap.timeline()

    timeline
      .to(fromElement, {
        scale: 0.8,
        borderRadius: '50%',
        opacity: 0,
        duration: duration / 2,
        ease: ANIMATION_CONFIG.EASING.SMOOTH,
      })
      .fromTo(toElement,
        { scale: 0.8, borderRadius: '50%', opacity: 0 },
        { 
          scale: 1, 
          borderRadius: '0%', 
          opacity: 1,
          duration: duration / 2,
          ease: ANIMATION_CONFIG.EASING.SMOOTH,
        },
        '-=0.3'
      )
  }, [prefersReducedMotion])

  // Slide transition
  const animateSlideTransition = useCallback((
    fromElement: Element,
    toElement: Element,
    direction: 'left' | 'right' | 'up' | 'down' = 'left',
    duration: number = ANIMATION_CONFIG.DURATION.NORMAL
  ) => {
    if (prefersReducedMotion) {
      gsap.set(toElement, { opacity: 1 })
      gsap.set(fromElement, { opacity: 0 })
      return
    }

    const directions = {
      left: { x: '-100%' },
      right: { x: '100%' },
      up: { y: '-100%' },
      down: { y: '100%' },
    }

    const timeline = gsap.timeline()

    timeline
      .to(fromElement, {
        ...directions[direction],
        opacity: 0,
        duration: duration / 2,
        ease: ANIMATION_CONFIG.EASING.SHARP,
      })
      .fromTo(toElement,
        directions[direction],
        { 
          x: 0, 
          y: 0, 
          opacity: 1,
          duration: duration / 2,
          ease: ANIMATION_CONFIG.EASING.SHARP,
        },
        '-=0.2'
      )
  }, [prefersReducedMotion])

  // Fade transition
  const animateFadeTransition = useCallback((
    fromElement: Element,
    toElement: Element,
    duration: number = ANIMATION_CONFIG.DURATION.NORMAL
  ) => {
    if (prefersReducedMotion) {
      gsap.set(toElement, { opacity: 1 })
      gsap.set(fromElement, { opacity: 0 })
      return
    }

    const timeline = gsap.timeline()

    timeline
      .to(fromElement, {
        opacity: 0,
        duration: duration / 2,
        ease: ANIMATION_CONFIG.EASING.SMOOTH,
      })
      .fromTo(toElement,
        { opacity: 0 },
        { 
          opacity: 1,
          duration: duration / 2,
          ease: ANIMATION_CONFIG.EASING.SMOOTH,
        },
        '-=0.1'
      )
  }, [prefersReducedMotion])

  // Scale transition
  const animateScaleTransition = useCallback((
    fromElement: Element,
    toElement: Element,
    duration: number = ANIMATION_CONFIG.DURATION.NORMAL
  ) => {
    if (prefersReducedMotion) {
      gsap.set(toElement, { opacity: 1 })
      gsap.set(fromElement, { opacity: 0 })
      return
    }

    const timeline = gsap.timeline()

    timeline
      .to(fromElement, {
        scale: 0,
        opacity: 0,
        duration: duration / 2,
        ease: ANIMATION_CONFIG.EASING.BOUNCE,
      })
      .fromTo(toElement,
        { scale: 0, opacity: 0 },
        { 
          scale: 1, 
          opacity: 1,
          duration: duration / 2,
          ease: ANIMATION_CONFIG.EASING.BOUNCE,
        },
        '-=0.3'
      )
  }, [prefersReducedMotion])

  // Flip transition
  const animateFlipTransition = useCallback((
    fromElement: Element,
    toElement: Element,
    axis: 'x' | 'y' = 'y',
    duration: number = ANIMATION_CONFIG.DURATION.NORMAL
  ) => {
    if (prefersReducedMotion) {
      gsap.set(toElement, { opacity: 1 })
      gsap.set(fromElement, { opacity: 0 })
      return
    }

    const flipProps = {
      x: { rotationX: -90 },
      y: { rotationY: -90 },
    }

    const timeline = gsap.timeline()

    timeline
      .set([fromElement, toElement], { transformStyle: 'preserve-3d' })
      .to(fromElement, {
        ...flipProps[axis],
        opacity: 0,
        duration: duration / 2,
        ease: ANIMATION_CONFIG.EASING.SMOOTH,
      })
      .fromTo(toElement,
        { ...flipProps[axis], opacity: 0 },
        { 
          rotationX: 0,
          rotationY: 0,
          opacity: 1,
          duration: duration / 2,
          ease: ANIMATION_CONFIG.EASING.SMOOTH,
        },
        '-=0.3'
      )
  }, [prefersReducedMotion])

  // Clip-path wipe transition
  const animateClipPathTransition = useCallback((
    fromElement: Element,
    toElement: Element,
    direction: 'horizontal' | 'vertical' | 'diagonal' | 'circle',
    duration: number = ANIMATION_CONFIG.DURATION.NORMAL
  ) => {
    if (prefersReducedMotion) {
      gsap.set(toElement, { opacity: 1 })
      gsap.set(fromElement, { opacity: 0 })
      return
    }

    const clipPaths = {
      horizontal: {
        from: 'polygon(0 0, 100% 0, 100% 0, 0 0)',
        to: 'polygon(0 0, 100% 0, 100% 100%, 0 100%)',
      },
      vertical: {
        from: 'polygon(0 0, 0 0, 0 100%, 0 100%)',
        to: 'polygon(0 0, 100% 0, 100% 100%, 0 100%)',
      },
      diagonal: {
        from: 'polygon(0 0, 0 0, 0 100%, 0 100%)',
        to: 'polygon(0 0, 100% 0, 100% 100%, 0 100%)',
      },
      circle: {
        from: 'circle(0% at 50% 50%)',
        to: 'circle(150% at 50% 50%)',
      },
    }

    const timeline = gsap.timeline()

    timeline
      .set(toElement, { clipPath: clipPaths[direction].from })
      .to(fromElement, {
        clipPath: clipPaths[direction].to,
        opacity: 0,
        duration: duration / 2,
        ease: ANIMATION_CONFIG.EASING.SHARP,
      })
      .to(toElement, {
        clipPath: clipPaths[direction].to,
        opacity: 1,
        duration: duration / 2,
        ease: ANIMATION_CONFIG.EASING.SHARP,
      }, '-=0.3')
  }, [prefersReducedMotion])

  return {
    animateMorphTransition,
    animateSlideTransition,
    animateFadeTransition,
    animateScaleTransition,
    animateFlipTransition,
    animateClipPathTransition,
  }
}

// Page transition components
export const PageTransition = ({ 
  children,
  type = 'fade',
  duration = 0.6,
  className = ''
}: {
  children: React.ReactNode
  type?: 'morph' | 'slide' | 'fade' | 'scale' | 'flip' | 'clip'
  duration?: number
  className?: string
}) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const [isVisible, setIsVisible] = useState(false)
  const { 
    animateMorphTransition,
    animateSlideTransition,
    animateFadeTransition,
    animateScaleTransition,
    animateFlipTransition,
    animateClipPathTransition,
  } = useTransitionAnimations()

  useEffect(() => {
    if (!containerRef.current) return

    setIsVisible(true)
    
    const element = containerRef.current
    gsap.set(element, { opacity: 0 })

    const transitionMap = {
      morph: () => animateMorphTransition(element, element, duration),
      slide: () => animateSlideTransition(element, element, 'left', duration),
      fade: () => animateFadeTransition(element, element, duration),
      scale: () => animateScaleTransition(element, element, duration),
      flip: () => animateFlipTransition(element, element, 'y', duration),
      clip: () => animateClipPathTransition(element, element, 'horizontal', duration),
    }

    const timer = setTimeout(() => {
      transitionMap[type]()
    }, 100)

    return () => clearTimeout(timer)
  }, [type, duration, animateMorphTransition, animateSlideTransition, animateFadeTransition, animateScaleTransition, animateFlipTransition, animateClipPathTransition])

  return (
    <div ref={containerRef} className={`page-transition ${className}`}>
      {isVisible && children}
    </div>
  )
}

export const SectionTransition = ({ 
  children,
  visible,
  type = 'fade',
  direction = 'up',
  duration = 0.6,
  className = ''
}: {
  children: React.ReactNode
  visible: boolean
  type?: 'slide' | 'fade' | 'scale' | 'clip'
  direction?: 'up' | 'down' | 'left' | 'right' | 'horizontal' | 'vertical' | 'diagonal' | 'circle'
  duration?: number
  className?: string
}) => {
  const elementRef = useRef<HTMLDivElement>(null)
  const { 
    animateSlideTransition,
    animateFadeTransition,
    animateScaleTransition,
    animateClipPathTransition,
  } = useTransitionAnimations()

  useEffect(() => {
    if (!elementRef.current) return

    const element = elementRef.current
    const dummyElement = document.createElement('div')

    if (visible) {
      gsap.set(element, { opacity: 0 })

      switch (type) {
        case 'slide':
          animateSlideTransition(dummyElement, element, direction as any, duration)
          break
        case 'fade':
          animateFadeTransition(dummyElement, element, duration)
          break
        case 'scale':
          animateScaleTransition(dummyElement, element, duration)
          break
        case 'clip':
          animateClipPathTransition(dummyElement, element, direction as any, duration)
          break
      }
    } else {
      gsap.to(element, {
        opacity: 0,
        duration: duration / 2,
        ease: 'power2.out',
      })
    }
  }, [visible, type, direction, duration, animateSlideTransition, animateFadeTransition, animateScaleTransition, animateClipPathTransition])

  return (
    <div ref={elementRef} className={`section-transition ${className}`}>
      {children}
    </div>
  )
}

// Transition router hook for Next.js
export const useTransitionRouter = () => {
  const [isTransitioning, setIsTransitioning] = useState(false)
  const {
    animateMorphTransition,
    animateSlideTransition,
    animateFadeTransition,
    animateScaleTransition,
    animateFlipTransition,
    animateClipPathTransition,
  } = useTransitionAnimations()

  const transitionTo = useCallback((
    fromElement: Element,
    toElement: Element,
    type: 'morph' | 'slide' | 'fade' | 'scale' | 'flip' | 'clip' = 'fade',
    onComplete?: () => void
  ) => {
    setIsTransitioning(true)

    const transitionMap = {
      morph: () => animateMorphTransition(fromElement, toElement),
      slide: () => animateSlideTransition(fromElement, toElement, 'left'),
      fade: () => animateFadeTransition(fromElement, toElement),
      scale: () => animateScaleTransition(fromElement, toElement),
      flip: () => animateFlipTransition(fromElement, toElement, 'y'),
      clip: () => animateClipPathTransition(fromElement, toElement, 'horizontal'),
    }

    const timeline = gsap.timeline({
      onComplete: () => {
        setIsTransitioning(false)
        onComplete?.()
      }
    })

    transitionMap[type]()
  }, [animateMorphTransition, animateSlideTransition, animateFadeTransition, animateScaleTransition, animateFlipTransition, animateClipPathTransition])

  return {
    transitionTo,
    isTransitioning,
  }
}

// Transition overlay component
export const TransitionOverlay = ({ 
  visible,
  type = 'fade',
  duration = 0.6,
  className = ''
}: {
  visible: boolean
  type?: 'fade' | 'slide' | 'scale' | 'clip'
  duration?: number
  className?: string
}) => {
  const overlayRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!overlayRef.current) return

    const overlay = overlayRef.current

    if (visible) {
      gsap.fromTo(overlay,
        { opacity: 0 },
        { 
          opacity: 1,
          duration: duration / 2,
          ease: 'power2.out',
        }
      )
    } else {
      gsap.to(overlay, {
        opacity: 0,
        duration: duration / 2,
        ease: 'power2.in',
      })
    }
  }, [visible, duration])

  return (
    <div 
      ref={overlayRef}
      className={`transition-overlay fixed inset-0 bg-black pointer-events-none ${className}`}
      style={{ opacity: 0 }}
    />
  )
}

export default {
  useTransitionAnimations,
  PageTransition,
  SectionTransition,
  useTransitionRouter,
  TransitionOverlay,
}
