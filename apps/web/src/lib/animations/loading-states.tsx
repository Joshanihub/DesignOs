/**
 * DesignOS Animation System - Loading State Animations
 * 
 * Skeleton screens, shimmer animations, pulse effects, 
 * spinner variants (ring, dots, bar).
 */

import React, { useEffect, useRef, useState, useCallback } from 'react'
import { gsap } from 'gsap'
import { useAnimation, ANIMATION_CONFIG } from './core'

export const useLoadingAnimations = () => {
  const { createAnimation, prefersReducedMotion } = useAnimation()

  // Shimmer animation
  const animateShimmer = useCallback((element: HTMLElement) => {
    if (prefersReducedMotion) return

    const shimmer = document.createElement('div')
    shimmer.style.cssText = `
      position: absolute;
      top: 0;
      left: -100%;
      width: 100%;
      height: 100%;
      background: linear-gradient(
        90deg,
        transparent,
        rgba(255, 215, 0, 0.1),
        transparent
      );
      z-index: 1;
    `
    
    element.style.position = 'relative'
    element.appendChild(shimmer)

    gsap.to(shimmer, {
      x: '200%',
      duration: 1.5,
      ease: 'none',
      repeat: -1,
    })

    return () => {
      if (shimmer.parentNode) {
        shimmer.parentNode.removeChild(shimmer)
      }
    }
  }, [prefersReducedMotion])

  // Pulse animation
  const animatePulse = useCallback((element: Element) => {
    if (prefersReducedMotion) return

    gsap.to(element, {
      opacity: 0.5,
      duration: 1,
      ease: 'power2.inOut',
      yoyo: true,
      repeat: -1,
    })
  }, [prefersReducedMotion])

  // Ring spinner animation
  const animateRingSpinner = useCallback((element: Element) => {
    if (prefersReducedMotion) return

    gsap.to(element, {
      rotation: 360,
      duration: 1,
      ease: 'none',
      repeat: -1,
    })
  }, [prefersReducedMotion])

  // Dots spinner animation
  const animateDotsSpinner = useCallback((elements: NodeList) => {
    if (prefersReducedMotion) return

    gsap.set(elements, { opacity: 0.3, scale: 0.8 })
    
    gsap.to(elements, {
      opacity: 1,
      scale: 1,
      duration: 0.5,
      ease: 'power2.inOut',
      stagger: 0.2,
      yoyo: true,
      repeat: -1,
    })
  }, [prefersReducedMotion])

  // Bar spinner animation
  const animateBarSpinner = useCallback((elements: NodeList) => {
    if (prefersReducedMotion) return

    gsap.set(elements, { scaleY: 0.3 })
    
    gsap.to(elements, {
      scaleY: 1,
      duration: 0.4,
      ease: 'power2.inOut',
      stagger: 0.1,
      yoyo: true,
      repeat: -1,
    })
  }, [prefersReducedMotion])

  // Wave animation
  const animateWave = useCallback((elements: NodeList) => {
    if (prefersReducedMotion) return

    gsap.set(elements, { y: 0 })
    
    gsap.to(elements, {
      y: -10,
      duration: 0.6,
      ease: 'power2.inOut',
      stagger: 0.1,
      yoyo: true,
      repeat: -1,
    })
  }, [prefersReducedMotion])

  // Bounce animation
  const animateBounce = useCallback((element: Element) => {
    if (prefersReducedMotion) return

    gsap.to(element, {
      y: -20,
      duration: 0.6,
      ease: 'power2.out',
      yoyo: true,
      repeat: -1,
    })
  }, [prefersReducedMotion])

  return {
    animateShimmer,
    animatePulse,
    animateRingSpinner,
    animateDotsSpinner,
    animateBarSpinner,
    animateWave,
    animateBounce,
  }
}

// Loading animation components
export const ShimmerLoader = ({ 
  className = '',
  width = '100%',
  height = '100%',
  borderRadius = '0.5rem'
}: {
  className?: string
  width?: string
  height?: string
  borderRadius?: string
}) => {
  const elementRef = useRef<HTMLDivElement>(null)
  const { animateShimmer } = useLoadingAnimations()

  useEffect(() => {
    if (!elementRef.current) return

    const cleanup = animateShimmer(elementRef.current)
    return cleanup
  }, [animateShimmer])

  return (
    <div 
      ref={elementRef}
      className={`shimmer-loader bg-gold/10 ${className}`}
      style={{ width, height, borderRadius }}
    />
  )
}

