import React from 'react';
import { useCanvasStore } from '@/store/canvas-store';

export const CanvasRulers: React.FC = () => {
  const viewport = useCanvasStore(state => state.viewport);

  const renderHorizontalMarks = () => {
    const marks = [];
    // Render marks every 100px adjusted by scale
    const step = 100;
    const startX = Math.floor(-viewport.x / viewport.scale / step) * step;
    const endX = startX + (window.innerWidth / viewport.scale) + step;

    for (let i = startX; i <= endX; i += step) {
      const x = i * viewport.scale + viewport.x;
      marks.push(
        <div key={`h-${i}`} className="absolute top-0 text-[9px] text-[var(--text-muted)] border-l border-[var(--text-muted)] pl-1 h-full" style={{ left: `${x}px` }}>
          {i}
        </div>
      );
    }
    return marks;
  };

  const renderVerticalMarks = () => {
    const marks = [];
    const step = 100;
    const startY = Math.floor(-viewport.y / viewport.scale / step) * step;
    const endY = startY + (window.innerHeight / viewport.scale) + step;

    for (let i = startY; i <= endY; i += step) {
      const y = i * viewport.scale + viewport.y;
      marks.push(
        <div key={`v-${i}`} className="absolute left-0 text-[9px] text-[var(--text-muted)] border-t border-[var(--text-muted)] pt-1 w-full" style={{ top: `${y}px` }}>
          <span className="inline-block transform -rotate-90 origin-left ml-1 translate-y-3">{i}</span>
        </div>
      );
    }
    return marks;
  };

  return (
    <>
      <div className="absolute top-0 left-5 right-0 h-5 bg-[var(--dark2)] border-b border-[var(--border)] overflow-hidden pointer-events-none z-40">
        {renderHorizontalMarks()}
      </div>
      <div className="absolute top-5 left-0 bottom-0 w-5 bg-[var(--dark2)] border-r border-[var(--border)] overflow-hidden pointer-events-none z-40">
        {renderVerticalMarks()}
      </div>
      <div className="absolute top-0 left-0 w-5 h-5 bg-[var(--dark2)] border-b border-r border-[var(--border)] z-50"></div>
    </>
  );
};
