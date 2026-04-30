import React, { useEffect, useRef } from 'react';
import * as fabric from 'fabric';
import { useCanvasStore } from '@/store/canvas-store';

export const FabricCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fabricRef = useRef<fabric.Canvas | null>(null);
  const viewport = useCanvasStore(state => state.viewport);

  useEffect(() => {
    if (!canvasRef.current) return;
    
    // Initialize Fabric
    fabricRef.current = new fabric.Canvas(canvasRef.current, {
      width: window.innerWidth,
      height: window.innerHeight,
      selection: false,
      renderOnAddRemove: true,
      interactive: false, // Konva handles interaction, this is mostly for raster fallback rendering
    });

    return () => {
      if (fabricRef.current) {
        fabricRef.current.dispose();
      }
    };
  }, []);

  useEffect(() => {
    if (fabricRef.current) {
      fabricRef.current.setDimensions({
        width: window.innerWidth,
        height: window.innerHeight
      });
      fabricRef.current.setViewportTransform([
        viewport.scale, 0,
        0, viewport.scale,
        viewport.x, viewport.y
      ]);
    }
  }, [viewport]);

  return (
    <div className="absolute inset-0 pointer-events-none z-10">
      <canvas ref={canvasRef} />
    </div>
  );
};
