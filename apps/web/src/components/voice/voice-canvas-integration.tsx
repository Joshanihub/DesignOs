'use client'

import React, { useState, useEffect, useCallback, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import EnhancedVoiceCommands from './enhanced-voice-commands'
import { useVoiceIntegration } from '@/hooks/use-voice-integration'
import { useScreenReader } from '@/hooks/use-accessibility'

interface VoiceCanvasIntegrationProps {
  canvasRef?: any
  onCanvasAction?: (action: string, params?: any) => void
  onElementAction?: (elementId: string, action: string, params?: any) => void
  onAICommand?: (command: string, context?: any) => void
  showVoicePanel?: boolean
  position?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right'
}

export default function VoiceCanvasIntegration({
  canvasRef,
  onCanvasAction,
  onElementAction,
  onAICommand,
  showVoicePanel = true,
  position = 'bottom-right'
}: VoiceCanvasIntegrationProps) {
  const [isMinimized, setIsMinimized] = useState(false)
  const [isConnected, setIsConnected] = useState(false)
  const [lastAction, setLastAction] = useState<string>('')
  const [showStatus, setShowStatus] = useState(false)
  const canvasInterfaceRef = useRef<any>(null)
  
  const { announce } = useScreenReader()
  
  const voiceIntegration = useVoiceIntegration({
    enableHistory: true,
    maxHistorySize: 20,
    enableFeedback: true,
    autoConnect: true
  })

  // Create canvas interface for voice integration
  const createCanvasInterface = useCallback(() => {
    if (!canvasRef?.current) return null

    // This would interface with the actual infinite canvas component
    // For now, we'll create a mock interface
    return {
      elements: canvasRef.current?.elements || [],
      viewport: canvasRef.current?.viewport || { x: 0, y: 0, scale: 1, rotation: 0 },
      selectedElements: canvasRef.current?.selectedElements || new Set(),
      
      addElement: (type: string, position?: { x: number, y: number }) => {
        const elementId = `element-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
        
        // Call the canvas addElement method
        if (canvasRef.current?.addElement) {
          canvasRef.current.addElement(type, position)
        }
        
        // Also call the provided callback
        onCanvasAction?.('addElement', { type, position })
        
        return elementId
      },
      
      updateElements: (elementIds: string[], updates: any) => {
        if (canvasRef.current?.updateElements) {
          canvasRef.current.updateElements(elementIds, updates)
        }
        
        elementIds.forEach(id => {
          onElementAction?.(id, 'update', updates)
        })
      },
      
      deleteElements: (elementIds: string[]) => {
        if (canvasRef.current?.deleteElements) {
          canvasRef.current.deleteElements(elementIds)
        }
        
        elementIds.forEach(id => {
          onElementAction?.(id, 'delete')
        })
      },
      
      duplicateElements: (elementIds: string[]) => {
        if (canvasRef.current?.duplicateElements) {
          canvasRef.current.duplicateElements(elementIds)
        }
        
        elementIds.forEach(id => {
          onElementAction?.(id, 'duplicate')
        })
      },
      
      setViewport: (viewport: any) => {
        if (canvasRef.current?.setViewport) {
          canvasRef.current.setViewport(viewport)
        }
        
        onCanvasAction?.('setViewport', viewport)
      },
      
      selectElements: (elementIds: string[]) => {
        if (canvasRef.current?.selectElements) {
          canvasRef.current.selectElements(elementIds)
        }
        
        onCanvasAction?.('selectElements', { elementIds })
      },
      
      clearSelection: () => {
        if (canvasRef.current?.clearSelection) {
          canvasRef.current.clearSelection()
        }
        
        onCanvasAction?.('clearSelection')
      }
    }
  }, [canvasRef, onCanvasAction, onElementAction])

  // Connect voice integration to canvas
  useEffect(() => {
    const canvasInterface = createCanvasInterface()
    
    if (canvasInterface) {
      voiceIntegration.connectToCanvas(canvasInterface)
      setIsConnected(true)
      announce('Voice commands connected to canvas')
    }
    
    return () => {
      if (canvasInterface) {
        voiceIntegration.disconnectFromCanvas()
        setIsConnected(false)
      }
    }
  }, [createCanvasInterface, voiceIntegration, announce])

  // Handle canvas actions from voice commands
  const handleCanvasAction = useCallback((action: string, params?: any) => {
    const success = voiceIntegration.executeCanvasAction(action, params)
    
    if (success) {
      setLastAction(`${action}${params ? ` (${JSON.stringify(params)})` : ''}`)
      setShowStatus(true)
      
      // Also call the provided callback
      onCanvasAction?.(action, params)
      
      setTimeout(() => setShowStatus(false), 3000)
    }
  }, [voiceIntegration, onCanvasAction])

  // Handle element actions from voice commands
  const handleElementAction = useCallback((elementId: string, action: string, params?: any) => {
    const success = voiceIntegration.executeElementAction(elementId, action, params)
    
    if (success) {
      setLastAction(`${elementId}: ${action}${params ? ` (${JSON.stringify(params)})` : ''}`)
      setShowStatus(true)
      
      // Also call the provided callback
      onElementAction?.(elementId, action, params)
      
      setTimeout(() => setShowStatus(false), 3000)
    }
  }, [voiceIntegration, onElementAction])

  // Handle AI commands from voice
  const handleAICommand = useCallback((command: string, context?: any) => {
    setLastAction(`AI: ${command}`)
    setShowStatus(true)
    
    onAICommand?.(command, context)
    
    setTimeout(() => setShowStatus(false), 3000)
  }, [onAICommand])

  // Position classes
  const positionClasses = {
    'top-left': 'top-4 left-4',
    'top-right': 'top-4 right-4',
    'bottom-left': 'bottom-4 left-4',
    'bottom-right': 'bottom-4 right-4'
  }

  if (!showVoicePanel) {
    return null
  }

  return (
    <div className={`fixed ${positionClasses[position]} z-50 max-w-md`}>
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        className="relative"
      >
        {/* Voice Status Indicator */}
        <AnimatePresence>
          {showStatus && lastAction && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="absolute bottom-full mb-2 left-0 right-0 p-2 bg-gold text-black rounded-lg text-xs font-medium shadow-lg"
            >
              {lastAction}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Connection Status */}
        <div className="absolute -top-2 -right-2 flex items-center space-x-1">
          <div className={`w-3 h-3 rounded-full ${
            isConnected ? 'bg-green-500' : 'bg-red-500'
          }`} />
          <span className="text-xs text-gray-600 dark:text-gray-400">
            {isConnected ? 'Connected' : 'Disconnected'}
          </span>
        </div>

        {/* Voice Commands Panel */}
        <motion.div
          animate={{ 
            height: isMinimized ? 'auto' : 'auto',
            scale: isMinimized ? 0.95 : 1
          }}
          className="bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-200 dark:border-gray-600 overflow-hidden"
        >
          {/* Header */}
          <div className="flex items-center justify-between p-3 border-b border-gray-200 dark:border-gray-600">
            <div className="flex items-center space-x-2">
              <div className={`w-2 h-2 rounded-full ${
                voiceIntegration.isConnected ? 'bg-green-500 animate-pulse' : 'bg-gray-400'
              }`} />
              <h3 className="text-sm font-semibold text-gray-800 dark:text-gray-200">
                Voice Canvas Control
              </h3>
            </div>
            
            <div className="flex items-center space-x-1">
              <button
                onClick={() => setIsMinimized(!isMinimized)}
                className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors"
                aria-label={isMinimized ? 'Expand voice panel' : 'Minimize voice panel'}
              >
                <svg 
                  className="w-4 h-4 text-gray-600 dark:text-gray-400 transition-transform"
                  style={{ transform: isMinimized ? 'rotate(180deg)' : 'rotate(0deg)' }}
                  fill="none" 
                  stroke="currentColor" 
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
            </div>
          </div>

          {/* Content */}
          <AnimatePresence>
            {!isMinimized && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="max-h-96 overflow-y-auto"
              >
                <EnhancedVoiceCommands
                  onCanvasAction={handleCanvasAction}
                  onElementAction={handleElementAction}
                  onAICommand={handleAICommand}
                />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Minimized State */}
          {isMinimized && (
            <div className="p-3">
              <div className="text-center">
                <div className="text-xs text-gray-500 dark:text-gray-400 mb-2">
                  Voice Control {voiceIntegration.isEnabled ? 'Active' : 'Inactive'}
                </div>
                
                <button
                  onClick={() => voiceIntegration.setEnabled(!voiceIntegration.isEnabled)}
                  className={`w-full px-3 py-2 rounded-md text-xs font-medium transition-colors ${
                    voiceIntegration.isEnabled
                      ? 'bg-gold text-white hover:bg-gold/90'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-300'
                  }`}
                >
                  {voiceIntegration.isEnabled ? 'Disable' : 'Enable'} Voice
                </button>
              </div>
            </div>
          )}
        </motion.div>

        {/* Error Display */}
        <AnimatePresence>
          {voiceIntegration.error && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="absolute top-full mt-2 left-0 right-0 p-2 bg-red-500 text-white rounded-lg text-xs shadow-lg"
            >
              <div className="flex items-center justify-between">
                <span>{voiceIntegration.error}</span>
                <button
                  onClick={voiceIntegration.clearError}
                  className="ml-2 hover:bg-red-600 rounded p-1"
                  aria-label="Clear error"
                >
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  )
}

// Export a hook for easy integration
export function useVoiceCanvasIntegration(canvasRef: any) {
  const voiceIntegration = useVoiceIntegration({
    enableHistory: true,
    maxHistorySize: 20,
    enableFeedback: true,
    autoConnect: true
  })

  const connectCanvas = useCallback(() => {
    if (!canvasRef?.current) return false

    const canvasInterface = {
      elements: canvasRef.current?.elements || [],
      viewport: canvasRef.current?.viewport || { x: 0, y: 0, scale: 1, rotation: 0 },
      selectedElements: canvasRef.current?.selectedElements || new Set(),
      
      addElement: (type: string, position?: { x: number, y: number }) => {
        return canvasRef.current?.addElement?.(type, position) || ''
      },
      
      updateElements: (elementIds: string[], updates: any) => {
        canvasRef.current?.updateElements?.(elementIds, updates)
      },
      
      deleteElements: (elementIds: string[]) => {
        canvasRef.current?.deleteElements?.(elementIds)
      },
      
      duplicateElements: (elementIds: string[]) => {
        canvasRef.current?.duplicateElements?.(elementIds)
      },
      
      setViewport: (viewport: any) => {
        canvasRef.current?.setViewport?.(viewport)
      },
      
      selectElements: (elementIds: string[]) => {
        canvasRef.current?.selectElements?.(elementIds)
      },
      
      clearSelection: () => {
        canvasRef.current?.clearSelection?.()
      }
    }

    voiceIntegration.connectToCanvas(canvasInterface)
    return true
  }, [canvasRef, voiceIntegration])

  const disconnectCanvas = useCallback(() => {
    voiceIntegration.disconnectFromCanvas()
  }, [voiceIntegration])

  return {
    ...voiceIntegration,
    connectCanvas,
    disconnectCanvas
  }
}
