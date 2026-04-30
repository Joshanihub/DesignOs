import React, { useRef, useState, useEffect, useCallback } from 'react';
import { CanvasEngine, CanvasElement } from '@/lib/canvas/canvas-engine';
import { NodeRenderer } from './CanvasNodes';

export type ToolType = 'SELECT' | 'HAND' | 'RECTANGLE' | 'ELLIPSE' | 'TEXT' | 'IMAGE' | 'FRAME' | 'AI_NODE';

interface CanvasViewportProps {
  engine: CanvasEngine;
  activeTool: ToolType;
  onSelectionChange: (ids: string[]) => void;
  onElementsChange: () => void;
  selectedIds: string[];
}

export const CanvasViewport: React.FC<CanvasViewportProps> = ({
  engine,
  activeTool,
  onSelectionChange,
  onElementsChange,
  selectedIds,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Local state to force re-renders when engine viewport or elements change natively through drag
  const [, setTick] = useState(0);
  const forceUpdate = useCallback(() => setTick(t => t + 1), []);

  const [isSpacePressed, setIsSpacePressed] = useState(false);
  const [dragState, setDragState] = useState<{
    type: 'PAN' | 'MOVE_ELEMENT' | 'DRAW_SHAPE' | 'NONE';
    startX: number;
    startY: number;
    lastX: number;
    lastY: number;
    elementStartCoords?: { id: string, x: number; y: number }[];
    drawingElementId?: string;
  }>({ type: 'NONE', startX: 0, startY: 0, lastX: 0, lastY: 0 });

  // Keyboard events
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && !isSpacePressed) setIsSpacePressed(true);
      if (e.key === 'Backspace' || e.key === 'Delete') {
        selectedIds.forEach(id => engine.removeElement(id));
        onSelectionChange([]);
        onElementsChange();
        forceUpdate();
      }
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') setIsSpacePressed(false);
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [isSpacePressed, engine, selectedIds, onSelectionChange, onElementsChange, forceUpdate]);

  // Wheel to Pan/Zoom
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      // Handle trackpad pinch-to-zoom (ctrlKey is true)
      if (e.ctrlKey || e.metaKey) {
        // e.deltaY > 0 means zoom out
        const factor = e.deltaY > 0 ? 0.9 : 1.1;
        engine.zoom(factor, e.clientX, e.clientY);
      } else {
        engine.pan(-e.deltaX, -e.deltaY);
      }
      forceUpdate();
    };

    el.addEventListener('wheel', handleWheel, { passive: false });
    return () => el.removeEventListener('wheel', handleWheel);
  }, [engine, forceUpdate]);

  const handlePointerDown = (e: React.PointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    
    // Middle click, Spacebar + click, or Hand tool
    if (e.button === 1 || isSpacePressed || activeTool === 'HAND') {
      setDragState({
        type: 'PAN',
        startX: e.clientX,
        startY: e.clientY,
        lastX: e.clientX,
        lastY: e.clientY
      });
      return;
    }

    // Creating shapes
    if (['RECTANGLE', 'ELLIPSE', 'TEXT', 'IMAGE', 'FRAME', 'AI_NODE'].includes(activeTool)) {
      const { x, y } = engine.screenToCanvas(e.clientX, e.clientY);
      const newId = `el_${Date.now()}`;
      
      const newElement: CanvasElement = {
        id: newId,
        type: activeTool as any,
        name: `${activeTool} 1`,
        x, y, width: 0, height: 0,
      };
      
      if (activeTool === 'TEXT') newElement.text = 'New Text';
      
      engine.addElement(newElement);
      onSelectionChange([newId]);
      
      setDragState({
        type: 'DRAW_SHAPE',
        startX: e.clientX,
        startY: e.clientY,
        lastX: e.clientX,
        lastY: e.clientY,
        drawingElementId: newId
      });
      forceUpdate();
      return;
    }

    // If Select tool and didn't click inside an element (which is handled by child capture)
    // Actually, background click clears selection:
    if (activeTool === 'SELECT') {
      onSelectionChange([]);
    }
  };

  const handleElementPointerDown = (e: React.PointerEvent, id: string) => {
    e.stopPropagation(); // Don't let parent handle PointerDown
    
    if (activeTool === 'HAND' || isSpacePressed) {
       // Handled by parent if we let it bubble or we can duplicate logic
       setDragState({
        type: 'PAN',
        startX: e.clientX, startY: e.clientY, lastX: e.clientX, lastY: e.clientY
      });
       return;
    }

    if (activeTool === 'SELECT') {
      const newSelection = e.shiftKey ? [...new Set([...selectedIds, id])] : [id];
      onSelectionChange(newSelection);
      
      const startCoords = newSelection.map(selId => {
        const el = engine.getElements().find(x => x.id === selId);
        return { id: selId, x: el?.x || 0, y: el?.y || 0 };
      });

      setDragState({
        type: 'MOVE_ELEMENT',
        startX: e.clientX,
        startY: e.clientY,
        lastX: e.clientX,
        lastY: e.clientY,
        elementStartCoords: startCoords
      });
    }
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (dragState.type === 'NONE') return;

    const dx = e.clientX - dragState.lastX;
    const dy = e.clientY - dragState.lastY;

    if (dragState.type === 'PAN') {
      engine.pan(dx, dy);
      forceUpdate();
    } else if (dragState.type === 'MOVE_ELEMENT' && dragState.elementStartCoords) {
      const totalDx = (e.clientX - dragState.startX) / engine.getViewport().zoom;
      const totalDy = (e.clientY - dragState.startY) / engine.getViewport().zoom;

      dragState.elementStartCoords.forEach(start => {
        engine.updateElement(start.id, {
          x: start.x + totalDx,
          y: start.y + totalDy
        });
      });
      onElementsChange();
      forceUpdate();
    } else if (dragState.type === 'DRAW_SHAPE' && dragState.drawingElementId) {
      const canvasStart = engine.screenToCanvas(dragState.startX, dragState.startY);
      const canvasCurrent = engine.screenToCanvas(e.clientX, e.clientY);
      
      const width = Math.abs(canvasCurrent.x - canvasStart.x);
      const height = Math.abs(canvasCurrent.y - canvasStart.y);
      const x = Math.min(canvasStart.x, canvasCurrent.x);
      const y = Math.min(canvasStart.y, canvasCurrent.y);

      engine.updateElement(dragState.drawingElementId, { x, y, width, height });
      onElementsChange();
      forceUpdate();
    }

    setDragState(prev => ({ ...prev, lastX: e.clientX, lastY: e.clientY }));
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    e.currentTarget.releasePointerCapture(e.pointerId);
    
    // Normalise shape if width/height too small
    if (dragState.type === 'DRAW_SHAPE' && dragState.drawingElementId) {
       const el = engine.getElements().find(x => x.id === dragState.drawingElementId);
       if (el && el.width < 10 && el.height < 10) {
         // Auto-size or remove
         if (el.type === 'TEXT') {
           engine.updateElement(el.id, { width: 100, height: 40 });
         } else if (el.type === 'AI_NODE') {
           engine.updateElement(el.id, { width: 300, height: 200 });
         } else if (el.type === 'IMAGE') {
           engine.updateElement(el.id, { width: 300, height: 200 });
         } else {
           engine.updateElement(el.id, { width: 100, height: 100 });
         }
       }
       onElementsChange();
       onSelectionChange([dragState.drawingElementId]); // switch selection to the newly created item
    }

    setDragState({ type: 'NONE', startX: 0, startY: 0, lastX: 0, lastY: 0 });
  };

  const viewport = engine.getViewport();
  const elements = engine.getElements();

  return (
    <div
      ref={containerRef}
      className={`w-full h-full relative overflow-hidden bg-[var(--dark2)] touch-none select-none ${isSpacePressed || activeTool === 'HAND' ? 'cursor-grab' : 'cursor-default'}`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
    >
      {/* Background Grid */}
      <div 
        className="absolute inset-0 pointer-events-none opacity-20"
        style={{
          backgroundSize: `${100 * viewport.zoom}px ${100 * viewport.zoom}px`,
          backgroundImage: `linear-gradient(to right, var(--text-muted) 1px, transparent 1px), linear-gradient(to bottom, var(--text-muted) 1px, transparent 1px)`,
          backgroundPosition: `${viewport.x}px ${viewport.y}px`
        }}
      />

      <div
        style={{
          position: 'absolute',
          transformOrigin: '0 0',
          transform: `translate(${viewport.x}px, ${viewport.y}px) scale(${viewport.zoom})`,
          width: 0,
          height: 0
        }}
      >
        {elements.map(el => (
          <NodeRenderer 
            key={el.id} 
            element={el}
            isSelected={selectedIds.includes(el.id)}
            onSelect={handleElementPointerDown}
          />
        ))}
      </div>
    </div>
  );
};
