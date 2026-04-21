'use client';

import React from 'react';
import { 
  Layers, 
  Eye, 
  EyeOff, 
  Lock, 
  Unlock, 
  Trash2, 
  ChevronRight, 
  ChevronDown,
  Type,
  Square,
  Circle,
  Image as ImageIcon,
  MousePointer
} from 'lucide-react';
import * as fabric from 'fabric';

interface Layer {
  id: string;
  name: string;
  type: string;
  visible: boolean;
  locked: boolean;
  object: fabric.Object;
}

interface LayersPanelProps {
  layers: Layer[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onToggleVisibility: (id: string) => void;
  onToggleLock: (id: string) => void;
  onDelete: (id: string) => void;
}

export function LayersPanel({ 
  layers, 
  selectedId, 
  onSelect, 
  onToggleVisibility, 
  onToggleLock, 
  onDelete 
}: LayersPanelProps) {
  
  const getIcon = (type: string) => {
    switch (type) {
      case 'text':
      case 'i-text':
        return <Type className="w-4 h-4" />;
      case 'rect':
        return <Square className="w-4 h-4" />;
      case 'circle':
        return <Circle className="w-4 h-4" />;
      case 'image':
        return <ImageIcon className="w-4 h-4" />;
      default:
        return <Layers className="w-4 h-4" />;
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#0A0A0A] border-r border-gray-800 w-64 select-none">
      <div className="p-4 border-b border-gray-800 flex items-center justify-between">
        <h3 className="text-xs font-bold uppercase tracking-widest text-gray-400 flex items-center gap-2">
          <Layers className="w-4 h-4 text-gold" />
          Layers
        </h3>
        <span className="text-[10px] bg-gray-800 text-gray-500 px-1.5 py-0.5 rounded font-mono">
          {layers.length}
        </span>
      </div>

      <div className="flex-1 overflow-y-auto overflow-x-hidden py-2 scrollbar-thin">
        {layers.length === 0 ? (
          <div className="p-8 text-center space-y-3">
            <div className="mx-auto w-10 h-10 bg-gray-900 rounded-full flex items-center justify-center">
              <MousePointer className="w-5 h-5 text-gray-700" />
            </div>
            <p className="text-xs text-gray-600">No layers yet.<br/>Add a screen or shape to start.</p>
          </div>
        ) : (
          <div className="space-y-px">
            {layers.map((layer) => (
              <div
                key={layer.id}
                onClick={() => onSelect(layer.id)}
                className={`group flex items-center gap-2 px-3 py-2 cursor-pointer transition-colors ${
                  selectedId === layer.id ? 'bg-gold/10 text-gold' : 'text-gray-400 hover:bg-white/5'
                }`}
              >
                {/* Drag Handle or Index */}
                <div className="w-4 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <ChevronRight className="w-3 h-3 text-gray-600" />
                </div>

                {/* Type Icon */}
                <div className={`${selectedId === layer.id ? 'text-gold' : 'text-gray-500'} transition-colors`}>
                  {getIcon(layer.type)}
                </div>

                {/* Layer Name */}
                <span className="flex-1 text-xs truncate font-medium">
                  {layer.name}
                </span>

                {/* Controls */}
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity focus-within:opacity-100">
                  <button
                    onClick={(e) => { e.stopPropagation(); onToggleLock(layer.id); }}
                    className={`p-1 rounded hover:bg-gray-800 transition-colors ${layer.locked ? 'text-gold opacity-100' : 'text-gray-600'}`}
                  >
                    {layer.locked ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); onToggleVisibility(layer.id); }}
                    className={`p-1 rounded hover:bg-gray-800 transition-colors ${!layer.visible ? 'text-gold opacity-100' : 'text-gray-600'}`}
                  >
                    {layer.visible ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); onDelete(layer.id); }}
                    className="p-1 rounded hover:bg-red-500/10 text-gray-600 hover:text-red-400 transition-colors"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Panel Footer */}
      <div className="p-3 border-t border-gray-800 bg-black/20 flex items-center justify-between text-[10px] text-gray-600 font-mono">
        <span>Order: Top to Bottom</span>
        <div className="flex gap-2">
          <span className="hover:text-gold cursor-help">Blend</span>
          <span className="hover:text-gold cursor-help">Group</span>
        </div>
      </div>
    </div>
  );
}
