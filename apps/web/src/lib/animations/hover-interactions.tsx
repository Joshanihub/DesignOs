/**
 * DesignOS Animation System - Hover Micro-interactions
 * 
 * Button lift (translateY -3px + shadow deepen), card tilt (3D perspective),
 * icon rotation, color shift, text underline draw.
 */

import { useEffect, useRef, useState, useCallback } from 'react'
import { gsap } from 'gsap'
import { useAnimation, ANIMATION_CONFIG } from './core'

export const useHoverAnimations = () => {
  const { createAnimation, prefersReducedMotion } = useAnimation()

  // Button lift animation
  const animateButtonLift = useCallback((element: HTMLElement) => {
    if (prefersReducedMotion) return

    const handleMouseEnter = () => {
      createAnimation(element, {
        y: -3,
        scale: 1.02,
        duration: ANIMATION_CONFIG.DURATION.FAST,
        ease: ANIMATION_CONFIG.EASING.SMOOTH,
      })
    }

    const handleMouseLeave = () => {
      createAnimation(element, {
        y: 0,
        scale: 1,
        duration: ANIMATION_CONFIG.DURATION.FAST,
        ease: ANIMATION_CONFIG.EASING.SMOOTH,
      })
    }

    element.addEventListener('mouseenter', handleMouseEnter)
    element.addEventListener('mouseleave', handleMouseLeave)

    return () => {
      element.removeEventListener('mouseenter', handleMouseEnter)
      element.removeEventListener('mouseleave', handleMouseLeave)
    }
  }, [createAnimation, prefersReducedMotion])

  // Shadow deepen animation
  const animateShadowDeepen = useCallback((element: Element) => {
    if (prefersReducedMotion) return

    const handleMouseEnter = () => {
      createAnimation(element, {
        boxShadow: '0 10px 30px rgba(255, 215, 0, 0.3)',
        duration: ANIMATION_CONFIG.DURATION.FAST,
        ease: ANIMATION_CONFIG.EASING.SMOOTH,
      })
    }

    const handleMouseLeave = () => {
      createAnimation(element, {
        boxShadow: '0 4px 15px rgba(0, 0, 0, 0.2)',
        duration: ANIMATION_CONFIG.DURATION.FAST,
        ease: ANIMATION_CONFIG.EASING.SMOOTH,
      })
    }

    element.addEventListener('mouseenter', handleMouseEnter)
    element.addEventListener('mouseleave', handleMouseLeave)

    return () => {
      element.removeEventListener('mouseenter', handleMouseEnter)
      element.removeEventListener('mouseleave', handleMouseLeave)
    }
  }, [createAnimation, prefersReducedMotion])

  // Card tilt animation (3D perspective)
  const animateCardTilt = useCallback((element: HTMLElement) => {
    if (prefersReducedMotion) return

    let isHovered = false
    const rect = element.getBoundingClientRect()

    const handleMouseMove = (e: MouseEvent) => {
      if (!isHovered) return

      const x = e.clientX - rect.left
      const y = e.clientY - rect.top
      const centerX = rect.width / 2
      const centerY = rect.height / 2
      const rotateX = (y - centerY) / 10
      const rotateY = (centerX - x) / 10

      gsap.to(element, {
        rotationX: -rotateX,
        rotationY: rotateY,
        scale: 1.02,
        duration: 0.3,
        ease: 'power2.out',
      })
    }

    const handleMouseEnter = () => {
      isHovered = true
      gsap.set(element, { transformStyle: 'preserve-3d' })
    }

    const handleMouseLeave = () => {
      isHovered = false
      gsap.to(element, {
        rotationX: 0,
        rotationY: 0,
        scale: 1,
        duration: 0.3,
        ease: 'power2.out',
      })
    }

    element.addEventListener('mousemove', handleMouseMove as EventListener)
    element.addEventListener('mouseenter', handleMouseEnter as EventListener)
    element.addEventListener('mouseleave', handleMouseLeave as EventListener)

    return () => {
      element.removeEventListener('mousemove', handleMouseMove as EventListener)
      element.removeEventListener('mouseenter', handleMouseEnter as EventListener)
      element.removeEventListener('mouseleave', handleMouseLeave as EventListener)
    }
  }, [prefersReducedMotion])

  // Icon rotation animation
  const animateIconRotation = useCallback((element: HTMLElement, degrees: number = 360) => {
    if (prefersReducedMotion) return

    const handleMouseEnter = () => {
      createAnimation(element, {
        rotation: degrees,
        duration: ANIMATION_CONFIG.DURATION.NORMAL,
        ease: ANIMATION_CONFIG.EASING.SMOOTH,
      })
    }

    const handleMouseLeave = () => {
      createAnimation(element, {
        rotation: 0,
        duration: ANIMATION_CONFIG.DURATION.NORMAL,
        ease: ANIMATION_CONFIG.EASING.SMOOTH,
      })
    }

    element.addEventListener('mouseenter', handleMouseEnter)
    element.addEventListener('mouseleave', handleMouseLeave)

    return () => {
      element.removeEventListener('mouseenter', handleMouseEnter)
      element.removeEventListener('mouseleave', handleMouseLeave)
    }
  }, [createAnimation, prefersReducedMotion])

  // Color shift animation
  const animateColorShift = useCallback((
    element: Element,
    fromColor: string,
    toColor: string
  ) => {
    if (prefersReducedMotion) return

    const handleMouseEnter = () => {
      createAnimation(element, {
        color: toColor,
        backgroundColor: fromColor,
        duration: ANIMATION_CONFIG.DURATION.FAST,
        ease: ANIMATION_CONFIG.EASING.SMOOTH,
      })
    }

    const handleMouseLeave = () => {
      createAnimation(element, {
        color: fromColor,
        backgroundColor: toColor,
        duration: ANIMATION_CONFIG.DURATION.FAST,
        ease: ANIMATION_CONFIG.EASING.SMOOTH,
      })
    }

    element.addEventListener('mouseenter', handleMouseEnter)
    element.addEventListener('mouseleave', handleMouseLeave)

    return () => {
      element.removeEventListener('mouseenter', handleMouseEnter)
      element.removeEventListener('mouseleave', handleMouseLeave)
    }
  }, [createAnimation, prefersReducedMotion])

  // Text underline draw animation
  const animateUnderlineDraw = useCallback((element: HTMLElement) => {
    if (prefersReducedMotion) return

    // Create underline element
    const underline = document.createElement('div')
    underline.style.cssText = `
      position: absolute;
      bottom: -2px;
      left: 0;
      height: 2px;
      background: linear-gradient(90deg, var(--gold), var(--gold-light));
      transform: scaleX(0);
      transform-origin: left;
      transition: transform 0.3s ease;
    `
    
    element.style.position = 'relative'
    element.appendChild(underline)

    const handleMouseEnter = () => {
      gsap.to(underline, {
        scaleX: 1,
        duration: ANIMATION_CONFIG.DURATION.FAST,
        ease: ANIMATION_CONFIG.EASING.SMOOTH,
      })
    }

    const handleMouseLeave = () => {
      gsap.to(underline, {
        scaleX: 0,
        duration: ANIMATION_CONFIG.DURATION.FAST,
        ease: ANIMATION_CONFIG.EASING.SMOOTH,
      })
    }

    element.addEventListener('mouseenter', handleMouseEnter)
    element.addEventListener('mouseleave', handleMouseLeave)

    return () => {
      element.removeEventListener('mouseenter', handleMouseEnter)
      element.removeEventListener('mouseleave', handleMouseLeave)
      if (underline.parentNode) {
        underline.parentNode.removeChild(underline)
      }
    }
  }, [prefersReducedMotion])

  // Pulse animation
  const animatePulse = useCallback((element: Element) => {
    if (prefersReducedMotion) return

    const handleMouseEnter = () => {
      gsap.to(element, {
        scale: 1.05,
        duration: 0.2,
        ease: 'power2.out',
        yoyo: true,
        repeat: 1,
      })
    }

    element.addEventListener('mouseenter', handleMouseEnter)

    return () => {
      element.removeEventListener('mouseenter', handleMouseEnter)
    }
  }, [prefersReducedMotion])

  // Glow animation
  const animateGlow = useCallback((element: Element) => {
    if (prefersReducedMotion) return

    const handleMouseEnter = () => {
      createAnimation(element, {
        boxShadow: '0 0 20px rgba(255, 215, 0, 0.5)',
        duration: ANIMATION_CONFIG.DURATION.FAST,
        ease: ANIMATION_CONFIG.EASING.SMOOTH,
      })
    }

    const handleMouseLeave = () => {
      createAnimation(element, {
        boxShadow: '0 0 0 rgba(255, 215, 0, 0)',
        duration: ANIMATION_CONFIG.DURATION.FAST,
        ease: ANIMATION_CONFIG.EASING.SMOOTH,
      })
    }

    element.addEventListener('mouseenter', handleMouseEnter)
    element.addEventListener('mouseleave', handleMouseLeave)

    return () => {
      element.removeEventListener('mouseenter', handleMouseEnter)
      element.removeEventListener('mouseleave', handleMouseLeave)
    }
  }, [createAnimation, prefersReducedMotion])

  // Bounce animation
  const animateBounce = useCallback((element: Element) => {
    if (prefersReducedMotion) return

    const handleMouseEnter = () => {
      gsap.to(element, {
        y: -5,
        duration: 0.2,
        ease: 'power2.out',
        yoyo: true,
        repeat: 1,
      })
    }

    element.addEventListener('mouseenter', handleMouseEnter)

    return () => {
      element.removeEventListener('mouseenter', handleMouseEnter)
    }
  }, [prefersReducedMotion])

  return {
    animateButtonLift,
    animateShadowDeepen,
    animateCardTilt,
    animateIconRotation,
    animateColorShift,
    animateUnderlineDraw,
    animatePulse,
    animateGlow,
    animateBounce,
  }
}

