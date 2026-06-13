'use client'

import React from 'react';
import { Layers, Eye, EyeOff, Lock, Unlock, Trash2, Plus, Sliders } from 'lucide-react';
import { BlendMode } from './canvas-blend-compositor';

interface LayersPanelProps {
  layers: any[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onToggleVisibility: (id: string) => void;
  onToggleLock: (id: string) => void;
  onDelete: (id: string) => void;
  onAddLayer: (type: 'raster' | 'vector' | 'adjustment') => void;
  onSetOpacity?: (id: string, opacity: number) => void; // Optional hook additions
  onSetBlendMode?: (id: string, mode: string) => void;
  onReorderLayer?: (activeId: string, overId: string) => void;
}

const BLEND_MODES: { id: BlendMode; name: string }[] = [
  { id: 'normal', name: 'Normal' },
  { id: 'multiply', name: 'Multiply' },
  { id: 'screen', name: 'Screen' },
  { id: 'overlay', name: 'Overlay' },
  { id: 'darken', name: 'Darken' },
  { id: 'lighten', name: 'Lighten' },
  { id: 'colorDodge', name: 'Color Dodge' },
  { id: 'colorBurn', name: 'Color Burn' },
  { id: 'hardLight', name: 'Hard Light' },
  { id: 'softLight', name: 'Soft Light' },
  { id: 'difference', name: 'Difference' },
  { id: 'exclusion', name: 'Exclusion' },
];

export const LayersListPanel: React.FC<LayersPanelProps> = ({
  layers,
  selectedId,
  onSelect,
  onToggleVisibility,
  onToggleLock,
  onDelete,
  onAddLayer,
  onSetOpacity,
  onSetBlendMode,
  onReorderLayer
}) => {
  const activeLayer = layers.find(l => l.id === selectedId);

  const [draggedId, setDraggedId] = React.useState<string | null>(null);
  const [dragOverId, setDragOverId] = React.useState<string | null>(null);

  const handleDragStart = (e: React.DragEvent, id: string) => {
    e.dataTransfer.effectAllowed = 'move';
    setDraggedId(id);
    // Use a tiny timeout to allow the drag image to generate before adding styles
    setTimeout(() => setDraggedId(id), 0);
  };

  const handleDragOver = (e: React.DragEvent, id: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverId !== id) {
      setDragOverId(id);
    }
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOverId(null);
  };

  const handleDrop = (e: React.DragEvent, id: string) => {
    e.preventDefault();
    if (draggedId && draggedId !== id) {
      onReorderLayer?.(draggedId, id);
    }
    setDraggedId(null);
    setDragOverId(null);
  };

  const handleDragEnd = () => {
    setDraggedId(null);
    setDragOverId(null);
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-[#0a0a0a] border-l border-white/5 w-[280px]">
      {/* Panel Header */}
      <div className="h-10 border-b border-white/5 flex items-center justify-between px-4 text-xs font-black uppercase tracking-widest text-[var(--gold)]">
        <div className="flex items-center gap-1.5">
          <Layers className="w-4 h-4" /> Layers Stack
        </div>
        <div className="flex gap-2">
          <button 
            title="New Raster Layer"
            onClick={() => onAddLayer('raster')}
            className="text-gray-400 hover:text-white p-1 hover:bg-white/5 rounded transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
          <button 
            title="New Adjustment Layer"
            onClick={() => onAddLayer('adjustment')}
            className="text-gray-400 hover:text-white p-1 hover:bg-white/5 rounded transition-colors"
          >
            <Sliders className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Layer Opacity & Blend controls strip */}
      {activeLayer && (
        <div className="p-3 border-b border-white/5 bg-black/25 flex flex-col gap-2.5">
          <div className="flex items-center justify-between gap-3">
            <span className="text-[10px] text-gray-500 uppercase font-black tracking-wider">Blend</span>
            <select
              value={activeLayer.blendMode || 'normal'}
              onChange={(e) => onSetBlendMode?.(activeLayer.id, e.target.value)}
              className="bg-[#050505] border border-white/5 rounded px-2 py-1 text-[10px] text-white focus:border-[var(--gold)]/30 outline-none w-36 font-bold cursor-pointer"
            >
              {BLEND_MODES.map((mode) => (
                <option key={mode.id} value={mode.id}>{mode.name}</option>
              ))}
            </select>
          </div>

          <div className="flex items-center justify-between gap-3">
            <span className="text-[10px] text-gray-500 uppercase font-black tracking-wider">Opacity</span>
            <div className="flex items-center gap-2">
              <input
                type="range"
                min={0}
                max={100}
                value={activeLayer.opacity !== undefined ? activeLayer.opacity : 100}
                onChange={(e) => onSetOpacity?.(activeLayer.id, parseInt(e.target.value))}
                className="w-24 accent-[var(--gold)] h-1"
              />
              <span className="text-[10px] font-mono text-white w-6 text-right">
                {activeLayer.opacity !== undefined ? activeLayer.opacity : 100}%
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Layers List View */}
      <div className="flex-1 overflow-y-auto p-2 flex flex-col gap-1.5" onDragOver={(e) => e.preventDefault()}>
        {layers.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center text-[10px] text-gray-500 py-20">
            No layers active on canvas.
          </div>
        ) : (
          layers.map((layer) => {
            const isSelected = selectedId === layer.id;
            const isDragged = draggedId === layer.id;
            const isDragOver = dragOverId === layer.id;

            return (
              <div
                key={layer.id}
                draggable
                onDragStart={(e) => handleDragStart(e, layer.id)}
                onDragOver={(e) => handleDragOver(e, layer.id)}
                onDragLeave={handleDragLeave}
                onDrop={(e) => handleDrop(e, layer.id)}
                onDragEnd={handleDragEnd}
                onClick={() => onSelect(layer.id)}
                className={`p-2 rounded-lg border flex items-center justify-between cursor-grab active:cursor-grabbing transition-all ${
                  isDragged ? 'opacity-30 scale-95' : 'opacity-100'
                } ${
                  isDragOver ? 'border-[var(--gold)] border-t-2 bg-white/5' : ''
                } ${
                  isSelected && !isDragOver
                    ? 'bg-[var(--gold)]/10 border-[var(--gold)]/40 shadow-inner' 
                    : !isDragOver && !isDragged ? 'bg-black/20 border-white/5 hover:bg-white/[0.02]' : ''
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-6 bg-black/60 rounded border border-white/5 overflow-hidden flex items-center justify-center text-[8px] text-gray-500 font-bold uppercase tracking-widest font-mono">
                    {layer.type.substring(0, 3)}
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[11px] font-bold truncate text-white max-w-[120px]">
                      {layer.name}
                    </span>
                    <span className="text-[9px] text-gray-500 uppercase font-black tracking-tight">
                      {layer.blendMode || 'Normal'} ({layer.opacity !== undefined ? layer.opacity : 100}%)
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={(e) => { e.stopPropagation(); onToggleVisibility(layer.id); }}
                    className="p-1 hover:bg-white/5 rounded text-gray-400 hover:text-white"
                  >
                    {layer.visible ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3 text-red-500" />}
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); onToggleLock(layer.id); }}
                    className="p-1 hover:bg-white/5 rounded text-gray-400 hover:text-white"
                  >
                    {layer.locked ? <Lock className="w-3 h-3 text-[var(--gold)]" /> : <Unlock className="w-3 h-3" />}
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); onDelete(layer.id); }}
                    className="p-1 hover:bg-white/5 rounded text-gray-400 hover:text-red-500"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
