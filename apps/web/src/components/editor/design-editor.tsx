"use client"

import { useState, useEffect, useRef, useCallback } from 'react'
// Using custom useAuth hook
import { useUnifiedAuth } from '@/hooks/use-unified-auth'
import { useRouter } from 'next/navigation'
import * as fabric from 'fabric'
import { EditorShell } from './EditorShell'
import { CanvasTools } from './CanvasTools'
import { SkipLink } from '@/components/accessibility/skip-link'
import { useScreenReader, useKeyboardNavigation } from '@/hooks/use-accessibility'
import { useToast } from '@/components/ui/use-toast'
import { 
  MousePointer, 
  Move, 
  Square, 
  Circle, 
  Type, 
  Image as ImageIcon, 
  Palette,
  Layers,
  Sliders,
  Download,
  Save,
  Undo,
  Redo,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Grid3x3,
  Eye,
  EyeOff,
  Lock,
  Unlock,
  Trash2,
  Copy,
  RotateCw,
  FlipHorizontal,
  FlipVertical,
  AlignLeft,
  AlignCenter,
  AlignRight,
  ChevronUp,
  ChevronDown,
  Plus,
  Settings,
  Smartphone,
  Tablet,
  Monitor,
  FileText,
  FolderOpen,
  Share2,
  Play,
  Pause
} from 'lucide-react'

import { UnsplashSearchDialog } from '@/components/common/unsplash-search-dialog'

interface DesignEditorProps {
  projectId: string
}

interface LayerItem {
  id: string
  name: string
  visible: boolean
  locked: boolean
  object: fabric.Object
}

interface DevicePreset {
  name: string
  width: number
  height: number
  icon: React.ReactNode
}

const DEVICE_PRESETS: DevicePreset[] = [
  { name: 'Desktop', width: 1200, height: 800, icon: <Monitor className="w-4 h-4" /> },
  { name: 'Tablet', width: 768, height: 1024, icon: <Tablet className="w-4 h-4" /> },
  { name: 'Mobile', width: 375, height: 667, icon: <Smartphone className="w-4 h-4" /> },
]

