'use client'

import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react'
import { motion, useAnimation, AnimatePresence } from 'framer-motion'
import { useRouter } from 'next/navigation'
import { useScreenReader } from '@/hooks/use-accessibility'
import { useReducedMotion } from '@/hooks/use-accessibility'
import { Navigation } from '@/components/navigation'
import { SkipLink } from '@/components/accessibility/skip-link'
import { useUnifiedAuth } from '@/hooks/use-unified-auth'

interface CanvasElement {
  id: string
  x: number
  y: number
  width: number
  height: number
  type: 'component' | 'text' | 'image' | 'shape'
  content?: React.ReactNode
  style?: React.CSSProperties
  zIndex?: number
}

interface ViewportState {
  x: number
  y: number
  scale: number
}

export default function InfiniteCanvas() {
  const router = useRouter()
  const { isSignedIn, isLoading } = useUnifiedAuth()
  const [elements, setElements] = useState<CanvasElement[]>([])
  const [viewport, setViewport] = useState<ViewportState>({ x: 0, y: 0, scale: 1 })
  const [isDragging, setIsDragging] = useState<string | null>(null)
  const [selectedElement, setSelectedElement] = useState<string | null>(null)
  const [canvasSize] = useState({ width: 10000, height: 10000 })
  
  const canvasRef = useRef<HTMLDivElement>(null)
  const { announce } = useScreenReader()
  const prefersReducedMotion = useReducedMotion()
  
  const controlsAnimation = useAnimation()

  // Redirect if not authenticated
  useEffect(() => {
    if (!isLoading && !isSignedIn) {
      router.push('/sign-in')
    }
  }, [isLoading, isSignedIn, router])

  // Show loading while checking authentication
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[var(--gold)] mx-auto mb-4"></div>
          <p>Loading infinite canvas...</p>
        </div>
      </div>
    )
  }

  // Show authentication required if not signed in
  if (!isSignedIn) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-[var(--gold)] mb-4">Authentication Required</h1>
          <p className="mb-4">Please sign in to access the infinite canvas.</p>
          <button 
            onClick={() => router.push('/sign-in')}
            className="px-4 py-2 bg-[var(--gold)] text-[var(--dark)] rounded hover:bg-[var(--gold-light)]"
          >
            Go to Sign-in
          </button>
        </div>
      </div>
    )
  }
  
  // Handle canvas viewport transformations
  const handleWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault()
    const scaleDelta = e.deltaY > 0 ? 0.9 : 1.1
    setViewport(prev => ({
      ...prev,
      scale: Math.max(0.1, Math.min(5, prev.scale * scaleDelta))
    }))
    announce(`Zoom level: ${Math.round((viewport.scale * scaleDelta) * 100)}%`)
  }, [viewport.scale, announce])
  
  // Handle element dragging
  const handleElementDrag = useCallback((elementId: string, deltaX: number, deltaY: number) => {
    setElements(prev => prev.map(el => 
      el.id === elementId 
        ? { ...el, x: el.x + deltaX, y: el.y + deltaY }
        : el
    ))
  }, [])
  
  // Add new element to canvas
  const addElement = useCallback((type: CanvasElement['type']) => {
    const newElement: CanvasElement = {
      id: `element-${Date.now()}`,
      type,
      x: Math.random() * 2000,
      y: Math.random() * 2000,
      width: type === 'text' ? 200 : 150,
      height: type === 'text' ? 50 : 150,
      zIndex: elements.length
    }
    
    setElements(prev => [...prev, newElement])
    announce(`Added new ${type} element to canvas`)
  }, [elements.length, announce])
  
  // Canvas interaction handlers
  const handleCanvasClick = useCallback((e: React.MouseEvent) => {
    if (e.target === canvasRef.current) {
      setSelectedElement(null)
      announce('Deselected element')
    }
  }, [announce])
  
  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      switch(e.key) {
        case 'Delete':
        if (selectedElement) {
          setElements(prev => prev.filter(el => el.id !== selectedElement))
          announce('Deleted selected element')
          setSelectedElement(null)
        }
          break
        case 'ArrowUp':
          setViewport(prev => ({ ...prev, y: prev.y + 50 }))
          break
        case 'ArrowDown':
          setViewport(prev => ({ ...prev, y: prev.y - 50 }))
          break
        case 'ArrowLeft':
          setViewport(prev => ({ ...prev, x: prev.x + 50 }))
          break
        case 'ArrowRight':
          setViewport(prev => ({ ...prev, x: prev.x - 50 }))
          break
      }
    }
    
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [selectedElement])
  
  // Render canvas elements
  const renderElement = useCallback((element: CanvasElement) => {
    const baseStyle: React.CSSProperties = {
      position: 'absolute',
      left: `${element.x - viewport.x}px`,
      top: `${element.y - viewport.y}px`,
      width: `${element.width * viewport.scale}px`,
      height: `${element.height * viewport.scale}px`,
      transform: `scale(${viewport.scale})`,
      transformOrigin: 'top left',
      cursor: 'move',
      zIndex: element.zIndex,
      ...element.style
    }
    
    switch(element.type) {
      case 'component':
        return (
          <motion.div
            key={element.id}
            style={baseStyle}
            drag
            dragMomentum={false}
            dragElastic={0}
            onDragStart={() => {
              setIsDragging(element.id)
              setSelectedElement(element.id)
              announce(`Started dragging ${element.id}`)
            }}
            onDrag={(event, info) => {
              handleElementDrag(element.id, info.delta.x, info.delta.y)
            }}
            onDragEnd={() => {
              setIsDragging(null)
              announce(`Stopped dragging ${element.id}`)
            }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            animate={{
              scale: selectedElement === element.id ? 1.05 : 1,
              boxShadow: selectedElement === element.id 
                ? '0 0 20px rgba(255, 215, 0, 0.3)' 
                : '0 0 10px rgba(0, 0, 0, 0.1)'
            }}
            className="bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-600"
          >
            {element.content || (
              <div className="p-4 text-center">
                <div className="w-8 h-8 bg-gold rounded mb-2 mx-auto"></div>
                <p className="text-sm font-medium">Component</p>
              </div>
            )}
          </motion.div>
        )
      
      case 'text':
        return (
          <motion.div
            key={element.id}
            style={baseStyle}
            drag
            dragMomentum={false}
            onDragStart={() => {
              setIsDragging(element.id)
              setSelectedElement(element.id)
            }}
            onDrag={(event, info) => {
              handleElementDrag(element.id, info.delta.x, info.delta.y)
            }}
            onDragEnd={() => setIsDragging(null)}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            animate={{
              scale: selectedElement === element.id ? 1.05 : 1,
              boxShadow: selectedElement === element.id 
                ? '0 0 20px rgba(255, 215, 0, 0.3)' 
                : '0 0 10px rgba(0, 0, 0, 0.1)'
            }}
            className="bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-600 p-4"
          >
            <p className="text-gray-800 dark:text-gray-200 font-medium">
              {element.content || 'Sample Text'}
            </p>
          </motion.div>
        )
      
      case 'image':
        return (
          <motion.div
            key={element.id}
            style={baseStyle}
            drag
            dragMomentum={false}
            onDragStart={() => {
              setIsDragging(element.id)
              setSelectedElement(element.id)
            }}
            onDrag={(event, info) => {
              handleElementDrag(element.id, info.delta.x, info.delta.y)
            }}
            onDragEnd={() => setIsDragging(null)}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            animate={{
              scale: selectedElement === element.id ? 1.05 : 1,
              boxShadow: selectedElement === element.id 
                ? '0 0 20px rgba(255, 215, 0, 0.3)' 
                : '0 0 10px rgba(0, 0, 0, 0.1)'
            }}
            className="bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-600 overflow-hidden"
          >
            <div className="w-full h-full bg-gray-200 dark:bg-gray-600 flex items-center justify-center">
              <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0l4.586 4.586M4 16l4.586 4.586a2 2 0 012.828 0l4.586-4.586M12 4l4 4 4 4 0 00-4-4" />
              </svg>
            </div>
          </motion.div>
        )
      
      case 'shape':
        return (
          <motion.div
            key={element.id}
            style={{
              ...baseStyle,
              backgroundColor: element.style?.backgroundColor || 'var(--gold)',
              borderRadius: element.style?.borderRadius || '8px'
            }}
            drag
            dragMomentum={false}
            onDragStart={() => {
              setIsDragging(element.id)
              setSelectedElement(element.id)
            }}
            onDrag={(event, info) => {
              handleElementDrag(element.id, info.delta.x, info.delta.y)
            }}
            onDragEnd={() => setIsDragging(null)}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            animate={{
              scale: selectedElement === element.id ? 1.05 : 1,
              boxShadow: selectedElement === element.id 
                ? '0 0 20px rgba(255, 215, 0, 0.3)' 
                : '0 0 10px rgba(0, 0, 0, 0.1)'
            }}
            className="shadow-lg border border-gray-200 dark:border-gray-600"
          />
        )
      
      default:
        return null
    }
  }, [viewport, selectedElement, handleElementDrag])
  
  return (
    <div className="w-full h-screen bg-gray-50 dark:bg-gray-900 overflow-hidden relative">
      <SkipLink />
      <Navigation />
      {/* Canvas Controls */}
      <motion.div 
        initial={{ opacity: 0, y: -50 }}
        animate={{ opacity: 1, y: 0 }}
        className="absolute top-4 left-4 z-50 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-600 p-4 space-y-3"
      >
        <div className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Canvas Controls
        </div>
        
        <div className="space-y-2">
          <button
            onClick={() => addElement('component')}
            className="w-full px-3 py-2 bg-gold text-white rounded-md hover:bg-gold/90 transition-colors text-sm font-medium"
            aria-label="Add component to canvas"
          >
            Add Component
          </button>
          
          <button
            onClick={() => addElement('text')}
            className="w-full px-3 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors text-sm font-medium"
            aria-label="Add text to canvas"
          >
            Add Text
          </button>
          
          <button
            onClick={() => addElement('image')}
            className="w-full px-3 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors text-sm font-medium"
            aria-label="Add image to canvas"
          >
            Add Image
          </button>
          
          <button
            onClick={() => addElement('shape')}
            className="w-full px-3 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors text-sm font-medium"
            aria-label="Add shape to canvas"
          >
            Add Shape
          </button>
        </div>
        
        <div className="pt-2 border-t border-gray-200 dark:border-gray-600">
          <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">
            Zoom: {Math.round(viewport.scale * 100)}%
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-400">
            Position: ({Math.round(-viewport.x)}, {Math.round(-viewport.y)})
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-400">
            Elements: {elements.length}
          </div>
        </div>
      </motion.div>
      
      {/* Infinite Canvas */}
      <div 
        ref={canvasRef}
        className="w-full h-full cursor-move"
        onClick={handleCanvasClick}
        onWheel={handleWheel}
        role="application"
        aria-label="Infinite design canvas"
        tabIndex={0}
      >
        <div 
          style={{
            width: `${canvasSize.width * viewport.scale}px`,
            height: `${canvasSize.height * viewport.scale}px`,
            transform: `translate(${-viewport.x}px, ${-viewport.y}px)`,
            transformOrigin: '0 0'
          }}
          className="relative bg-white dark:bg-gray-800 shadow-2xl"
        >
          <AnimatePresence>
            {elements.map(element => (
              <motion.div
                key={element.id}
                initial={!prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.8 }}
                animate={!prefersReducedMotion ? { opacity: 1 } : { opacity: 1, scale: 1 }}
                exit={!prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.8 }}
                transition={{ duration: 0.2 }}
              >
                {renderElement(element)}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
      
      {/* Accessibility announcements */}
      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {selectedElement && `Selected: ${selectedElement}`}
        {isDragging && `Dragging: ${isDragging}`}
      </div>
    </div>
  )
}
