// @ts-nocheck
'use client'

import React, { useState, useEffect, useRef, useCallback } from 'react'

// Mouse Parallax Hook
interface MousePosition {
  x: number
  y: number
}

interface ParallaxLayer {
  speed: number
  direction?: 'opposite' | 'same'
  scale?: number
  rotation?: boolean
  blur?: boolean
}

export function useMouseParallax(containerRef?: React.RefObject<HTMLElement>) {
  const [mousePosition, setMousePosition] = useState<MousePosition>({ x: 0, y: 0 })
  const [isHovering, setIsHovering] = useState(false)
  const animationFrameRef = useRef<number>(null)

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!containerRef?.current) return

    const rect = containerRef.current.getBoundingClientRect()
    const centerX = rect.left + rect.width / 2
    const centerY = rect.top + rect.height / 2

    const x = (e.clientX - centerX) / (rect.width / 2)
    const y = (e.clientY - centerY) / (rect.height / 2)

    setMousePosition({ x, y })
  }, [containerRef])

  const handleMouseEnter = useCallback(() => {
    setIsHovering(true)
  }, [])

  const handleMouseLeave = useCallback(() => {
    setIsHovering(false)
    setMousePosition({ x: 0, y: 0 })
  }, [])

  useEffect(() => {
    const element = containerRef?.current || document.body

    element.addEventListener('mousemove', handleMouseMove)
    element.addEventListener('mouseenter', handleMouseEnter)
    element.addEventListener('mouseleave', handleMouseLeave)

    return () => {
      element.removeEventListener('mousemove', handleMouseMove)
      element.removeEventListener('mouseenter', handleMouseEnter)
      element.removeEventListener('mouseleave', handleMouseLeave)
    }
  }, [containerRef, handleMouseMove, handleMouseEnter, handleMouseLeave])

  const getTransform = useCallback((layer: ParallaxLayer) => {
    const { speed, direction = 'opposite', scale = 1, rotation = false, blur = false } = layer
    const multiplier = direction === 'opposite' ? -1 : 1

    const translateX = mousePosition.x * speed * 50 * multiplier
    const translateY = mousePosition.y * speed * 50 * multiplier
    const rotateX = rotation ? mousePosition.y * speed * 10 * multiplier : 0
    const rotateY = rotation ? mousePosition.x * speed * 10 * multiplier : 0
    const scaleValue = rotation ? 1 + (Math.abs(mousePosition.x) + Math.abs(mousePosition.y)) * speed * 0.1 : scale
    const blurValue = blur ? Math.abs(mousePosition.x) + Math.abs(mousePosition.y) * speed * 2 : 0

    return {
      transform: `
        translate3d(${translateX}px, ${translateY}px, 0)
        rotateX(${rotateX}deg)
        rotateY(${rotateY}deg)
        scale(${scaleValue})
      `,
      filter: blurValue > 0 ? `blur(${blurValue}px)` : 'none',
      transition: isHovering ? 'none' : 'all 0.3s ease-out'
    }
  }, [mousePosition, isHovering])

  return { mousePosition, isHovering, getTransform }
}

// Individual Parallax Layer Component
interface ParallaxLayerProps {
  children: React.ReactNode
  speed: number
  direction?: 'opposite' | 'same'
  scale?: number
  rotation?: boolean
  blur?: boolean
  className?: string
  style?: React.CSSProperties
}

export function ParallaxLayer({
  children,
  speed,
  direction = 'opposite',
  scale = 1,
  rotation = false,
  blur = false,
  className = '',
  style = {}
}: ParallaxLayerProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const { getTransform } = useMouseParallax(containerRef)

  return (
    <div
      ref={containerRef}
      className={`absolute inset-0 overflow-hidden ${className}`}
      style={style}
    >
      <div style={getTransform({ speed, direction, scale, rotation, blur })}>
        {children}
      </div>
    </div>
  )
}

// Multi-Layer Parallax Container
interface MouseParallaxProps {
  children?: React.ReactNode
  className?: string
  style?: React.CSSProperties
  layers?: Array<{
    speed: number
    direction?: 'opposite' | 'same'
    scale?: number
    rotation?: boolean
    blur?: boolean
    className?: string
    children: React.ReactNode
  }>
  enableOnMobile?: boolean
  disabled?: boolean
}

export default function MouseParallax({
  children,
  className = '',
  style = {},
  layers = [],
  enableOnMobile = false,
  disabled = false
}: MouseParallaxProps) {
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768)
    }
    
    checkMobile()
    window.addEventListener('resize', checkMobile)
    return () => window.removeEventListener('resize', checkMobile)
  }, [])

  if (disabled || (isMobile && !enableOnMobile)) {
    return <div className={className} style={style}>{children}</div>
  }

  if (layers.length > 0) {
    return (
      <div 
        className={`relative overflow-hidden ${className}`}
        style={{
          perspective: '1000px',
          transformStyle: 'preserve-3d',
          ...style
        }}
      >
        {layers.map((layer, index) => (
          <ParallaxLayer
            key={index}
            speed={layer.speed}
            direction={layer.direction}
            scale={layer.scale}
            rotation={layer.rotation}
            blur={layer.blur}
            className={layer.className}
          >
            {layer.children}
          </ParallaxLayer>
        ))}
      </div>
    )
  }

  return (
    <MouseParallaxContainer className={className} style={style}>
      {children}
    </MouseParallaxContainer>
  )
}

