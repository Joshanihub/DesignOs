'use client'

import React, { useState, useEffect, Suspense } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls, Environment } from '@react-three/drei'
import * as THREE from 'three'

// Spline embed component using iframe approach (since spline-rtf package wasn't found)
interface SplineEmbedProps {
  url: string
  width?: number | string
  height?: number | string
  className?: string
  autoPlay?: boolean
  loop?: boolean
  controls?: boolean
  background?: 'transparent' | 'white' | 'black'
  loading?: 'lazy' | 'eager'
  onLoad?: () => void
  onError?: (error: Error) => void
}

export default function SplineEmbed({
  url,
  width = '100%',
  height = '400px',
  className = '',
  autoPlay = true,
  loop = true,
  controls = true,
  background = 'transparent',
  loading = 'lazy',
  onLoad,
  onError
}: SplineEmbedProps) {
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  // Validate and format Spline URL
  const formatSplineUrl = (inputUrl: string) => {
    // Remove any trailing slashes
    const cleanUrl = inputUrl.replace(/\/$/, '')
    
    // Check if it's already a Spline embed URL
    if (cleanUrl.includes('spline.design')) {
      return cleanUrl
    }
    
    // Assume it's a Spline scene ID and construct the URL
    const sceneId = cleanUrl.split('/').pop() || cleanUrl
    return `https://spline.design/${sceneId}`
  }

  const embedUrl = formatSplineUrl(url)
  const iframeUrl = `${embedUrl}/embed`

  useEffect(() => {
    setIsLoading(true)
    setError(null)
  }, [url])

  const handleLoad = () => {
    setIsLoading(false)
    onLoad?.()
  }

  const handleError = () => {
    const error = new Error(`Failed to load Spline scene: ${url}`)
    setError(error)
    setIsLoading(false)
    onError?.(error)
  }

  // Generate iframe attributes
  const iframeProps = {
    src: iframeUrl,
    width,
    height,
    frameBorder: '0',
    loading,
    onLoad: handleLoad,
    onError: handleError,
    style: {
      border: 'none',
      borderRadius: '8px',
      background: background === 'transparent' ? 'transparent' : background,
      ...(isLoading && { opacity: 0.7 })
    },
    allow: 'autoplay; fullscreen; xr-spatial-tracking',
    allowFullScreen: true
  }

  if (error) {
    return (
      <div 
        className={`flex items-center justify-center bg-red-50 border border-red-200 rounded-lg ${className}`}
        style={{ width, height }}
      >
        <div className="text-center p-4">
          <div className="text-red-600 mb-2">⚠️ Spline Scene Error</div>
          <div className="text-red-500 text-sm">{error.message}</div>
          <button 
            onClick={() => window.open(embedUrl, '_blank')}
            className="mt-2 px-3 py-1 bg-red-600 text-white rounded text-sm hover:bg-red-700"
          >
            Open in Spline
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className={`relative ${className}`} style={{ width, height }}>
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-900 rounded-lg">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gold mx-auto mb-2"></div>
            <div className="text-gold text-sm">Loading Spline Scene...</div>
          </div>
        </div>
      )}
      
      <iframe {...iframeProps} />
      
      {!controls && (
        <div className="absolute top-2 right-2 bg-black bg-opacity-50 text-white px-2 py-1 rounded text-xs">
          Interactive 3D Scene
        </div>
      )}
    </div>
  )
}

// Spline Scene Gallery Component
interface SplineGalleryProps {
  scenes: Array<{
    id: string
    title: string
    description?: string
    url: string
    thumbnail?: string
  }>
  className?: string
  onSelect?: (scene: any) => void
}

