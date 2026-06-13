'use client'

import React from 'react';
import { 
  Move, Square, Lasso, Wand, PenTool, Brush, Eraser, 
  Copy, PaintBucket, Sun, Type, Hand, ZoomIn 
} from 'lucide-react';

interface ToolPaletteProps {
  selectedTool: string;
  onSelectTool: (tool: string) => void;
}

const TOOLS = [
  { id: 'select', name: 'Select & Move (V)', icon: <Move className="w-4 h-4" /> },
  { id: 'marquee', name: 'Marquee Selection (M)', icon: <Square className="w-4 h-4" /> },
  { id: 'lasso', name: 'Lasso Selection (L)', icon: <Lasso className="w-4 h-4" /> },
  { id: 'wand', name: 'Magic Wand (W)', icon: <Wand className="w-4 h-4" /> },
  { id: 'pen', name: 'Bezier Pen (P)', icon: <PenTool className="w-4 h-4" /> },
  { id: 'brush', name: 'Paint Brush (B)', icon: <Brush className="w-4 h-4" /> },
  { id: 'eraser', name: 'Eraser (E)', icon: <Eraser className="w-4 h-4" /> },
  { id: 'clone', name: 'Clone Stamp (S)', icon: <Copy className="w-4 h-4" /> },
  { id: 'bucket', name: 'Paint Bucket (G)', icon: <PaintBucket className="w-4 h-4" /> },
  { id: 'dodge', name: 'Dodge / Burn (O)', icon: <Sun className="w-4 h-4" /> },
  { id: 'text', name: 'Horizontal Type (T)', icon: <Type className="w-4 h-4" /> },
  { id: 'hand', name: 'Hand / Pan (H)', icon: <Hand className="w-4 h-4" /> },
  { id: 'zoom', name: 'Zoom (Z)', icon: <ZoomIn className="w-4 h-4" /> },
];

export const ToolPalette: React.FC<ToolPaletteProps> = ({ selectedTool, onSelectTool }) => {
  return (
    <div className="w-[52px] bg-[#0a0a0a] border-r border-white/5 flex flex-col items-center py-3 gap-1.5 z-20">
      {TOOLS.map((tool) => {
        const isActive = selectedTool === tool.id;
        return (
          <button
            key={tool.id}
            title={tool.name}
            onClick={() => onSelectTool(tool.id)}
            className={`w-9 h-9 flex items-center justify-center rounded-lg transition-all ${
              isActive 
                ? 'bg-[var(--gold)] text-black shadow-lg shadow-[var(--gold)]/20 scale-105' 
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            {tool.icon}
          </button>
        );
      })}
    </div>
  );
};
