'use client';

import React from 'react';
import { 
  MousePointer2, 
  Square, 
  Circle, 
  Type, 
  ImageIcon, 
  Sparkles, 
  Maximize2, 
  Grab,
  Pentagon,
  Pen
} from 'lucide-react';
import { motion } from 'framer-motion';

interface FloatingToolbarProps {
  selectedTool: string;
  onSelectTool: (tool: string) => void;
}

const tools = [
  { id: 'select', icon: MousePointer2, label: 'Select (V)' },
  { id: 'move', icon: Grab, label: 'Hand (H)' },
  { id: 'pen', icon: Pen, label: 'Pen (P)' },
  { id: 'frame', icon: Maximize2, label: 'Frame (F)' },
  { id: 'rectangle', icon: Square, label: 'Rectangle (R)' },
  { id: 'circle', icon: Circle, label: 'Circle (O)' },
  { id: 'star', icon: Pentagon, label: 'Star' },
  { id: 'text', icon: Type, label: 'Text (T)' },
  { id: 'image', icon: ImageIcon, label: 'Image (I)' },
  { id: 'ai', icon: Sparkles, label: 'AI Synthesis (S)' },
];

export function FloatingToolbar({ selectedTool, onSelectTool }: FloatingToolbarProps) {
  return (
    <motion.div 
      initial={{ y: -50, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="fixed top-6 left-1/2 -translate-x-1/2 z-[100]"
    >
      <div className="flex items-center gap-1 bg-[#0d0d0d]/80 backdrop-blur-xl p-1.5 rounded-2xl border border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
        {tools.map((tool) => {
          const Icon = tool.icon;
          const isActive = selectedTool === tool.id;
          
          return (
            <button
              key={tool.id}
              onClick={() => onSelectTool(tool.id)}
              className={`relative p-2.5 rounded-xl transition-all group ${
                isActive 
                  ? 'bg-gold/20 text-gold shadow-[0_0_20px_rgba(212,175,55,0.2)]' 
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
              title={tool.label}
            >
              <Icon className={`w-5 h-5 transition-transform ${isActive ? 'scale-110' : 'group-hover:scale-110'}`} />
              
              {/* Tooltip */}
              <div className="absolute top-full mt-3 left-1/2 -translate-x-1/2 px-2 py-1 bg-black text-[10px] font-black uppercase tracking-widest text-white rounded border border-white/10 opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap">
                {tool.label}
              </div>

              {isActive && (
                <motion.div 
                  layoutId="active-tool"
                  className="absolute inset-0 border-2 border-gold rounded-xl pointer-events-none"
                  transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                />
              )}
            </button>
          );
        })}
      </div>
    </motion.div>
  );
}
