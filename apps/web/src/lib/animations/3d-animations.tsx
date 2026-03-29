/**
 * DesignOS Animation System - 3D Animations
 * 
 * Three.js rotation, float, drift, spin. CSS perspective card flip.
 * isometric cube rotations.
 */

import React, { useEffect, useRef, useState, useCallback } from 'react'
import { gsap } from 'gsap'
import { useAnimation, ANIMATION_CONFIG } from './core'

export const use3DAnimations = () => {
  const { createAnimation, prefersReducedMotion } = useAnimation()

  // CSS 3D card flip
  const animateCardFlip = useCallback((
    element: Element,
    direction: 'x' | 'y' | 'z' = 'y',
    duration: number = ANIMATION_CONFIG.DURATION.NORMAL
  ) => {
    if (prefersReducedMotion) return

    const rotations = {
      x: { rotationX: 360 },
      y: { rotationY: 360 },
      z: { rotationZ: 360 },
    }

    gsap.set(element, { transformStyle: 'preserve-3d' })
    
    createAnimation(element, {
      ...rotations[direction],
      duration,
      ease: ANIMATION_CONFIG.EASING.SMOOTH,
    }, 'card-flip')
  }, [createAnimation, prefersReducedMotion])

  // Isometric cube rotation
  const animateIsometricCube = useCallback((
    container: Element,
    duration: number = 4
  ) => {
    if (prefersReducedMotion) return

    const faces = container.querySelectorAll('.cube-face')
    
    // Set up 3D perspective
    gsap.set(container, {
      transformStyle: 'preserve-3d',
      perspective: 1000,
    })

    // Position cube faces
    gsap.set(faces[0], { rotationY: 0, translateZ: 50 }) // Front
    gsap.set(faces[1], { rotationY: 90, translateZ: 50 }) // Right
    gsap.set(faces[2], { rotationY: 180, translateZ: 50 }) // Back
    gsap.set(faces[3], { rotationY: -90, translateZ: 50 }) // Left
    gsap.set(faces[4], { rotationX: 90, translateZ: 50 }) // Top
    gsap.set(faces[5], { rotationX: -90, translateZ: 50 }) // Bottom

    // Rotate the entire cube
    createAnimation(container, {
      rotationX: 360,
      rotationY: 360,
      duration,
      ease: ANIMATION_CONFIG.EASING.SMOOTH,
      repeat: -1,
    }, 'isometric-cube')
  }, [createAnimation, prefersReducedMotion])

  // 3D float animation
  const animate3DFloat = useCallback((
    element: Element,
    amplitude: number = 20,
    duration: number = 3
  ) => {
    if (prefersReducedMotion) return

    gsap.set(element, { transformStyle: 'preserve-3d' })
    
    const timeline = gsap.timeline({ repeat: -1, yoyo: true })
    
    timeline
      .to(element, {
        y: amplitude,
        rotationX: 10,
        rotationY: 10,
        duration: duration / 2,
        ease: 'sine.inOut',
      })
      .to(element, {
        y: -amplitude,
        rotationX: -10,
        rotationY: -10,
        duration: duration / 2,
        ease: 'sine.inOut',
      })
  }, [prefersReducedMotion])

  // 3D drift animation
  const animate3DDrift = useCallback((
    element: Element,
    radius: number = 50,
    duration: number = 6
  ) => {
    if (prefersReducedMotion) return

    gsap.set(element, { transformStyle: 'preserve-3d' })
    
    const timeline = gsap.timeline({ repeat: -1 })
    
    timeline
      .to(element, {
        x: radius,
        z: radius,
        rotationY: 45,
        duration: duration / 4,
        ease: 'sine.inOut',
      })
      .to(element, {
        x: radius,
        z: -radius,
        rotationY: 135,
        duration: duration / 4,
        ease: 'sine.inOut',
      })
      .to(element, {
        x: -radius,
        z: -radius,
        rotationY: 225,
        duration: duration / 4,
        ease: 'sine.inOut',
      })
      .to(element, {
        x: -radius,
        z: radius,
        rotationY: 315,
        duration: duration / 4,
        ease: 'sine.inOut',
      })
  }, [prefersReducedMotion])

  // 3D spin animation
  const animate3DSpin = useCallback((
    element: Element,
    axis: 'x' | 'y' | 'z' | 'all' = 'y',
    duration: number = 2
  ) => {
    if (prefersReducedMotion) return

    gsap.set(element, { transformStyle: 'preserve-3d' })
    
    const rotations = {
      x: { rotationX: 360 },
      y: { rotationY: 360 },
      z: { rotationZ: 360 },
      all: { rotationX: 360, rotationY: 360, rotationZ: 360 },
    }

    createAnimation(element, {
      ...rotations[axis],
      duration,
      ease: ANIMATION_CONFIG.EASING.SMOOTH,
      repeat: -1,
    }, '3d-spin')
  }, [createAnimation, prefersReducedMotion])

  // 3D carousel animation
  const animate3DCarousel = useCallback((
    container: Element,
    items: NodeList,
    radius: number = 150,
    duration: number = 10
  ) => {
    if (prefersReducedMotion) return

    gsap.set(container, { transformStyle: 'preserve-3d', perspective: 1000 })
    
    const itemCount = items.length
    const angleStep = 360 / itemCount

    items.forEach((item, index) => {
      const angle = angleStep * index
      const radians = (angle * Math.PI) / 180
      
      gsap.set(item, {
        rotationY: angle,
        translateZ: radius,
      })
    })

    createAnimation(container, {
      rotationY: 360,
      duration,
      ease: ANIMATION_CONFIG.EASING.SMOOTH,
      repeat: -1,
    }, '3d-carousel')
  }, [createAnimation, prefersReducedMotion])

  return {
    animateCardFlip,
    animateIsometricCube,
    animate3DFloat,
    animate3DDrift,
    animate3DSpin,
    animate3DCarousel,
  }
}

