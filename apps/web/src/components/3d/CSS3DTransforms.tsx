'use client'

import React, { useState, useRef, useEffect } from 'react'
import VanillaTilt from 'vanilla-tilt'

// Tilt on Hover Component (Vanilla Tilt.js style)
interface TiltCardProps {
  children: React.ReactNode
  maxTilt?: number
  scale?: number
  speed?: number
  glare?: boolean
  maxGlare?: number
  className?: string
  style?: React.CSSProperties
}

export function TiltCard({
  children,
  maxTilt = 15,
  scale = 1.05,
  speed = 300,
  glare = true,
  maxGlare = 0.8,
  className = '',
  style = {}
}: TiltCardProps) {
  const tiltRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (tiltRef.current) {
      const tiltInstance = VanillaTilt.init(tiltRef.current, {
        max: maxTilt,
        scale,
        speed,
        glare,
        'max-glare': maxGlare,
        perspective: 1000,
        transition: true,
        'axis': null,
        'reset-to-start': true,
        'full-page-listening': false,
        'mouse-event-element': undefined,
        'gyroscope': true
      }) as any

      return () => {
        if (tiltInstance && tiltInstance.destroy) {
          tiltInstance.destroy()
        }
      }
    }
  }, [maxTilt, scale, speed, glare, maxGlare])

  return (
    <div
      ref={tiltRef}
      className={`transform-gpu preserve-3d ${className}`}
      style={{
        transformStyle: 'preserve-3d',
        backfaceVisibility: 'hidden',
        ...style
      }}
    >
      {children}
    </div>
  )
}

// Flip Card Component
interface FlipCardProps {
  front: React.ReactNode
  back: React.ReactNode
  direction?: 'horizontal' | 'vertical'
  speed?: number
  className?: string
  autoFlip?: boolean
  autoFlipInterval?: number
}

export function FlipCard({
  front,
  back,
  direction = 'horizontal',
  speed = 600,
  className = '',
  autoFlip = false,
  autoFlipInterval = 3000
}: FlipCardProps) {
  const [isFlipped, setIsFlipped] = useState(false)

  useEffect(() => {
    if (autoFlip) {
      const interval = setInterval(() => {
        setIsFlipped(prev => !prev)
      }, autoFlipInterval)
      return () => clearInterval(interval)
    }
  }, [autoFlip, autoFlipInterval])

  const flipAxis = direction === 'horizontal' ? 'rotateY' : 'rotateX'
  const rotation = isFlipped ? 180 : 0

  return (
    <div
      className={`relative w-full h-full cursor-pointer ${className}`}
      style={{ perspective: '1000px' }}
      onClick={() => !autoFlip && setIsFlipped(!isFlipped)}
    >
      <div
        className="relative w-full h-full transition-transform ease-in-out"
        style={{
          transformStyle: 'preserve-3d',
          transition: `transform ${speed}ms`,
          transform: `${flipAxis}(${rotation}deg)`
        }}
      >
        {/* Front */}
        <div
          className="absolute inset-0 w-full h-full"
          style={{
            backfaceVisibility: 'hidden',
            transform: `${flipAxis}(0deg)`
          }}
        >
          {front}
        </div>

        {/* Back */}
        <div
          className="absolute inset-0 w-full h-full"
          style={{
            backfaceVisibility: 'hidden',
            transform: `${flipAxis}(180deg)`
          }}
        >
          {back}
        </div>
      </div>
    </div>
  )
}

// Isometric Card Grid Component
interface IsometricCardProps {
  children: React.ReactNode
  size?: number
  depth?: number
  color?: string
  shadowColor?: string
  className?: string
  style?: React.CSSProperties
}

export function IsometricCard({
  children,
  size = 200,
  depth = 20,
  color = '#1a1a1a',
  shadowColor = 'rgba(0, 0, 0, 0.3)',
  className = '',
  style = {}
}: IsometricCardProps) {
  return (
    <div
      className={`relative ${className}`}
      style={{
        width: `${size}px`,
        height: `${size}px`,
        transform: 'rotateX(60deg) rotateZ(45deg)',
        transformStyle: 'preserve-3d',
        ...style
      }}
    >
      {/* Top Face */}
      <div
        className="absolute inset-0 flex items-center justify-center"
        style={{
          background: color,
          border: '1px solid rgba(255, 255, 255, 0.1)',
          transform: `translateZ(${depth}px)`
        }}
      >
        {children}
      </div>

      {/* Left Face */}
      <div
        className="absolute"
        style={{
          width: `${size}px`,
          height: `${depth}px`,
          background: `linear-gradient(135deg, ${color} 0%, ${shadowColor} 100%)`,
          transform: `rotateX(-90deg) translateZ(${size / 2}px) translateY(-${depth / 2}px)`,
          transformOrigin: 'bottom'
        }}
      />

      {/* Right Face */}
      <div
        className="absolute"
        style={{
          width: `${size}px`,
          height: `${depth}px`,
          background: `linear-gradient(45deg, ${color} 0%, ${shadowColor} 100%)`,
          transform: `rotateX(-90deg) rotateY(90deg) translateZ(${size / 2}px) translateY(-${depth / 2}px)`,
          transformOrigin: 'bottom'
        }}
      />
    </div>
  )
}