// Container for automatic parallax layers
interface MouseParallaxContainerProps {
  children: React.ReactNode
  className?: string
  style?: React.CSSProperties
}

function MouseParallaxContainer({ children, className = '', style = {} }: MouseParallaxContainerProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const { getTransform } = useMouseParallax(containerRef)

  return (
    <div
      ref={containerRef}
      className={`relative overflow-hidden ${className}`}
      style={{
        perspective: '1000px',
        transformStyle: 'preserve-3d',
        ...style
      }}
    >
      {React.Children.map(children, (child, index) => {
        if (React.isValidElement(child)) {
          const speed = parseFloat(child.props['data-parallax-speed'] || '1')
          const direction = child.props['data-parallax-direction'] || 'opposite'
          const scale = parseFloat(child.props['data-parallax-scale'] || '1')
          const rotation = child.props['data-parallax-rotation'] === 'true'
          const blur = child.props['data-parallax-blur'] === 'true'

          return (
            <div
              key={index}
              className="absolute inset-0"
              style={getTransform({ speed, direction, scale, rotation, blur })}
            >
              {child}
            </div>
          )
        }
        return child
      })}
    </div>
  )
}

// Hero Parallax Component with specific layers
interface HeroParallaxProps {
  background?: React.ReactNode
  midground?: React.ReactNode
  foreground?: React.ReactNode
  className?: string
  height?: string
}

export function HeroParallax({
  background,
  midground,
  foreground,
  className = '',
  height = '100vh'
}: HeroParallaxProps) {
  return (
    <MouseParallax
      className={`relative ${className}`}
      style={{ height }}
      layers={[
        {
          speed: 0.2,
          direction: 'opposite',
          className: 'z-10',
          children: background || (
            <div className="w-full h-full bg-gradient-to-br from-gray-900 to-black" />
          )
        },
        {
          speed: 0.5,
          direction: 'opposite',
          className: 'z-20',
          children: midground || (
            <div className="w-full h-full flex items-center justify-center">
              <div className="text-6xl font-bold text-gold opacity-20">DESIGNOS</div>
            </div>
          )
        },
        {
          speed: 0.8,
          direction: 'opposite',
          className: 'z-30',
          children: foreground || (
            <div className="w-full h-full flex items-center justify-center">
              <div className="text-center">
                <h1 className="text-4xl md:text-6xl font-bold text-white mb-4">
                  3D Experience
                </h1>
                <p className="text-xl text-gray-300">
                  Move your mouse to see the parallax effect
                </p>
              </div>
            </div>
          )
        }
      ]}
    />
  )
}

// Interactive Card with Parallax
interface ParallaxCardProps {
  children: React.ReactNode
  background?: React.ReactNode
  className?: string
  intensity?: number
}

export function ParallaxCard({
  children,
  background,
  className = '',
  intensity = 1
}: ParallaxCardProps) {
  return (
    <MouseParallax
      className={`relative rounded-lg overflow-hidden ${className}`}
      layers={[
        {
          speed: 0.3 * intensity,
          direction: 'opposite',
          children: background || (
            <div className="w-full h-full bg-gradient-to-br from-gold/20 to-transparent" />
          )
        },
        {
          speed: 0.8 * intensity,
          direction: 'opposite',
          children
        }
      ]}
    />
  )
}

// Parallax Image Gallery
interface ParallaxGalleryProps {
  images: Array<{
    src: string
    alt: string
    title?: string
  }>
  className?: string
  gap?: string
}

export function ParallaxGallery({
  images,
  className = '',
  gap = '2rem'
}: ParallaxGalleryProps) {
  return (
    <div className={`relative w-full h-96 ${className}`}>
      <MouseParallax
        layers={images.map((image, index) => ({
          speed: 0.2 + (index * 0.15),
          direction: index % 2 === 0 ? 'opposite' : 'same',
          scale: 0.9 + (index * 0.05),
          rotation: true,
          blur: index > 2,
          className: 'absolute flex items-center justify-center',
          children: (
            <img
              src={image.src}
              alt={image.alt}
              title={image.title}
              className="rounded-lg shadow-xl max-w-xs"
              style={{
                marginLeft: index > 0 ? gap : '0',
                zIndex: images.length - index
              }}
            />
          )
        }))}
      />
    </div>
  )
}

// Preset configurations
export const ParallaxPresets = {
  hero: {
    layers: [
      { speed: 0.1, direction: 'opposite' },
      { speed: 0.3, direction: 'opposite' },
      { speed: 0.6, direction: 'opposite' },
      { speed: 0.9, direction: 'opposite' }
    ]
  },
  subtle: {
    layers: [
      { speed: 0.05, direction: 'opposite' },
      { speed: 0.15, direction: 'opposite' },
      { speed: 0.25, direction: 'opposite' }
    ]
  },
  dramatic: {
    layers: [
      { speed: 0.4, direction: 'opposite', rotation: true },
      { speed: 0.8, direction: 'same', rotation: true, blur: true },
      { speed: 1.2, direction: 'opposite', scale: 1.1, blur: true }
    ]
  },
  card: {
    layers: [
      { speed: 0.2, direction: 'opposite' },
      { speed: 0.6, direction: 'opposite' }
    ]
  }
}

