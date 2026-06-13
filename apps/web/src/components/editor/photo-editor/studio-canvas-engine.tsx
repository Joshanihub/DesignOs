'use client'

/**
 * studio-canvas-engine.tsx
 * ─────────────────────────────────────────────────────────────────────────────
 * Stacked Fabric.js & Canvas2D Workspace.
 *
 * Implements Phase 2: Canvas & Render Engine.
 * Features:
 *   • Stacked Canvases: Base composition (z-0), Fabric vector/text (z-10),
 *     and Active Selections / marching ants overlay (z-20).
 *   • Dynamic Layer Canvases: Creates and maintains active offscreen
 *     HTMLCanvasElement instances for all raster layers in the stack.
 *   • Live Painting Engine: Wires brush, eraser, and clone stamp painting
 *     events directly onto the active raster layer's canvas.
 *   • Selection-Clipped Painting: Brush strokes are automatically masked/clipped
 *     to the active selection mask bounds (marquee, lasso, magic wand).
 *   • Real-Time Blended Preview: Compiles composite canvas previews dynamically
 *     using software compositor and standard blend/opacity math.
 */

import React, { 
  forwardRef, useEffect, useRef, useState, useImperativeHandle, useCallback 
} from 'react';
import * as fabric from 'fabric';
import { createClient } from '@/utils/supabase/client';
import { CanvasStateJSON, SerializedLayer } from '@/lib/photo-studio/supabase-client';
import { SelectionEngine, SelectionMask } from './selection-engine';
import { compositeLayerStack, LayerRenderState, BlendMode } from './canvas-blend-compositor';
import { activeBrushEngine } from './brushes-engine';
import { glContextManager } from './webgl-context-manager';
import { globalPenTool } from './pen-bezier-tool';

interface StudioCanvasEngineProps {
  width: number;
  height: number;
  canvasWidth: number;
  canvasHeight: number;
  initialState: CanvasStateJSON | null;
  onStateChange: (state: CanvasStateJSON) => void;
}

