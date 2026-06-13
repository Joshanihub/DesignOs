'use client'

import React, { useState, useCallback, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MultiScreenGenerator } from '@/lib/multi-screen/screen-generator'
import { useScreenReader } from '@/hooks/use-accessibility'
import { ScreenDefinition, UserJourney, FlowConnection } from '@/lib/multi-screen/screen-generator'
import { Navigation } from '@/components/navigation'
import { SkipLink } from '@/components/accessibility/skip-link'
import { useSearchParams } from 'next/navigation'

interface ScreenCanvas {
  screen: ScreenDefinition
  position: { x: number; y: number }
  scale: number
}

export default function MultiScreenManager() {
  const searchParams = useSearchParams()
  const initialProjectId = searchParams.get('projectId') || searchParams.get('id')
  const [projectId, setProjectId] = useState<string | null>(initialProjectId)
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

  const buildCanvases = useCallback((screens: ScreenDefinition[]): ScreenCanvas[] => (
    screens.map((screen, index) => ({
      screen,
      position: {
        x: (index % 3) * 420,
        y: Math.floor(index / 3) * 300
      },
      scale: 0.8
    }))
  ), [])

  const persistJourney = useCallback(async (nextJourney: UserJourney) => {
    try {
      const response = await fetch(projectId ? `/api/projects/${projectId}` : '/api/projects', {
        method: projectId ? 'PUT' : 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: nextJourney.name || 'Multi-Screen Journey',
          description: nextJourney.description,
          framework: 'HTML',
          htmlContent: JSON.stringify(nextJourney),
          canvasState: {
            type: 'multi-screen',
            data: nextJourney,
            version: '1.0',
          },
          metadata: {
            type: 'multi-screen',
            designType: 'multi-screen',
            projectType: 'multi-screen',
          },
        }),
      })

      if (!response.ok) return

      const payload = await response.json()
      const savedProject = payload.project || payload
      if (!projectId && savedProject?.id) {
        setProjectId(savedProject.id)
        const url = new URL(window.location.href)
        url.searchParams.set('projectId', savedProject.id)
        window.history.replaceState({}, '', url.toString())
      }
    } catch (error) {
      console.warn('[MultiScreen] Failed to save journey:', error)
    }
  }, [projectId])

  useEffect(() => {
    if (!projectId) return

    let cancelled = false

    async function loadSavedProject() {
      try {
        const response = await fetch(`/api/projects/${projectId}`, {
          credentials: 'include',
          cache: 'no-store',
        })

        if (!response.ok) return

        const project = await response.json()
        const savedJourney =
          project.canvasState?.data ||
          project.canvas_state?.data ||
          project.componentTree?.data ||
          project.component_tree?.data

        if (!cancelled && savedJourney?.screens) {
          setJourney(savedJourney)
          setCanvases(buildCanvases(savedJourney.screens))
          setPrompt(savedJourney.description || '')
          setTargetPlatform(savedJourney.screens[0]?.type || 'mobile')
          setScreenCount(savedJourney.screens.length)
          announce(`Loaded journey: ${savedJourney.name || 'Untitled journey'}`)
        }
      } catch (error) {
        console.warn('[MultiScreen] Failed to restore project state:', error)
      }
    }

    loadSavedProject()

    return () => {
      cancelled = true
    }
  }, [projectId, buildCanvases, announce])
  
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
      setCanvases(buildCanvases(generatedJourney.screens))
      persistJourney(generatedJourney)
      announce(`Generated ${generatedJourney.screens.length} screens for your journey`)
      
    } catch (error) {
      console.error('Error generating journey:', error)
      announce('Failed to generate user journey')
    } finally {
      setIsGenerating(false)
    }
  }, [prompt, screenCount, targetPlatform, announce, generator, buildCanvases, persistJourney])
  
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
      
      const nextJourney = {
        ...journey,
        screens: [...journey.screens, newScreen]
      }
      setJourney(nextJourney)
      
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
      persistJourney(nextJourney)
      announce(`Added screen: ${newScreen.name}`)
      
    } catch (error) {
      console.error('Error generating additional screen:', error)
      announce('Failed to generate additional screen')
    } finally {
      setIsGenerating(false)
    }
  }, [journey, targetPlatform, announce, generator, persistJourney])
  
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
      
      const nextJourney = { ...journey, flows }
      setJourney(nextJourney)
      persistJourney(nextJourney)
      
      announce(`Generated ${flows.length} flow connections`)
      
    } catch (error) {
      console.error('Error generating flows:', error)
      announce('Failed to generate flows')
    } finally {
      setIsGenerating(false)
    }
  }, [journey, announce, generator])
  
  return (
    <div className="w-full h-screen bg-[var(--dark)] dark:bg-gray-900 overflow-hidden">
      <SkipLink />
      <Navigation />
      {/* Control Panel */}
      <motion.div
        initial={{ opacity: 0, x: -300 }}
        animate={{ opacity: 1, x: 0 }}
        className="absolute top-0 left-0 h-full w-80 bg-[var(--dark2)] shadow-lg border-r border-[var(--border)] z-50 overflow-y-auto"
      >
        <div className="p-6 space-y-6">
          <h1 className="text-xl font-bold text-[var(--text)] mb-6">
            Multi-Screen Journey
          </h1>
          
          {/* Journey Generation */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-[var(--text-muted)] mb-2">
                Journey Description
              </label>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Describe the user journey you want to create..."
                className="w-full p-3 border border-[var(--border)] rounded-md bg-[var(--dark2)] text-[var(--text)] resize-none"
                rows={4}
                aria-label="Journey description"
              />
            </div>
            
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-[var(--text-muted)] mb-2">
                  Number of Screens
                </label>
                <select
                  value={screenCount}
                  onChange={(e) => setScreenCount(Number(e.target.value))}
                  className="w-full p-2 border border-[var(--border)] rounded-md bg-[var(--dark2)] text-[var(--text)]"
                  aria-label="Number of screens to generate"
                >
                  <option value={3}>3 Screens</option>
                  <option value={5}>5 Screens</option>
                  <option value={7}>7 Screens</option>
                  <option value={10}>10 Screens</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-[var(--text-muted)] mb-2">
                  Target Platform
                </label>
                <select
                  value={targetPlatform}
                  onChange={(e) => setTargetPlatform(e.target.value as any)}
                  className="w-full p-2 border border-[var(--border)] rounded-md bg-[var(--dark2)] text-[var(--text)]"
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
            <div className="space-y-3 pt-4 border-t border-[var(--border)]">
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
                className="w-full px-3 py-2 bg-[var(--dark2)] dark:bg-gray-700 text-[var(--text-muted)] rounded-md hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors text-sm font-medium"
                aria-label={showFlows ? 'Hide flows' : 'Show flows'}
              >
                {showFlows ? 'Hide Flows' : 'Show Flows'}
              </button>
            </div>
          )}
          
          {/* Journey Info */}
          {journey && (
            <div className="pt-4 border-t border-[var(--border)]">
              <h3 className="text-sm font-medium text-[var(--text-muted)] mb-2">
                Journey Details
              </h3>
              <div className="space-y-2 text-xs text-[var(--text-muted)]">
                <p>Screens: {journey.screens.length}</p>
                <p>Flows: {journey.flows.length}</p>
                <p>Platform: {targetPlatform}</p>
              </div>
            </div>
          )}
        </div>
      </motion.div>
      
      {/* Canvas Area */}
      <div className="flex-1 ml-80 relative overflow-auto bg-[var(--dark2)] dark:bg-[var(--dark2)]">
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
                <div className={`w-80 h-56 bg-[var(--dark2)] rounded-lg shadow-lg border-2 transition-all ${
                  selectedScreen === canvas.screen.id
                    ? 'border-gold shadow-gold/20'
                    : 'border-[var(--border)] hover:border-gold/50'
                }`}>
                  {/* Screen Header */}
                  <div className={`px-3 py-2 border-b ${
                    selectedScreen === canvas.screen.id
                      ? 'border-gold bg-gold/10'
                      : 'border-[var(--border)] bg-[var(--dark)] dark:bg-gray-700'
                  }`}>
                    <h3 className="text-sm font-semibold text-[var(--text)]">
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
                    <div className="text-xs text-[var(--text-muted)] mb-2">
                      {canvas.screen.description}
                    </div>
                    
                    {/* Placeholder for screen elements */}
                    <div className="bg-[var(--dark2)] dark:bg-gray-700 rounded p-4">
                      <div className="text-center text-[var(--text-muted)]">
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

