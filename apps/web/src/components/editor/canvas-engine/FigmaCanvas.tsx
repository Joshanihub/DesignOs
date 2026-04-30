'use client';

import React, { useRef, useEffect, useState, useMemo } from 'react';
import { Stage, Layer, Transformer, Line } from 'react-konva';
import Konva from 'konva';
import { useCanvasStore, CanvasNode, PathPoint, VectorNode } from '@/store/canvas-store';
import { NodeRenderer } from './NodeRenderer';
import { CanvasGrid } from './CanvasGrid';
import { CanvasRulers } from './CanvasRulers';
import { FabricCanvas } from './FabricCanvas';
import { NodeEditorMode } from './NodeEditorMode';
import { MultiplayerCursors } from './MultiplayerCursors';
import { CommentOverlay } from './CommentOverlay';
import { scaleNode } from '@/lib/canvas-utils';

export const FigmaCanvas: React.FC = () => {
  const currentPageId = useCanvasStore(state => state.currentPageId);
  const page = useCanvasStore(state => state.pages[currentPageId]);
  const nodes = page.nodes;
  const rootChildren = page.rootChildren;
  const viewport = useCanvasStore(state => state.viewport);
  const selection = useCanvasStore(state => state.selection);
  const [windowSize, setWindowSize] = useState({ width: typeof window !== 'undefined' ? window.innerWidth : 1920, height: typeof window !== 'undefined' ? window.innerHeight : 1080 });
  
  useEffect(() => {
    const handleResize = () => setWindowSize({ width: window.innerWidth, height: window.innerHeight });
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Calculate visible bounds in canvas coordinates
  const visibleBounds = useMemo(() => {
    const x1 = -viewport.x / viewport.scale;
    const y1 = -viewport.y / viewport.scale;
    const x2 = (windowSize.width - viewport.x) / viewport.scale;
    const y2 = (windowSize.height - viewport.y) / viewport.scale;
    
    // Add some padding to avoid pop-in
    const padding = 200 / viewport.scale;
    return {
      x: x1 - padding,
      y: y1 - padding,
      width: (x2 - x1) + padding * 2,
      height: (y2 - y1) + padding * 2
    };
  }, [viewport, windowSize]);

  // Filter visible nodes (Virtualized Rendering)
  const visibleRootNodes = useMemo(() => {
    return rootChildren.filter((id: string) => {
      const node = nodes[id];
      if (!node) return false;
      
      // Basic bounding box check
      const intersects = (
        node.x < visibleBounds.x + visibleBounds.width &&
        node.x + node.width > visibleBounds.x &&
        node.y < visibleBounds.y + visibleBounds.height &&
        node.y + node.height > visibleBounds.y
      );
      
      // Always render selected nodes even if off-screen (for context/transform)
      const isSelected = selection.selectedIds.includes(id);
      
      return intersects || isSelected;
    });
  }, [rootChildren, nodes, visibleBounds, selection.selectedIds]);

  const isPanning = useCanvasStore(state => state.isPanning);
  const activeTool = useCanvasStore(state => state.activeTool);
  const addNode = useCanvasStore(state => state.addNode);
  const updateNode = useCanvasStore(state => state.updateNode);
  const setViewport = useCanvasStore(state => state.setViewport);
  const setIsPanning = useCanvasStore(state => state.setIsPanning);
  const setActiveTool = useCanvasStore(state => state.setActiveTool);
  const setSelection = useCanvasStore(state => state.setSelection);
  const setNodeEditMode = useCanvasStore(state => state.setNodeEditMode);
  const updateCursor = useCanvasStore(state => state.updateCursor);
  const nodeEditMode = useCanvasStore(state => state.nodeEditMode);
  const editingNodeId = useCanvasStore(state => state.editingNodeId);
  const removeNodes = useCanvasStore(state => state.removeNodes);
  const undo = useCanvasStore(state => state.undo);
  const redo = useCanvasStore(state => state.redo);
  const createInstance = useCanvasStore(state => state.createInstance);
  
  const stageRef = useRef<Konva.Stage>(null);
  const transformerRef = useRef<Konva.Transformer>(null);
  const [drawingNodeId, setDrawingNodeId] = useState<string | null>(null);
  const [drawStartPoint, setDrawStartPoint] = useState<{ x: number, y: number } | null>(null);
  const [isDraggingPenPoint, setIsDraggingPenPoint] = useState(false);

  useEffect(() => {
    if (transformerRef.current) {
      const stage = stageRef.current;
      if (!stage) return;
      
      const selectedNodes = selection.selectedIds
        .map((id: string) => stage.findOne('#' + id))
        .filter(Boolean);
        
      transformerRef.current.nodes(selectedNodes as Konva.Node[]);
      transformerRef.current.getLayer()?.batchDraw();

      // Change selection color for components
      const hasComponent = selection.selectedIds.some((id: string) => nodes[id]?.type === 'component' || nodes[id]?.type === 'instance');
      if (hasComponent) {
        transformerRef.current.anchorStroke('#a855f7');
        transformerRef.current.borderStroke('#a855f7');
      } else {
        transformerRef.current.anchorStroke('#3b82f6');
        transformerRef.current.borderStroke('#3b82f6');
      }
    }
  }, [selection.selectedIds, nodes]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger shortcuts if typing in an input
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      const isMod = e.ctrlKey || e.metaKey;

      // Tool Switching
      if (!isMod) {
        switch (e.key.toLowerCase()) {
          case 'v': setActiveTool('move'); break;
          case 'k': setActiveTool('scale'); break;
          case 'f': setActiveTool('frame'); break;
          case 's': setActiveTool('section'); break;
          case 'r': setActiveTool('rectangle'); break;
          case 'o': setActiveTool('ellipse'); break;
          case 'l': 
            if (e.shiftKey) setActiveTool('arrow');
            else setActiveTool('line'); 
            break;
          case 'p': 
            if (e.shiftKey) setActiveTool('pencil');
            else setActiveTool('pen'); 
            break;
          case 't': setActiveTool('text'); break;
          case 'i': setActiveTool('eyedropper'); break;
          case 'h': setActiveTool('hand'); break;
          case 'c': setActiveTool('comment'); break;
        }
      }

      // Actions
      if (isMod) {
        if (e.key === 'z') {
          if (e.shiftKey) redo();
          else undo();
          e.preventDefault();
        }
        if (e.key.toLowerCase() === 'y') {
          redo();
          e.preventDefault();
        }
        if (e.key.toLowerCase() === 'd') {
          // Duplicate selection
          selection.selectedIds.forEach(id => {
            const node = nodes[id];
            if (node) {
              if (node.type === 'component') {
                createInstance(node.id, node.x + 20, node.y + 20);
              } else {
                const newNode = JSON.parse(JSON.stringify(node));
                newNode.id = `node-${Date.now()}-${Math.random()}`;
                newNode.x += 20;
                newNode.y += 20;
                addNode(newNode, node.parentId);
              }
            }
          });
          e.preventDefault();
        }
      }

      if (e.key === 'Delete' || e.key === 'Backspace') {
        if (selection.selectedIds.length > 0) {
          removeNodes(selection.selectedIds);
          e.preventDefault();
        }
      }

      // Exit edit mode on Escape
      if (e.key === 'Escape') {
        if (nodeEditMode) {
          setNodeEditMode(false);
          setActiveTool('move');
        } else {
          setSelection([]);
        }
        if (activeTool === 'pen' && drawingNodeId) {
          setActiveTool('move');
          setDrawingNodeId(null);
        }
      }

      if (document.activeElement?.tagName === 'INPUT' || document.activeElement?.tagName === 'TEXTAREA') return;

      if (e.code === 'Space' && !isPanning) {
        setIsPanning(true);
      }

      if (e.code === 'Space' && !isPanning) {
        setIsPanning(true);
      }
    };
    
    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        setIsPanning(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [isPanning, setIsPanning, setActiveTool]);

  const handleWheel = (e: Konva.KonvaEventObject<WheelEvent>) => {
    e.evt.preventDefault();
    const stage = stageRef.current;
    if (!stage) return;

    if (e.evt.ctrlKey || e.evt.metaKey) {
      const scaleBy = 1.05;
      const oldScale = stage.scaleX();

      const pointer = stage.getPointerPosition();
      if (!pointer) return;

      const mousePointTo = {
        x: (pointer.x - stage.x()) / oldScale,
        y: (pointer.y - stage.y()) / oldScale,
      };

      const direction = e.evt.deltaY > 0 ? -1 : 1;
      const newScale = direction > 0 ? oldScale * scaleBy : oldScale / scaleBy;

      // Limit zoom range (0.01% to 6400%)
      const limitedScale = Math.min(Math.max(newScale, 0.0001), 64);

      setViewport({
        scale: limitedScale,
        x: pointer.x - mousePointTo.x * limitedScale,
        y: pointer.y - mousePointTo.y * limitedScale,
      });
    } else {
      setViewport({
        x: viewport.x - e.evt.deltaX,
        y: viewport.y - e.evt.deltaY,
      });
    }
  };

  const getPointerPos = () => {
    const stage = stageRef.current;
    if (!stage) return { x: 0, y: 0 };
    const pos = stage.getPointerPosition();
    if (!pos) return { x: 0, y: 0 };
    return {
      x: (pos.x - stage.x()) / stage.scaleX(),
      y: (pos.y - stage.y()) / stage.scaleY()
    };
  };

  const handleMouseDown = (e: Konva.KonvaEventObject<MouseEvent>) => {
    if (isPanning || activeTool === 'hand' || activeTool === 'move') {
      if (e.target === stageRef.current && !nodeEditMode) {
        setSelection([]);
      }
      return;
    }

    const pos = getPointerPos();

    if (activeTool === 'eyedropper') {
      const handleEyedropper = async () => {
        // @ts-ignore - EyeDropper API is new
        if (typeof window !== 'undefined' && 'EyeDropper' in window) {
          try {
            // @ts-ignore
            const eyeDropper = new window.EyeDropper();
            const result = await eyeDropper.open();
            if (selection.selectedIds.length > 0) {
              selection.selectedIds.forEach(id => {
                const node = nodes[id];
                if (node && node.fills.length > 0) {
                  const newFills = [...node.fills];
                  newFills[0] = { ...newFills[0], color: result.sRGBHex };
                  updateNode(id, { fills: newFills });
                }
              });
            }
          } catch (e) {
            console.error('Eyedropper failed', e);
          }
        }
      };
      handleEyedropper();
      setActiveTool('move');
      return;
    }

    if (activeTool === 'pen' || activeTool === 'pencil') {
      if (!drawingNodeId) {
        // Start a new path
        const id = `node-${Date.now()}`;
        setDrawingNodeId(id);
        
        const pt: PathPoint = { x: pos.x, y: pos.y, type: 'corner' };
        
        addNode({
          id,
          name: 'Vector',
          type: 'path',
          x: 0, // Paths use internal point coords, but we set to 0 to keep it simple for now
          y: 0,
          width: 0,
          height: 0,
          rotation: 0,
          opacity: 1,
          blendMode: 'normal',
          visible: true,
          locked: false,
          fills: [],
          strokes: [{ id: 's-1', type: 'solid', color: '#ffffff', width: 2, align: 'center', cap: 'round', join: 'round', opacity: 1, blendMode: 'normal', visible: true }],
          effects: [],
          parentId: 'root',
          points: [pt],
          closed: false
        } as any);
        
        setNodeEditMode(true, id);
        setIsDraggingPenPoint(true);
      } else {
        // Add point to existing path
        const node = nodes[drawingNodeId] as VectorNode;
        if (node && node.points) {
          const firstPt = node.points[0];
          // Check if clicking near first point to close path
          const dist = Math.hypot(firstPt.x - pos.x, firstPt.y - pos.y);
          if (dist < 10 && node.points.length > 2) {
            updateNode(drawingNodeId, { closed: true });
            setDrawingNodeId(null);
            setNodeEditMode(false);
            setActiveTool('move');
            return;
          }

          const pt: PathPoint = { x: pos.x, y: pos.y, type: 'corner' };
          updateNode(drawingNodeId, { points: [...node.points, pt] });
          setIsDraggingPenPoint(true);
        }
      }
      return;
    }

    if ((activeTool as string) === 'pencil') {
       if (!drawingNodeId) {
          const id = `node-${Date.now()}`;
          setDrawingNodeId(id);
          addNode({
            id,
            name: 'Pencil',
            type: 'path',
            x: 0, y: 0, width: 0, height: 0, rotation: 0, opacity: 1, blendMode: 'normal', visible: true, locked: false,
            fills: [],
            strokes: [{ id: 's-1', type: 'solid', color: '#ffffff', width: 2, align: 'center', cap: 'round', join: 'round', opacity: 1, blendMode: 'normal', visible: true }],
            effects: [],
            parentId: 'root',
            points: [{ x: pos.x, y: pos.y, type: 'smooth' }],
            closed: false
          } as any);
          setIsDraggingPenPoint(true);
       }
       return;
    }

    setDrawStartPoint(pos);
    const id = `node-${Date.now()}`;
    setDrawingNodeId(id);

    const baseNode = {
      id,
      name: activeTool.charAt(0).toUpperCase() + activeTool.slice(1),
      x: pos.x,
      y: pos.y,
      width: 0,
      height: 0,
      rotation: 0,
      opacity: 1,
      blendMode: 'normal' as const,
      visible: true,
      locked: false,
      fills: [{ id: 'fill-1', type: 'solid' as const, color: '#D4AF37', opacity: 1, blendMode: 'normal' as const, visible: true }],
      strokes: [],
      effects: [],
      parentId: 'root'
    };

    if (activeTool === 'rectangle' || activeTool === 'ellipse' || activeTool === 'line' || activeTool === 'arrow') {
      addNode({
        ...baseNode,
        type: (activeTool === 'line' || activeTool === 'arrow') ? 'path' : activeTool,
        points: (activeTool === 'line' || activeTool === 'arrow') ? [{ x: 0, y: 0, type: 'corner' }, { x: 0, y: 0, type: 'corner' }] : undefined,
        closed: false
      } as any);
    } else if (activeTool === 'frame') {
      addNode({
        ...baseNode,
        type: 'frame',
        fills: [{ id: 'fill-1', type: 'solid' as const, color: '#FFFFFF', opacity: 1, blendMode: 'normal' as const, visible: true }],
        children: [],
        clipsContent: true,
        cornerRadius: 0
      } as any);
    } else if (activeTool === 'section') {
      addNode({
        ...baseNode,
        type: 'section',
        color: '#D4AF3733',
      } as any);
    }
  };

  const handleMouseMove = (e: Konva.KonvaEventObject<MouseEvent>) => {
    if (isPanning || activeTool === 'hand' || activeTool === 'move') return;
    const pos = getPointerPos();
    updateCursor(pos.x, pos.y);

    if (activeTool === 'pen' && drawingNodeId && isDraggingPenPoint) {
      const node = nodes[drawingNodeId] as VectorNode;
      if (node && node.points) {
        const newPoints = [...node.points];
        const lastIdx = newPoints.length - 1;
        const pt = { ...newPoints[lastIdx] };
        
        // Symmetrical handle dragging
        const dx = pt.x - pos.x;
        const dy = pt.y - pos.y;
        
        pt.type = 'smooth';
        pt.handleOut = { x: pt.x - dx, y: pt.y - dy };
        pt.handleIn = { x: pt.x + dx, y: pt.y + dy };
        
        newPoints[lastIdx] = pt;
        updateNode(drawingNodeId, { points: newPoints });
      }
      return;
    }

    if (activeTool === 'pencil' && drawingNodeId && isDraggingPenPoint) {
      const node = nodes[drawingNodeId] as VectorNode;
      if (node && node.points) {
        // Simple smoothing: only add point if distance is enough
        const lastPt = node.points[node.points.length - 1];
        const dist = Math.hypot(lastPt.x - pos.x, lastPt.y - pos.y);
        if (dist > 5) {
          updateNode(drawingNodeId, { points: [...node.points, { x: pos.x, y: pos.y, type: 'smooth' }] });
        }
      }
      return;
    }

    if (!drawingNodeId || !drawStartPoint) return;

    const width = pos.x - drawStartPoint.x;
    const height = pos.y - drawStartPoint.y;

    // Support Shift key for proportional aspect ratio
    const isShiftPressed = e.evt.shiftKey;
    const absWidth = Math.abs(width);
    const absHeight = Math.abs(height);
    
    let finalWidth = width;
    let finalHeight = height;

    if (isShiftPressed) {
      const maxDim = Math.max(absWidth, absHeight);
      finalWidth = width < 0 ? -maxDim : maxDim;
      finalHeight = height < 0 ? -maxDim : maxDim;
    }

    if (nodes[drawingNodeId]?.type === 'path' && !isDraggingPenPoint) {
       // Drawing a Line or Arrow
       const node = nodes[drawingNodeId] as VectorNode;
       updateNode(drawingNodeId, {
          points: [{ x: drawStartPoint.x, y: drawStartPoint.y, type: 'corner' }, { x: pos.x, y: pos.y, type: 'corner' }]
       });
       return;
    }

    updateNode(drawingNodeId, {
      x: Math.min(drawStartPoint.x, drawStartPoint.x + finalWidth),
      y: Math.min(drawStartPoint.y, drawStartPoint.y + finalHeight),
      width: Math.abs(finalWidth),
      height: Math.abs(finalHeight)
    });
  };

  const handleMouseUp = () => {
    if (activeTool === 'pen' || activeTool === 'pencil') {
      setIsDraggingPenPoint(false);
      if (activeTool === 'pencil') {
        setDrawingNodeId(null);
        setActiveTool('move');
      }
      return;
    }

    if (drawingNodeId) {
      setSelection([drawingNodeId]);
      setActiveTool('move'); // Switch back to move tool after drawing
      setDrawingNodeId(null);
      setDrawStartPoint(null);
    }
  };

  const handleDblClick = (e: Konva.KonvaEventObject<MouseEvent>) => {
    // If double clicking a path, enter node edit mode
    if (e.target !== stageRef.current) {
      const id = e.target.id() || e.target.parent?.id();
      if (id && nodes[id] && nodes[id].type === 'path') {
        setNodeEditMode(true, id);
        setSelection([id]);
      }
    } else {
      setNodeEditMode(false);
    }
  };

  const handleDragMove = (e: Konva.KonvaEventObject<DragEvent>) => {
    if (e.target === stageRef.current) {
      setViewport({
        x: e.target.x(),
        y: e.target.y(),
      });
    }
  };

  const getCursor = () => {
    if (isPanning || activeTool === 'hand') return 'grab';
    if (activeTool === 'move') return 'default';
    return 'crosshair';
  };

  return (
    <div 
      className="w-full h-full absolute inset-0 overflow-hidden bg-[#0d0d0d]"
      style={{ cursor: getCursor() }}
    >
      <CanvasGrid />
      <CanvasRulers />
      <FabricCanvas />
      <Stage
        ref={stageRef}
        width={windowSize.width}
        height={windowSize.height}
        x={viewport.x}
        y={viewport.y}
        scaleX={viewport.scale}
        scaleY={viewport.scale}
        pixelRatio={typeof window !== 'undefined' ? window.devicePixelRatio : 1}
        draggable={isPanning || activeTool === 'hand'}
        onWheel={handleWheel}
        onDragMove={handleDragMove}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onDblClick={handleDblClick}
        className="outline-none"
        tabIndex={0}
      >
        <Layer hitGraphEnabled={!isPanning}>
          {visibleRootNodes.map(id => (
            <NodeRenderer key={id} id={id} />
          ))}
          <NodeEditorMode />
          {activeTool === 'pen' && drawingNodeId && (
            <Line 
              points={[
                (() => {
                  const node = nodes[drawingNodeId] as VectorNode;
                  const lastPt = node?.points?.[node.points.length - 1];
                  return lastPt ? [lastPt.x, lastPt.y] : [0,0];
                })(),
                getPointerPos().x,
                getPointerPos().y
              ].flat()}
              stroke="#3b82f6"
              strokeWidth={1}
              dash={[4, 4]}
            />
          )}
          <Transformer
            ref={transformerRef}
            rotateEnabled={activeTool !== 'scale'}
            resizeEnabled={true}
            keepRatio={activeTool === 'scale'}
            anchorStroke={activeTool === 'scale' ? '#D4AF37' : undefined}
            anchorFill={activeTool === 'scale' ? '#D4AF37' : undefined}
            boundBoxFunc={(oldBox, newBox) => {
              // Limit resize
              if (Math.abs(newBox.width) < 5 || Math.abs(newBox.height) < 5) {
                return oldBox;
              }
              return newBox;
            }}
            onTransformEnd={() => {
              const nodes_to_update = transformerRef.current?.nodes();
              if (nodes_to_update) {
                nodes_to_update.forEach(n => {
                  const id = n.id();
                  const node = nodes[id];
                  if (!node) return;

                  if (activeTool === 'scale') {
                    const factor = n.scaleX(); // Assumes uniform scaling since keepRatio=true
                    const updates = scaleNode(node, factor);
                    updateNode(id, updates);
                  } else {
                    updateNode(id, {
                      x: n.x(),
                      y: n.y(),
                      width: n.width() * n.scaleX(),
                      height: n.height() * n.scaleY(),
                      rotation: n.rotation()
                    });
                  }
                  n.scaleX(1);
                  n.scaleY(1);
                });
              }
            }}
          />
        </Layer>
      </Stage>
      <MultiplayerCursors />
      <CommentOverlay />
    </div>
  );
};
