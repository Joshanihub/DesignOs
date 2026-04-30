'use client';

import React, { useState } from 'react';
import { 
  Layers, 
  Eye, 
  EyeOff, 
  Lock, 
  Unlock, 
  Trash2, 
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
  onRename: (id: string, name: string) => void;
}

export function LayersPanel({ 
  layers, 
  selectedId, 
  onSelect, 
  onToggleVisibility, 
  onToggleLock, 
  onDelete,
  onRename
}: LayersPanelProps) {
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [tempName, setTempName] = useState('');

  const getIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case 'text':
      case 'i-text':
        return <Type className="w-3.5 h-3.5" />;
      case 'rect':
        return <Square className="w-3.5 h-3.5" />;
      case 'circle':
        return <Circle className="w-3.5 h-3.5" />;
      case 'image':
        return <ImageIcon className="w-3.5 h-3.5" />;
      default:
        return <MousePointer className="w-3.5 h-3.5" />;
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#0a0a0a]">
      <div className="flex-1 overflow-y-auto custom-scrollbar p-2">
        {layers.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-40 opacity-20 text-center">
            <Layers className="w-8 h-8 mb-2" />
            <p className="text-[10px] uppercase font-black tracking-widest">No layers yet</p>
          </div>
        ) : (
          <div className="space-y-1">
            {layers.map((layer) => (
              <div
                key={layer.id}
                onClick={() => onSelect(layer.id)}
                onDoubleClick={() => {
                  setRenamingId(layer.id);
                  setTempName(layer.name);
                }}
                className={`group flex items-center gap-3 p-2 rounded-lg text-[11px] cursor-pointer transition-all border ${
                  selectedId === layer.id 
                    ? 'bg-[var(--gold)]/10 border-[var(--gold)]/30 text-[var(--gold)] shadow-[0_0_15px_rgba(212,175,55,0.1)]' 
                    : 'hover:bg-white/5 border-transparent text-gray-400'
                }`}
              >
                <div className="text-[var(--gold)]/60">{getIcon(layer.type)}</div>
                
                {renamingId === layer.id ? (
                  <input
                    autoFocus
                    value={tempName}
                    onChange={(e) => setTempName(e.target.value)}
                    onBlur={() => {
                      onRename(layer.id, tempName);
                      setRenamingId(null);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        onRename(layer.id, tempName);
                        setRenamingId(null);
                      }
                    }}
                    className="flex-1 bg-black border border-[var(--gold)]/50 rounded px-1 text-white outline-none"
                  />
                ) : (
                  <span className="flex-1 truncate font-medium">{layer.name}</span>
                )}

                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={(e) => { e.stopPropagation(); onToggleVisibility(layer.id); }}
                    className={`p-1 rounded hover:bg-white/10 ${layer.visible ? 'text-gray-400' : 'text-red-500'}`}
                  >
                    {layer.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); onToggleLock(layer.id); }}
                    className={`p-1 rounded hover:bg-white/10 ${layer.locked ? 'text-[var(--gold)]' : 'text-gray-400'}`}
                  >
                    {layer.locked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); onDelete(layer.id); }}
                    className="p-1 rounded hover:bg-red-500/20 text-red-500/50 hover:text-red-500"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
