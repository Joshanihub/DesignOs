'use client'

import React from 'react';
import { Sparkles, Trash2, Scissors, Paintbrush } from 'lucide-react';

interface ToolOptionsBarProps {
  activeTool: string;
  toolOptions: any;
  onOptionsChange: (opts: any) => void;
}

const PALETTE_COLORS = [
  { name: 'Gold', value: [201, 169, 110] },
  { name: 'White', value: [255, 255, 255] },
  { name: 'Black', value: [0, 0, 0] },
  { name: 'Red', value: [239, 68, 68] },
  { name: 'Blue', value: [59, 130, 246] },
];

export const ToolOptionsBar: React.FC<ToolOptionsBarProps> = ({ activeTool, toolOptions, onOptionsChange }) => {
  const currentMode = toolOptions.dodgeMode || 'dodge';
  const currentColor = toolOptions.brushColor || [201, 169, 110];

  const handleColorClick = (colorVal: number[]) => {
    onOptionsChange({ brushColor: colorVal });
    // Also sync to activeBrushEngine color
    import('./brushes-engine').then(({ activeBrushEngine }) => {
      activeBrushEngine.color = colorVal as [number, number, number];
    });
  };

  return (
    <div className="h-10 border-b border-white/5 bg-[#0a0a0a]/80 backdrop-blur-xl flex items-center px-4 gap-6 text-xs text-gray-400 z-20 overflow-x-auto select-none">
      <div className="flex items-center gap-1.5 border-r border-white/10 pr-4 font-bold text-[var(--gold)] uppercase tracking-wider text-[10px] whitespace-nowrap">
        {activeTool} Settings
      </div>

      {activeTool === 'brush' && (
        <div className="flex items-center gap-6 whitespace-nowrap">
          <div className="flex items-center gap-2">
            <span>Size</span>
            <input 
              type="range" 
              min={1} 
              max={500} 
              value={toolOptions.brushSize || 40} 
              onChange={(e) => onOptionsChange({ brushSize: parseInt(e.target.value) })}
              className="w-20 h-1 accent-[var(--gold)] bg-white/10 rounded-lg appearance-none cursor-pointer"
            />
            <span className="font-mono text-white text-[10px]">{toolOptions.brushSize || 40}px</span>
          </div>

          <div className="flex items-center gap-2">
            <span>Hardness</span>
            <input 
              type="range" 
              min={0} 
              max={100} 
              value={toolOptions.brushHardness !== undefined ? toolOptions.brushHardness : 80} 
              onChange={(e) => onOptionsChange({ brushHardness: parseInt(e.target.value) })}
              className="w-20 h-1 accent-[var(--gold)] bg-white/10 rounded-lg appearance-none cursor-pointer"
            />
            <span className="font-mono text-white text-[10px]">{toolOptions.brushHardness !== undefined ? toolOptions.brushHardness : 80}%</span>
          </div>

          <div className="flex items-center gap-2">
            <span>Opacity</span>
            <input 
              type="range" 
              min={1} 
              max={100} 
              value={toolOptions.brushOpacity || 100} 
              onChange={(e) => onOptionsChange({ brushOpacity: parseInt(e.target.value) })}
              className="w-20 h-1 accent-[var(--gold)] bg-white/10 rounded-lg appearance-none cursor-pointer"
            />
            <span className="font-mono text-white text-[10px]">{toolOptions.brushOpacity || 100}%</span>
          </div>

          <div className="flex items-center gap-2 border-l border-white/10 pl-4">
            <span className="text-[10px] text-gray-500 uppercase font-bold">Color</span>
            <div className="flex items-center gap-1">
              {PALETTE_COLORS.map((c) => {
                const isSelected = currentColor[0] === c.value[0] && currentColor[1] === c.value[1] && currentColor[2] === c.value[2];
                return (
                  <button
                    key={c.name}
                    title={c.name}
                    onClick={() => handleColorClick(c.value)}
                    className={`w-3.5 h-3.5 rounded-full border transition-all ${
                      isSelected ? 'border-white scale-110 shadow-md shadow-[var(--gold)]/10' : 'border-transparent hover:scale-105'
                    }`}
                    style={{ backgroundColor: `rgb(${c.value[0]}, ${c.value[1]}, ${c.value[2]})` }}
                  />
                );
              })}
            </div>
          </div>
        </div>
      )}

      {activeTool === 'eraser' && (
        <div className="flex items-center gap-6 whitespace-nowrap">
          <div className="flex items-center gap-2">
            <span>Size</span>
            <input 
              type="range" 
              min={1} 
              max={500} 
              value={toolOptions.brushSize || 40} 
              onChange={(e) => onOptionsChange({ brushSize: parseInt(e.target.value) })}
              className="w-20 h-1 accent-[var(--gold)] bg-white/10 rounded-lg appearance-none cursor-pointer"
            />
            <span className="font-mono text-white text-[10px]">{toolOptions.brushSize || 40}px</span>
          </div>

          <div className="flex items-center gap-2">
            <span>Hardness</span>
            <input 
              type="range" 
              min={0} 
              max={100} 
              value={toolOptions.brushHardness !== undefined ? toolOptions.brushHardness : 80} 
              onChange={(e) => onOptionsChange({ brushHardness: parseInt(e.target.value) })}
              className="w-20 h-1 accent-[var(--gold)] bg-white/10 rounded-lg appearance-none cursor-pointer"
            />
            <span className="font-mono text-white text-[10px]">{toolOptions.brushHardness !== undefined ? toolOptions.brushHardness : 80}%</span>
          </div>
        </div>
      )}

      {activeTool === 'clone' && (
        <div className="flex items-center gap-6 whitespace-nowrap">
          <div className="flex items-center gap-2">
            <span>Size</span>
            <input 
              type="range" 
              min={1} 
              max={500} 
              value={toolOptions.brushSize || 40} 
              onChange={(e) => onOptionsChange({ brushSize: parseInt(e.target.value) })}
              className="w-20 h-1 accent-[var(--gold)] bg-white/10 rounded-lg appearance-none cursor-pointer"
            />
            <span className="font-mono text-white text-[10px]">{toolOptions.brushSize || 40}px</span>
          </div>

          <div className="flex items-center gap-2">
            <span>Hardness</span>
            <input 
              type="range" 
              min={0} 
              max={100} 
              value={toolOptions.brushHardness !== undefined ? toolOptions.brushHardness : 80} 
              onChange={(e) => onOptionsChange({ brushHardness: parseInt(e.target.value) })}
              className="w-20 h-1 accent-[var(--gold)] bg-white/10 rounded-lg appearance-none cursor-pointer"
            />
            <span className="font-mono text-white text-[10px]">{toolOptions.brushHardness !== undefined ? toolOptions.brushHardness : 80}%</span>
          </div>

          <span className="text-[10px] text-gray-500 italic bg-white/5 px-2 py-0.5 rounded border border-white/5">
            Hold <kbd className="font-mono bg-neutral-800 px-1 py-0.2 rounded text-white">Alt + Click</kbd> to set source anchor
          </span>
        </div>
      )}

      {activeTool === 'dodge' && (
        <div className="flex items-center gap-6 whitespace-nowrap">
          <div className="flex items-center bg-neutral-900 border border-white/10 rounded p-0.5">
            {([
              { id: 'dodge', label: 'Dodge' },
              { id: 'burn', label: 'Burn' },
              { id: 'smudge', label: 'Smudge' }
            ] as const).map((m) => (
              <button
                key={m.id}
                onClick={() => onOptionsChange({ dodgeMode: m.id })}
                className={`px-2 py-0.5 rounded text-[10px] transition-colors ${
                  currentMode === m.id 
                    ? 'bg-[var(--gold)] text-black font-semibold' 
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <span>Size</span>
            <input 
              type="range" 
              min={1} 
              max={500} 
              value={toolOptions.brushSize || 40} 
              onChange={(e) => onOptionsChange({ brushSize: parseInt(e.target.value) })}
              className="w-20 h-1 accent-[var(--gold)] bg-white/10 rounded-lg appearance-none cursor-pointer"
            />
            <span className="font-mono text-white text-[10px]">{toolOptions.brushSize || 40}px</span>
          </div>

          <div className="flex items-center gap-2">
            <span>Hardness</span>
            <input 
              type="range" 
              min={0} 
              max={100} 
              value={toolOptions.brushHardness !== undefined ? toolOptions.brushHardness : 80} 
              onChange={(e) => onOptionsChange({ brushHardness: parseInt(e.target.value) })}
              className="w-20 h-1 accent-[var(--gold)] bg-white/10 rounded-lg appearance-none cursor-pointer"
            />
            <span className="font-mono text-white text-[10px]">{toolOptions.brushHardness !== undefined ? toolOptions.brushHardness : 80}%</span>
          </div>

          <div className="flex items-center gap-2">
            <span>Strength</span>
            <input 
              type="range" 
              min={1} 
              max={100} 
              value={toolOptions.brushStrength || 50} 
              onChange={(e) => onOptionsChange({ brushStrength: parseInt(e.target.value) })}
              className="w-20 h-1 accent-[var(--gold)] bg-white/10 rounded-lg appearance-none cursor-pointer"
            />
            <span className="font-mono text-white text-[10px]">{toolOptions.brushStrength || 50}%</span>
          </div>
        </div>
      )}

      {activeTool === 'pen' && (
        <div className="flex items-center gap-2.5 whitespace-nowrap">
          <button 
            onClick={() => onOptionsChange({ penAction: 'selection' })}
            className="flex items-center gap-1 px-2.5 py-1 rounded bg-[var(--gold)] hover:bg-[var(--gold)]/80 text-black font-semibold text-[10px] transition-all shadow-sm active:scale-95"
          >
            <Sparkles className="w-3 h-3" /> Make Selection
          </button>

          <button 
            onClick={() => onOptionsChange({ penAction: 'fill' })}
            className="flex items-center gap-1 px-2.5 py-1 rounded bg-white/5 border border-white/10 hover:bg-white/10 text-white font-semibold text-[10px] transition-all active:scale-95"
          >
            <Paintbrush className="w-3 h-3" /> Fill Path
          </button>

          <button 
            onClick={() => onOptionsChange({ penAction: 'stroke' })}
            className="flex items-center gap-1 px-2.5 py-1 rounded bg-white/5 border border-white/10 hover:bg-white/10 text-white font-semibold text-[10px] transition-all active:scale-95"
          >
            <Scissors className="w-3 h-3" /> Stroke Path
          </button>

          <button 
            onClick={() => onOptionsChange({ penAction: 'reset' })}
            className="flex items-center gap-1 px-2.5 py-1 rounded bg-red-950/20 border border-red-900/30 hover:bg-red-900/30 text-red-400 font-semibold text-[10px] transition-all active:scale-95 ml-2"
          >
            <Trash2 className="w-3 h-3" /> Reset Path
          </button>
        </div>
      )}

      {activeTool === 'wand' && (
        <div className="flex items-center gap-4 whitespace-nowrap">
          <div className="flex items-center gap-2">
            <span>Tolerance</span>
            <input 
              type="range" 
              min={0} 
              max={255} 
              value={toolOptions.wandTolerance || 32} 
              onChange={(e) => onOptionsChange({ wandTolerance: parseInt(e.target.value) })}
              className="w-24 h-1 accent-[var(--gold)] bg-white/10 rounded-lg appearance-none cursor-pointer"
            />
            <span className="font-mono text-white text-[10px]">{toolOptions.wandTolerance || 32}</span>
          </div>

          <div className="flex items-center gap-2">
            <input 
              type="checkbox" 
              id="contiguous"
              checked={toolOptions.wandContiguous !== false} 
              onChange={(e) => onOptionsChange({ wandContiguous: e.target.checked })}
              className="accent-[var(--gold)] w-3.5 h-3.5 rounded border border-white/10 bg-transparent text-[var(--gold)] focus:ring-0"
            />
            <label htmlFor="contiguous" className="cursor-pointer select-none">Contiguous</label>
          </div>
        </div>
      )}

      {activeTool !== 'brush' && activeTool !== 'eraser' && activeTool !== 'clone' && activeTool !== 'dodge' && activeTool !== 'pen' && activeTool !== 'wand' && (
        <div className="text-[10px] text-gray-500 italic">No customizable inputs for this tool.</div>
      )}
    </div>
  );
};