export const PulseLoader = ({ 
  className = '',
  size = 40,
  color = 'var(--gold)'
}: {
  className?: string
  size?: number
  color?: string
}) => {
  const elementRef = useRef<HTMLDivElement>(null)
  const { animatePulse } = useLoadingAnimations()

  useEffect(() => {
    if (!elementRef.current) return

    const cleanup = animatePulse(elementRef.current)
    return cleanup
  }, [animatePulse])

  return (
    <div 
      ref={elementRef}
      className={`pulse-loader ${className}`}
      style={{
        width: size,
        height: size,
        backgroundColor: color,
        borderRadius: '50%',
      }}
    />
  )
}

export const RingSpinner = ({ 
  className = '',
  size = 40,
  strokeWidth = 4,
  color = 'var(--gold)'
}: {
  className?: string
  size?: number
  strokeWidth?: number
  color?: string
}) => {
  const elementRef = useRef<SVGSVGElement>(null)
  const { animateRingSpinner } = useLoadingAnimations()

  useEffect(() => {
    if (!elementRef.current) return

    const cleanup = animateRingSpinner(elementRef.current)
    return cleanup
  }, [animateRingSpinner])

  return (
    <svg
      ref={elementRef}
      className={`ring-spinner ${className}`}
      width={size}
      height={size}
      viewBox="0 0 50 50"
    >
      <circle
        cx="25"
        cy="25"
        r="20"
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeDasharray="31.416 31.416"
        strokeLinecap="round"
      />
    </svg>
  )
}

export const DotsSpinner = ({ 
  className = '',
  dotSize = 8,
  color = 'var(--gold)'
}: {
  className?: string
  dotSize?: number
  color?: string
}) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const { animateDotsSpinner } = useLoadingAnimations()

  useEffect(() => {
    if (!containerRef.current) return

    const dots = containerRef.current.querySelectorAll('.dot')
    animateDotsSpinner(dots)
  }, [animateDotsSpinner])

  return (
    <div ref={containerRef} className={`dots-spinner flex gap-2 ${className}`}>
      {[0, 1, 2].map((index) => (
        <div
          key={index}
          className="dot"
          style={{
            width: dotSize,
            height: dotSize,
            backgroundColor: color,
            borderRadius: '50%',
          }}
        />
      ))}
    </div>
  )
}

export const BarSpinner = ({ 
  className = '',
  barCount = 5,
  barWidth = 4,
  barHeight = 20,
  color = 'var(--gold)'
}: {
  className?: string
  barCount?: number
  barWidth?: number
  barHeight?: number
  color?: string
}) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const { animateBarSpinner } = useLoadingAnimations()

  useEffect(() => {
    if (!containerRef.current) return

    const bars = containerRef.current.querySelectorAll('.bar')
    animateBarSpinner(bars)
  }, [animateBarSpinner])

  return (
    <div ref={containerRef} className={`bar-spinner flex gap-1 ${className}`}>
      {Array.from({ length: barCount }).map((_, index) => (
        <div
          key={index}
          className="bar"
          style={{
            width: barWidth,
            height: barHeight,
            backgroundColor: color,
            borderRadius: 2,
            transformOrigin: 'bottom',
          }}
        />
      ))}
    </div>
  )
}

export const WaveSpinner = ({ 
  className = '',
  dotCount = 5,
  dotSize = 8,
  color = 'var(--gold)'
}: {
  className?: string
  dotCount?: number
  dotSize?: number
  color?: string
}) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const { animateWave } = useLoadingAnimations()

  useEffect(() => {
    if (!containerRef.current) return

    const dots = containerRef.current.querySelectorAll('.wave-dot')
    animateWave(dots)
  }, [animateWave])

  return (
    <div ref={containerRef} className={`wave-spinner flex gap-1 ${className}`}>
      {Array.from({ length: dotCount }).map((_, index) => (
        <div
          key={index}
          className="wave-dot"
          style={{
            width: dotSize,
            height: dotSize,
            backgroundColor: color,
            borderRadius: '50%',
          }}
        />
      ))}
    </div>
  )
}

