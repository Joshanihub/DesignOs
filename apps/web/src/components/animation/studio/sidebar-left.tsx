'use client';

import React, { useState } from 'react';
import { useStudioStore } from './store';
import { Hammer, Bookmark, FolderOpen, Brush as BrushIcon, Square, Circle, Type, Palette, Eraser } from 'lucide-react';
import { HexColorPicker } from 'react-colorful';


export default function SidebarLeft() {
  const [activeTab, setActiveTab] = useState<'Tools' | 'Layers' | 'Presets' | 'Assets'>('Tools');
  const { 
    project,
    activeTool, setActiveTool, color, setColor, 
    brushSettings, setBrushSettings, swatches, addSwatch,
    selectedLayerId, setSelectedLayerId, addKeyframe,
    updateLayer, addLayer, removeLayer
  } = useStudioStore();



  const tools = [
    { id: 'Transform', icon: Hammer, label: 'Transform (V)' },
    { id: 'Brush', icon: BrushIcon, label: 'Brush (B)' },
    { id: 'Eraser', icon: Eraser, label: 'Eraser (E)' },
    { id: 'Rectangle', icon: Square, label: 'Rectangle (R)' },
    { id: 'Ellipse', icon: Circle, label: 'Ellipse (O)' },
    { id: 'Text', icon: Type, label: 'Text (T)' },
  ];


  return (
    <div className="flex-1 flex flex-col min-h-0 select-none text-xs">
      {/* Sub-Tabs */}
      <div className="flex border-b border-[#222] bg-[#0a0a0a] flex-shrink-0">
        {(['Tools', 'Layers', 'Presets', 'Assets'] as const).map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 py-2 font-bold text-[10px] uppercase tracking-wider transition-colors ${
              activeTab === tab 
                ? 'text-[var(--gold)] border-b border-[var(--gold)] bg-[#151515]' 
                : 'text-[#666] hover:text-[#aaa] hover:bg-[#111]'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-3 space-y-4">
        {activeTab === 'Tools' && (
          <>
            <div className="grid grid-cols-4 gap-2">
              {tools.map(tool => {
                const Icon = tool.icon;
                return (
                  <button
                    key={tool.id}
                    onClick={() => setActiveTool(tool.id)}
                    title={tool.label}
                    className={`p-2 rounded flex flex-col items-center justify-center border transition-all ${
                      activeTool === tool.id 
                        ? 'border-[var(--gold)] bg-[var(--gold)]/10 text-[var(--gold)]' 
                        : 'border-[#222] bg-[#0d0d0d] text-[#aaa] hover:border-[#333] hover:text-white'
                    }`}
                  >
                    <Icon className="w-5 h-5 mb-1" />
                    <span className="text-[8px] truncate w-full text-center">{tool.id}</span>
                  </button>
                );
              })}
            </div>

            {/* Contextual Tool Options */}
            {activeTool === 'Brush' && (
              <div className="space-y-3 border-t border-[#222] pt-3 mt-2">
                <h4 className="text-[10px] font-bold text-[#888] uppercase tracking-wider">Brush Settings</h4>
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-[#aaa]">Size:</span>
                    <span className="text-[var(--gold)] font-mono">{brushSettings.size}px</span>
                  </div>
                  <input 
                    type="range" min="1" max="100" value={brushSettings.size}
                    onChange={(e) => setBrushSettings({ size: parseInt(e.target.value) })}
                    className="w-full accent-[var(--gold)] bg-[#222]"
                  />
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-[#aaa]">Opacity:</span>
                    <span className="text-[var(--gold)] font-mono">{Math.round(brushSettings.opacity * 100)}%</span>
                  </div>
                  <input 
                    type="range" min="0" max="1" step="0.01" value={brushSettings.opacity}
                    onChange={(e) => setBrushSettings({ opacity: parseFloat(e.target.value) })}
                    className="w-full accent-[var(--gold)] bg-[#222]"
                  />
                </div>
              </div>
            )}

            {/* Color Swatches & Mixer */}
            <div className="border-t border-[#222] pt-3 mt-2 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Palette className="w-4 h-4 text-[var(--gold)]" />
                  <span className="text-[10px] font-bold text-[#888] uppercase tracking-wider">Colors</span>
                </div>
                <button 
                  onClick={() => addSwatch(color.foreground)}
                  className="text-[10px] text-[var(--gold)] hover:underline"
                >
                  + Save
                </button>
              </div>

              {/* Swatches Grid */}
              <div className="grid grid-cols-6 gap-1">
                {swatches.map((swatch, i) => (
                  <button
                    key={i}
                    onClick={() => setColor({ foreground: swatch })}
                    className="w-full aspect-square rounded border border-black/50"
                    style={{ backgroundColor: swatch }}
                    title={swatch}
                  />
                ))}
              </div>

              {/* Advanced Color Picker */}
              <div className="space-y-3 pt-2">
                <div className="flex justify-center">
                  <HexColorPicker 
                    color={color.foreground} 
                    onChange={(newColor) => setColor({ foreground: newColor })} 
                    style={{ width: '100%', height: '120px' }}
                  />
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-[#666] text-[10px]">Hex:</span>
                  <input 
                    type="text" value={color.foreground}
                    onChange={(e) => setColor({ foreground: e.target.value })}
                    className="bg-[#0d0d0d] border border-[#222] rounded px-2 py-1 text-white font-mono text-[10px] flex-1 uppercase"
                  />
                </div>
                <div className="flex items-center justify-between bg-[#111] p-2 rounded border border-[#222]">
                  <div className="flex items-center space-x-2">
                    <div className="w-4 h-4 rounded-full border border-[#444]" style={{ backgroundColor: color.foreground }} />
                    <span className="text-[10px] text-[#888]">Foreground</span>
                  </div>
                  <button 
                    onClick={() => setColor({ foreground: color.background, background: color.foreground })}
                    className="text-[#aaa] hover:text-white text-[10px] px-2 py-1 bg-[#222] rounded"
                  >
                    Swap
                  </button>
                  <div className="flex items-center space-x-2">
                    <span className="text-[10px] text-[#888]">Background</span>
                    <div className="w-4 h-4 rounded-full border border-[#444]" style={{ backgroundColor: color.background }} />
                  </div>
                </div>
              </div>
            </div>

          </>
        )}

        {activeTab === 'Layers' && (
          <div className="space-y-2">
            <div className="flex justify-between items-center mb-2">
              <span className="text-[10px] font-bold text-[#888] uppercase tracking-wider">Layers</span>
              <div className="space-x-1">
                <button onClick={() => addLayer('drawing')} className="text-xs bg-[#222] hover:bg-[#333] px-2 py-1 rounded" title="Add Drawing Layer">+</button>
                <button onClick={() => addLayer('camera')} className="text-xs bg-[#222] hover:bg-[#333] px-2 py-1 rounded" title="Add Camera">🎥</button>
              </div>
            </div>
            <div className="space-y-1">
              {project.layers.map(layer => (
                <div 
                  key={layer.id} 
                  onClick={() => setSelectedLayerId(layer.id)}
                  className={`p-2 rounded border text-[10px] flex flex-col gap-1 transition-colors cursor-pointer ${
                    selectedLayerId === layer.id ? 'border-[var(--gold)] bg-[#222]' : 'border-[#333] bg-[#111] hover:bg-[#1a1a1a]'
                  }`}
                >
                  <div className="flex justify-between items-center">
                    <div className="flex items-center space-x-2">
                      <div className="w-2 h-2 rounded-full" style={{ backgroundColor: layer.color }} />
                      <span className="font-bold text-white truncate max-w-[100px]">{layer.name}</span>
                      <span className="text-[8px] text-[#888] uppercase">{layer.type}</span>
                    </div>
                    <div className="flex items-center space-x-1 text-base">
                      <button 
                        onClick={(e) => { e.stopPropagation(); updateLayer(layer.id, { visible: !layer.visible }); }}
                        className={`hover:opacity-100 ${layer.visible ? 'opacity-80 text-white' : 'opacity-30'}`}
                      >
                        👁
                      </button>
                      <button 
                        onClick={(e) => { e.stopPropagation(); updateLayer(layer.id, { locked: !layer.locked }); }}
                        className={`hover:opacity-100 ${layer.locked ? 'opacity-80 text-red-500' : 'opacity-30'}`}
                      >
                        🔒
                      </button>
                      <button 
                        onClick={(e) => { e.stopPropagation(); removeLayer(layer.id); }}
                        className="hover:text-red-500 opacity-30 hover:opacity-100"
                        title="Delete"
                      >
                        ×
                      </button>
                    </div>
                  </div>
                  {selectedLayerId === layer.id && (
                    <div className="flex items-center gap-2 mt-1 pt-1 border-t border-[#333]">
                      <select 
                        value={layer.blendMode}
                        onChange={(e) => updateLayer(layer.id, { blendMode: e.target.value })}
                        className="bg-[#000] border border-[#333] rounded px-1 py-0.5 text-white flex-1"
                      >
                        <option value="normal">Normal</option>
                        <option value="multiply">Multiply</option>
                        <option value="screen">Screen</option>
                        <option value="overlay">Overlay</option>
                      </select>
                      <div className="flex items-center gap-1">
                        <span className="text-[#888]">Op:</span>
                        <input 
                          type="range" min="0" max="1" step="0.05" value={layer.opacity}
                          onChange={(e) => updateLayer(layer.id, { opacity: parseFloat(e.target.value) })}
                          className="w-16 accent-[var(--gold)]"
                        />
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'Presets' && (
          <div className="space-y-3">
            <h4 className="text-[10px] font-bold text-[#888] uppercase tracking-wider">Presets</h4>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => {
                  if (selectedLayerId) {
                    addKeyframe(selectedLayerId, 'opacity', 0, 0);
                    addKeyframe(selectedLayerId, 'opacity', 24, 1);
                  }
                }}
                className="p-3 bg-[#0d0d0d] border border-[#222] rounded hover:border-[var(--gold)] text-center cursor-pointer"
              >
                <div className="text-[10px] font-bold">Fade In</div>
                <div className="text-[8px] text-[#666]">0 to 1 sec</div>
              </button>
              <button
                onClick={() => {
                  if (selectedLayerId) {
                    addKeyframe(selectedLayerId, 'opacity', 0, 1);
                    addKeyframe(selectedLayerId, 'opacity', 24, 0);
                  }
                }}
                className="p-3 bg-[#0d0d0d] border border-[#222] rounded hover:border-[var(--gold)] text-center cursor-pointer"
              >
                <div className="text-[10px] font-bold">Fade Out</div>
                <div className="text-[8px] text-[#666]">0 to 1 sec</div>
              </button>
            </div>
          </div>
        )}


        {activeTab === 'Assets' && (
          <div className="text-center text-[#444] mt-10">Assets Manager</div>
        )}
      </div>
    </div>
  );
}