// Hover animation components
export const HoverButton = ({ 
  children, 
  className = '',
  onClick,
  disabled = false
}: {
  children: React.ReactNode
  className?: string
  onClick?: () => void
  disabled?: boolean
}) => {
  const elementRef = useRef<HTMLButtonElement>(null)
  const { animateButtonLift, animateShadowDeepen } = useHoverAnimations()

  useEffect(() => {
    if (!elementRef.current || disabled) return

    const cleanupLift = animateButtonLift(elementRef.current)
    const cleanupShadow = animateShadowDeepen(elementRef.current)

    return () => {
      cleanupLift?.()
      cleanupShadow?.()
    }
  }, [animateButtonLift, animateShadowDeepen, disabled])

  return (
    <button 
      ref={elementRef}
      className={`hover-button ${className}`}
      onClick={onClick}
      disabled={disabled}
    >
      {children}
    </button>
  )
}

export const HoverCard = ({ 
  children, 
  className = '',
  tilt = true
}: {
  children: React.ReactNode
  className?: string
  tilt?: boolean
}) => {
  const elementRef = useRef<HTMLDivElement>(null)
  const { animateCardTilt, animateShadowDeepen } = useHoverAnimations()

  useEffect(() => {
    if (!elementRef.current) return

    const cleanupShadow = animateShadowDeepen(elementRef.current)
    let cleanupTilt: (() => void) | undefined

    if (tilt) {
      cleanupTilt = animateCardTilt(elementRef.current)
    }

    return () => {
      cleanupShadow?.()
      cleanupTilt?.()
    }
  }, [animateCardTilt, animateShadowDeepen, tilt])

  return (
    <div 
      ref={elementRef}
      className={`hover-card ${className}`}
      style={{ transformStyle: 'preserve-3d' }}
    >
      {children}
    </div>
  )
}

