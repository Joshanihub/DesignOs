'use client'

import React, { useState, useCallback, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useScreenReader } from '@/hooks/use-accessibility'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

interface ScreenConfig {
  id: string
  name: string
  type: 'desktop' | 'tablet' | 'mobile' | 'ultrawide' | 'custom'
  width: number
  height: number
  orientation: 'landscape' | 'portrait'
  scale: number
  content?: string
  design?: any
  generatedAt?: Date
}

interface MultiScreenPreviewProps {
  screens: ScreenConfig[]
  selectedScreen?: string | null
  onScreenSelect?: (screenId: string) => void
  onScreenUpdate?: (screenId: string, updates: Partial<ScreenConfig>) => void
  showControls?: boolean
  layout?: 'grid' | 'carousel' | 'stack'
  enableComparison?: boolean
}

export default function MultiScreenPreview({
  screens,
  selectedScreen,
  onScreenSelect,
  onScreenUpdate,
  showControls = true,
  layout = 'grid',
  enableComparison = false
}: MultiScreenPreviewProps) {
  const [currentScale, setCurrentScale] = useState(1)
  const [comparisonMode, setComparisonMode] = useState(false)
  const [activeComparison, setActiveComparison] = useState<string[]>([])
  const [viewportMode, setViewportMode] = useState<'preview' | 'actual'>('preview')
  const containerRef = useRef<HTMLDivElement>(null)
  
  const { announce } = useScreenReader()

  // Get device frame style
  const getDeviceFrame = (screen: ScreenConfig) => {
    const frames = {
      desktop: {
        borderRadius: '8px',
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
        border: '2px solid #374151'
      },
      tablet: {
        borderRadius: '12px',
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
        border: '2px solid #6B7280'
      },
      mobile: {
        borderRadius: '20px',
        boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
        border: '3px solid #1F2937'
      },
      ultrawide: {
        borderRadius: '4px',
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
        border: '1px solid #9CA3AF'
      },
      custom: {
        borderRadius: '6px',
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
        border: '2px solid #D1D5DB'
      }
    }

    return frames[screen.type] || frames.custom
  }

  // Calculate display dimensions
  const getDisplayDimensions = (screen: ScreenConfig) => {
    const baseScale = viewportMode === 'preview' ? screen.scale : 1
    const adjustedScale = baseScale * currentScale
    
    return {
      width: screen.width * adjustedScale,
      height: screen.height * adjustedScale
    }
  }

  // Handle screen selection
  const handleScreenSelect = useCallback((screenId: string) => {
    onScreenSelect?.(screenId)
    const screen = screens.find(s => s.id === screenId)
    announce(`Selected ${screen?.name} screen`)
  }, [screens, onScreenSelect, announce])

  // Toggle comparison mode
  const toggleComparison = useCallback((screenId: string) => {
    setActiveComparison(prev => {
      const isActive = prev.includes(screenId)
      if (isActive) {
        return prev.filter(id => id !== screenId)
      } else {
        return [...prev, screenId]
      }
    })
  }, [])

  // Zoom controls
  const zoomIn = useCallback(() => {
    setCurrentScale(prev => Math.min(2, prev + 0.1))
  }, [])

  const zoomOut = useCallback(() => {
    setCurrentScale(prev => Math.max(0.1, prev - 0.1))
  }, [])

  const resetZoom = useCallback(() => {
    setCurrentScale(1)
  }, [])

  // Export current view
  const exportView = useCallback(() => {
    if (!containerRef.current) return

    // Create canvas from current view
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')
    
    // This would need proper implementation based on actual content
    announce('Exporting current view...')
  }, [announce])

  // Render single screen
  const renderScreen = (screen: ScreenConfig, index: number) => {
    const isSelected = selectedScreen === screen.id
    const isComparing = comparisonMode && activeComparison.includes(screen.id)
    const dimensions = getDisplayDimensions(screen)
    const frameStyle = getDeviceFrame(screen)

    return (
      <motion.div
        key={screen.id}
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        whileHover={{ scale: 1.02 }}
        layout="position"
        className={`relative cursor-pointer ${
          isSelected ? 'ring-2 ring-gold' : ''
        } ${isComparing ? 'ring-2 ring-blue-500' : ''}`}
        onClick={() => handleScreenSelect(screen.id)}
      >
        {/* Device Frame */}
        <div
          className="bg-[var(--dark2)] overflow-hidden"
          style={{
            ...frameStyle,
            width: `${dimensions.width}px`,
            height: `${dimensions.height}px`
          }}
        >
          {/* Screen Content */}
          <div className="w-full h-full relative bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-700 dark:to-gray-800">
            {/* Mock Content */}
            <div className="absolute inset-0 p-4">
              <div className="h-full flex flex-col">
                {/* Header */}
                <div className="h-8 bg-gray-300 dark:bg-gray-600 rounded mb-2" />
                
                {/* Content Area */}
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-[var(--dark2)] dark:bg-gray-700 rounded w-3/4" />
                  <div className="h-4 bg-[var(--dark2)] dark:bg-gray-700 rounded w-1/2" />
                  <div className="h-4 bg-[var(--dark2)] dark:bg-gray-700 rounded w-5/6" />
                </div>
                
                {/* Footer */}
                <div className="h-6 bg-gray-300 dark:bg-gray-600 rounded mt-2" />
              </div>
            </div>

            {/* Screen Overlay Info */}
            <div className="absolute top-2 left-2 bg-black/70 text-white text-xs px-2 py-1 rounded">
              {screen.name}
            </div>
            
            <div className="absolute top-2 right-2 bg-black/70 text-white text-xs px-2 py-1 rounded">
              {screen.width}×{screen.height}
            </div>

            {/* Generation Status */}
            {screen.generatedAt && (
              <div className="absolute bottom-2 left-2 bg-black/70 text-white text-xs px-2 py-1 rounded">
                {screen.generatedAt.toLocaleTimeString()}
              </div>
            )}
          </div>
        </div>

        {/* Screen Controls */}
        {showControls && (
          <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <div className="flex space-x-1">
              {enableComparison && (
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    toggleComparison(screen.id)
                  }}
                  className={`p-1 rounded text-xs ${
                    isComparing 
                      ? 'bg-blue-500 text-white' 
                      : 'bg-[var(--dark2)] hover:bg-[var(--dark2)] dark:hover:bg-gray-600'
                  }`}
                  title={isComparing ? 'Remove from comparison' : 'Add to comparison'}
                >
                  {isComparing ? '✓' : '◯'}
                </button>
              )}
              
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  onScreenUpdate?.(screen.id, { 
                    scale: Math.min(1, screen.scale + 0.1) 
                  })
                }}
                className="p-1 bg-[var(--dark2)] rounded hover:bg-[var(--dark2)] dark:hover:bg-gray-600"
                title="Zoom in"
              >
                +
              </button>
              
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  onScreenUpdate?.(screen.id, { 
                    scale: Math.max(0.1, screen.scale - 0.1) 
                  })
                }}
                className="p-1 bg-[var(--dark2)] rounded hover:bg-[var(--dark2)] dark:hover:bg-gray-600"
                title="Zoom out"
              >
                -
              </button>
            </div>
          </div>
        )}
      </motion.div>
    )
  }

  // Render grid layout
  const renderGridLayout = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {screens.map((screen, index) => renderScreen(screen, index))}
    </div>
  )

  // Render carousel layout
  const renderCarouselLayout = () => (
    <div className="relative overflow-hidden">
      <div className="flex space-x-6 overflow-x-auto pb-4">
        {screens.map((screen, index) => (
          <div key={screen.id} className="flex-shrink-0">
            {renderScreen(screen, index)}
          </div>
        ))}
      </div>
      
      {/* Carousel Navigation */}
      {screens.length > 1 && (
        <div className="absolute top-1/2 left-4 right-4 flex justify-between -translate-y-1/2">
          <button
            onClick={() => {
              // Navigate to previous screen
              const currentIndex = screens.findIndex(s => s.id === selectedScreen)
              const prevIndex = currentIndex > 0 ? currentIndex - 1 : screens.length - 1
              handleScreenSelect(screens[prevIndex].id)
            }}
            className="p-2 bg-[var(--dark2)] rounded-full shadow-lg hover:bg-[var(--dark2)] dark:hover:bg-gray-700"
          >
            ←
          </button>
          <button
            onClick={() => {
              // Navigate to next screen
              const currentIndex = screens.findIndex(s => s.id === selectedScreen)
              const nextIndex = currentIndex < screens.length - 1 ? currentIndex + 1 : 0
              handleScreenSelect(screens[nextIndex].id)
            }}
            className="p-2 bg-[var(--dark2)] rounded-full shadow-lg hover:bg-[var(--dark2)] dark:hover:bg-gray-700"
          >
            →
          </button>
        </div>
      )}
    </div>
  )

  // Render stack layout
  const renderStackLayout = () => (
    <div className="space-y-6">
      {screens.map((screen, index) => (
        <div key={screen.id} className="relative">
          {renderScreen(screen, index)}
          
          {/* Connection Line */}
          {index < screens.length - 1 && (
            <div className="absolute left-1/2 bottom-0 transform -translate-x-1/2 translate-y-full">
              <div className="w-0.5 h-6 bg-gray-300 dark:bg-gray-600" />
              <div className="w-2 h-2 bg-gray-300 dark:bg-gray-600 rounded-full -translate-x-3/4" />
            </div>
          )}
        </div>
      ))}
    </div>
  )

  if (screens.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 bg-[var(--dark)] dark:bg-gray-900 rounded-lg">
        <div className="text-center">
          <div className="text-[var(--text-muted)] mb-2">
            No screens to preview
          </div>
          <div className="text-sm text-[var(--text-muted)] dark:text-[var(--text-muted)]">
            Generate or import screens to see them here
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-[var(--dark)] dark:bg-gray-900 rounded-lg p-6">
      {/* Controls Bar */}
      {showControls && (
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-4">
            {/* Layout Selector */}
            <div className="flex items-center space-x-2">
              <label className="text-sm font-medium text-[var(--text-muted)]">
                Layout:
              </label>
              <Select
                value={layout}
                onValueChange={(value) => {
                  announce(`Changed to ${value} layout`)
                }}
              >
                <SelectTrigger className="w-[120px] bg-[var(--dark2)] border-[var(--border)] h-8 text-xs">
                  <SelectValue placeholder="Layout" />
                </SelectTrigger>
                <SelectContent className="bg-[var(--dark2)] border-[var(--border)]">
                  <SelectItem value="grid" className="text-xs">Grid</SelectItem>
                  <SelectItem value="carousel" className="text-xs">Carousel</SelectItem>
                  <SelectItem value="stack" className="text-xs">Stack</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Viewport Mode */}
            <div className="flex items-center space-x-2">
              <label className="text-sm font-medium text-[var(--text-muted)]">
                View:
              </label>
              <Select
                value={viewportMode}
                onValueChange={(value) => setViewportMode(value as any)}
              >
                <SelectTrigger className="w-[120px] bg-[var(--dark2)] border-[var(--border)] h-8 text-xs">
                  <SelectValue placeholder="View" />
                </SelectTrigger>
                <SelectContent className="bg-[var(--dark2)] border-[var(--border)]">
                  <SelectItem value="preview" className="text-xs">Preview</SelectItem>
                  <SelectItem value="actual" className="text-xs">Actual Size</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Comparison Mode Toggle */}
            {enableComparison && (
              <button
                onClick={() => setComparisonMode(!comparisonMode)}
                className={`px-3 py-1 rounded-md text-sm font-medium ${
                  comparisonMode
                    ? 'bg-blue-500 text-white'
                    : 'bg-[var(--dark2)] dark:bg-gray-700 text-[var(--text-muted)]'
                }`}
              >
                {comparisonMode ? 'Comparing' : 'Compare'}
              </button>
            )}
          </div>

          <div className="flex items-center space-x-2">
            {/* Zoom Controls */}
            <div className="flex items-center space-x-1">
              <button
                onClick={zoomOut}
                className="p-1 bg-[var(--dark2)] border border-[var(--border)] rounded hover:bg-[var(--dark2)] dark:hover:bg-gray-700"
                title="Zoom out"
              >
                −
              </button>
              <span className="px-2 text-sm text-[var(--text-muted)] min-w-[3rem] text-center">
                {Math.round(currentScale * 100)}%
              </span>
              <button
                onClick={zoomIn}
                className="p-1 bg-[var(--dark2)] border border-[var(--border)] rounded hover:bg-[var(--dark2)] dark:hover:bg-gray-700"
                title="Zoom in"
              >
                +
              </button>
              <button
                onClick={resetZoom}
                className="p-1 bg-[var(--dark2)] border border-[var(--border)] rounded hover:bg-[var(--dark2)] dark:hover:bg-gray-700"
                title="Reset zoom"
              >
                ⟲
              </button>
            </div>

            {/* Export */}
            <button
              onClick={exportView}
              className="px-3 py-1 bg-green-600 text-white rounded-md text-sm hover:bg-green-700"
            >
              Export
            </button>
          </div>
        </div>
      )}

      {/* Screens Container */}
      <div ref={containerRef} className="min-h-[400px]">
        {layout === 'grid' && renderGridLayout()}
        {layout === 'carousel' && renderCarouselLayout()}
        {layout === 'stack' && renderStackLayout()}
      </div>

      {/* Comparison Info */}
      {comparisonMode && activeComparison.length > 0 && (
        <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
          <div className="text-sm text-blue-800 dark:text-blue-200">
            Comparing {activeComparison.length} screen(s)
          </div>
        </div>
      )}
    </div>
  )
}