// Perspective Scroll Effects Component
interface PerspectiveScrollProps {
  children: React.ReactNode
  intensity?: number
  direction?: 'up' | 'down' | 'left' | 'right'
  className?: string
}

export function PerspectiveScroll({
  children,
  intensity = 0.5,
  direction = 'up',
  className = ''
}: PerspectiveScrollProps) {
  const ref = useRef<HTMLDivElement>(null)
  const [transform, setTransform] = useState('')

  useEffect(() => {
    const handleScroll = () => {
      if (ref.current) {
        const rect = ref.current.getBoundingClientRect()
        const scrollY = window.scrollY
        const windowHeight = window.innerHeight
        
        // Calculate scroll progress
        const progress = (scrollY + windowHeight - rect.top) / (windowHeight + rect.height)
        const clampedProgress = Math.max(0, Math.min(1, progress))
        
        // Apply perspective transform based on direction
        let transformValue = ''
        switch (direction) {
          case 'up':
            transformValue = `translateY(${clampedProgress * intensity * 100}px) rotateX(${clampedProgress * 10}deg)`
            break
          case 'down':
            transformValue = `translateY(${-clampedProgress * intensity * 100}px) rotateX(${-clampedProgress * 10}deg)`
            break
          case 'left':
            transformValue = `translateX(${clampedProgress * intensity * 100}px) rotateY(${clampedProgress * 10}deg)`
            break
          case 'right':
            transformValue = `translateX(${-clampedProgress * intensity * 100}px) rotateY(${-clampedProgress * 10}deg)`
            break
        }
        
        setTransform(transformValue)
      }
    }

    window.addEventListener('scroll', handleScroll)
    handleScroll() // Initial call
    
    return () => window.removeEventListener('scroll', handleScroll)
  }, [intensity, direction])

  return (
    <div
      ref={ref}
      className={`transform-gpu ${className}`}
      style={{
        transform,
        transformStyle: 'preserve-3d',
        transition: 'transform 0.1s ease-out'
      }}
    >
      {children}
    </div>
  )
}

// 3D Carousel Component
interface Carousel3DProps {
  items: React.ReactNode[]
  radius?: number
  itemSize?: number
  autoRotate?: boolean
  rotationSpeed?: number
  className?: string
}

export function Carousel3D({
  items,
  radius = 200,
  itemSize = 150,
  autoRotate = false,
  rotationSpeed = 1,
  className = ''
}: Carousel3DProps) {
  const [rotation, setRotation] = useState(0)
  const [currentIndex, setCurrentIndex] = useState(0)

  useEffect(() => {
    if (autoRotate) {
      const interval = setInterval(() => {
        setRotation(prev => prev + rotationSpeed)
        setCurrentIndex(prev => (prev + 1) % items.length)
      }, 50)
      return () => clearInterval(interval)
    }
  }, [autoRotate, rotationSpeed, items.length])

  const handleItemClick = (index: number) => {
    const angleDiff = (index - currentIndex) * (360 / items.length)
    setRotation(prev => prev + angleDiff)
    setCurrentIndex(index)
  }

  return (
    <div
      className={`relative w-full h-full flex items-center justify-center ${className}`}
      style={{ perspective: '1200px' }}
    >
      <div
        className="relative"
        style={{
          width: `${radius * 2}px`,
          height: `${radius * 2}px`,
          transformStyle: 'preserve-3d',
          transform: `rotateY(${rotation}deg)`,
          transition: 'transform 0.5s ease-out'
        }}
      >
        {items.map((item, index) => {
          const angle = (index * 360) / items.length
          const radians = (angle * Math.PI) / 180
          const x = Math.sin(radians) * radius
          const z = Math.cos(radians) * radius

          return (
            <div
              key={index}
              className="absolute cursor-pointer"
              style={{
                width: `${itemSize}px`,
                height: `${itemSize}px`,
                transform: `translateX(${x}px) translateZ(${z}px) rotateY(${-angle}deg)`,
                transformStyle: 'preserve-3d',
                backfaceVisibility: 'hidden',
                opacity: index === currentIndex ? 1 : 0.7,
                transition: 'opacity 0.3s ease'
              }}
              onClick={() => handleItemClick(index)}
            >
              {item}
            </div>
          )
        })}
      </div>

      {/* Navigation Dots */}
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 flex gap-2">
        {items.map((_, index) => (
          <button
            key={index}
            onClick={() => handleItemClick(index)}
            className={`w-2 h-2 rounded-full transition-colors ${
              index === currentIndex ? 'bg-gold' : 'bg-gray-600'
            }`}
          />
        ))}
      </div>
    </div>
  )
}