export function SplineGallery({ scenes, className = '', onSelect }: SplineGalleryProps) {
  const [selectedScene, setSelectedScene] = useState(scenes[0])

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Main Scene Display */}
      <div className="w-full h-96 lg:h-[500px]">
        <SplineEmbed
          url={selectedScene.url}
          className="w-full h-full rounded-lg"
          onLoad={() => {
            // Scene loaded successfully - could add state management here if needed
            console.debug('Scene loaded:', selectedScene.title);
          }}
        />
      </div>

      {/* Scene Selection */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {scenes.map((scene) => (
          <button
            key={scene.id}
            onClick={() => {
              setSelectedScene(scene)
              onSelect?.(scene)
            }}
            className={`p-4 rounded-lg border-2 transition-all ${
              selectedScene.id === scene.id
                ? 'border-gold bg-gold/10'
                : 'border-gray-700 hover:border-gray-600 bg-[var(--dark2)]'
            }`}
          >
            <div className="aspect-video bg-gray-700 rounded mb-2 flex items-center justify-center">
              {scene.thumbnail ? (
                <img 
                  src={scene.thumbnail} 
                  alt={scene.title}
                  className="w-full h-full object-cover rounded"
                />
              ) : (
                <div className="text-[var(--text-muted)] text-3xl">🎨</div>
              )}
            </div>
            <div className="text-left">
              <div className="text-white font-medium text-sm">{scene.title}</div>
              {scene.description && (
                <div className="text-[var(--text-muted)] text-xs mt-1 line-clamp-2">
                  {scene.description}
                </div>
              )}
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}

// Spline Hero Background Component
interface SplineHeroProps {
  url: string
  className?: string
  overlayOpacity?: number
  children?: React.ReactNode
}

export function SplineHero({ 
  url, 
  className = '', 
  overlayOpacity = 0.3,
  children 
}: SplineHeroProps) {
  return (
    <div className={`relative w-full h-screen overflow-hidden ${className}`}>
      {/* Spline Background */}
      <div className="absolute inset-0">
        <SplineEmbed
          url={url}
          width="100%"
          height="100%"
          className="w-full h-full"
          background="black"
          controls={false}
        />
      </div>

      {/* Overlay */}
      {overlayOpacity > 0 && (
        <div 
          className="absolute inset-0 bg-black pointer-events-none"
          style={{ opacity: overlayOpacity }}
        />
      )}

      {/* Content */}
      <div className="relative z-10 h-full flex items-center justify-center">
        {children}
      </div>
    </div>
  )
}

// Spline Section Component
interface SplineSectionProps {
  url: string
  position: 'left' | 'right' | 'background'
  children: React.ReactNode
  className?: string
  reverse?: boolean
}

export function SplineSection({ 
  url, 
  position = 'left', 
  children, 
  className = '',
  reverse = false
}: SplineSectionProps) {
  const containerClasses = `
    relative w-full py-16 lg:py-24
    ${className}
  `

  const splineClasses = `
    ${position === 'background' ? 'absolute inset-0' : 'relative'}
    ${position === 'left' ? 'lg:w-1/2' : ''}
    ${position === 'right' ? 'lg:w-1/2' : ''}
  `

  const contentClasses = `
    relative z-10
    ${position === 'left' ? 'lg:w-1/2 lg:pl-12' : ''}
    ${position === 'right' ? 'lg:w-1/2 lg:pr-12' : ''}
    ${position === 'background' ? 'max-w-4xl mx-auto text-center' : ''}
  `

  const layoutClasses = reverse ? 'lg:flex-row-reverse' : ''

  return (
    <section className={containerClasses}>
      <div className={`container mx-auto px-6 flex flex-col lg:flex-row items-center gap-12 ${layoutClasses}`}>
        
        {/* Spline Scene */}
        <div className={splineClasses}>
          <div className={`${position === 'left' || position === 'right' ? 'h-96 lg:h-full' : 'h-96 lg:h-[500px]'}`}>
            <SplineEmbed
              url={url}
              className="w-full h-full rounded-lg"
              controls={position !== 'background'}
            />
          </div>
        </div>

        {/* Content */}
        <div className={contentClasses}>
          {children}
        </div>
      </div>
    </section>
  )
}

// Preset Spline scenes for quick use
export const SplinePresets = {
  abstract: {
    id: 'abstract-1',
    title: 'Abstract Forms',
    description: 'Floating geometric shapes with smooth animations',
    url: 'https://spline.design/abstract-geometric-scene'
  },
  particles: {
    id: 'particles-1',
    title: 'Particle Field',
    description: 'Interactive particle system with mouse effects',
    url: 'https://spline.design/particle-system'
  },
  morphing: {
    id: 'morphing-1',
    title: 'Shape Morphing',
    description: 'Smooth transitions between different forms',
    url: 'https://spline.design/morphing-shapes'
  },
  liquid: {
    id: 'liquid-1',
    title: 'Liquid Motion',
    description: 'Fluid dynamics simulation',
    url: 'https://spline.design/liquid-motion'
  },
  architectural: {
    id: 'arch-1',
    title: 'Architectural',
    description: 'Modern architectural visualization',
    url: 'https://spline.design/architecture'
  }
}

// URL validator for Spline scenes
export const validateSplineUrl = (url: string): boolean => {
  try {
    const urlObj = new URL(url)
    return urlObj.hostname.includes('spline.design') || urlObj.hostname.includes('spline.run')
  } catch {
    return false
  }
}

// Extract scene ID from Spline URL
export const extractSceneId = (url: string): string => {
  try {
    const urlObj = new URL(url)
    const pathParts = urlObj.pathname.split('/').filter(Boolean)
    return pathParts[pathParts.length - 1] || url
  } catch {
    return url.split('/').pop() || url
  }
}

