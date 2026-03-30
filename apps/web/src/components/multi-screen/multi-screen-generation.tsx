'use client'

import React, { useState, useCallback, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useScreenReader } from '@/hooks/use-accessibility'
import { useDataProvider } from '@/hooks/use-data-provider'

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
  isGenerating?: boolean
  generatedAt?: Date
}

interface MultiScreenGenerationProps {
  onScreensGenerated?: (screens: ScreenConfig[]) => void
  onScreenUpdate?: (screenId: string, updates: Partial<ScreenConfig>) => void
  maxScreens?: number
  enableResponsive?: boolean
  enableAI?: boolean
}

export default function MultiScreenGeneration({
  onScreensGenerated,
  onScreenUpdate,
  maxScreens = 6,
  enableResponsive = true,
  enableAI = true
}: MultiScreenGenerationProps) {
  const [screens, setScreens] = useState<ScreenConfig[]>([])
  const [selectedScreen, setSelectedScreen] = useState<string | null>(null)
  const [isGenerating, setIsGenerating] = useState(false)
  const [generationProgress, setGenerationProgress] = useState(0)
  const [prompt, setPrompt] = useState('')
  const [baseDesign, setBaseDesign] = useState<any>(null)
  const [syncMode, setSyncMode] = useState<'layout' | 'content' | 'style' | 'full'>('layout')
  const [showAdvanced, setShowAdvanced] = useState(false)
  
  const { announce } = useScreenReader()
  const { saveDesign, loadDesigns } = useDataProvider()
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Predefined screen configurations
  const screenTemplates: Partial<ScreenConfig>[] = [
    { type: 'desktop', width: 1920, height: 1080, name: 'Desktop HD' },
    { type: 'desktop', width: 2560, height: 1440, name: 'Desktop 2K' },
    { type: 'tablet', width: 1024, height: 768, name: 'Tablet Landscape' },
    { type: 'tablet', width: 768, height: 1024, name: 'Tablet Portrait' },
    { type: 'mobile', width: 375, height: 667, name: 'Mobile Small' },
    { type: 'mobile', width: 414, height: 896, name: 'Mobile Large' },
    { type: 'ultrawide', width: 3440, height: 1440, name: 'Ultrawide' },
    { type: 'custom', width: 1280, height: 720, name: 'Custom' }
  ]

  // Add new screen
  const addScreen = useCallback((template?: Partial<ScreenConfig>) => {
    if (screens.length >= maxScreens) {
      announce(`Maximum of ${maxScreens} screens reached`)
      return
    }

    const newScreen: ScreenConfig = {
      id: `screen-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      name: template?.name || `Screen ${screens.length + 1}`,
      type: template?.type || 'desktop',
      width: template?.width || 1920,
      height: template?.height || 1080,
      orientation: (template?.width || 1920) > (template?.height || 1080) ? 'landscape' : 'portrait',
      scale: 0.5,
      content: '',
      design: null,
      isGenerating: false
    }

    const updatedScreens = [...screens, newScreen]
    setScreens(updatedScreens)
    onScreensGenerated?.(updatedScreens)
    
    announce(`Added ${newScreen.name} screen`)
  }, [screens.length, maxScreens, announce, onScreensGenerated])

  // Remove screen
  const removeScreen = useCallback((screenId: string) => {
    const updatedScreens = screens.filter(screen => screen.id !== screenId)
    setScreens(updatedScreens)
    onScreensGenerated?.(updatedScreens)
    
    if (selectedScreen === screenId) {
      setSelectedScreen(null)
    }
    
    announce('Screen removed')
  }, [screens, selectedScreen, announce, onScreensGenerated])

  // Update screen
  const updateScreen = useCallback((screenId: string, updates: Partial<ScreenConfig>) => {
    const updatedScreens = screens.map(screen => 
      screen.id === screenId ? { ...screen, ...updates } : screen
    )
    setScreens(updatedScreens)
    onScreenUpdate?.(screenId, updates)
    onScreensGenerated?.(updatedScreens)
  }, [screens, onScreenUpdate, onScreensGenerated])

  // Generate screens from prompt
  const generateScreens = useCallback(async () => {
    if (!prompt.trim()) {
      announce('Please enter a prompt for screen generation')
      return
    }

    setIsGenerating(true)
    setGenerationProgress(0)
    announce('Generating multi-screen design...')

    try {
      // Start with base design if available
      const baseDesignData = baseDesign || screens[0]?.design

      // Generate screens for different sizes
      const screenConfigs = enableResponsive 
        ? [
            { type: 'desktop', width: 1920, height: 1080 },
            { type: 'tablet', width: 1024, height: 768 },
            { type: 'mobile', width: 375, height: 667 }
          ]
        : [
            { type: 'desktop', width: 1920, height: 1080 }
          ]

      const generatedScreens: ScreenConfig[] = []

      for (let i = 0; i < screenConfigs.length; i++) {
        const config = screenConfigs[i]
        setGenerationProgress((i / screenConfigs.length) * 100)

        // Mark screen as generating
        const existingScreen = screens[i]
        if (existingScreen) {
          updateScreen(existingScreen.id, { isGenerating: true })
        }

        // Simulate AI generation
        await new Promise(resolve => setTimeout(resolve, 1000))

        const screenData: ScreenConfig = {
          id: existingScreen?.id || `screen-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          name: `${config.type.charAt(0).toUpperCase() + config.type.slice(1)} ${config.width}x${config.height}`,
          type: config.type as ScreenConfig['type'],
          width: config.width,
          height: config.height,
          orientation: config.width > config.height ? 'landscape' : 'portrait',
          scale: 0.5,
          content: `Generated content for ${config.type}`,
          design: {
            type: config.type,
            prompt,
            width: config.width,
            height: config.height,
            generatedAt: new Date(),
            syncMode,
            baseDesign: baseDesignData
          },
          isGenerating: false,
          generatedAt: new Date()
        }

        if (existingScreen) {
          updateScreen(existingScreen.id, screenData)
        } else {
          generatedScreens.push(screenData)
        }
      }

      if (generatedScreens.length > 0) {
        const allScreens = [...screens, ...generatedScreens]
        setScreens(allScreens)
        onScreensGenerated?.(allScreens)
      }

      announce(`Successfully generated ${screenConfigs.length} screen(s)`)
    } catch (error) {
      console.error('Error generating screens:', error)
      announce('Error generating screens. Please try again.')
    } finally {
      setIsGenerating(false)
      setGenerationProgress(0)
    }
  }, [prompt, enableResponsive, baseDesign, screens, syncMode, announce, updateScreen, onScreensGenerated])

  // Sync screens
  const syncScreens = useCallback(async () => {
    if (screens.length === 0) return

    setIsGenerating(true)
    announce('Synchronizing screens...')

    try {
      const baseScreen = screens[0]
      if (!baseScreen?.design) return

      // Sync other screens based on mode
      for (let i = 1; i < screens.length; i++) {
        const screen = screens[i]
        setGenerationProgress((i / screens.length) * 100)

        // Simulate sync processing
        await new Promise(resolve => setTimeout(resolve, 500))

        const syncedDesign = {
          ...screen.design,
          [syncMode]: baseScreen.design[syncMode] || baseScreen.design
        }

        updateScreen(screen.id, {
          design: syncedDesign,
          generatedAt: new Date()
        })
      }

      announce('Screens synchronized successfully')
    } catch (error) {
      console.error('Error syncing screens:', error)
      announce('Error syncing screens. Please try again.')
    } finally {
      setIsGenerating(false)
      setGenerationProgress(0)
    }
  }, [screens, syncMode, announce, updateScreen])

  // Export screens
  const exportScreens = useCallback(() => {
    const exportData = {
      screens: screens.map(screen => ({
        id: screen.id,
        name: screen.name,
        type: screen.type,
        width: screen.width,
        height: screen.height,
        design: screen.design,
        generatedAt: screen.generatedAt
      })),
      metadata: {
        exportedAt: new Date(),
        prompt,
        syncMode,
        version: '1.0'
      }
    }

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `multi-screen-design-${Date.now()}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)

    announce('Multi-screen design exported')
  }, [screens, prompt, syncMode, announce])

  // Import screens
  const importScreens = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target?.result as string)
        if (data.screens && Array.isArray(data.screens)) {
          setScreens(data.screens)
          onScreensGenerated?.(data.screens)
          setPrompt(data.metadata?.prompt || '')
          setSyncMode(data.metadata?.syncMode || 'layout')
          announce('Multi-screen design imported successfully')
        }
      } catch (error) {
        announce('Error importing design file')
      }
    }
    reader.readAsText(file)
  }, [onScreensGenerated, announce])

  // Get screen preview style
  const getScreenStyle = (screen: ScreenConfig) => ({
    width: `${screen.width * screen.scale}px`,
    height: `${screen.height * screen.scale}px`,
    backgroundColor: 'var(--dark)',
    border: '2px solid var(--gold)',
    borderRadius: '8px',
    overflow: 'hidden',
    position: 'relative' as const,
    cursor: selectedScreen === screen.id ? 'pointer' : 'default'
  })

  return (
    <div className="p-6 bg-gray-50 dark:bg-gray-900 min-h-screen">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Multi-Screen Design Generation
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Generate responsive designs for multiple screen sizes simultaneously
          </p>
        </div>

        {/* Controls */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 mb-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Prompt Input */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Design Prompt
              </label>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Describe the design you want to generate..."
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-gold dark:bg-gray-700 dark:text-white"
                rows={3}
              />
            </div>

            {/* Sync Mode */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Sync Mode
              </label>
              <select
                value={syncMode}
                onChange={(e) => setSyncMode(e.target.value as 'layout' | 'content' | 'style' | 'full')}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-gold dark:bg-gray-700 dark:text-white"
              >
                <option value="layout">Layout Only</option>
                <option value="content">Content Only</option>
                <option value="style">Style Only</option>
                <option value="full">Full Design</option>
              </select>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap gap-3 mt-6">
            <button
              onClick={generateScreens}
              disabled={isGenerating || !prompt.trim()}
              className="px-4 py-2 bg-gold text-black rounded-md hover:bg-gold/90 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
            >
              {isGenerating ? 'Generating...' : 'Generate Screens'}
            </button>

            <button
              onClick={syncScreens}
              disabled={isGenerating || screens.length === 0}
              className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
            >
              Sync Screens
            </button>

            <button
              onClick={() => fileInputRef.current?.click()}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 font-medium"
            >
              Import Design
            </button>

            <button
              onClick={exportScreens}
              disabled={screens.length === 0}
              className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
            >
              Export Design
            </button>

            <button
              onClick={() => setShowAdvanced(!showAdvanced)}
              className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 font-medium"
            >
              {showAdvanced ? 'Hide Advanced' : 'Show Advanced'}
            </button>
          </div>

          {/* Progress Bar */}
          <AnimatePresence>
            {isGenerating && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-4"
              >
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <motion.div
                    className="bg-gold h-2 rounded-full"
                    style={{ width: `${generationProgress}%` }}
                    initial={{ width: 0 }}
                    animate={{ width: `${generationProgress}%` }}
                  />
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                  {Math.round(generationProgress)}% complete
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Advanced Options */}
        <AnimatePresence>
          {showAdvanced && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 mb-8"
            >
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Advanced Options
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      checked={enableResponsive}
                      readOnly
                      className="rounded text-gold focus:ring-gold"
                    />
                    <span className="text-sm text-gray-700 dark:text-gray-300">
                      Enable Responsive Generation
                    </span>
                  </label>
                </div>

                <div>
                  <label className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      checked={enableAI}
                      readOnly
                      className="rounded text-gold focus:ring-gold"
                    />
                    <span className="text-sm text-gray-700 dark:text-gray-300">
                      Enable AI Enhancement
                    </span>
                  </label>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Max Screens
                  </label>
                  <input
                    type="number"
                    value={maxScreens}
                    readOnly
                    min="1"
                    max="10"
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-gold dark:bg-gray-700 dark:text-white"
                  />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Screen Templates */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 mb-8">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Add Screen Templates
          </h3>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {screenTemplates.map((template, index) => (
              <button
                key={index}
                onClick={() => addScreen(template)}
                className="p-3 border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700 text-left"
              >
                <div className="font-medium text-sm text-gray-900 dark:text-white">
                  {template.name}
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-400">
                  {template.width} × {template.height}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Screens Grid */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Generated Screens ({screens.length}/{maxScreens})
            </h3>
            
            {screens.length > 0 && (
              <button
                onClick={() => addScreen()}
                className="px-3 py-1 bg-gold text-black rounded-md hover:bg-gold/90 text-sm font-medium"
              >
                Add Custom Screen
              </button>
            )}
          </div>

          {screens.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-gray-500 dark:text-gray-400 mb-4">
                No screens generated yet
              </div>
              <button
                onClick={() => addScreen()}
                className="px-4 py-2 bg-gold text-black rounded-md hover:bg-gold/90 font-medium"
              >
                Add First Screen
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {screens.map((screen, index) => (
                <motion.div
                  key={screen.id}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  whileHover={{ scale: 1.02 }}
                  className={`relative group cursor-pointer ${
                    selectedScreen === screen.id ? 'ring-2 ring-gold' : ''
                  }`}
                  onClick={() => setSelectedScreen(screen.id)}
                >
                  {/* Screen Preview */}
                  <div style={getScreenStyle(screen)}>
                    {screen.isGenerating ? (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                        <div className="text-white text-sm">Generating...</div>
                      </div>
                    ) : (
                      <div className="p-2">
                        <div className="text-xs text-gray-400 mb-1">
                          {screen.type} • {screen.width}×{screen.height}
                        </div>
                        {screen.design && (
                          <div className="text-xs text-gray-300">
                            Generated: {screen.generatedAt?.toLocaleTimeString()}
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Screen Controls */}
                  <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <div className="flex space-x-1">
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          updateScreen(screen.id, { scale: Math.min(1, screen.scale + 0.1) })
                        }}
                        className="p-1 bg-white dark:bg-gray-700 rounded hover:bg-gray-100 dark:hover:bg-gray-600"
                        title="Zoom in"
                      >
                        +
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          updateScreen(screen.id, { scale: Math.max(0.1, screen.scale - 0.1) })
                        }}
                        className="p-1 bg-white dark:bg-gray-700 rounded hover:bg-gray-100 dark:hover:bg-gray-600"
                        title="Zoom out"
                      >
                        -
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          removeScreen(screen.id)
                        }}
                        className="p-1 bg-red-500 text-white rounded hover:bg-red-600"
                        title="Remove screen"
                      >
                        ×
                      </button>
                    </div>
                  </div>

                  {/* Screen Info */}
                  <div className="mt-2">
                    <div className="font-medium text-sm text-gray-900 dark:text-white">
                      {screen.name}
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">
                      {screen.type} • {screen.width}×{screen.height}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>

        {/* Hidden File Input */}
        <input
          ref={fileInputRef}
          type="file"
          accept=".json"
          onChange={importScreens}
          className="hidden"
        />
      </div>
    </div>
  )
}