// 3D Cube Component
interface Cube3DProps {
  faces: React.ReactNode[]
  size?: number
  autoRotate?: boolean
  rotationSpeed?: number
  className?: string
}

export function Cube3D({
  faces,
  size = 200,
  autoRotate = false,
  rotationSpeed = 1,
  className = ''
}: Cube3DProps) {
  const [rotation, setRotation] = useState({ x: 0, y: 0 })

  useEffect(() => {
    if (autoRotate) {
      const interval = setInterval(() => {
        setRotation(prev => ({
          x: prev.x + rotationSpeed * 0.5,
          y: prev.y + rotationSpeed
        }))
      }, 50)
      return () => clearInterval(interval)
    }
  }, [autoRotate, rotationSpeed])

  const halfSize = size / 2

  return (
    <div
      className={`relative ${className}`}
      style={{
        width: `${size}px`,
        height: `${size}px`,
        perspective: '800px'
      }}
    >
      <div
        className="relative w-full h-full"
        style={{
          transformStyle: 'preserve-3d',
          transform: `rotateX(${rotation.x}deg) rotateY(${rotation.y}deg)`,
          transition: 'transform 0.1s ease-out'
        }}
      >
        {/* Front */}
        <div
          className="absolute inset-0 flex items-center justify-center"
          style={{
            transform: `translateZ(${halfSize}px)`,
            backfaceVisibility: 'hidden'
          }}
        >
          {faces[0]}
        </div>

        {/* Back */}
        <div
          className="absolute inset-0 flex items-center justify-center"
          style={{
            transform: `rotateY(180deg) translateZ(${halfSize}px)`,
            backfaceVisibility: 'hidden'
          }}
        >
          {faces[1]}
        </div>

        {/* Right */}
        <div
          className="absolute inset-0 flex items-center justify-center"
          style={{
            transform: `rotateY(90deg) translateZ(${halfSize}px)`,
            backfaceVisibility: 'hidden'
          }}
        >
          {faces[2]}
        </div>

        {/* Left */}
        <div
          className="absolute inset-0 flex items-center justify-center"
          style={{
            transform: `rotateY(-90deg) translateZ(${halfSize}px)`,
            backfaceVisibility: 'hidden'
          }}
        >
          {faces[3]}
        </div>

        {/* Top */}
        <div
          className="absolute inset-0 flex items-center justify-center"
          style={{
            transform: `rotateX(90deg) translateZ(${halfSize}px)`,
            backfaceVisibility: 'hidden'
          }}
        >
          {faces[4]}
        </div>

        {/* Bottom */}
        <div
          className="absolute inset-0 flex items-center justify-center"
          style={{
            transform: `rotateX(-90deg) translateZ(${halfSize}px)`,
            backfaceVisibility: 'hidden'
          }}
        >
          {faces[5]}
        </div>
      </div>
    </div>
  )
}

// Preset configurations
export const CSS3DPresets = {
  goldCard: {
    maxTilt: 20,
    scale: 1.1,
    glare: true,
    maxGlare: 0.8
  },
  subtleTilt: {
    maxTilt: 10,
    scale: 1.02,
    glare: false
  },
  dramaticFlip: {
    direction: 'horizontal' as const,
    speed: 800
  },
  isometricGold: {
    size: 250,
    depth: 30,
    color: '#FFD700',
    shadowColor: 'rgba(255, 215, 0, 0.3)'
  },
  perspectiveScroll: {
    intensity: 0.8,
    direction: 'up' as const
  }
}