export const StudioCanvasEngine = forwardRef<any, StudioCanvasEngineProps>((props, ref) => {
  const { width, height, canvasWidth, canvasHeight, initialState, onStateChange } = props;

  // React state layers stack
  const [layers, setLayers] = useState<SerializedLayer[]>(initialState?.layers || []);
  const [selectedLayerId, setSelectedLayerId] = useState<string | null>(initialState?.activeLayerId || null);
  const [activeTool, setActiveTool] = useState<string>('select');
  const [toolOptions, setToolOptions] = useState<any>({
    brushSize: 40,
    brushOpacity: 100,
    brushFlow: 100,
    brushHardness: 80,
    wandTolerance: 32,
    wandContiguous: true,
  });

  // Canvas element refs
  const containerRef = useRef<HTMLDivElement>(null);
  const blendedCanvasRef = useRef<HTMLCanvasElement>(null); // Composed raster/blended canvas layer
  const bottomCanvasRef = useRef<HTMLCanvasElement>(null);  // Fabric vector canvas
  const topCanvasRef = useRef<HTMLCanvasElement>(null);     // Active selections / ants overlay
  
  // Fabric instance
  const fabricRef = useRef<fabric.Canvas | null>(null);
  
  // Layer canvases dictionary (stores offscreen canvases for each raster layer)
  const layerCanvasesRef = useRef<Record<string, HTMLCanvasElement>>({});
  
  // Selection and Marching Ants
  const selectionEngineRef = useRef<SelectionEngine | null>(null);
  const [antsOffset, setAntsOffset] = useState<number>(0);

  // Zoom and Pan
  const [scale, setScale] = useState<number>(1.0);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const isPanning = useRef<boolean>(false);
  const startPan = useRef({ x: 0, y: 0 });

  // Painting drawing states
  const isDrawing = useRef<boolean>(false);
  const startPoint = useRef({ x: 0, y: 0 });
  const strokeCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const webglCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const supabase = createClient();

  // ─── Real-Time Layer Compositing ───────────────────────────────────────────

  const renderBlendedComposite = useCallback(() => {
    const outputCanvas = blendedCanvasRef.current;
    if (!outputCanvas) return;

    const outputCtx = outputCanvas.getContext('2d');
    if (!outputCtx) return;

    const vectorCanvas = bottomCanvasRef.current;

    // Build the render states mapping each layer descriptor to its canvas element
    const renderStates: LayerRenderState[] = layers.map(l => {
      let canvasEl: HTMLCanvasElement | undefined = layerCanvasesRef.current[l.id];

      // If raster canvas doesn't exist, create it as a blank transparent canvas
      if (l.type === 'raster' && !canvasEl) {
        canvasEl = document.createElement('canvas');
        canvasEl.width = canvasWidth;
        canvasEl.height = canvasHeight;
        
        // Fill white background for the default base layer
        if (l.id === 'layer-bg') {
          const ctx = canvasEl.getContext('2d')!;
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, canvasWidth, canvasHeight);
        }
        
        layerCanvasesRef.current[l.id] = canvasEl;
      }

      // If it's a vector layer, use the Fabric canvas element
      if (l.type === 'vector' || l.type === 'text') {
        canvasEl = vectorCanvas || undefined;
      }

      return {
        id: l.id,
        name: l.name,
        type: l.type,
        visible: l.visible,
        opacity: l.opacity !== undefined ? l.opacity : 100,
        blendMode: (l.blendMode || 'normal') as BlendMode,
        canvasElement: canvasEl,
        adjustmentType: l.adjustmentType,
        adjustmentParams: l.adjustmentParams
      };
    });

    compositeLayerStack(renderStates, outputCtx, canvasWidth, canvasHeight);
  }, [layers, canvasWidth, canvasHeight]);

  // Trigger composite update when layers structure changes
  useEffect(() => {
    renderBlendedComposite();
  }, [layers, renderBlendedComposite]);

  // ─── Initialize Engines ───────────────────────────────────────────────────

  useEffect(() => {
    selectionEngineRef.current = new SelectionEngine(canvasWidth, canvasHeight);
    
    // Initialize WebGL2 GPU pipeline for adjustment shaders
    if (!webglCanvasRef.current) {
      webglCanvasRef.current = document.createElement('canvas');
    }
    const gpuReady = glContextManager.initialize(webglCanvasRef.current);
    if (gpuReady) {
      console.log('[StudioCanvasEngine] GPU adjustment pipeline ready.');
    } else {
      console.warn('[StudioCanvasEngine] GPU unavailable. Using CPU adjustment fallback.');
    }

    // Marching Ants Selection boundary cycle loop
    const antsInterval = setInterval(() => {
      setAntsOffset(prev => (prev + 1) % 8);
    }, 100);

    return () => {
      clearInterval(antsInterval);
      glContextManager.dispose();
    };
  }, [canvasWidth, canvasHeight]);

  // Initialize Fabric vector layer
  useEffect(() => {
    if (!bottomCanvasRef.current) return;

    const fabricCanvas = new fabric.Canvas(bottomCanvasRef.current, {
      width: canvasWidth,
      height: canvasHeight,
      backgroundColor: 'transparent',
      selection: true,
      preserveObjectStacking: true,
    });

    fabricRef.current = fabricCanvas;

    // Trigger compositing on vector changes
    fabricCanvas.on('object:modified', () => renderBlendedComposite());
    fabricCanvas.on('object:added', () => renderBlendedComposite());
    fabricCanvas.on('object:removed', () => renderBlendedComposite());

    return () => {
      fabricCanvas.dispose();
      fabricRef.current = null;
    };
  }, [canvasWidth, canvasHeight, renderBlendedComposite]);

  // Pre-load raster layer images from Supabase Storage or base64 URL
  useEffect(() => {
    layers.forEach(async (layer) => {
      if (layer.type !== 'raster') return;
      if (layerCanvasesRef.current[layer.id]) return; // Already cached

      // Build image canvas
      const canvasEl = document.createElement('canvas');
      canvasEl.width = canvasWidth;
      canvasEl.height = canvasHeight;
      const ctx = canvasEl.getContext('2d')!;

      const triggerLoad = (src: string) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
          ctx.drawImage(img, 0, 0, canvasWidth, canvasHeight);
          layerCanvasesRef.current[layer.id] = canvasEl;
          renderBlendedComposite();
        };
        img.src = src;
      };

      if (layer.imageDataUrl) {
        triggerLoad(layer.imageDataUrl);
      } else if (layer.storageKey) {
        const { data } = supabase.storage.from('design-assets').getPublicUrl(layer.storageKey);
        if (data?.publicUrl) {
          triggerLoad(data.publicUrl);
        }
      } else {
        // Initial solid fill if background
        if (layer.id === 'layer-bg') {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, canvasWidth, canvasHeight);
        }
        layerCanvasesRef.current[layer.id] = canvasEl;
      }
    });
  }, [layers, canvasWidth, canvasHeight, supabase, renderBlendedComposite]);

  // Redraw Selection outlines marching ants boundary
  const drawTopOverlay = useCallback(() => {
    const canvas = topCanvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvasWidth, canvasHeight);

    if (selectionEngineRef.current) {
      selectionEngineRef.current.drawMarchingAnts(ctx, antsOffset);
    }

    // Draw Bezier Pen Tool Active Path Overlay
    const activePath = globalPenTool.getActivePath();
    if (activePath && activePath.points.length > 0) {
      const pts = activePath.points;
      
      ctx.save();
      ctx.strokeStyle = activePath.strokeColor || '#c9a96e';
      ctx.lineWidth = activePath.strokeWidth || 2;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 0; i < pts.length - 1; i++) {
        const p1 = pts[i];
        const p2 = pts[i + 1];
        ctx.bezierCurveTo(p1.cp2.x, p1.cp2.y, p2.cp1.x, p2.cp1.y, p2.x, p2.y);
      }
      if (activePath.closed) {
        const p1 = pts[pts.length - 1];
        const p2 = pts[0];
        ctx.bezierCurveTo(p1.cp2.x, p1.cp2.y, p2.cp1.x, p2.cp1.y, p2.x, p2.y);
        ctx.closePath();
      }
      ctx.stroke();
      ctx.restore();

      ctx.save();
      pts.forEach((pt) => {
        // Draw anchor point (gold filled rectangle)
        ctx.fillStyle = '#c9a96e';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.rect(pt.x - 4, pt.y - 4, 8, 8);
        ctx.fill();
        ctx.stroke();

        // Draw handles if not a simple corner point or if handles differ from anchor coord
        if (pt.cp1.x !== pt.x || pt.cp1.y !== pt.y) {
          ctx.strokeStyle = '#888888';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(pt.x, pt.y);
          ctx.lineTo(pt.cp1.x, pt.cp1.y);
          ctx.stroke();

          ctx.fillStyle = '#ffffff';
          ctx.strokeStyle = '#888888';
          ctx.beginPath();
          ctx.arc(pt.cp1.x, pt.cp1.y, 3, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
        if (pt.cp2.x !== pt.x || pt.cp2.y !== pt.y) {
          ctx.strokeStyle = '#888888';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(pt.x, pt.y);
          ctx.lineTo(pt.cp2.x, pt.cp2.y);
          ctx.stroke();

          ctx.fillStyle = '#ffffff';
          ctx.strokeStyle = '#888888';
          ctx.beginPath();
          ctx.arc(pt.cp2.x, pt.cp2.y, 3, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      });
      ctx.restore();
    }
  }, [canvasWidth, canvasHeight, antsOffset]);

  useEffect(() => {
    drawTopOverlay();
  }, [drawTopOverlay]);

  // ─── Coordinate Normalizer ───────────────────────────────────────────────

  const getNormalizedPoint = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!topCanvasRef.current) return { x: 0, y: 0 };
    
    const rect = topCanvasRef.current.getBoundingClientRect();
    const screenX = e.clientX - rect.left;
    const screenY = e.clientY - rect.top;
    
    const x = screenX * (canvasWidth / rect.width);
    const y = screenY * (canvasHeight / rect.height);
    
    return { x, y };
  };

  // ─── Brush Stroke Masking Scratch Canvas ──────────────────────────────────

  const initStrokeCanvas = () => {
    if (!strokeCanvasRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = canvasWidth;
      canvas.height = canvasHeight;
      strokeCanvasRef.current = canvas;
    }
    const ctx = strokeCanvasRef.current.getContext('2d')!;
    ctx.clearRect(0, 0, canvasWidth, canvasHeight);
    return strokeCanvasRef.current;
  };

  // ─── Interaction Handlers ─────────────────────────────────────────────────

  const handlePointerDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const pt = getNormalizedPoint(e);
    
    // 1. Hand tool viewport panning
    if (activeTool === 'hand' || e.button === 1) {
      isPanning.current = true;
      startPan.current = { x: e.clientX - pan.x, y: e.clientY - pan.y };
      return;
    }

    // Bezier Pen Tool
    if (activeTool === 'pen') {
      isDrawing.current = true;
      startPoint.current = pt;
      globalPenTool.click(pt.x, pt.y);
      drawTopOverlay();
      return;
    }

    // 2. Selection tools
    if (['marquee', 'lasso'].includes(activeTool)) {
      isDrawing.current = true;
      if (selectionEngineRef.current) {
        if (activeTool === 'marquee') {
          selectionEngineRef.current.startRectMarquee(pt.x, pt.y);
        } else if (activeTool === 'lasso') {
          selectionEngineRef.current.startLasso(pt.x, pt.y);
        }
      }
      return;
    }

    // 3. Magic Wand
    if (activeTool === 'wand' && selectionEngineRef.current) {
      const compositeCanvas = blendedCanvasRef.current;
      if (!compositeCanvas) return;
      const compositeCtx = compositeCanvas.getContext('2d')!;
      const imgData = compositeCtx.getImageData(0, 0, canvasWidth, canvasHeight);
      
      selectionEngineRef.current.magicWand(
        imgData,
        pt.x,
        pt.y,
        toolOptions.wandTolerance || 32,
        toolOptions.wandContiguous !== undefined ? toolOptions.wandContiguous : true
      );
      drawTopOverlay();
      return;
    }

    // 4. Painting Brush & Eraser Retouching
    if (['brush', 'eraser', 'clone', 'dodge'].includes(activeTool) && selectedLayerId) {
      const activeLayer = layers.find(l => l.id === selectedLayerId);
      if (activeLayer?.locked) return;

      isDrawing.current = true;

      activeBrushEngine.size = toolOptions.brushSize || 40;
      activeBrushEngine.hardness = toolOptions.brushHardness || 80;
      activeBrushEngine.opacity = toolOptions.brushOpacity || 100;
      activeBrushEngine.flow = toolOptions.brushFlow || 100;
      activeBrushEngine.eraserMode = activeTool === 'eraser';
      
      let mode: 'brush' | 'eraser' | 'clone' | 'dodge' | 'burn' | 'smudge' = 'brush';
      if (activeTool === 'eraser') mode = 'eraser';
      else if (activeTool === 'clone') mode = 'clone';
      else if (activeTool === 'dodge') {
        mode = toolOptions.dodgeMode || 'dodge';
      }
      activeBrushEngine.toolMode = mode;
      activeBrushEngine.strength = toolOptions.brushStrength || 50;
      
      activeBrushEngine.startStroke(pt.x, pt.y);

      // If clone stamp, we can sample the blended canvas at Alt + Click
      if (activeTool === 'clone' && e.altKey) {
        activeBrushEngine.setCloneSource(pt.x, pt.y);
      }
    }
  };

  const handlePointerMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (isPanning.current) {
      const dx = e.clientX - startPan.current.x;
      const dy = e.clientY - startPan.current.y;
      setPan({ x: dx, y: dy });
      return;
    }

    const pt = getNormalizedPoint(e);

    // Bezier Pen Drag Handles
    if (isDrawing.current && activeTool === 'pen') {
      globalPenTool.clickDrag(startPoint.current.x, startPoint.current.y, pt.x, pt.y);
      drawTopOverlay();
      return;
    }

    // 1. Draw active selection feedback
    if (isDrawing.current && ['marquee', 'lasso'].includes(activeTool) && selectionEngineRef.current) {
      const ctx = topCanvasRef.current?.getContext('2d');
      if (activeTool === 'marquee' && ctx) {
        selectionEngineRef.current.updateRectMarquee(pt.x, pt.y);
        drawTopOverlay();
        
        ctx.strokeStyle = '#c9a96e';
        ctx.lineWidth = 1;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        const startX = selectionEngineRef.current['startPoint'].x;
        const startY = selectionEngineRef.current['startPoint'].y;
        ctx.rect(startX, startY, pt.x - startX, pt.y - startY);
        ctx.stroke();
      } else if (activeTool === 'lasso') {
        selectionEngineRef.current.continueLasso(pt.x, pt.y);
        drawTopOverlay();
      }
      return;
    }

    // 2. Perform brush drawing
    if (isDrawing.current && ['brush', 'eraser', 'clone', 'dodge'].includes(activeTool) && selectedLayerId) {
      const layerCanvas = layerCanvasesRef.current[selectedLayerId];
      if (!layerCanvas) return;

      const layerCtx = layerCanvas.getContext('2d')!;

      // Check if we need to clip painting to active selection bounds
      const hasSelection = selectionEngineRef.current?.hasSelection();

      if (hasSelection && selectionEngineRef.current) {
        const scratchCanvas = initStrokeCanvas();
        const scratchCtx = scratchCanvas.getContext('2d')!;

        // Copy current layer canvas onto scratch canvas (needed for read-modify-write filters like dodge/burn/smudge)
        scratchCtx.clearRect(0, 0, canvasWidth, canvasHeight);
        scratchCtx.drawImage(layerCanvas, 0, 0);

        // Draw temporary stroke on scratch canvas
        activeBrushEngine.drawStroke(scratchCtx, pt.x, pt.y, blendedCanvasRef.current?.getContext('2d')!);

        // Mask the scratch stroke with the selection mask using source-in composite
        const maskCanvas = document.createElement('canvas');
        maskCanvas.width = canvasWidth;
        maskCanvas.height = canvasHeight;
        const maskCtx = maskCanvas.getContext('2d')!;

        // Generate binary selection mask image
        const mask = selectionEngineRef.current.mask;
        const imgData = maskCtx.createImageData(canvasWidth, canvasHeight);
        for (let i = 0; i < mask.mask.length; i++) {
          const val = mask.mask[i];
          imgData.data[i * 4] = val;
          imgData.data[i * 4 + 1] = val;
          imgData.data[i * 4 + 2] = val;
          imgData.data[i * 4 + 3] = val; // Apply mask directly to alpha channel
        }
        maskCtx.putImageData(imgData, 0, 0);

        // Clip scratch stroke to selection mask
        scratchCtx.save();
        scratchCtx.globalCompositeOperation = 'destination-in';
        scratchCtx.drawImage(maskCanvas, 0, 0);
        scratchCtx.restore();

        // Clear the selection region from the original layer to prevent double compositing
        layerCtx.save();
        layerCtx.globalCompositeOperation = 'destination-out';
        layerCtx.drawImage(maskCanvas, 0, 0);
        layerCtx.restore();

        // Draw the selection-clipped stroke onto the layer canvas
        layerCtx.drawImage(scratchCanvas, 0, 0);
      } else {
        // Direct un-clipped painting for maximum speed and latency reduction
        activeBrushEngine.drawStroke(
          layerCtx, 
          pt.x, 
          pt.y, 
          blendedCanvasRef.current?.getContext('2d')!
        );
      }

      renderBlendedComposite();
    }
  };

  const handlePointerUp = () => {
    if (isPanning.current) {
      isPanning.current = false;
      return;
    }

    if (isDrawing.current) {
      isDrawing.current = false;
      if (['marquee', 'lasso'].includes(activeTool) && selectionEngineRef.current) {
        if (activeTool === 'marquee') {
          selectionEngineRef.current.commitRectMarquee(false);
        } else if (activeTool === 'lasso') {
          selectionEngineRef.current.closeLasso(false);
        }
        drawTopOverlay();
      }

      if (activeTool === 'pen') {
        isDrawing.current = false;
        drawTopOverlay();
      }

      if (['brush', 'eraser', 'clone', 'dodge'].includes(activeTool)) {
        activeBrushEngine.endStroke();
        onStateChange(getStateSerialized());
      }
    }
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (e.ctrlKey) {
      e.preventDefault();
      const zoomFactor = e.deltaY < 0 ? 1.05 : 0.95;
      setScale(prev => Math.min(8.0, Math.max(0.1, prev * zoomFactor)));
    }
  };

  const getStateSerialized = useCallback((): CanvasStateJSON => {
    const serializedLayers: SerializedLayer[] = layers.map(l => {
      const canvasEl = layerCanvasesRef.current[l.id];
      if (l.type === 'raster' && canvasEl) {
        return {
          ...l,
          imageDataUrl: canvasEl.toDataURL('image/png')
        };
      }
      return l;
    });

    return {
      version: '1.0',
      documentSize: { width: canvasWidth, height: canvasHeight, dpi: 72 },
      layers: serializedLayers,
      activeLayerId: selectedLayerId
    };
  }, [canvasWidth, canvasHeight, layers, selectedLayerId]);

  // ─── Imperative Hooks API Expose ──────────────────────────────────────────

  useImperativeHandle(ref, () => ({
    setActiveTool: (tool: string) => {
      setActiveTool(tool);
    },

    setToolOptions: (opts: any) => {
      setToolOptions((prev: any) => ({ ...prev, ...opts }));
    },

    getActiveLayerCanvas: (): HTMLCanvasElement | null => {
      if (!selectedLayerId) return null;
      return layerCanvasesRef.current[selectedLayerId] || null;
    },

    getMaskCanvas: (): HTMLCanvasElement | null => {
      if (!selectionEngineRef.current || !selectionEngineRef.current.hasSelection()) return null;
      const maskCanvas = document.createElement('canvas');
      maskCanvas.width = canvasWidth;
      maskCanvas.height = canvasHeight;
      const maskCtx = maskCanvas.getContext('2d')!;
      
      const mask = selectionEngineRef.current.mask;
      const imgData = maskCtx.createImageData(canvasWidth, canvasHeight);
      for (let i = 0; i < mask.mask.length; i++) {
        const val = mask.mask[i];
        imgData.data[i * 4] = val;
        imgData.data[i * 4 + 1] = val;
        imgData.data[i * 4 + 2] = val;
        imgData.data[i * 4 + 3] = 255;
      }
      maskCtx.putImageData(imgData, 0, 0);
      return maskCanvas;
    },

    addRasterLayer: (imageData?: ImageData) => {
      const id = `layer-${Date.now()}`;
      const newLayer: SerializedLayer = {
        id,
        name: `Raster Layer ${layers.length + 1}`,
        type: 'raster',
        visible: true,
        locked: false,
        opacity: 100,
        blendMode: 'normal',
      };

      const canvasEl = document.createElement('canvas');
      canvasEl.width = canvasWidth;
      canvasEl.height = canvasHeight;
      if (imageData) {
        canvasEl.getContext('2d')!.putImageData(imageData, 0, 0);
      }
      layerCanvasesRef.current[id] = canvasEl;

      const nextLayers = [newLayer, ...layers];
      setLayers(nextLayers);
      setSelectedLayerId(id);
      onStateChange({
        version: '1.0',
        documentSize: { width: canvasWidth, height: canvasHeight, dpi: 72 },
        layers: nextLayers,
        activeLayerId: id
      });
      return id;
    },

    addAdjustmentLayer: (type: string) => {
      const id = `layer-${Date.now()}`;
      const newLayer: SerializedLayer = {
        id,
        name: `${type.charAt(0).toUpperCase() + type.slice(1)} Adjustment`,
        type: 'adjustment',
        visible: true,
        locked: false,
        opacity: 100,
        blendMode: 'normal',
        adjustmentType: type,
        adjustmentParams: { exposure: 0, contrast: 0, saturation: 0 }
      };

      const nextLayers = [newLayer, ...layers];
      setLayers(nextLayers);
      setSelectedLayerId(id);
      onStateChange({
        version: '1.0',
        documentSize: { width: canvasWidth, height: canvasHeight, dpi: 72 },
        layers: nextLayers,
        activeLayerId: id
      });
      return id;
    },

    deleteLayer: (id: string) => {
      const nextLayers = layers.filter(l => l.id !== id);
      const nextActiveLayerId = selectedLayerId === id ? (nextLayers[0]?.id || null) : selectedLayerId;
      setLayers(nextLayers);
      setSelectedLayerId(nextActiveLayerId);
      delete layerCanvasesRef.current[id];
      onStateChange({
        version: '1.0',
        documentSize: { width: canvasWidth, height: canvasHeight, dpi: 72 },
        layers: nextLayers,
        activeLayerId: nextActiveLayerId
      });
    },

    reorderLayer: (dragId: string, targetId: string) => {
      const dragIndex = layers.findIndex(l => l.id === dragId);
      const targetIndex = layers.findIndex(l => l.id === targetId);
      if (dragIndex !== -1 && targetIndex !== -1) {
        const next = [...layers];
        const [moved] = next.splice(dragIndex, 1);
        next.splice(targetIndex, 0, moved);
        setLayers(next);
        onStateChange({
          version: '1.0',
          documentSize: { width: canvasWidth, height: canvasHeight, dpi: 72 },
          layers: next,
          activeLayerId: selectedLayerId
        });
      }
    },

    setLayerBlendMode: (id: string, mode: string) => {
      setLayers(prev => prev.map(l => l.id === id ? { ...l, blendMode: mode } : l));
    },

    setLayerOpacity: (id: string, opacity: number) => {
      setLayers(prev => prev.map(l => l.id === id ? { ...l, opacity } : l));
    },

    clearSelection: () => {
      selectionEngineRef.current?.clearSelection();
      drawTopOverlay();
    },

    invertSelection: () => {
      selectionEngineRef.current?.invert();
      drawTopOverlay();
    },

    commitPenToSelection: () => {
      if (!selectionEngineRef.current) return;
      const mask = globalPenTool.toSelectionMask(canvasWidth, canvasHeight);
      if (mask) {
        selectionEngineRef.current.mask.mask.set(mask.mask);
        drawTopOverlay();
      }
    },

    strokePenPath: () => {
      if (!selectedLayerId) return;
      const canvas = layerCanvasesRef.current[selectedLayerId];
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const path = globalPenTool.getActivePath();
      if (!path || path.points.length < 2) return;

      ctx.save();
      ctx.strokeStyle = path.strokeColor || '#c9a96e';
      ctx.lineWidth = path.strokeWidth || 2;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.beginPath();
      const pts = path.points;
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 0; i < pts.length - 1; i++) {
        const p1 = pts[i];
        const p2 = pts[i + 1];
        ctx.bezierCurveTo(p1.cp2.x, p1.cp2.y, p2.cp1.x, p2.cp1.y, p2.x, p2.y);
      }
      if (path.closed) {
        const p1 = pts[pts.length - 1];
        const p2 = pts[0];
        ctx.bezierCurveTo(p1.cp2.x, p1.cp2.y, p2.cp1.x, p2.cp1.y, p2.x, p2.y);
        ctx.closePath();
      }
      ctx.stroke();
      ctx.restore();

      renderBlendedComposite();
      onStateChange(getStateSerialized());
    },

    fillPenPath: () => {
      if (!selectedLayerId) return;
      const canvas = layerCanvasesRef.current[selectedLayerId];
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const path = globalPenTool.getActivePath();
      if (!path || path.points.length < 3) return;

      ctx.save();
      ctx.fillStyle = toolOptions.brushColor 
        ? `rgb(${toolOptions.brushColor[0]},${toolOptions.brushColor[1]},${toolOptions.brushColor[2]})` 
        : '#c9a96e';
      ctx.beginPath();
      const pts = path.points;
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 0; i < pts.length - 1; i++) {
        const p1 = pts[i];
        const p2 = pts[i + 1];
        ctx.bezierCurveTo(p1.cp2.x, p1.cp2.y, p2.cp1.x, p2.cp1.y, p2.x, p2.y);
      }
      const p1 = pts[pts.length - 1];
      const p2 = pts[0];
      ctx.bezierCurveTo(p1.cp2.x, p1.cp2.y, p2.cp1.x, p2.cp1.y, p2.x, p2.y);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      renderBlendedComposite();
      onStateChange(getStateSerialized());
    },

    resetPenPath: () => {
      globalPenTool.reset();
      drawTopOverlay();
    },

    exportToBlob: async (format: 'png' | 'jpeg', quality: number = 0.95): Promise<Blob> => {
      const offscreen = document.createElement('canvas');
      offscreen.width = canvasWidth;
      offscreen.height = canvasHeight;
      const offCtx = offscreen.getContext('2d')!;

      const vectorCanvas = bottomCanvasRef.current;
      
      const renderStates: LayerRenderState[] = layers.map(l => {
        let canvasEl = layerCanvasesRef.current[l.id];

        if (l.type === 'raster' && !canvasEl) {
          canvasEl = document.createElement('canvas');
          canvasEl.width = canvasWidth;
          canvasEl.height = canvasHeight;
        }

        if (l.type === 'vector' && vectorCanvas) {
          canvasEl = vectorCanvas;
        }

        return {
          id: l.id,
          name: l.name,
          type: l.type,
          visible: l.visible,
          opacity: l.opacity !== undefined ? l.opacity : 100,
          blendMode: (l.blendMode || 'normal') as BlendMode,
          canvasElement: canvasEl
        };
      });

      compositeLayerStack(renderStates, offCtx, canvasWidth, canvasHeight);

      return new Promise<Blob>((resolve) => {
        offscreen.toBlob(
          blob => resolve(blob || new Blob()),
          `image/${format}`,
          format === 'jpeg' ? quality : undefined
        );
      });
    },

    getStateSerialized,

    loadStateFromJSON: async (state: CanvasStateJSON) => {
      if (state.layers) {
        setLayers(state.layers);
        if (state.activeLayerId) setSelectedLayerId(state.activeLayerId);
      }
    }
  }));

  // Style viewport scaling panning matrix
  const canvasWorkspaceStyles: React.CSSProperties = {
    width: canvasWidth,
    height: canvasHeight,
    transform: `translate(${pan.x}px, ${pan.y}px) scale(${scale})`,
    transformOrigin: 'center center',
  };

  return (
    <div 
      className="relative flex items-center justify-center select-none"
      style={{ width, height }}
      onWheel={handleWheel}
    >
      <div 
        ref={containerRef}
        className="absolute bg-[#0f0f0f] shadow-2xl transition-transform duration-75 cursor-crosshair border border-white/5"
        style={canvasWorkspaceStyles}
      >
        {/* z-0 Base Composite Blended Canvas */}
        <canvas
          ref={blendedCanvasRef}
          width={canvasWidth}
          height={canvasHeight}
          className="absolute inset-0 z-0 pointer-events-none"
        />

        {/* z-10 Bottom Vector Fabric.js Canvas */}
        <div className="absolute inset-0 z-10 pointer-events-none">
          <canvas ref={bottomCanvasRef} />
        </div>

        {/* z-20 Top Selections & Ants overlay Canvas */}
        <canvas 
          ref={topCanvasRef}
          width={canvasWidth}
          height={canvasHeight}
          className="absolute inset-0 z-20 pointer-events-auto"
          onMouseDown={handlePointerDown}
          onMouseMove={handlePointerMove}
          onMouseUp={handlePointerUp}
        />
      </div>
    </div>
  );
});

StudioCanvasEngine.displayName = 'StudioCanvasEngine';
