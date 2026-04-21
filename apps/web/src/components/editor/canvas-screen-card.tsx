'use client';

import React, { useRef, useState, useEffect } from 'react';
import { motion, useDragControls } from 'framer-motion';
import { Settings, Maximize2, Trash2, Edit2 } from 'lucide-react';
import { ScreenState } from '@/lib/canvas/canvas-engine';

interface CanvasScreenCardProps {
  screen: ScreenState;
  htmlContent: string;
  isSelected?: boolean;
  onSelect: (id: string) => void;
  onUpdate: (id: string, updates: Partial<ScreenState>) => void;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
  panX: number;
  panY: number;
  zoom: number;
}

export const CanvasScreenCard: React.FC<CanvasScreenCardProps> = ({
  screen,
  htmlContent,
  isSelected = false,
  onSelect,
  onUpdate,
  onEdit,
  onDelete,
  panX,
  panY,
  zoom
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const dragControls = useDragControls();
  const [isHovered, setIsHovered] = useState(false);

  // Compute actual DOM position based on canvas math
  const transform = `translate(${screen.x * zoom + panX}px, ${screen.y * zoom + panY}px) scale(${zoom})`;

  const handlePointerDown = (e: React.PointerEvent) => {
    onSelect(screen.id);
    dragControls.start(e);
  };

  return (
    <motion.div
      ref={cardRef}
      className={`absolute top-0 left-0 origin-top-left flex flex-col shadow-2xl transition-shadow ${
        isSelected ? 'ring-2 ring-[var(--gold)] ring-offset-4 ring-offset-[var(--dark)]' : ''
      }`}
      style={{
        transform,
        width: screen.width,
        height: screen.height,
        zIndex: isSelected ? 50 : 10,
        backgroundColor: '#ffffff'
      }}
      drag
      dragControls={dragControls}
      dragListener={false}
      dragMomentum={false}
      onDragEnd={(e, info) => {
        // Adjust for current pan/zoom to find the true canvas coordinates
        const dx = info.offset.x / zoom;
        const dy = info.offset.y / zoom;
        onUpdate(screen.id, {
          x: screen.x + dx,
          y: screen.y + dy
        });
      }}
      onPointerEnter={() => setIsHovered(true)}
      onPointerLeave={() => setIsHovered(false)}
      onPointerDown={() => onSelect(screen.id)}
    >
      {/* Top Header / Handle bar */}
      <div 
        className="h-8 absolute -top-8 left-0 right-0 bg-[#0a0806] border border-[#2a1f15] border-b-0 rounded-t flex items-center justify-between px-2 cursor-grab active:cursor-grabbing group overflow-hidden"
        onPointerDown={handlePointerDown}
      >
        <span className="text-[10px] uppercase font-medium tracking-wider text-[#999999] truncate w-[60%]">
          {screen.name || 'Untitled Screen'}
        </span>

        <div className={`flex gap-1 items-center transition-opacity ${isSelected || isHovered ? 'opacity-100' : 'opacity-0'}`}>
          <button onClick={(e) => { e.stopPropagation(); onEdit(screen.id); }} className="p-1 hover:bg-[#1a120a] rounded text-[#c9a96e]">
            <Edit2 size={12} />
          </button>
          <button onClick={(e) => { e.stopPropagation(); onDelete(screen.id); }} className="p-1 hover:bg-[#1a120a] rounded text-red-500">
            <Trash2 size={12} />
          </button>
        </div>
      </div>

      {/* Screen Content - Scaling an iframe to prevent CSS leaks */}
      <div className="flex-1 w-full bg-[var(--dark2)] overflow-hidden relative pointer-events-none">
        <iframe 
          title={screen.name}
          srcDoc={`<!DOCTYPE html><html><head><style>body{margin:0;overflow:hidden;}</style></head><body>${htmlContent}</body></html>`}
          className="w-full h-full border-none pointer-events-none"
        />
        
        {/* Overlay to catch clicks if needed over the iframe */}
        <div className="absolute inset-0 z-10" />
      </div>

      {/* Resize Handle */}
      {isSelected && (
        <div 
          className="absolute -bottom-2 -right-2 w-4 h-4 bg-[var(--gold)] cursor-se-resize rounded-sm shadow-md z-20"
          onPointerDown={(e) => {
            e.stopPropagation();
            // Implement resize logic if required
          }}
        />
      )}
    </motion.div>
  );
};