export const BounceSpinner = ({ 
  className = '',
  size = 20,
  color = 'var(--gold)'
}: {
  className?: string
  size?: number
  color?: string
}) => {
  const elementRef = useRef<HTMLDivElement>(null)
  const { animateBounce } = useLoadingAnimations()

  useEffect(() => {
    if (!elementRef.current) return

    const cleanup = animateBounce(elementRef.current)
    return cleanup
  }, [animateBounce])

  return (
    <div 
      ref={elementRef}
      className={`bounce-spinner ${className}`}
      style={{
        width: size,
        height: size,
        backgroundColor: color,
        borderRadius: '50%',
      }}
    />
  )
}

// Skeleton loading components
export const SkeletonText = ({ 
  lines = 3,
  className = '',
  lineHeight = 1.5,
  maxWidth = '100%'
}: {
  lines?: number
  className?: string
  lineHeight?: number
  maxWidth?: string
}) => {
  return (
    <div className={`skeleton-text ${className}`}>
      {Array.from({ length: lines }).map((_, index) => (
        <ShimmerLoader
          key={index}
          height={`${lineHeight}rem`}
          width={index === lines - 1 ? '70%' : maxWidth}
          borderRadius="0.25rem"
          className="mb-2"
        />
      ))}
    </div>
  )
}

export const SkeletonCard = ({ 
  className = '',
  showAvatar = false,
  showText = true,
  textLines = 3
}: {
  className?: string
  showAvatar?: boolean
  showText?: boolean
  textLines?: number
}) => {
  return (
    <div className={`skeleton-card p-6 bg-dark/20 rounded-lg ${className}`}>
      {showAvatar && (
        <div className="flex items-center space-x-4 mb-4">
          <ShimmerLoader width="48px" height="48px" borderRadius="50%" />
          <div className="flex-1">
            <ShimmerLoader height="20px" width="60%" className="mb-2" />
            <ShimmerLoader height="16px" width="40%" />
          </div>
        </div>
      )}
      {showText && <SkeletonText lines={textLines} />}
    </div>
  )
}

export const SkeletonButton = ({ 
  className = '',
  width = 120,
  height = 40
}: {
  className?: string
  width?: number
  height?: number
}) => {
  return (
    <ShimmerLoader
      className={`skeleton-button ${className}`}
      width={`${width}px`}
      height={`${height}px`}
      borderRadius="0.375rem"
    />
  )
}

export const SkeletonImage = ({ 
  className = '',
  width = '100%',
  height = 200,
  aspectRatio = '16/9'
}: {
  className?: string
  width?: string
  height?: number
  aspectRatio?: string
}) => {
  return (
    <ShimmerLoader
      className={`skeleton-image ${className}`}
      width={width}
      height={`${height}px`}
      borderRadius="0.5rem"
    />
  )
}

// Loading overlay component
export const LoadingOverlay = ({ 
  visible,
  children,
  type = 'ring',
  message = 'Loading...',
  className = ''
}: {
  visible: boolean
  children: React.ReactNode
  type?: 'ring' | 'dots' | 'bar' | 'wave' | 'bounce' | 'pulse'
  message?: string
  className?: string
}) => {
  const SpinnerComponent = {
    ring: RingSpinner,
    dots: DotsSpinner,
    bar: BarSpinner,
    wave: WaveSpinner,
    bounce: BounceSpinner,
    pulse: PulseLoader,
  }[type]

  return (
    <div className={`loading-overlay relative ${className}`}>
      {children}
      {visible && (
        <div className="absolute inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="text-center">
            <SpinnerComponent className="mb-4 mx-auto" />
            <p className="text-gold animate-pulse">{message}</p>
          </div>
        </div>
      )}
    </div>
  )
}

export default {
  useLoadingAnimations,
  ShimmerLoader,
  PulseLoader,
  RingSpinner,
  DotsSpinner,
  BarSpinner,
  WaveSpinner,
  BounceSpinner,
  SkeletonText,
  SkeletonCard,
  SkeletonButton,
  SkeletonImage,
  LoadingOverlay,
}
