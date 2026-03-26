"use client"

import { useState, useEffect, useRef, useCallback } from 'react'
import { useUser } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'
import * as fabric from 'fabric'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Slider } from '@/components/ui/slider'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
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
  const { isSignedIn } = useUser()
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

  // Initialize canvas
  useEffect(() => {
    if (canvasRef.current && !canvas) {
      const fabricCanvas = new fabric.Canvas(canvasRef.current, {
        width: currentDevice.width,
        height: currentDevice.height,
        backgroundColor: '#1a1a1a',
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
        if (project.componentTree) {
          canvas?.loadFromJSON(project.componentTree, () => {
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
          componentTree: JSON.stringify(canvasData),
          updatedAt: new Date().toISOString(),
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

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const meta = e.metaKey || e.ctrlKey
      
      if (meta && e.key === 'z' && !e.shiftKey) {
        e.preventDefault()
        undo()
      }
      if (meta && e.key === 'z' && e.shiftKey) {
        e.preventDefault()
        redo()
      }
      if (meta && e.key === 's') {
        e.preventDefault()
        saveProjectData()
      }
      if (meta && e.key === 'd') {
        e.preventDefault()
        duplicateSelected()
      }
      if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault()
        deleteSelected()
      }
    }
    
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [canvas, history, historyIndex])

  return (
    <div className="h-screen bg-[var(--dark)] text-[var(--text)] flex flex-col">
      <SkipLink />
      
      {/* Header */}
      <header className="border-b border-[var(--border)] bg-[var(--dark2)]/20 backdrop-blur-lg px-4 py-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => router.push('/dashboard')}
            >
              <FolderOpen className="w-4 h-4 mr-2" />
              Back to Dashboard
            </Button>
            
            <Input
              value={projectName}
              onChange={(e) => {
                setProjectName(e.target.value)
                setIsModified(true)
              }}
              placeholder="Project Name"
              className="w-64 bg-[var(--dark)] border-[var(--border)]"
            />
            
            {isModified && (
              <span className="text-xs text-[var(--gold)] animate-pulse">
                Modified
              </span>
            )}
          </div>
          
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={undo}
              disabled={historyIndex <= 0}
            >
              <Undo className="w-4 h-4" />
            </Button>
            
            <Button
              variant="ghost"
              size="sm"
              onClick={redo}
              disabled={historyIndex >= history.length - 1}
            >
              <Redo className="w-4 h-4" />
            </Button>
            
            <Button
              variant="ghost"
              size="sm"
              onClick={saveProjectData}
              disabled={!isModified}
            >
              <Save className="w-4 h-4 mr-2" />
              Save
            </Button>
            
            <Button
              variant="ghost"
              size="sm"
              onClick={exportCanvas}
            >
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
            
            <Button
              variant="ghost"
              size="sm"
            >
              <Share2 className="w-4 h-4 mr-2" />
              Share
            </Button>
          </div>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        {/* Tools Panel */}
        <div className="w-16 bg-[var(--dark2)] border-r border-[var(--border)] p-2 space-y-2">
          <Button
            variant={selectedTool === 'select' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setSelectedTool('select')}
            className="w-full h-12 p-0"
          >
            <MousePointer className="w-4 h-4" />
          </Button>
          
          <Button
            variant={selectedTool === 'move' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setSelectedTool('move')}
            className="w-full h-12 p-0"
          >
            <Move className="w-4 h-4" />
          </Button>
          
          <Button
            variant="ghost"
            size="sm"
            onClick={addRectangle}
            className="w-full h-12 p-0"
          >
            <Square className="w-4 h-4" />
          </Button>
          
          <Button
            variant="ghost"
            size="sm"
            onClick={addCircle}
            className="w-full h-12 p-0"
          >
            <Circle className="w-4 h-4" />
          </Button>
          
          <Button
            variant="ghost"
            size="sm"
            onClick={addText}
            className="w-full h-12 p-0"
          >
            <Type className="w-4 h-4" />
          </Button>
          
          <Button
            variant="ghost"
            size="sm"
            onClick={duplicateSelected}
            className="w-full h-12 p-0"
          >
            <Copy className="w-4 h-4" />
          </Button>
          
          <Button
            variant="ghost"
            size="sm"
            onClick={deleteSelected}
            className="w-full h-12 p-0"
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>

        {/* Main Canvas Area */}
        <div className="flex-1 flex flex-col">
          {/* Canvas Toolbar */}
          <div className="h-12 bg-[var(--dark2)]/50 border-b border-[var(--border)] px-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Select value={currentDevice.name} onValueChange={(value) => {
                const device = DEVICE_PRESETS.find(d => d.name === value)
                if (device) changeDevice(device)
              }}>
                <SelectTrigger className="w-32 bg-[var(--dark)] border-[var(--border)]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {DEVICE_PRESETS.map(device => (
                    <SelectItem key={device.name} value={device.name}>
                      <div className="flex items-center gap-2">
                        {device.icon}
                        {device.name}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              
              <div className="flex items-center gap-1 text-sm text-[var(--text-muted)]">
                <span>{currentDevice.width} × {currentDevice.height}</span>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={zoomOut}
              >
                <ZoomOut className="w-4 h-4" />
              </Button>
              
              <span className="text-sm text-[var(--text-muted)] min-w-[50px] text-center">
                {zoomLevel}%
              </span>
              
              <Button
                variant="ghost"
                size="sm"
                onClick={zoomIn}
              >
                <ZoomIn className="w-4 h-4" />
              </Button>
              
              <Button
                variant="ghost"
                size="sm"
                onClick={fitToScreen}
              >
                <Maximize2 className="w-4 h-4" />
              </Button>
              
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsPlaying(!isPlaying)}
              >
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              </Button>
            </div>
          </div>
          
          {/* Canvas Container */}
          <div className="flex-1 bg-[var(--mid)] overflow-auto p-8 flex items-center justify-center">
            <div className="bg-[var(--dark)] rounded-lg shadow-2xl">
              <canvas ref={canvasRef} />
            </div>
          </div>
        </div>

        {/* Right Panel - Layers & Properties */}
        <div className="w-80 bg-[var(--dark2)] border-l border-[var(--border)]">
          <Tabs defaultValue="layers" className="h-full flex flex-col">
            <TabsList className="grid w-full grid-cols-2 m-2 bg-[var(--dark)] border-[var(--border)]">
              <TabsTrigger value="layers" className="data-[state=active]:bg-[var(--gold)] data-[state=active]:text-[var(--dark)]">
                <Layers className="w-4 h-4 mr-2" />
                Layers
              </TabsTrigger>
              <TabsTrigger value="properties" className="data-[state=active]:bg-[var(--gold)] data-[state=active]:text-[var(--dark)]">
                <Sliders className="w-4 h-4 mr-2" />
                Properties
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="layers" className="flex-1 p-2">
              <Card className="bg-[var(--dark)] border-[var(--border)]">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm text-[var(--text)]">Layers</CardTitle>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-96">
                    <div className="space-y-1">
                      {layers.map((layer) => (
                        <div
                          key={layer.id}
                          className={`p-2 rounded cursor-pointer flex items-center justify-between group ${
                            selectedLayer === layer.id
                              ? 'bg-[var(--gold)]/20 border border-[var(--gold)]/50'
                              : 'hover:bg-[var(--mid)]'
                          }`}
                          onClick={() => selectLayer(layer.id)}
                        >
                          <div className="flex items-center gap-2">
                            <div className="w-4 h-4 bg-[var(--gold)]/20 rounded" />
                            <span className="text-sm truncate">{layer.name}</span>
                          </div>
                          
                          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation()
                                toggleLayerVisibility(layer.id)
                              }}
                              className="h-6 w-6 p-0"
                            >
                              {layer.visible ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                            </Button>
                            
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation()
                                toggleLayerLock(layer.id)
                              }}
                              className="h-6 w-6 p-0"
                            >
                              {layer.locked ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>
            </TabsContent>
            
            <TabsContent value="properties" className="flex-1 p-2">
              <Card className="bg-[var(--dark)] border-[var(--border)]">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm text-[var(--text)]">Properties</CardTitle>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-96">
                    <div className="space-y-4">
                      <div>
                        <Label className="text-xs text-[var(--text-muted)]">Fill Color</Label>
                        <Input
                          type="color"
                          className="w-full h-8 bg-[var(--mid)] border-[var(--border)]"
                          onChange={(e) => {
                            const activeObject = canvas?.getActiveObject()
                            if (activeObject) {
                              activeObject.set('fill', e.target.value)
                              canvas?.renderAll()
                            }
                          }}
                        />
                      </div>
                      
                      <div>
                        <Label className="text-xs text-[var(--text-muted)]">Stroke Color</Label>
                        <Input
                          type="color"
                          className="w-full h-8 bg-[var(--mid)] border-[var(--border)]"
                          onChange={(e) => {
                            const activeObject = canvas?.getActiveObject()
                            if (activeObject) {
                              activeObject.set('stroke', e.target.value)
                              canvas?.renderAll()
                            }
                          }}
                        />
                      </div>
                      
                      <div>
                        <Label className="text-xs text-[var(--text-muted)]">Opacity</Label>
                        <Slider
                          value={[100]}
                          onValueChange={(value) => {
                            const activeObject = canvas?.getActiveObject()
                            if (activeObject) {
                              activeObject.set('opacity', value[0] / 100)
                              canvas?.renderAll()
                            }
                          }}
                          className="mt-2"
                        />
                      </div>
                      
                      <div>
                        <Label className="text-xs text-[var(--text-muted)]">Rotation</Label>
                        <Slider
                          value={[0]}
                          min={0}
                          max={360}
                          onValueChange={(value) => {
                            const activeObject = canvas?.getActiveObject()
                            if (activeObject) {
                              activeObject.set('angle', value[0])
                              canvas?.renderAll()
                            }
                          }}
                          className="mt-2"
                        />
                      </div>
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  )
}