export function DesignEditor({ projectId }: DesignEditorProps) {
  const { isSignedIn } = useUnifiedAuth()
  const router = useRouter()
  const { toast } = useToast()
  const { announce } = useScreenReader()
  
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [canvas, setCanvas] = useState<fabric.Canvas | null>(null)
  const [selectedTool, setSelectedTool] = useState('select')
  const [layers, setLayers] = useState<LayerItem[]>([])
  const [selectedLayer, setSelectedLayer] = useState<string | null>(null)
  const [zoomLevel, setZoomLevel] = useState(100)
  const [currentDevice, setCurrentDevice] = useState(DEVICE_PRESETS[0])
  const [projectName, setProjectName] = useState('')
  const [isModified, setIsModified] = useState(false)
  const [history, setHistory] = useState<string[]>([])
  const [historyIndex, setHistoryIndex] = useState(-1)
  const [isPlaying, setIsPlaying] = useState(false)
  const [showUnsplashDialog, setShowUnsplashDialog] = useState(false)

  const handleAddUnsplashImage = (image: { url: string; author: string }) => {
    if (!canvas) return
    
    fabric.Image.fromURL(image.url, { crossOrigin: 'anonymous' }).then((img: fabric.Image) => {
      // Scale to fit canvas if too large
      const maxWidth = canvas.width! * 0.8
      const maxHeight = canvas.height! * 0.8
      
      if (img.width! > maxWidth || img.height! > maxHeight) {
        const scale = Math.min(maxWidth / img.width!, maxHeight / img.height!)
        img.scale(scale)
      }
      
      img.set({
        left: 50,
        top: 50,
        id: `img-${Date.now()}`,
        name: `Unsplash by ${image.author}`
      })
      
      canvas.add(img)
      canvas.setActiveObject(img)
      canvas.renderAll()
      setShowUnsplashDialog(false)
      announce(`Image by ${image.author} added to canvas`)
    })
  }

  // Initialize canvas
  useEffect(() => {
    if (canvasRef.current && !canvas) {
      const fabricCanvas = new fabric.Canvas(canvasRef.current, {
        width: currentDevice.width,
        height: currentDevice.height,
        backgroundColor: '#1a1a1a',
        // Enhanced selection settings
        selection: true,
        preserveObjectStacking: true,
        renderOnAddRemove: true,
        skipTargetFind: false,
        allowTouchScrolling: false,
        imageSmoothingEnabled: true,
        enableRetinaScaling: true,
      })
      
      // Enable multi-selection with shift+click
      fabricCanvas.on('mouse:down', function(e) {
        if (e.e.shiftKey && fabricCanvas.getActiveObject()) {
          fabricCanvas.selection = true
        }
      })
      
      setCanvas(fabricCanvas)
      
      // Setup canvas event listeners
      fabricCanvas.on('selection:created', handleSelectionCreated)
      fabricCanvas.on('selection:updated', handleSelectionUpdated)
      fabricCanvas.on('selection:cleared', handleSelectionCleared)
      fabricCanvas.on('object:modified', handleObjectModified)
      fabricCanvas.on('object:added', handleObjectAdded)
      fabricCanvas.on('object:removed', handleObjectRemoved)
      
      return () => {
        fabricCanvas.dispose()
      }
    }
  }, [canvas, currentDevice])

  // Load project data
  useEffect(() => {
    if (projectId && isSignedIn) {
      loadProject()
    }
  }, [projectId, isSignedIn])

  const loadProject = async () => {
    try {
      const response = await fetch(`/api/projects/${projectId}`)
      if (response.ok) {
        const project = await response.json()
        setProjectName(project.name)
        if (project.componenttree) {
          canvas?.loadFromJSON(project.componenttree, () => {
            canvas?.renderAll()
            updateLayers()
            announce(`Project "${project.name}" loaded successfully`)
          })
        }
      }
    } catch (error) {
      console.error('Failed to load project:', error)
      toast({
        title: "Error",
        description: "Failed to load project",
        variant: "destructive",
      })
    }
  }

  const saveProjectData = async () => {
    if (!canvas || !projectId) return
    
    try {
      const canvasData = canvas.toJSON()
      const response = await fetch(`/api/projects/${projectId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: projectName,
          componenttree: JSON.stringify(canvasData),
          updatedat: new Date().toISOString(),
        }),
      })
      
      if (response.ok) {
        setIsModified(false)
        announce('Project saved successfully')
        toast({
          title: "Success",
          description: "Project saved successfully",
        })
      } else {
        throw new Error('Failed to save project')
      }
    } catch (error) {
      console.error('Failed to save project:', error)
      toast({
        title: "Error",
        description: "Failed to save project",
        variant: "destructive",
      })
    }
  }

  const updateLayers = useCallback(() => {
    if (!canvas) return
    
    const canvasObjects = canvas.getObjects()
    const newLayers: LayerItem[] = canvasObjects.map((obj, index) => ({
      id: (obj as any).id || `layer-${index}`,
      name: (obj as any).name || `Layer ${index + 1}`,
      visible: obj.visible,
      locked: obj.selectable === false,
      object: obj,
    }))
    
    setLayers(newLayers.reverse()) // Reverse to show top layers first
  }, [canvas])

  const handleSelectionCreated = (e: any) => {
    const selected = e.selected?.[0]
    if (selected) {
      setSelectedLayer(selected.id || '')
      announce(`Selected: ${selected.name || 'Object'}`)
    }
  }

  const handleSelectionUpdated = (e: any) => {
    const selected = e.selected?.[0]
    if (selected) {
      setSelectedLayer(selected.id || '')
    }
  }

  const handleSelectionCleared = () => {
    setSelectedLayer(null)
  }

  const handleObjectModified = () => {
    setIsModified(true)
    saveToHistory()
  }

  const handleObjectAdded = () => {
    updateLayers()
    setIsModified(true)
    saveToHistory()
  }

  const handleObjectRemoved = () => {
    updateLayers()
    setIsModified(true)
    saveToHistory()
  }

  const saveToHistory = () => {
    if (!canvas) return
    
    const currentState = JSON.stringify(canvas.toJSON())
    const newHistory = history.slice(0, historyIndex + 1)
    newHistory.push(currentState)
    
    // Keep only last 50 states
    if (newHistory.length > 50) {
      newHistory.shift()
    }
    
    setHistory(newHistory)
    setHistoryIndex(newHistory.length - 1)
  }

  const undo = () => {
    if (historyIndex > 0) {
      const newIndex = historyIndex - 1
      setHistoryIndex(newIndex)
      canvas?.loadFromJSON(history[newIndex], () => {
        canvas?.renderAll()
        updateLayers()
      })
      announce('Undo performed')
    }
  }

  const redo = () => {
    if (historyIndex < history.length - 1) {
      const newIndex = historyIndex + 1
      setHistoryIndex(newIndex)
      canvas?.loadFromJSON(history[newIndex], () => {
        canvas?.renderAll()
        updateLayers()
      })
      announce('Redo performed')
    }
  }

  const addRectangle = () => {
    if (!canvas) return
    
    const rect = new fabric.Rect({
      left: 50,
      top: 50,
      width: 100,
      height: 100,
      fill: '#3b82f6',
      strokeWidth: 2,
      stroke: '#1e40af',
      id: `rect-${Date.now()}`,
      name: 'Rectangle',
    })
    
    canvas.add(rect)
    canvas.setActiveObject(rect)
    canvas.renderAll()
    announce('Rectangle added to canvas')
  }

  const addCircle = () => {
    if (!canvas) return
    
    const circle = new fabric.Circle({
      left: 50,
      top: 50,
      radius: 50,
      fill: '#10b981',
      strokeWidth: 2,
      stroke: '#047857',
      id: `circle-${Date.now()}`,
      name: 'Circle',
    })
    
    canvas.add(circle)
    canvas.setActiveObject(circle)
    canvas.renderAll()
    announce('Circle added to canvas')
  }

  const addText = () => {
    if (!canvas) return
    
    const text = new fabric.IText('Edit me', {
      left: 50,
      top: 50,
      fontSize: 24,
      fill: '#ffffff',
      fontFamily: 'Inter',
      id: `text-${Date.now()}`,
      name: 'Text',
    })
    
    canvas.add(text)
    canvas.setActiveObject(text)
    canvas.renderAll()
    announce('Text added to canvas')
  }

  const deleteSelected = () => {
    if (!canvas) return
    
    const activeObject = canvas.getActiveObject()
    if (activeObject) {
      canvas.remove(activeObject)
      canvas.renderAll()
      announce('Object deleted')
    }
  }

  const toggleLayerVisibility = (layerId: string) => {
    if (!canvas) return
    
    const layer = layers.find(l => l.id === layerId)
    if (layer) {
      layer.object.visible = !layer.object.visible
      canvas.renderAll()
      updateLayers()
    }
  }

  const toggleLayerLock = (layerId: string) => {
    if (!canvas) return
    
    const layer = layers.find(l => l.id === layerId)
    if (layer) {
      layer.object.selectable = !layer.object.selectable
      canvas.renderAll()
      updateLayers()
    }
  }

  const selectLayer = (layerId: string) => {
    if (!canvas) return
    
    const layer = layers.find(l => l.id === layerId)
    if (layer) {
      canvas.setActiveObject(layer.object)
      canvas.renderAll()
      setSelectedLayer(layerId)
    }
  }

  const zoomIn = () => {
    const newZoom = Math.min(zoomLevel + 10, 200)
    setZoomLevel(newZoom)
    canvas?.setZoom(newZoom / 100)
    canvas?.renderAll()
    announce(`Zoom: ${newZoom}%`)
  }

  const zoomOut = () => {
    const newZoom = Math.max(zoomLevel - 10, 25)
    setZoomLevel(newZoom)
    canvas?.setZoom(newZoom / 100)
    canvas?.renderAll()
    announce(`Zoom: ${newZoom}%`)
  }

  const fitToScreen = () => {
    setZoomLevel(100)
    canvas?.setZoom(1)
    canvas?.renderAll()
    announce('Zoom reset to 100%')
  }

  const changeDevice = (device: DevicePreset) => {
    setCurrentDevice(device)
    if (canvas) {
      canvas.setDimensions({
        width: device.width,
        height: device.height
      })
      canvas.renderAll()
    }
    announce(`Canvas size changed to ${device.name}`)
  }

  const exportCanvas = () => {
    if (!canvas) return
    
    const dataURL = canvas.toDataURL({ format: 'png', multiplier: 2 })
    const link = document.createElement('a')
    link.download = `${projectName || 'design'}.png`
    link.href = dataURL
    link.click()
    announce('Design exported as PNG')
  }

  const groupSelected = () => {
    if (!canvas) return
    
    const activeObjects = canvas.getActiveObjects()
    if (activeObjects.length < 2) return

    const group = new fabric.Group(activeObjects, {})
    
    // Set custom properties
    group.set('id', `group-${Date.now()}`)
    group.set('name', 'Group')

    canvas.discardActiveObject()
    canvas.add(group)
    canvas.setActiveObject(group)
    canvas.renderAll()
    announce(`Grouped ${activeObjects.length} objects`)
  }

  const ungroupSelected = () => {
    if (!canvas) return

    const activeObject = canvas.getActiveObject() as any
    if (activeObject && activeObject.type === 'group') {
      const items = activeObject._objects || []
      canvas.remove(activeObject)
      
      items.forEach((item: any) => {
        canvas.add(item)
      })
      
      canvas.renderAll()
      announce(`Ungrouped ${items.length} objects`)
    }
  }

  const pasteFromClipboard = async () => {
    if (!canvas) return

    try {
      const clipboardText = await navigator.clipboard.readText()
      if (clipboardText) {
        // Try to parse as JSON first (for fabric objects)
        try {
          const clipboardData = JSON.parse(clipboardText)
          if (clipboardData.type && clipboardData.objects) {
            // It's fabric data
            canvas.loadFromJSON(clipboardData, () => {
              canvas.renderAll()
              updateLayers()
              announce('Pasted objects from clipboard')
            })
            return
          }
        } catch {
          // Not JSON, treat as text
          const text = new fabric.IText(clipboardText, {
            left: 100,
            top: 100,
            fontSize: 24,
            fill: '#ffffff',
            fontFamily: 'Inter',
            id: `text-${Date.now()}`,
            name: 'Pasted Text'
          })
          
          canvas.add(text)
          canvas.setActiveObject(text)
          canvas.renderAll()
          announce('Pasted text from clipboard')
        }
      }
    } catch (error) {
      console.error('Failed to paste from clipboard:', error)
      announce('Failed to paste from clipboard')
    }
  }

  const bringObject = (action: 'front' | 'back' | 'forward' | 'backward') => {
    if (!canvas) return

    const activeObject = canvas.getActiveObject()
    if (!activeObject) return

    switch (action) {
      case 'front':
        ;(canvas as any).bringToFront(activeObject)
        break
      case 'back':
        ;(canvas as any).sendToBack(activeObject)
        break
      case 'forward':
        ;(canvas as any).bringForward(activeObject)
        break
      case 'backward':
        ;(canvas as any).sendBackwards(activeObject)
        break
    }

    canvas.renderAll()
    announce(`Moved object to ${action}`)
  }

  const duplicateSelected = () => {
    if (!canvas) return
    
    const activeObject = canvas.getActiveObject()
    if (activeObject) {
      activeObject.clone().then((cloned: fabric.Object) => {
        cloned.set({
          left: cloned.left! + 20,
          top: cloned.top! + 20,
        })
        if ('id' in activeObject) {
          (cloned as any).id = `copy-${Date.now()}`
        }
        if ('name' in activeObject) {
          (cloned as any).name = `${(activeObject as any).name || 'Object'} Copy`
        }
        canvas.add(cloned)
        canvas.setActiveObject(cloned)
        canvas.renderAll()
        announce('Object duplicated')
      })
    }
  }

  const addShape = (shapeType: string) => {
    if (!canvas) return

    let shape: fabric.Object | null = null
    const id = `${shapeType}-${Date.now()}`

    switch (shapeType) {
      case 'rectangle':
        shape = new fabric.Rect({
          left: 100,
          top: 100,
          width: 100,
          height: 100,
          fill: '#3b82f6',
          strokeWidth: 2,
          stroke: '#1e40af',
          id,
          name: 'Rectangle'
        })
        break
      case 'circle':
        shape = new fabric.Circle({
          left: 100,
          top: 100,
          radius: 50,
          fill: '#10b981',
          strokeWidth: 2,
          stroke: '#047857',
          id,
          name: 'Circle'
        })
        break
      case 'triangle':
        shape = new fabric.Triangle({
          left: 100,
          top: 100,
          width: 100,
          height: 100,
          fill: '#f59e0b',
          strokeWidth: 2,
          stroke: '#d97706',
          id,
          name: 'Triangle'
        })
        break
      case 'heart':
        shape = new fabric.Path('M 272.70141,384.5 C 206.46141,284.5 176.80141,229.5 176.80141,229.5 C 176.80141,229.5 176.80141,206.5 176.80141,206.5 C 176.80141,206.5 164.70141,194.5 164.70141,194.5 C 164.70141,194.5 154.20141,184.5 154.20141,184.5 C 154.20141,184.5 142.70141,194.5 142.70141,194.5 C 142.70141,194.5 130.70141,206.5 130.70141,206.5 C 130.70141,206.5 130.70141,229.5 130.70141,229.5 C 130.70141,229.5 100.80141,284.5 34.70141,384.5 C 34.70141,384.5 100.80141,284.5 176.80141,206.5 C 176.80141,206.5 206.46141,284.5 272.70141,384.5 Z', {
          left: 100,
          top: 100,
          fill: '#ef4444',
          strokeWidth: 2,
          stroke: '#dc2626',
          id,
          name: 'Heart'
        })
        break
    }

    if (shape) {
      canvas.add(shape)
      canvas.setActiveObject(shape)
      canvas.renderAll()
      announce(`${shapeType} added to canvas`)
    }
  }

  const copySelected = () => {
    if (!canvas) return

    const activeObjects = canvas.getActiveObjects()
    if (activeObjects.length > 0) {
      const clipboardData = canvas.toJSON()
      navigator.clipboard.writeText(JSON.stringify(clipboardData)).then(() => {
        announce(`Copied ${activeObjects.length} objects to clipboard`)
      }).catch((error) => {
        console.error('Failed to copy to clipboard:', error)
        announce('Failed to copy to clipboard')
      })
    }
  }

  useEffect(() => {
    const handleCopyRequest = () => copySelected()
    const handlePasteRequest = () => {
      void pasteFromClipboard()
    }
    const handleFitRequest = () => fitToScreen()

    window.addEventListener('designos:editor-copy-request', handleCopyRequest)
    window.addEventListener('designos:editor-paste-request', handlePasteRequest)
    window.addEventListener('designos:editor-fit-to-screen-request', handleFitRequest)

    return () => {
      window.removeEventListener('designos:editor-copy-request', handleCopyRequest)
      window.removeEventListener('designos:editor-paste-request', handlePasteRequest)
      window.removeEventListener('designos:editor-fit-to-screen-request', handleFitRequest)
    }
  }, [canvas, zoomLevel, projectName, layers])

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const meta = e.metaKey || e.ctrlKey
      const shift = e.shiftKey
      
      // Prevent default for our shortcuts
      if (meta || shift) {
        switch (e.key.toLowerCase()) {
          case 'z':
            if (!shift) {
              e.preventDefault()
              undo()
            } else {
              e.preventDefault()
              redo()
            }
            break
          case 's':
            e.preventDefault()
            saveProjectData()
            break
          case 'd':
            e.preventDefault()
            duplicateSelected()
            break
          case 'g':
            if (shift) {
              e.preventDefault()
              ungroupSelected()
            } else {
              e.preventDefault()
              groupSelected()
            }
            break
          case 'a':
            if (!shift) {
              e.preventDefault()
              // Select all objects
              if (canvas) {
                canvas.discardActiveObject()
                const allObjects = canvas.getObjects()
                if (allObjects.length > 0) {
                  canvas.setActiveObject(new fabric.ActiveSelection(allObjects))
                  canvas.renderAll()
                  announce('Selected all objects')
                }
              }
            }
            break
          case 'c':
            if (!window.getSelection()?.toString()) {
              e.preventDefault()
              copySelected()
            }
            break
          case 'v':
            if (!window.getSelection()?.toString()) {
              e.preventDefault()
              pasteFromClipboard()
            }
            break
          case 'delete':
          case 'backspace':
            if (!e.target || (e.target as HTMLElement).tagName !== 'INPUT') {
              e.preventDefault()
              deleteSelected()
            }
            break
          case 'arrowup':
            if (meta) {
              e.preventDefault()
              const activeObject = canvas?.getActiveObject()
              if (activeObject) {
                activeObject.set('top', activeObject.top! - 10)
                canvas?.renderAll()
              }
            }
            break
          case 'arrowdown':
            if (meta) {
              e.preventDefault()
              const activeObject = canvas?.getActiveObject()
              if (activeObject) {
                activeObject.set('top', activeObject.top! + 10)
                canvas?.renderAll()
              }
            }
            break
          case 'arrowleft':
            if (meta) {
              e.preventDefault()
              const activeObject = canvas?.getActiveObject()
              if (activeObject) {
                activeObject.set('left', activeObject.left! - 10)
                canvas?.renderAll()
              }
            }
            break
          case 'arrowright':
            if (meta) {
              e.preventDefault()
              const activeObject = canvas?.getActiveObject()
              if (activeObject) {
                activeObject.set('left', activeObject.left! + 10)
                canvas?.renderAll()
              }
            }
            break
          case '[':
            if (meta) {
              e.preventDefault()
              bringObject('backward')
            }
            break
          case ']':
            if (meta) {
              e.preventDefault()
              bringObject('forward')
            }
            break
        }
      }
      
      // Number keys for quick tools
      if (!meta && !shift && !e.ctrlKey && !e.altKey) {
        switch (e.key) {
          case '1':
            setSelectedTool('select')
            announce('Select tool')
            break
          case '2':
            setSelectedTool('move')
            announce('Move tool')
            break
          case '3':
            addShape('rectangle')
            break
          case '4':
            addShape('circle')
            break
          case '5':
            addText()
            break
        }
      }
    }
    
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [canvas, history, historyIndex, selectedTool])

  return (
    <EditorShell
      projectData={{ name: projectName }}
      onSave={saveProjectData}
      onExport={exportCanvas}
    >
      {/* Enhanced Canvas Content with Tools */}
      <div className="relative w-full h-full bg-[var(--dark)] flex">
        {/* Left Tools Panel */}
        <div className="w-16 bg-[var(--dark2)] border-r border-[var(--border)]">
          <CanvasTools 
            canvas={canvas} 
            selectedTool={selectedTool} 
            onToolSelect={setSelectedTool}
            selectedObjects={canvas?.getActiveObjects() || []}
            onUnsplashOpen={() => setShowUnsplashDialog(true)}
          />

          <UnsplashSearchDialog 
            isOpen={showUnsplashDialog}
            onClose={() => setShowUnsplashDialog(false)}
            onSelect={handleAddUnsplashImage}
          />
        </div>
        
        {/* Canvas */}
        <div className="flex-1 relative">
          <canvas ref={canvasRef} className="absolute inset-0" />
        </div>
      </div>
    </EditorShell>
  )
}

