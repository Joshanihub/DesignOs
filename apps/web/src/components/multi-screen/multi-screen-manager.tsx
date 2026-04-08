'use client'

import React, { useState, useCallback, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MultiScreenGenerator } from '@/lib/multi-screen/screen-generator'
import { useScreenReader } from '@/hooks/use-accessibility'
import { ScreenDefinition, UserJourney, FlowConnection } from '@/lib/multi-screen/screen-generator'
import { Navigation } from '@/components/navigation'
import { SkipLink } from '@/components/accessibility/skip-link'

interface ScreenCanvas {
  screen: ScreenDefinition
  position: { x: number; y: number }
  scale: number
}

export default function MultiScreenManager() {
  const [journey, setJourney] = useState<UserJourney | null>(null)
  const [selectedScreen, setSelectedScreen] = useState<string | null>(null)
  const [canvases, setCanvases] = useState<ScreenCanvas[]>([])
  const [isGenerating, setIsGenerating] = useState(false)
  const [prompt, setPrompt] = useState('')
  const [screenCount, setScreenCount] = useState(5)
  const [targetPlatform, setTargetPlatform] = useState<'mobile' | 'web' | 'desktop'>('mobile')
  const [showFlows, setShowFlows] = useState(true)
  
  const { announce } = useScreenReader()
  const generator = new MultiScreenGenerator()
  
  // Generate complete user journey
  const generateJourney = useCallback(async () => {
    if (!prompt.trim()) {
      announce('Please enter a description for your user journey')
      return
    }
    
    setIsGenerating(true)
    announce('Generating user journey...')
    
    try {
      const generatedJourney = await generator.generateUserJourney(
        prompt,
        screenCount,
        targetPlatform
      )
      
      setJourney(generatedJourney)
      
      // Create canvases for each screen
      const newCanvases: ScreenCanvas[] = generatedJourney.screens.map((screen, index) => ({
        screen,
        position: {
          x: (index % 3) * 420,
          y: Math.floor(index / 3) * 300
        },
        scale: 0.8
      }))
      
      setCanvases(newCanvases)
      announce(`Generated ${generatedJourney.screens.length} screens for your journey`)
      
    } catch (error) {
      console.error('Error generating journey:', error)
      announce('Failed to generate user journey')
    } finally {
      setIsGenerating(false)
    }
  }, [prompt, screenCount, targetPlatform, announce, generator])
  
  // Handle screen selection
  const handleScreenSelect = useCallback((screenId: string) => {
    setSelectedScreen(screenId)
    const screen = journey?.screens.find(s => s.id === screenId)
    if (screen) {
      announce(`Selected screen: ${screen.name}`)
    }
  }, [journey, announce])
  
  // Handle canvas navigation
  const handleCanvasClick = useCallback((canvas: ScreenCanvas) => {
    setSelectedScreen(canvas.screen.id)
    announce(`Focused on ${canvas.screen.name}`)
  }, [announce])
  
  // Generate additional screen
  const generateAdditionalScreen = useCallback(async (context: string) => {
    if (!journey) return
    
    setIsGenerating(true)
    announce('Generating additional screen...')
    
    try {
      const newScreen = await generator.generateScreen(
        context,
        targetPlatform,
        `Journey: ${journey.name}`,
        journey.screens
      )
      
      setJourney(prev => prev ? {
        ...prev,
        screens: [...prev.screens, newScreen]
      } : null)
      
      // Add canvas for new screen
      const newCanvas: ScreenCanvas = {
        screen: newScreen,
        position: {
          x: (journey.screens.length % 3) * 420,
          y: Math.floor(journey.screens.length / 3) * 300
        },
        scale: 0.8
      }
      
      setCanvases(prev => [...prev, newCanvas])
      announce(`Added screen: ${newScreen.name}`)
      
    } catch (error) {
      console.error('Error generating additional screen:', error)
      announce('Failed to generate additional screen')
    } finally {
      setIsGenerating(false)
    }
  }, [journey, targetPlatform, announce, generator])
  
  // Generate flows between screens
  const generateFlows = useCallback(async () => {
    if (!journey || journey.screens.length < 2) {
      announce('Need at least 2 screens to generate flows')
      return
    }
    
    setIsGenerating(true)
    announce('Generating user flows...')
    
    try {
      const flows = await generator.generateFlows(
        journey.screens,
        journey.description
      )
      
      setJourney(prev => prev ? {
        ...prev,
        flows
      } : null)
      
      announce(`Generated ${flows.length} flow connections`)
      
    } catch (error) {
      console.error('Error generating flows:', error)
      announce('Failed to generate flows')
    } finally {
      setIsGenerating(false)
    }
  }, [journey, announce, generator])
  
  return (
    <div className="w-full h-screen bg-gray-50 dark:bg-gray-900 overflow-hidden">
      <SkipLink />
      <Navigation />
      {/* Control Panel */}
      <motion.div
        initial={{ opacity: 0, x: -300 }}
        animate={{ opacity: 1, x: 0 }}
        className="absolute top-0 left-0 h-full w-80 bg-white dark:bg-gray-800 shadow-lg border-r border-gray-200 dark:border-gray-600 z-50 overflow-y-auto"
      >
        <div className="p-6 space-y-6">
          <h1 className="text-xl font-bold text-gray-800 dark:text-gray-200 mb-6">
            Multi-Screen Journey
          </h1>
          
          {/* Journey Generation */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Journey Description
              </label>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Describe the user journey you want to create..."
                className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 resize-none"
                rows={4}
                aria-label="Journey description"
              />
            </div>
            
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Number of Screens
                </label>
                <select
                  value={screenCount}
                  onChange={(e) => setScreenCount(Number(e.target.value))}
                  className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200"
                  aria-label="Number of screens to generate"
                >
                  <option value={3}>3 Screens</option>
                  <option value={5}>5 Screens</option>
                  <option value={7}>7 Screens</option>
                  <option value={10}>10 Screens</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Target Platform
                </label>
                <select
                  value={targetPlatform}
                  onChange={(e) => setTargetPlatform(e.target.value as any)}
                  className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200"
                  aria-label="Target platform"
                >
                  <option value="mobile">Mobile</option>
                  <option value="web">Web</option>
                  <option value="desktop">Desktop</option>
                </select>
              </div>
            </div>
            
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={generateJourney}
              disabled={isGenerating || !prompt.trim()}
              className="w-full px-4 py-3 bg-gold text-white rounded-md hover:bg-gold/90 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors font-medium"
              aria-label="Generate user journey"
            >
              {isGenerating ? (
                <span className="flex items-center">
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    className="w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2"
                  />
                  Generating Journey...
                </span>
              ) : (
                'Generate Journey'
              )}
            </motion.button>
          </div>
          
          {/* Journey Actions */}
          {journey && (
            <div className="space-y-3 pt-4 border-t border-gray-200 dark:border-gray-600">
              <button
                onClick={generateFlows}
                disabled={isGenerating}
                className="w-full px-3 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 disabled:bg-gray-400 transition-colors text-sm font-medium"
                aria-label="Generate user flows"
              >
                Generate Flows
              </button>
              
              <button
                onClick={() => generateAdditionalScreen('Add a settings screen')}
                disabled={isGenerating}
                className="w-full px-3 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 disabled:bg-gray-400 transition-colors text-sm font-medium"
                aria-label="Add settings screen"
              >
                Add Settings Screen
              </button>
              
              <button
                onClick={() => setShowFlows(!showFlows)}
                className="w-full px-3 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-md hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors text-sm font-medium"
                aria-label={showFlows ? 'Hide flows' : 'Show flows'}
              >
                {showFlows ? 'Hide Flows' : 'Show Flows'}
              </button>
            </div>
          )}
          
          {/* Journey Info */}
          {journey && (
            <div className="pt-4 border-t border-gray-200 dark:border-gray-600">
              <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Journey Details
              </h3>
              <div className="space-y-2 text-xs text-gray-600 dark:text-gray-400">
                <p>Screens: {journey.screens.length}</p>
                <p>Flows: {journey.flows.length}</p>
                <p>Platform: {targetPlatform}</p>
              </div>
            </div>
          )}
        </div>
      </motion.div>
      
      {/* Canvas Area */}
      <div className="flex-1 ml-80 relative overflow-auto bg-gray-100 dark:bg-gray-800">
        <div className="relative w-full h-full" style={{ minHeight: '2000px' }}>
          {/* Flow Connections */}
          {showFlows && journey && (
            <svg className="absolute inset-0 pointer-events-none" style={{ zIndex: 1 }}>
              {journey.flows.map((flow, index) => {
                const fromCanvas = canvases.find(c => c.screen.id === flow.from)
                const toCanvas = canvases.find(c => c.screen.id === flow.to)
                
                if (!fromCanvas || !toCanvas) return null
                
                const x1 = fromCanvas.position.x + 150
                const y1 = fromCanvas.position.y + 75
                const x2 = toCanvas.position.x + 150
                const y2 = toCanvas.position.y + 75
                
                return (
                  <motion.g
                    key={index}
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.5, delay: index * 0.1 }}
                    d={`M ${x1} ${y1} L ${x2} ${y2}`}
                    stroke="var(--gold)"
                    strokeWidth="2"
                    fill="none"
                    markerEnd="url(#arrowhead)"
                  />
                )
              })}
              
              <defs>
                <marker
                  id="arrowhead"
                  markerWidth="10"
                  markerHeight="7"
                  refX="9"
                  refY="3.5"
                  orient="auto"
                >
                  <polygon
                    points="0 0, 10 3.5, 0 0 7"
                    fill="var(--gold)"
                  />
                </marker>
              </defs>
            </svg>
          )}
          
          {/* Screen Canvases */}
          <AnimatePresence>
            {canvases.map((canvas, index) => (
              <motion.div
                key={canvas.screen.id}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: canvas.scale }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ duration: 0.3 }}
                style={{
                  position: 'absolute',
                  left: `${canvas.position.x}px`,
                  top: `${canvas.position.y}px`,
                  transformOrigin: 'top left'
                }}
                className="cursor-pointer"
                onClick={() => handleCanvasClick(canvas)}
              >
                <div className={`w-80 h-56 bg-white dark:bg-gray-800 rounded-lg shadow-lg border-2 transition-all ${
                  selectedScreen === canvas.screen.id
                    ? 'border-gold shadow-gold/20'
                    : 'border-gray-300 dark:border-gray-600 hover:border-gold/50'
                }`}>
                  {/* Screen Header */}
                  <div className={`px-3 py-2 border-b ${
                    selectedScreen === canvas.screen.id
                      ? 'border-gold bg-gold/10'
                      : 'border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700'
                  }`}>
                    <h3 className="text-sm font-semibold text-gray-800 dark:text-gray-200">
                      {canvas.screen.name}
                    </h3>
                    <span className={`ml-2 px-2 py-1 text-xs rounded ${
                      canvas.screen.type === 'mobile' ? 'bg-blue-100 text-blue-700' :
                      canvas.screen.type === 'tablet' ? 'bg-purple-100 text-purple-700' :
                      'bg-green-100 text-green-700'
                    }`}>
                      {canvas.screen.type}
                    </span>
                  </div>
                  
                  {/* Screen Content */}
                  <div className="p-3">
                    <div className="text-xs text-gray-600 dark:text-gray-400 mb-2">
                      {canvas.screen.description}
                    </div>
                    
                    {/* Placeholder for screen elements */}
                    <div className="bg-gray-100 dark:bg-gray-700 rounded p-4">
                      <div className="text-center text-gray-500 dark:text-gray-400">
                        <div className="w-12 h-12 bg-gray-300 dark:bg-gray-600 rounded mx-auto mb-2"></div>
                        <p className="text-sm">Screen Content</p>
                        <p className="text-xs mt-1">Elements: {canvas.screen.elements.length}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
      
      {/* Accessibility */}
      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {isGenerating && 'Generating user journey...'}
        {journey && `Journey created with ${journey.screens.length} screens`}
        {selectedScreen && `Currently viewing: ${journey?.screens.find(s => s.id === selectedScreen)?.name}`}
      </div>
    </div>
  )
}
