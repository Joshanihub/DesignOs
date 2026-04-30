import React from 'react';
import { useCanvasStore } from '@/store/canvas-store';

export const CanvasGrid: React.FC = () => {
  const viewport = useCanvasStore(state => state.viewport);

  const gridSize = 10 * viewport.scale; // 10px base grid

  return (
    <div 
      className="absolute inset-0 pointer-events-none"
      style={{
        backgroundImage: `radial-gradient(circle, var(--text-muted) 1px, transparent 1px)`,
        backgroundSize: `${gridSize}px ${gridSize}px`,
        backgroundPosition: `${viewport.x}px ${viewport.y}px`,
        opacity: 0.15,
      }}
    />
  );
};