// 3D animation components
export const CardFlip3D = ({ 
  children, 
  direction = 'y',
  duration = 0.6,
  className = '',
  trigger = 'hover'
}: {
  children: React.ReactNode
  direction?: 'x' | 'y' | 'z'
  duration?: number
  className?: string
  trigger?: 'hover' | 'auto' | 'click'
}) => {
  const elementRef = useRef<HTMLDivElement>(null)
  const { animateCardFlip } = use3DAnimations()
  const [isFlipped, setIsFlipped] = useState(false)

  useEffect(() => {
    if (!elementRef.current) return

    if (trigger === 'auto') {
      animateCardFlip(elementRef.current, direction, duration)
    }
  }, [animateCardFlip, direction, duration, trigger])

  const handleClick = () => {
    if (trigger === 'click' && elementRef.current) {
      animateCardFlip(elementRef.current, direction, duration)
    }
  }

  const handleMouseEnter = () => {
    if (trigger === 'hover' && elementRef.current && !isFlipped) {
      animateCardFlip(elementRef.current, direction, duration)
      setIsFlipped(true)
    }
  }

  const handleMouseLeave = () => {
    if (trigger === 'hover') {
      setIsFlipped(false)
    }
  }

  return (
    <div 
      ref={elementRef}
      className={`card-flip-3d ${className}`}
      onClick={handleClick}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      style={{ transformStyle: 'preserve-3d' }}
    >
      {children}
    </div>
  )
}

export const IsometricCube = ({ 
  size = 100,
  className = '',
  duration = 4,
  colors = ['var(--gold)', 'var(--dark)', 'var(--mid)']
}: {
  size?: number
  className?: string
  duration?: number
  colors?: string[]
}) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const { animateIsometricCube } = use3DAnimations()

  useEffect(() => {
    if (!containerRef.current) return

    animateIsometricCube(containerRef.current, duration)
  }, [animateIsometricCube, duration])

  return (
    <div 
      ref={containerRef}
      className={`isometric-cube ${className}`}
      style={{ 
        width: size, 
        height: size, 
        transformStyle: 'preserve-3d',
        perspective: 1000,
      }}
    >
      <div className="cube-face" style={{ 
        width: size, 
        height: size, 
        background: colors[0],
        position: 'absolute',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '2rem',
        color: 'white',
        backfaceVisibility: 'hidden',
      }}>Front</div>
      <div className="cube-face" style={{ 
        width: size, 
        height: size, 
        background: colors[1],
        position: 'absolute',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '2rem',
        color: 'white',
        backfaceVisibility: 'hidden',
      }}>Right</div>
      <div className="cube-face" style={{ 
        width: size, 
        height: size, 
        background: colors[2],
        position: 'absolute',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '2rem',
        color: 'white',
        backfaceVisibility: 'hidden',
      }}>Back</div>
      <div className="cube-face" style={{ 
        width: size, 
        height: size, 
        background: colors[0],
        position: 'absolute',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '2rem',
        color: 'white',
        backfaceVisibility: 'hidden',
      }}>Left</div>
      <div className="cube-face" style={{ 
        width: size, 
        height: size, 
        background: colors[1],
        position: 'absolute',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '2rem',
        color: 'white',
        backfaceVisibility: 'hidden',
      }}>Top</div>
      <div className="cube-face" style={{ 
        width: size, 
        height: size, 
        background: colors[2],
        position: 'absolute',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '2rem',
        color: 'white',
        backfaceVisibility: 'hidden',
      }}>Bottom</div>
    </div>
  )
}