export const HoverIcon = ({ 
  children, 
  className = '',
  rotation = 360
}: {
  children: React.ReactNode
  className?: string
  rotation?: number
}) => {
  const elementRef = useRef<HTMLSpanElement>(null)
  const { animateIconRotation } = useHoverAnimations()

  useEffect(() => {
    if (!elementRef.current) return

    const cleanup = animateIconRotation(elementRef.current, rotation)
    return cleanup
  }, [animateIconRotation, rotation])

  return (
    <span ref={elementRef} className={`hover-icon ${className}`}>
      {children}
    </span>
  )
}

export const HoverText = ({ 
  children, 
  className = '',
  underline = true,
  colorShift = false,
  fromColor = 'var(--text)',
  toColor = 'var(--gold)'
}: {
  children: React.ReactNode
  className?: string
  underline?: boolean
  colorShift?: boolean
  fromColor?: string
  toColor?: string
}) => {
  const elementRef = useRef<HTMLSpanElement>(null)
  const { animateUnderlineDraw, animateColorShift } = useHoverAnimations()

  useEffect(() => {
    if (!elementRef.current) return

    let cleanupUnderline: (() => void) | undefined
    let cleanupColorShift: (() => void) | undefined

    if (underline) {
      cleanupUnderline = animateUnderlineDraw(elementRef.current)
    }

    if (colorShift) {
      cleanupColorShift = animateColorShift(elementRef.current, fromColor, toColor)
    }

    return () => {
      cleanupUnderline?.()
      cleanupColorShift?.()
    }
  }, [animateUnderlineDraw, animateColorShift, underline, colorShift, fromColor, toColor])

  return (
    <span ref={elementRef} className={`hover-text ${className}`}>
      {children}
    </span>
  )
}

export const HoverPulse = ({ 
  children, 
  className = ''
}: {
  children: React.ReactNode
  className?: string
}) => {
  const elementRef = useRef<HTMLDivElement>(null)
  const { animatePulse } = useHoverAnimations()

  useEffect(() => {
    if (!elementRef.current) return

    const cleanup = animatePulse(elementRef.current)
    return cleanup
  }, [animatePulse])

  return (
    <div ref={elementRef} className={`hover-pulse ${className}`}>
      {children}
    </div>
  )
}

export const HoverGlow = ({ 
  children, 
  className = ''
}: {
  children: React.ReactNode
  className?: string
}) => {
  const elementRef = useRef<HTMLDivElement>(null)
  const { animateGlow } = useHoverAnimations()

  useEffect(() => {
    if (!elementRef.current) return

    const cleanup = animateGlow(elementRef.current)
    return cleanup
  }, [animateGlow])

  return (
    <div ref={elementRef} className={`hover-glow ${className}`}>
      {children}
    </div>
  )
}

export const HoverBounce = ({ 
  children, 
  className = ''
}: {
  children: React.ReactNode
  className?: string
}) => {
  const elementRef = useRef<HTMLDivElement>(null)
  const { animateBounce } = useHoverAnimations()

  useEffect(() => {
    if (!elementRef.current) return

    const cleanup = animateBounce(elementRef.current)
    return cleanup
  }, [animateBounce])

  return (
    <div ref={elementRef} className={`hover-bounce ${className}`}>
      {children}
    </div>
  )
}

export default {
  useHoverAnimations,
  HoverButton,
  HoverCard,
  HoverIcon,
  HoverText,
  HoverPulse,
  HoverGlow,
  HoverBounce,
}
