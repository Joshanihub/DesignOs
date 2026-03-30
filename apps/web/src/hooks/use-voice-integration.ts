'use client'

import { useState, useCallback, useRef, useEffect } from 'react'
import { useScreenReader } from '@/hooks/use-accessibility'

interface VoiceAction {
  type: string
  params?: any
  timestamp: number
  confidence?: number
}

interface VoiceIntegrationState {
  isConnected: boolean
  isEnabled: boolean
  lastAction: VoiceAction | null
  actionHistory: VoiceAction[]
  error: string | null
}

interface UseVoiceIntegrationOptions {
  enableHistory?: boolean
  maxHistorySize?: number
  enableFeedback?: boolean
  autoConnect?: boolean
}

interface CanvasElement {
  id: string
  x: number
  y: number
  width: number
  height: number
  type: string
  visible: boolean
  locked: boolean
  selected: boolean
  style?: React.CSSProperties
  content?: React.ReactNode
  rotation?: number
}

interface ViewportState {
  x: number
  y: number
  scale: number
  rotation: number
}

export function useVoiceIntegration(
  options: UseVoiceIntegrationOptions = {}
) {
  const {
    enableHistory = true,
    maxHistorySize = 50,
    enableFeedback = true,
    autoConnect = true
  } = options

  const [state, setState] = useState<VoiceIntegrationState>({
    isConnected: false,
    isEnabled: autoConnect,
    lastAction: null,
    actionHistory: [],
    error: null
  })

  const canvasRef = useRef<{
    elements: CanvasElement[]
    viewport: ViewportState
    selectedElements: Set<string>
    addElement: (type: string, position?: { x: number, y: number }) => string
    updateElements: (elementIds: string[], updates: Partial<CanvasElement>) => void
    deleteElements: (elementIds: string[]) => void
    duplicateElements: (elementIds: string[]) => void
    setViewport: (viewport: Partial<ViewportState>) => void
    selectElements: (elementIds: string[]) => void
    clearSelection: () => void
  } | null>(null)

  const { announce } = useScreenReader()

  // Connect to canvas
  const connectToCanvas = useCallback((canvasInstance: any) => {
    canvasRef.current = canvasInstance
    setState(prev => ({ ...prev, isConnected: true, error: null }))
    
    if (enableFeedback) {
      announce('Voice commands connected to canvas')
    }
  }, [enableFeedback, announce])

  // Disconnect from canvas
  const disconnectFromCanvas = useCallback(() => {
    canvasRef.current = null
    setState(prev => ({ ...prev, isConnected: false }))
    
    if (enableFeedback) {
      announce('Voice commands disconnected from canvas')
    }
  }, [enableFeedback, announce])

  // Execute canvas action
  const executeCanvasAction = useCallback((action: string, params?: any) => {
    if (!canvasRef.current || !state.isConnected) {
      const error = 'Canvas not connected'
      setState(prev => ({ ...prev, error }))
      return false
    }

    const canvas = canvasRef.current
    const voiceAction: VoiceAction = {
      type: action,
      params,
      timestamp: Date.now()
    }

    try {
      switch (action) {
        case 'addElement':
          const elementId = canvas.addElement(params?.type || 'component', params?.position)
          if (enableFeedback) {
            announce(`Added ${params?.type || 'component'} to canvas`)
          }
          break

        case 'addShape':
          canvas.addElement('shape', params?.position)
          if (enableFeedback) {
            announce(`Created ${params?.type || 'shape'}`)
          }
          break

        case 'deleteSelected':
          const selectedIds = Array.from(canvas.selectedElements)
          if (selectedIds.length > 0) {
            canvas.deleteElements(selectedIds)
            if (enableFeedback) {
              announce(`Deleted ${selectedIds.length} element(s)`)
            }
          } else {
            if (enableFeedback) {
              announce('No elements selected to delete')
            }
          }
          break

        case 'duplicateSelected':
          const duplicateIds = Array.from(canvas.selectedElements)
          if (duplicateIds.length > 0) {
            canvas.duplicateElements(duplicateIds)
            if (enableFeedback) {
              announce(`Duplicated ${duplicateIds.length} element(s)`)
            }
          } else {
            if (enableFeedback) {
              announce('No elements selected to duplicate')
            }
          }
          break

        case 'moveSelected':
          const moveIds = Array.from(canvas.selectedElements)
          if (moveIds.length > 0) {
            const moveDistance = 50 // Default move distance
            const updates: Partial<CanvasElement> = {}
            
            switch (params?.direction) {
              case 'up':
                updates.y = -moveDistance
                break
              case 'down':
                updates.y = moveDistance
                break
              case 'left':
                updates.x = -moveDistance
                break
              case 'right':
                updates.x = moveDistance
                break
            }
            
            canvas.updateElements(moveIds, updates)
            if (enableFeedback) {
              announce(`Moved elements ${params?.direction}`)
            }
          } else {
            if (enableFeedback) {
              announce('No elements selected to move')
            }
          }
          break

        case 'resizeSelected':
          const resizeIds = Array.from(canvas.selectedElements)
          if (resizeIds.length > 0) {
            const scale = params?.direction === 'bigger' ? 1.2 : 0.8
            resizeIds.forEach(id => {
              const element = canvas.elements.find(el => el.id === id)
              if (element) {
                canvas.updateElements([id], {
                  width: element.width * scale,
                  height: element.height * scale
                })
              }
            })
            if (enableFeedback) {
              announce(`Resized elements ${params?.direction}`)
            }
          } else {
            if (enableFeedback) {
              announce('No elements selected to resize')
            }
          }
          break

        case 'rotateSelected':
          const rotateIds = Array.from(canvas.selectedElements)
          if (rotateIds.length > 0) {
            const degrees = params?.degrees || 45
            canvas.updateElements(rotateIds, { rotation: degrees })
            if (enableFeedback) {
              announce(`Rotated elements ${degrees} degrees`)
            }
          } else {
            if (enableFeedback) {
              announce('No elements selected to rotate')
            }
          }
          break

        case 'changeStyle':
          const styleIds = Array.from(canvas.selectedElements)
          if (styleIds.length > 0) {
            const updates: Partial<CanvasElement> = {
              style: {
                ...canvas.elements.find(el => styleIds.includes(el.id))?.style,
                [params?.property]: params?.value
              }
            }
            
            canvas.updateElements(styleIds, updates)
            if (enableFeedback) {
              announce(`Changed ${params?.property} to ${params?.value}`)
            }
          } else {
            if (enableFeedback) {
              announce('No elements selected to style')
            }
          }
          break

        case 'zoomIn':
          canvas.setViewport({ scale: Math.min(canvas.viewport.scale * 1.2, 10) })
          if (enableFeedback) {
            announce(`Zoomed in to ${Math.round(canvas.viewport.scale * 1.2 * 100)}%`)
          }
          break

        case 'zoomOut':
          canvas.setViewport({ scale: Math.max(canvas.viewport.scale * 0.8, 0.05) })
          if (enableFeedback) {
            announce(`Zoomed out to ${Math.round(canvas.viewport.scale * 0.8 * 100)}%`)
          }
          break

        case 'zoomTo':
          const targetScale = Math.max(0.05, Math.min(10, params?.level / 100 || 1))
          canvas.setViewport({ scale: targetScale })
          if (enableFeedback) {
            announce(`Zoomed to ${params?.level || 100}%`)
          }
          break

        case 'pan':
          const panDistance = 200
          const panUpdates: Partial<ViewportState> = {}
          
          switch (params?.direction) {
            case 'up':
              panUpdates.y = canvas.viewport.y + panDistance
              break
            case 'down':
              panUpdates.y = canvas.viewport.y - panDistance
              break
            case 'left':
              panUpdates.x = canvas.viewport.x + panDistance
              break
            case 'right':
              panUpdates.x = canvas.viewport.x - panDistance
              break
          }
          
          canvas.setViewport(panUpdates)
          if (enableFeedback) {
            announce(`Panned ${params?.direction}`)
          }
          break

        case 'resetView':
          canvas.setViewport({ x: 0, y: 0, scale: 1, rotation: 0 })
          if (enableFeedback) {
            announce('Canvas view reset')
          }
          break

        case 'selectByType':
          const typeElements = canvas.elements.filter(el => el.type === params?.type)
          canvas.selectElements(typeElements.map(el => el.id))
          if (enableFeedback) {
            announce(`Selected ${typeElements.length} ${params?.type} element(s)`)
          }
          break

        case 'selectAll':
          canvas.selectElements(canvas.elements.map(el => el.id))
          if (enableFeedback) {
            announce(`Selected all ${canvas.elements.length} elements`)
          }
          break

        case 'clearSelection':
          canvas.clearSelection()
          if (enableFeedback) {
            announce('Selection cleared')
          }
          break

        case 'hideSelected':
          const hideIds = Array.from(canvas.selectedElements)
          if (hideIds.length > 0) {
            canvas.updateElements(hideIds, { visible: false })
            if (enableFeedback) {
              announce(`Hidden ${hideIds.length} element(s)`)
            }
          } else {
            if (enableFeedback) {
              announce('No elements selected to hide')
            }
          }
          break

        case 'showSelected':
          const showIds = Array.from(canvas.selectedElements)
          if (showIds.length > 0) {
            canvas.updateElements(showIds, { visible: true })
            if (enableFeedback) {
              announce(`Shown ${showIds.length} element(s)`)
            }
          } else {
            if (enableFeedback) {
              announce('No elements selected to show')
            }
          }
          break

        case 'lockSelected':
          const lockIds = Array.from(canvas.selectedElements)
          if (lockIds.length > 0) {
            canvas.updateElements(lockIds, { locked: true })
            if (enableFeedback) {
              announce(`Locked ${lockIds.length} element(s)`)
            }
          } else {
            if (enableFeedback) {
              announce('No elements selected to lock')
            }
          }
          break

        case 'unlockSelected':
          const unlockIds = Array.from(canvas.selectedElements)
          if (unlockIds.length > 0) {
            canvas.updateElements(unlockIds, { locked: false })
            if (enableFeedback) {
              announce(`Unlocked ${unlockIds.length} element(s)`)
            }
          } else {
            if (enableFeedback) {
              announce('No elements selected to unlock')
            }
          }
          break

        case 'save':
          // This would integrate with the project save system
          if (enableFeedback) {
            announce('Saving project...')
          }
          break

        case 'export':
          // This would integrate with the export system
          if (enableFeedback) {
            announce(`Exporting as ${params?.format || 'PNG'}...`)
          }
          break

        case 'addLayer':
          // This would integrate with the layer system
          if (enableFeedback) {
            announce('Adding new layer...')
          }
          break

        case 'switchLayer':
          // This would integrate with the layer system
          if (enableFeedback) {
            announce(`Switching to layer: ${params?.name}`)
          }
          break

        default:
          if (enableFeedback) {
            announce(`Unknown action: ${action}`)
          }
          return false
      }

      // Update action history
      if (enableHistory) {
        setState(prev => ({
          ...prev,
          lastAction: voiceAction,
          actionHistory: [
            voiceAction,
            ...prev.actionHistory.slice(0, maxHistorySize - 1)
          ]
        }))
      }

      return true
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error'
      setState(prev => ({ ...prev, error: errorMessage }))
      
      if (enableFeedback) {
        announce(`Error executing voice command: ${errorMessage}`)
      }
      return false
    }
  }, [state.isConnected, enableHistory, maxHistorySize, enableFeedback, announce])

  // Execute element-specific action
  const executeElementAction = useCallback((elementId: string, action: string, params?: any) => {
    if (!canvasRef.current || !state.isConnected) {
      const error = 'Canvas not connected'
      setState(prev => ({ ...prev, error }))
      return false
    }

    const canvas = canvasRef.current
    const element = canvas.elements.find(el => el.id === elementId)
    
    if (!element) {
      const error = `Element ${elementId} not found`
      setState(prev => ({ ...prev, error }))
      return false
    }

    const voiceAction: VoiceAction = {
      type: `element_${action}`,
      params: { elementId, ...params },
      timestamp: Date.now()
    }

    try {
      switch (action) {
        case 'select':
          canvas.selectElements([elementId])
          if (enableFeedback) {
            announce(`Selected ${element.type} element`)
          }
          break

        case 'deselect':
          const currentSelection = Array.from(canvas.selectedElements).filter(id => id !== elementId)
          canvas.selectElements(currentSelection)
          if (enableFeedback) {
            announce(`Deselected ${element.type} element`)
          }
          break

        case 'delete':
          canvas.deleteElements([elementId])
          if (enableFeedback) {
            announce(`Deleted ${element.type} element`)
          }
          break

        case 'duplicate':
          canvas.duplicateElements([elementId])
          if (enableFeedback) {
            announce(`Duplicated ${element.type} element`)
          }
          break

        case 'moveTo':
          canvas.updateElements([elementId], {
            x: params?.x || element.x,
            y: params?.y || element.y
          })
          if (enableFeedback) {
            announce(`Moved ${element.type} element`)
          }
          break

        case 'resize':
          canvas.updateElements([elementId], {
            width: params?.width || element.width,
            height: params?.height || element.height
          })
          if (enableFeedback) {
            announce(`Resized ${element.type} element`)
          }
          break

        case 'rotate':
          canvas.updateElements([elementId], {
            rotation: params?.degrees || 0
          })
          if (enableFeedback) {
            announce(`Rotated ${element.type} element`)
          }
          break

        case 'changeStyle':
          canvas.updateElements([elementId], {
            style: {
              ...element.style,
              [params?.property]: params?.value
            }
          })
          if (enableFeedback) {
            announce(`Changed ${element.type} ${params?.property}`)
          }
          break

        case 'toggleVisibility':
          canvas.updateElements([elementId], {
            visible: !element.visible
          })
          if (enableFeedback) {
            announce(`${element.visible ? 'Hidden' : 'Shown'} ${element.type} element`)
          }
          break

        case 'toggleLock':
          canvas.updateElements([elementId], {
            locked: !element.locked
          })
          if (enableFeedback) {
            announce(`${element.locked ? 'Unlocked' : 'Locked'} ${element.type} element`)
          }
          break

        default:
          if (enableFeedback) {
            announce(`Unknown element action: ${action}`)
          }
          return false
      }

      // Update action history
      if (enableHistory) {
        setState(prev => ({
          ...prev,
          lastAction: voiceAction,
          actionHistory: [
            voiceAction,
            ...prev.actionHistory.slice(0, maxHistorySize - 1)
          ]
        }))
      }

      return true
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error'
      setState(prev => ({ ...prev, error: errorMessage }))
      
      if (enableFeedback) {
        announce(`Error executing element command: ${errorMessage}`)
      }
      return false
    }
  }, [state.isConnected, enableHistory, maxHistorySize, enableFeedback, announce])

  // Clear error
  const clearError = useCallback(() => {
    setState(prev => ({ ...prev, error: null }))
  }, [])

  // Clear history
  const clearHistory = useCallback(() => {
    setState(prev => ({ ...prev, actionHistory: [], lastAction: null }))
  }, [])

  // Enable/disable voice integration
  const setEnabled = useCallback((enabled: boolean) => {
    setState(prev => ({ ...prev, isEnabled: enabled }))
    
    if (enableFeedback) {
      announce(`Voice integration ${enabled ? 'enabled' : 'disabled'}`)
    }
  }, [enableFeedback, announce])

  return {
    // State
    isConnected: state.isConnected,
    isEnabled: state.isEnabled,
    lastAction: state.lastAction,
    actionHistory: state.actionHistory,
    error: state.error,

    // Methods
    connectToCanvas,
    disconnectFromCanvas,
    executeCanvasAction,
    executeElementAction,
    clearError,
    clearHistory,
    setEnabled,

    // Canvas reference for external access
    canvasRef
  }
}