export const Float3D = ({ 
  children, 
  amplitude = 20,
  duration = 3,
  className = ''
}: {
  children: React.ReactNode
  amplitude?: number
  duration?: number
  className?: string
}) => {
  const elementRef = useRef<HTMLDivElement>(null)
  const { animate3DFloat } = use3DAnimations()

  useEffect(() => {
    if (!elementRef.current) return

    animate3DFloat(elementRef.current, amplitude, duration)
  }, [animate3DFloat, amplitude, duration])

  return (
    <div 
      ref={elementRef}
      className={`float-3d ${className}`}
      style={{ transformStyle: 'preserve-3d' }}
    >
      {children}
    </div>
  )
}

export const Drift3D = ({ 
  children, 
  radius = 50,
  duration = 6,
  className = ''
}: {
  children: React.ReactNode
  radius?: number
  duration?: number
  className?: string
}) => {
  const elementRef = useRef<HTMLDivElement>(null)
  const { animate3DDrift } = use3DAnimations()

  useEffect(() => {
    if (!elementRef.current) return

    animate3DDrift(elementRef.current, radius, duration)
  }, [animate3DDrift, radius, duration])

  return (
    <div 
      ref={elementRef}
      className={`drift-3d ${className}`}
      style={{ transformStyle: 'preserve-3d' }}
    >
      {children}
    </div>
  )
}

export const Spin3D = ({ 
  children, 
  axis = 'y',
  duration = 2,
  className = ''
}: {
  children: React.ReactNode
  axis?: 'x' | 'y' | 'z' | 'all'
  duration?: number
  className?: string
}) => {
  const elementRef = useRef<HTMLDivElement>(null)
  const { animate3DSpin } = use3DAnimations()

  useEffect(() => {
    if (!elementRef.current) return

    animate3DSpin(elementRef.current, axis, duration)
  }, [animate3DSpin, axis, duration])

  return (
    <div 
      ref={elementRef}
      className={`spin-3d ${className}`}
      style={{ transformStyle: 'preserve-3d' }}
    >
      {children}
    </div>
  )
}

export const Carousel3D = ({ 
  items,
  radius = 150,
  duration = 10,
  className = ''
}: {
  items: React.ReactNode[]
  radius?: number
  duration?: number
  className?: string
}) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const itemRefs = useRef<(HTMLDivElement | null)[]>([])
  const { animate3DCarousel } = use3DAnimations()

  useEffect(() => {
    if (!containerRef.current) return

    const itemElements = itemRefs.current.filter(Boolean) as Element[]
    animate3DCarousel(containerRef.current, itemElements as any, radius, duration)
  }, [animate3DCarousel, radius, duration, items.length])

  return (
    <div 
      ref={containerRef}
      className={`carousel-3d ${className}`}
      style={{ 
        transformStyle: 'preserve-3d',
        perspective: 1000,
        position: 'relative',
        width: '100%',
        height: '200px',
      }}
    >
      {items.map((item, index) => (
        <div
          key={index}
          ref={el => { itemRefs.current[index] = el }}
          className="carousel-item"
          style={{
            position: 'absolute',
            width: '120px',
            height: '120px',
            left: '50%',
            top: '50%',
            marginLeft: '-60px',
            marginTop: '-60px',
            transformStyle: 'preserve-3d',
            backfaceVisibility: 'hidden',
          }}
        >
          {item}
        </div>
      ))}
    </div>
  )
}

export default {
  use3DAnimations,
  CardFlip3D,
  IsometricCube,
  Float3D,
  Drift3D,
  Spin3D,
  Carousel3D,
}
