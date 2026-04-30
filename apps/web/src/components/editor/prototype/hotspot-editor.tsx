'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

export interface Hotspot {
  id: string;
  sourceElementId: string | null;
  sourceScreenId: string;
  targetScreenId: string;
  trigger: 'click' | 'hover' | 'delay';
  action: 'navigate' | 'overlay' | 'scroll';
  animation: 'instant' | 'fade' | 'slide-in-right' | 'slide-in-left' | 'slide-in-bottom';
  x?: number; // relative to screen %
  y?: number; // relative to screen %
  width?: number; // %
  height?: number; // %
}

interface HotspotEditorProps {
  screens: { id: string; name: string; x: number; y: number; width: number; height: number }[];
  hotspots: Hotspot[];
  onAddHotspot: (hotspot: Hotspot) => void;
  onUpdateHotspot: (id: string, hotspot: Partial<Hotspot>) => void;
  onDeleteHotspot: (id: string) => void;
  panX: number;
  panY: number;
  zoom: number;
}

export const HotspotEditor: React.FC<HotspotEditorProps> = ({
  screens,
  hotspots,
  onAddHotspot,
  onUpdateHotspot,
  onDeleteHotspot,
  panX,
  panY,
  zoom
}) => {
  const [drawingSource, setDrawingSource] = useState<{ screenId: string; x: number; y: number } | null>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePos({ x: e.clientX, y: e.clientY });
    };
    if (drawingSource) {
      window.addEventListener('mousemove', handleMouseMove);
    }
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [drawingSource]);

  return (
    <div className="absolute inset-0 pointer-events-none z-40">
      <svg className="w-full h-full absolute inset-0 pointer-events-none">
        {/* Render existing connections */}
        {hotspots.map(h => {
          const sourceScreen = screens.find(s => s.id === h.sourceScreenId);
          const targetScreen = screens.find(s => s.id === h.targetScreenId);
          if (!sourceScreen || !targetScreen) return null;

          // Simple center to center calculation for demo
          const x1 = (sourceScreen.x + sourceScreen.width / 2) * zoom + panX;
          const y1 = (sourceScreen.y + sourceScreen.height / 2) * zoom + panY;
          const x2 = (targetScreen.x + targetScreen.width / 2) * zoom + panX;
          const y2 = (targetScreen.y + targetScreen.height / 2) * zoom + panY;

          return (
            <g key={h.id} className="pointer-events-auto cursor-pointer group">
              {/* Invisible thicker line for easier clicking */}
              <path
                d={`M ${x1} ${y1} Q ${(x1+x2)/2} ${y1 - 50} ${x2} ${y2}`}
                fill="none"
                stroke="transparent"
                strokeWidth={20}
              />
              <path
                d={`M ${x1} ${y1} Q ${(x1+x2)/2} ${y1 - 50} ${x2} ${y2}`}
                fill="none"
                stroke="var(--gold)"
                strokeDasharray="4 4"
                strokeWidth={2}
                className="opacity-60 group-hover:opacity-100 transition-opacity"
              />
              {/* Arrow head */}
              <circle cx={x2} cy={y2} r={4} fill="var(--gold)" />
            </g>
          );
        })}

        {/* Render currently drawing connection */}
        {drawingSource && (
          <path
            d={`M ${drawingSource.x} ${drawingSource.y} L ${mousePos.x} ${mousePos.y}`}
            fill="none"
            stroke="var(--gold)"
            strokeWidth={2}
          />
        )}
      </svg>
    </div>
  );
};

