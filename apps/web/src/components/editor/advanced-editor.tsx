'use client'

import { useState, useEffect, useRef, useCallback, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { useUnifiedAuth } from '@/hooks/use-unified-auth'
import { useScreenReader } from '@/hooks/use-accessibility'
import { useToast } from '@/hooks/use-toast'
import { useAutoCancelOnNavigation, useSafeFetch } from '@/hooks/use-safe-fetch'
import { useDataProvider } from '@/hooks/use-data-provider'
import { 
  Canvas, 
  Rect, 
  Circle, 
  Polygon, 
  PencilBrush, 
  Shadow, 
  IText, 
  FabricImage, 
  Point, 
  util,
  Group,
  Object as FabricObjectBase,
  loadSVGFromString
} from 'fabric'
import * as fabric from 'fabric'
import { motion, AnimatePresence } from 'framer-motion'
import { ViewportManager } from '@/lib/editor/viewport-manager'
import { LayersPanel } from './layers-panel'
import { AssetLibraryPanel } from './asset-library-panel'
import { FloatingToolbar } from './FloatingToolbar'
import { PropertiesPanel } from './properties-panel'
import { loadFont } from '@/lib/font-manager'
import { Button } from '@/components/ui/button'
import {
  ArrowLeft,
  Save,
  Undo,
  Redo,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Layers,
  Layout,
  Monitor,
  Tablet,
  Smartphone,
  X,
  Plus,
  Square as SquareIcon,
  Circle as CircleIcon,
  Type as TypeIcon,
  Sliders,
  Sparkles,
  Zap,
  Search,
  ChevronLeft as ChevronLeftIcon,
  ChevronRight as ChevronRightIcon,
} from 'lucide-react'

// Types
type FabricObject = FabricObjectBase & { id?: string; name?: string };

interface EditorState {
  project: any | null
  canvas: fabric.Canvas | null
  selectedTool: string
  selectedObjects: FabricObject[]
  layers: any[]
  zoom: number
  device: any
  isModified: boolean
  isPlaying: boolean
  showGrid: boolean
  isPreviewMode: boolean
  history: any[]
  historyIndex: number
}

// Device presets
const DEVICE_PRESETS = [
  { name: 'Desktop', width: 1920, height: 1080, icon: <Monitor className="w-4 h-4" />, dpi: 96 },
  { name: 'Laptop', width: 1366, height: 768, icon: <Monitor className="w-4 h-4" />, dpi: 96 },
  { name: 'Tablet', width: 768, height: 1024, icon: <Tablet className="w-4 h-4" />, dpi: 264 },
  { name: 'Mobile', width: 375, height: 812, icon: <Smartphone className="w-4 h-4" />, dpi: 326 },
]

export function AdvancedEditor({ projectId }: { projectId: string }) {
  const router = useRouter()
  const { isSignedIn } = useUnifiedAuth()
  const { announce } = useScreenReader()
  const { toast } = useToast()
  const { loadProject, saveProject } = useDataProvider()
  
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const canvasContainerRef = useRef<HTMLDivElement>(null)
  const viewportRef = useRef<ViewportManager | null>(null)
  
  const [state, setState] = useState<EditorState>({
    project: null,
    canvas: null,
    selectedTool: 'select',
    selectedObjects: [],
    layers: [],
    zoom: 100,
    device: DEVICE_PRESETS[0],
    isModified: false,
    isPlaying: false,
    showGrid: true,
    isPreviewMode: false,
    history: [],
    historyIndex: -1,
  })

  const [leftPanelCollapsed, setLeftPanelCollapsed] = useState(false)
  const [rightPanelCollapsed, setRightPanelCollapsed] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [leftTab, setLeftTab] = useState<'layers' | 'assets'>('layers')
  const [contextMenu, setContextMenu] = useState<{ x: number, y: number } | null>(null)

  const handleContextMenuAction = (action: string) => {
    setContextMenu(null);
    if (!state.canvas) return;
    const activeObj = state.canvas.getActiveObject();
    if (!activeObj) return;

    switch (action) {
      case 'bringForward': state.canvas.bringObjectForward(activeObj); break;
      case 'sendBackward': state.canvas.sendObjectBackwards(activeObj); break;
      case 'group': 
        if (activeObj.type === 'activeSelection') { (activeObj as any).toGroup(); }
        break;
      case 'ungroup':
        if (activeObj.type === 'group') { (activeObj as any).toActiveSelection(); }
        break;
      case 'delete':
        state.canvas.getActiveObjects().forEach((obj: FabricObject) => state.canvas!.remove(obj));
        state.canvas.discardActiveObject();
        break;
    }
    state.canvas.requestRenderAll();
    updateLayers(state.canvas);
  }

  const handlePropertiesAction = (action: string) => {
    if (!state.canvas) return;
    const activeObjects = state.canvas.getActiveObjects();
    if (!activeObjects.length && action.startsWith('export')) {
       // Export whole canvas if nothing selected
       if (action === 'export-png') {
         const url = state.canvas.toDataURL({ format: 'png', quality: 1, multiplier: 2 });
         const a = document.createElement('a');
         a.href = url; a.download = `design-${Date.now()}.png`; a.click();
       } else if (action === 'export-svg') {
         const svg = state.canvas.toSVG();
         const blob = new Blob([svg], { type: 'image/svg+xml' });
         const url = URL.createObjectURL(blob);
         const a = document.createElement('a');
         a.href = url; a.download = `design-${Date.now()}.svg`; a.click();
       }
       return;
    }
    if (!activeObjects.length) return;

    if (action.startsWith('align-')) {
       const activeObj = state.canvas.getActiveObject();
       if (!activeObj) return;

       if (activeObj.type === 'activeSelection') {
          activeObjects.forEach((obj: FabricObject) => {
             switch (action) {
               case 'align-left': obj.set({ left: -(activeObj.width! / 2) + ((obj.width || 0) * (obj.scaleX || 1) / 2) }); break;
               case 'align-right': obj.set({ left: (activeObj.width! / 2) - ((obj.width || 0) * (obj.scaleX || 1) / 2) }); break;
               case 'align-center-h': obj.set({ left: 0 }); break;
               case 'align-top': obj.set({ top: -(activeObj.height! / 2) + ((obj.height || 0) * (obj.scaleY || 1) / 2) }); break;
               case 'align-bottom': obj.set({ top: (activeObj.height! / 2) - ((obj.height || 0) * (obj.scaleY || 1) / 2) }); break;
               case 'align-center-v': obj.set({ top: 0 }); break;
             }
          });
       } else {
          const canvasWidth = state.canvas.width!;
          const canvasHeight = state.canvas.height!;
          switch (action) {
               case 'align-left': activeObj.set({ left: 0 }); break;
               case 'align-right': activeObj.set({ left: canvasWidth - (activeObj.width || 0) * (activeObj.scaleX || 1) }); break;
               case 'align-center-h': activeObj.set({ left: (canvasWidth / 2) - ((activeObj.width || 0) * (activeObj.scaleX || 1) / 2) }); break;
               case 'align-top': activeObj.set({ top: 0 }); break;
               case 'align-bottom': activeObj.set({ top: canvasHeight - (activeObj.height || 0) * (activeObj.scaleY || 1) }); break;
               case 'align-center-v': activeObj.set({ top: (canvasHeight / 2) - ((activeObj.height || 0) * (activeObj.scaleY || 1) / 2) }); break;
          }
       }
       state.canvas.requestRenderAll();
       updateLayers(state.canvas);
     } else if (action === 'export-png') {
        // Export selection
        const activeObj = state.canvas.getActiveObject();
        if (!activeObj) return;

        // Use a safer export method for selection
        const url = activeObj.toDataURL({ 
          format: 'png', 
          quality: 1, 
          multiplier: 2 
        });
        
        const a = document.createElement('a');
        a.href = url; 
        a.download = `asset-${Date.now()}.png`; 
        a.click();
     } else if (action === 'export-svg') {
        const activeObj = state.canvas.getActiveObject();
        const svg = activeObj ? activeObj.toSVG() : state.canvas.toSVG(); 
       const blob = new Blob([svg], { type: 'image/svg+xml' });
       const url = URL.createObjectURL(blob);
       const a = document.createElement('a');
       a.href = url; a.download = `asset-${Date.now()}.svg`; a.click();
    }
  }

  const updateLayers = useCallback((canvas: Canvas) => {
    const objects = canvas.getObjects().map((obj, i) => {
      if (!(obj as any).id) (obj as any).id = `obj-${Date.now()}-${i}`;
      if (!(obj as any).name) (obj as any).name = `${obj.type?.charAt(0).toUpperCase()}${obj.type?.slice(1)} ${i + 1}`;
      return {
        id: (obj as any).id,
        name: (obj as any).name,
        type: obj.type || 'object',
        visible: obj.visible,
        locked: (obj as any).locked || !obj.selectable,
        object: obj
      };
    }).reverse()
    setState(prev => ({ ...prev, layers: objects }))
  }, [])

  const autoSaveProject = useCallback(async () => {
    if (!state.project || !state.canvas) return

    try {
      const canvasState = state.canvas.toJSON()
      await saveProject({
        id: state.project.id,
        name: state.project.name,
        description: state.project.description,
        htmlContent: state.project.htmlContent,
        framework: state.project.framework,
        canvasState: canvasState,
        metadata: {
          ...state.project.metadata,
          lastEdited: new Date().toISOString()
        }
      })
      
      setState(prev => ({ ...prev, isModified: false }))
    } catch (error) {
      console.error('Auto-save failed:', error)
    }
  }, [state.project, state.canvas, saveProject])

  const saveToHistory = useCallback((canvas: fabric.Canvas) => {
    const data = JSON.stringify(canvas.toJSON())
    setState(prev => {
      const history = [...prev.history.slice(0, prev.historyIndex + 1), { data, timestamp: Date.now() }].slice(-50)
      return { ...prev, history, historyIndex: history.length - 1, isModified: true }
    })
    
    // Trigger auto-save after a short delay to batch changes
    setTimeout(() => autoSaveProject(), 1000)
  }, [autoSaveProject])

  const undo = async () => {
    if (state.historyIndex > 0) {
      const newIndex = state.historyIndex - 1
      await state.canvas?.loadFromJSON(state.history[newIndex].data)
      state.canvas?.renderAll()
      if (state.canvas) updateLayers(state.canvas)
      setState(prev => ({ ...prev, historyIndex: newIndex }))
    }
  }

  const redo = async () => {
    if (state.historyIndex < state.history.length - 1) {
      const newIndex = state.historyIndex + 1
      await state.canvas?.loadFromJSON(state.history[newIndex].data)
      state.canvas?.renderAll()
      if (state.canvas) updateLayers(state.canvas)
      setState(prev => ({ ...prev, historyIndex: newIndex }))
      await autoSaveProject()
    }
  }

  const addShape = useCallback((type: string) => {
    if (!state.canvas) return
    const center = state.canvas.getVpCenter();
    const common = { 
      left: center.x - 50, top: center.y - 50, 
      fill: '#FFD700', stroke: '#FFFFFF', strokeWidth: 2, strokeUniform: true,
      selectable: true,
      evented: true
    }
    const obj = (() => {
      if (type === 'rectangle') return new Rect({ ...common, width: 100, height: 100 })
      if (type === 'circle') return new Circle({ ...common, radius: 50 })
      if (type === 'star') {
        const points = [];
        for (let i = 0; i < 10; i++) {
          const angle = (Math.PI / 5) * i;
          const radius = i % 2 === 0 ? 50 : 25;
          points.push({ x: radius * Math.cos(angle), y: radius * Math.sin(angle) });
        }
        return new Polygon(points, { ...common, left: center.x - 50, top: center.y - 50 });
      }
      return new Rect({ ...common, width: 100, height: 100 })
    })();
    
    (obj as any).id = `obj-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`;
    (obj as any).name = `${type.charAt(0).toUpperCase() + type.slice(1)} ${state.canvas.getObjects().length + 1}`;
    state.canvas.add(obj);
    state.canvas.setActiveObject(obj);
    state.canvas.renderAll();
    updateLayers(state.canvas);
    saveToHistory(state.canvas);
  }, [state.canvas, updateLayers, saveToHistory])

  const addText = useCallback(() => {
    if (!state.canvas) return
    const center = state.canvas.getVpCenter();
    const text = new IText('Double click to edit', { 
      left: center.x - 100, top: center.y - 12, 
      fill: 'white', fontFamily: 'Inter', fontSize: 24 
    });
    (text as any).id = `text-${Date.now()}`;
    (text as any).name = `Text ${state.canvas.getObjects().length + 1}`;
    state.canvas.add(text);
    state.canvas.setActiveObject(text);
    state.canvas.requestRenderAll();
    updateLayers(state.canvas);
    saveToHistory(state.canvas);
  }, [state.canvas, updateLayers, saveToHistory])

  const addImage = useCallback(async (url?: string) => {
    if (!state.canvas) return
    const center = state.canvas.getVpCenter();
    const imageUrl = url || 'https://picsum.photos/seed/designos/800/600'
    try {
      const img = await FabricImage.fromURL(imageUrl, { crossOrigin: 'anonymous' });
      img.set({ left: center.x - (img.width! * 0.25), top: center.y - (img.height! * 0.25) });
      img.scaleToWidth(400);
      (img as any).id = `img-${Date.now()}`;
      (img as any).name = `Image ${state.canvas.getObjects().length + 1}`;
      state.canvas.add(img);
      state.canvas.setActiveObject(img);
      state.canvas.requestRenderAll();
      updateLayers(state.canvas);
      saveToHistory(state.canvas);
    } catch (err) { toast({ title: 'Error', description: 'Failed to add image', variant: 'destructive' }) }
  }, [state.canvas, updateLayers, saveToHistory, toast])

  const handleSelectTool = useCallback((toolId: string) => {
    setState(prev => ({ ...prev, selectedTool: toolId }))
    if (state.canvas) {
       const isPen = toolId === 'pen';
       state.canvas.isDrawingMode = isPen;
       state.canvas.selection = toolId === 'select';
       if (isPen) {
         state.canvas.freeDrawingBrush = new PencilBrush(state.canvas);
         state.canvas.freeDrawingBrush.color = '#c9a96e';
         state.canvas.freeDrawingBrush.width = 2;
       }
       if (toolId === 'rectangle') addShape('rectangle')
       if (toolId === 'circle') addShape('circle')
       if (toolId === 'star') addShape('star')
       if (toolId === 'text') addText()
       if (toolId === 'image') addImage()
    }
  }, [state.canvas, addShape, addText, addImage])

  const handleAddAsset = useCallback(async (data: any, point?: { x: number, y: number }) => {
    if (!state.canvas) return;
    const center = point || state.canvas.getVpCenter();
    try {
      if (data.type === 'svg') {
        const { objects, options } = await loadSVGFromString(data.content);
        const validObjects = objects.filter(o => o) as FabricObjectBase[];
        if (validObjects.length > 0) {
           const svgObj = util.groupSVGElements(validObjects, options);
           svgObj.set({ left: center.x, top: center.y });
           (svgObj as any).id = `svg-${Date.now()}`;
           (svgObj as any).name = data.name;
           state.canvas.add(svgObj);
           state.canvas.setActiveObject(svgObj);
        }
      } else if (data.type === 'image') {
         const img = await FabricImage.fromURL(data.url, { crossOrigin: 'anonymous' });
         img.set({ left: center.x - (img.width! * (img.scaleX || 1) * 0.1), top: center.y - (img.height! * (img.scaleY || 1) * 0.1) });
         img.scaleToWidth(400);
         (img as any).id = `img-${Date.now()}`;
         (img as any).name = data.name || 'Image';
         state.canvas.add(img);
         state.canvas.setActiveObject(img);
      } else if (data.type === 'component') {
         const color = '#EAB308'; // Force vibrant gold
         const rect = new fabric.Rect({ 
           width: 150, 
           height: 40, 
           fill: color, 
           rx: 8, 
           ry: 8,
           shadow: new Shadow({ color: 'rgba(0,0,0,0.5)', blur: 10, offsetX: 0, offsetY: 4 }),
           originX: 'center',
           originY: 'center',
           left: 0,
           top: 0
         });
         const text = new IText(data.name || 'Button', { 
           fontSize: 14, 
           fontWeight: 'bold',
           fill: '#ffffff', 
           fontFamily: 'Inter',
           originX: 'center',
           originY: 'center',
           left: 0,
           top: 0
         });
         const group = new fabric.Group([rect, text], { 
           left: center.x, 
           top: center.y,
           selectable: true,
           evented: true
         });
         (group as any).id = `comp-${Date.now()}`;
         (group as any).name = data.name || 'Component';
         state.canvas.add(group);
         state.canvas.setActiveObject(group);
         handleSelectTool('select');
      }
      state.canvas.requestRenderAll();
      updateLayers(state.canvas);
      saveToHistory(state.canvas);
    } catch (err) { toast({ title: 'Error', description: 'Failed to add asset', variant: 'destructive' }); }
  }, [state.canvas, updateLayers, saveToHistory, toast])

  useEffect(() => {
    if (canvasRef.current && canvasContainerRef.current && !state.canvas) {
      const { clientWidth, clientHeight } = canvasContainerRef.current;
      const fabricCanvas = new Canvas('main-editor-canvas', {
        width: clientWidth || 800,
        height: clientHeight || 600,
        backgroundColor: '#0c0c0c',
        selection: true,
        preserveObjectStacking: true,
        allowTouchScrolling: true,
        devicePixelRatio: window.devicePixelRatio || 1,
        renderOnAddRemove: true,
      });
      
      (window as any).canvas = fabricCanvas;
      fabricCanvas.freeDrawingBrush = new PencilBrush(fabricCanvas);
      fabricCanvas.freeDrawingBrush.color = '#c9a96e';
      fabricCanvas.freeDrawingBrush.width = 2;

      viewportRef.current = new ViewportManager(fabricCanvas);
      
      fabricCanvas.on('selection:created', (e) => setState(prev => ({ ...prev, selectedObjects: e.selected as FabricObject[] })))
      fabricCanvas.on('selection:updated', (e) => setState(prev => ({ ...prev, selectedObjects: e.selected as FabricObject[] })))
      fabricCanvas.on('selection:cleared', () => setState(prev => ({ ...prev, selectedObjects: [] })))
      
      fabricCanvas.on('object:added', () => updateLayers(fabricCanvas))
      fabricCanvas.on('object:modified', () => { updateLayers(fabricCanvas); saveToHistory(fabricCanvas); })
      fabricCanvas.on('object:removed', () => { updateLayers(fabricCanvas); saveToHistory(fabricCanvas); })

      fabricCanvas.on('path:created', (e: any) => {
        const path = e.path;
        path.id = `path-${Date.now()}`;
        path.name = `Path ${fabricCanvas.getObjects().length}`;
        updateLayers(fabricCanvas);
        saveToHistory(fabricCanvas);
      });

      const handleDrop = async (e: DragEvent) => {
        e.preventDefault();
        const dataStr = e.dataTransfer?.getData('application/json');
        if (!dataStr) return;
        try {
          const data = JSON.parse(dataStr);
          const pointer = fabricCanvas.getScenePoint(e);
          await handleAddAsset(data, pointer);
        } catch (err) {}
      };

      const container = canvasContainerRef.current;
      if (container) {
        container.addEventListener('drop', handleDrop);
      }

      fabricCanvas.on('mouse:down', (e) => {
        const mouseEvent = e.e as MouseEvent;
        if (mouseEvent && mouseEvent.button === 2) {
            const rect = canvasContainerRef.current?.getBoundingClientRect();
            if (rect) {
                setContextMenu({ x: mouseEvent.clientX - rect.left, y: mouseEvent.clientY - rect.top });
            }
        } else {
            setContextMenu(null);
        }
      });

      setState(prev => ({ ...prev, canvas: fabricCanvas }));

      return () => {
        if (container) container.removeEventListener('drop', handleDrop);
        fabricCanvas.dispose();
        setState(prev => ({ ...prev, canvas: null }));
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Load project data when component mounts
  useEffect(() => {
    if (!projectId) return

    const loadProjectData = async () => {
      try {
        const project = await loadProject(projectId)
        if (project) {
          setState(prev => ({ ...prev, project }))
          announce(`Project "${project.name}" loaded successfully`)
          
          // If project has canvas state, load it
          if (project.canvasState && state.canvas) {
            await state.canvas.loadFromJSON(project.canvasState)
            state.canvas.renderAll()
            updateLayers(state.canvas)
          }
        }
      } catch (error) {
        console.error('Failed to load project:', error)
        toast({
          title: 'Failed to Load Project',
          description: 'Could not load project data. Please try again.',
          variant: 'destructive'
        })
      }
    }

    loadProjectData()
  }, [projectId, loadProject, announce, toast, state.canvas, updateLayers])

  // Auto-save when canvas state changes
  useEffect(() => {
    if (!state.canvas || !state.project) return

    const handleCanvasModified = () => {
      setState(prev => ({ ...prev, isModified: true }))
      if (state.canvas) saveToHistory(state.canvas)
    }

    state.canvas.on('object:modified', handleCanvasModified)
    state.canvas.on('object:added', handleCanvasModified)
    state.canvas.on('object:removed', handleCanvasModified)

    return () => {
      state.canvas?.off('object:modified', handleCanvasModified)
      state.canvas?.off('object:added', handleCanvasModified)
      state.canvas?.off('object:removed', handleCanvasModified)
    }
  }, [state.canvas, state.project, saveToHistory])

  useEffect(() => {
    if (!state.canvas) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const key = e.key.toLowerCase();
      
      if (!e.ctrlKey && !e.metaKey) {
        switch (key) {
          case 'v': handleSelectTool('select'); break;
          case 'h': handleSelectTool('move'); break;
          case 'p': handleSelectTool('pen'); break;
          case 'f': handleSelectTool('frame'); break;
          case 'r': handleSelectTool('rectangle'); break;
          case 'o': handleSelectTool('circle'); break;
          case 't': handleSelectTool('text'); break;
          case 'i': handleSelectTool('image'); break;
          case 's': handleSelectTool('star'); break;
          case 'a': handleSelectTool('ai'); break;
        }
      }

      if (e.ctrlKey || e.metaKey) {
        switch (key) {
          case 'g':
            e.preventDefault();
            const active = state.canvas?.getActiveObject();
            if (active?.type === 'activeSelection') { (active as any).toGroup(); state.canvas?.requestRenderAll(); updateLayers(state.canvas!); }
            break;
          case 'z': e.preventDefault(); if (e.shiftKey) redo(); else undo(); break;
          case 'y': e.preventDefault(); redo(); break;
        }
      }
      
      if (e.key === 'Delete' || e.key === 'Backspace') {
        const activeObjects = state.canvas?.getActiveObjects();
        if (activeObjects?.length) {
          activeObjects.forEach((obj: FabricObject) => state.canvas?.remove(obj));
          state.canvas?.discardActiveObject();
          state.canvas?.requestRenderAll();
          updateLayers(state.canvas!);
          saveToHistory(state.canvas!);
        }
      }
    };

    const handleResize = () => {
      if (canvasContainerRef.current && state.canvas) {
        state.canvas.setDimensions({ 
          width: canvasContainerRef.current.clientWidth, 
          height: canvasContainerRef.current.clientHeight 
        });
        state.canvas.renderAll();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleResize);
    
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleResize);
    }
  }, [state.canvas, handleSelectTool, updateLayers, saveToHistory])


  const zoomIn = () => { viewportRef.current?.zoomIn(); setState(prev => ({ ...prev, zoom: Math.round(state.canvas!.getZoom() * 100) })) }
  const zoomOut = () => { viewportRef.current?.zoomOut(); setState(prev => ({ ...prev, zoom: Math.round(state.canvas!.getZoom() * 100) })) }
  const fitToScreen = () => { viewportRef.current?.resetZoom(); setState(prev => ({ ...prev, zoom: 100 })) }
  const zoomToSelection = () => {
    const active = state.canvas?.getActiveObject();
    if (active && state.canvas) {
      state.canvas.zoomToPoint(new Point(active.left!, active.top!), 1.5);
      setState(prev => ({ ...prev, zoom: 150 }));
    }
  }

  const handleUpdateObject = (props: any) => {
    const activeObjects = state.canvas?.getActiveObjects()
    if (!activeObjects || activeObjects.length === 0) return

    const applyProps = (obj: FabricObject) => {
      // If object is a group, apply properties to its children recursively
      if (obj.type === 'group' || obj.type === 'activeSelection') {
        // However, layout properties (left, top, scale) should apply to the group itself
        const { left, top, width, height, scaleX, scaleY, angle, ...childProps } = props;
        
        // Apply layout props to group
        const layoutProps: any = {};
        if (left !== undefined) layoutProps.left = left;
        if (top !== undefined) layoutProps.top = top;
        if (width !== undefined) layoutProps.width = width;
        if (height !== undefined) layoutProps.height = height;
        if (scaleX !== undefined) layoutProps.scaleX = scaleX;
        if (scaleY !== undefined) layoutProps.scaleY = scaleY;
        if (angle !== undefined) layoutProps.angle = angle;
        
        if (Object.keys(layoutProps).length > 0) {
          obj.set(layoutProps);
        }

        // Apply visual props to children
        if (Object.keys(childProps).length > 0 && (obj as any)._objects) {
          (obj as any)._objects.forEach((child: FabricObject) => {
             // For text properties, only apply to text objects
             if (child.type?.includes('text')) {
               child.set(childProps);
             } else {
               // For shapes, apply colors/strokes but maybe not fonts
               const { fontFamily, fontSize, textAlign, fontWeight, ...shapeProps } = childProps;
               child.set(shapeProps);
             }
             // Recurse if child is also a group
             if (child.type === 'group') applyProps(child);
          });
        }
      } else {
        obj.set(props);
      }
    };

    if (props.fontFamily) {
      loadFont(props.fontFamily).then(() => {
        activeObjects.forEach(applyProps)
        state.canvas?.requestRenderAll()
        if (state.canvas) {
          updateLayers(state.canvas)
          saveToHistory(state.canvas)
        }
      });
      return;
    }

    activeObjects.forEach(applyProps)
    state.canvas?.requestRenderAll()
    if (state.canvas) {
      updateLayers(state.canvas)
      saveToHistory(state.canvas)
    }
  }

  const handleToggleVisibility = (id: string) => {
    const layer = state.layers.find(l => l.id === id)
    if (layer && state.canvas) { layer.object.visible = !layer.object.visible; state.canvas.renderAll(); updateLayers(state.canvas); }
  }

  const handleToggleLock = (id: string) => {
    const layer = state.layers.find(l => l.id === id)
    if (layer && state.canvas) { layer.object.selectable = !layer.object.selectable; state.canvas.renderAll(); updateLayers(state.canvas); }
  }

  const handleRename = (id: string, name: string) => {
    const layer = state.layers.find(l => l.id === id)
    if (layer && state.canvas) { (layer.object as any).name = name; updateLayers(state.canvas); }
  }

  return (
    <div className={`min-h-screen bg-[#050505] text-white flex flex-col ${isFullscreen ? 'fixed inset-0 z-50' : ''}`}>
      <header className="h-14 border-b border-white/5 bg-black/50 backdrop-blur-xl flex items-center justify-between px-4 z-30">
        <div className="flex items-center gap-4">
          <button onClick={() => router.push('/dashboard')} className="p-2 hover:bg-white/5 rounded-lg text-gray-400 transition-all"><ArrowLeft className="w-5 h-5" /></button>
          <div className="flex items-center gap-3">
             <div className="w-8 h-8 bg-[var(--gold)] rounded-lg flex items-center justify-center"><Layout className="w-5 h-5 text-black" /></div>
             <span className="font-bold text-sm">{state.project?.name || 'New Design Studio'}</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
           <Button variant="ghost" size="sm" onClick={undo} disabled={state.historyIndex <= 0} className="text-gray-400"><Undo className="w-4 h-4 mr-2" /> Undo</Button>
           <Button variant="ghost" size="sm" onClick={redo} disabled={state.historyIndex >= state.history.length - 1} className="text-gray-400"><Redo className="w-4 h-4 mr-2" /> Redo</Button>
           <div className="w-px h-4 bg-white/10 mx-2" />
           <Button className="bg-[var(--gold)] text-black hover:bg-[var(--gold)]/90 font-bold px-6 shadow-lg shadow-[var(--gold)]/10"><Save className="w-4 h-4 mr-2" /> Save</Button>
        </div>
      </header>

      <FloatingToolbar selectedTool={state.selectedTool} onSelectTool={handleSelectTool} />

      <div className="flex-1 flex overflow-hidden">
        <motion.div animate={{ width: leftPanelCollapsed ? 0 : 260, opacity: leftPanelCollapsed ? 0 : 1 }} className="bg-[#0a0a0a] border-r border-white/5 flex flex-col z-20">
          <div className="flex border-b border-white/5">
            <button onClick={() => setLeftTab('layers')} className={`flex-1 py-3 text-[10px] font-black uppercase tracking-widest ${leftTab === 'layers' ? 'text-[var(--gold)] border-b-2 border-[var(--gold)]' : 'text-gray-500'}`}>Layers</button>
            <button onClick={() => setLeftTab('assets')} className={`flex-1 py-3 text-[10px] font-black uppercase tracking-widest ${leftTab === 'assets' ? 'text-[var(--gold)] border-b-2 border-[var(--gold)]' : 'text-gray-500'}`}>Assets</button>
            <button onClick={() => setLeftPanelCollapsed(true)} className="px-3 text-gray-600 hover:text-white border-l border-white/5"><ChevronLeftIcon className="w-4 h-4" /></button>
          </div>
          <div className="flex-1 overflow-hidden">
            {leftTab === 'layers' ? (
              <LayersPanel
                layers={state.layers}
                selectedId={state.selectedObjects[0]?.id || null}
                onSelect={(id: string) => {
                  const obj = state.canvas?.getObjects().find((o: any) => (o as any).id === id)
                  if (obj) {
                    state.canvas?.setActiveObject(obj)
                    state.canvas?.renderAll()
                  }
                }}
                onToggleVisibility={handleToggleVisibility}
                onToggleLock={handleToggleLock}
                onDelete={(id: string) => {
                  const obj = state.canvas?.getObjects().find((o: any) => (o as any).id === id)
                  if (obj) {
                    state.canvas?.remove(obj)
                    state.canvas?.requestRenderAll()
                  }
                }}
                onRename={handleRename}
              />
            ) : (
              <AssetLibraryPanel onAddAsset={handleAddAsset} />
            )}
          </div>
        </motion.div>

        <main 
          ref={canvasContainerRef} 
          className="flex-1 relative bg-[#050505] overflow-hidden"
          onContextMenu={(e) => e.preventDefault()}
          onDragOver={(e) => e.preventDefault()} // CRITICAL for drop event to work
          style={{
            backgroundImage: `
              linear-gradient(to right, rgba(255,255,255,0.08) 1px, transparent 1px),
              linear-gradient(to bottom, rgba(255,255,255,0.08) 1px, transparent 1px)
            `,
            backgroundSize: '40px 40px'
          }}
        >
          {leftPanelCollapsed && <button onClick={() => setLeftPanelCollapsed(false)} className="absolute top-4 left-4 z-40 p-2 bg-black/50 border border-white/10 rounded-lg"><Layers className="w-5 h-5" /></button>}
          {rightPanelCollapsed && <button onClick={() => setRightPanelCollapsed(false)} className="absolute top-4 right-4 z-40 p-2 bg-black/50 border border-white/10 rounded-lg"><Sliders className="w-5 h-5" /></button>}
          <div className="absolute inset-0 z-10 border-2 border-red-500/50">
            <style dangerouslySetInnerHTML={{ __html: `
              .canvas-container { 
                width: 100% !important; 
                height: 100% !important; 
                position: absolute !important; 
                top: 0; 
                left: 0; 
                background-color: #111 !important;
                border: 2px solid #EAB308 !important;
              }
            `}} />
            <canvas id="main-editor-canvas" ref={canvasRef} />
          </div>
          
          <AnimatePresence>
            {contextMenu && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="absolute z-50 bg-[#111] border border-white/10 shadow-2xl rounded-xl w-48 py-1"
                style={{ top: contextMenu.y, left: contextMenu.x }}
              >
                <button onClick={() => handleContextMenuAction('bringForward')} className="w-full text-left px-4 py-2 text-xs text-white hover:bg-[var(--gold)]/20 hover:text-[var(--gold)]">Bring Forward</button>
                <button onClick={() => handleContextMenuAction('sendBackward')} className="w-full text-left px-4 py-2 text-xs text-white hover:bg-[var(--gold)]/20 hover:text-[var(--gold)]">Send Backward</button>
                <div className="h-px bg-white/10 my-1 mx-2" />
                <button onClick={() => handleContextMenuAction('group')} className="w-full text-left px-4 py-2 text-xs text-white hover:bg-[var(--gold)]/20 hover:text-[var(--gold)] flex justify-between"><span>Group</span> <span className="text-gray-500">Ctrl+G</span></button>
                <button onClick={() => handleContextMenuAction('ungroup')} className="w-full text-left px-4 py-2 text-xs text-white hover:bg-[var(--gold)]/20 hover:text-[var(--gold)] flex justify-between"><span>Ungroup</span> <span className="text-gray-500">Ctrl+Shift+G</span></button>
                <div className="h-px bg-white/10 my-1 mx-2" />
                <button onClick={() => handleContextMenuAction('delete')} className="w-full text-left px-4 py-2 text-xs text-red-500 hover:bg-red-500/20 flex justify-between"><span>Delete</span> <span className="text-red-500/50">Del</span></button>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="absolute bottom-6 right-6 z-40 flex items-center gap-2 bg-black/50 backdrop-blur-md p-2 rounded-xl border border-white/10 shadow-2xl">
            <Button variant="ghost" size="icon" onClick={zoomOut} className="h-8 w-8 text-gray-500 hover:text-white"><ZoomOut className="w-4 h-4" /></Button>
            <div className="w-12 text-center text-[10px] font-black text-gray-500">{state.zoom}%</div>
            <Button variant="ghost" size="icon" onClick={zoomIn} className="h-8 w-8 text-gray-500 hover:text-white"><ZoomIn className="w-4 h-4" /></Button>
            <div className="w-px h-4 bg-white/10 mx-1" />
            <Button variant="ghost" size="icon" onClick={zoomToSelection} className="h-8 w-8 text-gray-500 hover:text-white" title="Zoom to Selection"><Search className="w-4 h-4" /></Button>
            <Button variant="ghost" size="icon" onClick={fitToScreen} className="h-8 w-8 text-gray-500 hover:text-white" title="Fit to Screen"><Maximize2 className="w-4 h-4" /></Button>
          </div>
        </main>

        <motion.div animate={{ width: rightPanelCollapsed ? 0 : 300, opacity: rightPanelCollapsed ? 0 : 1 }} className="bg-[#0a0a0a] border-l border-white/5 flex flex-col z-20">
          <div className="p-4 border-b border-white/5 flex items-center justify-between">
            <button onClick={() => setRightPanelCollapsed(true)} className="text-gray-600 hover:text-white"><ChevronRightIcon className="w-4 h-4" /></button>
            <h2 className="text-xs font-black text-gray-500 uppercase tracking-widest">Properties</h2>
          </div>
          <div className="flex-1 overflow-y-auto">
            <PropertiesPanel 
               selectedObject={state.selectedObjects[0] || null} 
               onUpdate={handleUpdateObject} 
               onAction={handlePropertiesAction}
            />
          </div>
        </motion.div>
      </div>
    </div>
  )
}
