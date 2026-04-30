'use client';

import React, { useMemo, useState } from 'react';
import { useStudioStore, selectActiveScene } from './store';
import { Hammer, Brush as BrushIcon, Square, Circle, Type, Palette, Eraser, PenTool, Minus, Star, Pentagon, Pipette, PaintBucket, Stamp } from 'lucide-react';
import { HexColorPicker } from 'react-colorful';

export default function SidebarLeft() {
  const [activeTab, setActiveTab] = useState<'Tools' | 'Layers' | 'Presets' | 'Assets'>('Tools');
  const [layerQuery, setLayerQuery] = useState('');
  const [layerTypeFilter, setLayerTypeFilter] = useState<'all' | 'drawing' | 'bitmap' | 'vector' | 'effect' | 'audio'>('all');
  const scene = useStudioStore(selectActiveScene);
  const activeTool = useStudioStore((s) => s.activeTool);
  const setActiveTool = useStudioStore((s) => s.setActiveTool);
  const color = useStudioStore((s) => s.color);
  const setColor = useStudioStore((s) => s.setColor);
  const brushSettings = useStudioStore((s) => s.brushSettings);
  const setBrushSettings = useStudioStore((s) => s.setBrushSettings);
  const shapeSettings = useStudioStore((s) => s.shapeSettings);
  const setShapeSettings = useStudioStore((s) => s.setShapeSettings);
  const swatches = useStudioStore((s) => s.swatches);
  const addSwatch = useStudioStore((s) => s.addSwatch);
  const selectedLayerId = useStudioStore((s) => s.selectedLayerId);
  const setSelectedLayerId = useStudioStore((s) => s.setSelectedLayerId);
  const updateLayer = useStudioStore((s) => s.updateLayer);
  const addLayer = useStudioStore((s) => s.addLayer);
  const removeLayer = useStudioStore((s) => s.removeLayer);
  const resetColors = useStudioStore((s) => s.resetColors);
  const swapColors = useStudioStore((s) => s.swapColors);
  const colorPickerMode = useStudioStore((s) => s.colorPickerMode);
  const setColorPickerMode = useStudioStore((s) => s.setColorPickerMode);
  const opacity = useStudioStore((s) => s.opacity);
  const setOpacity = useStudioStore((s) => s.setOpacity);
  const recentColors = useStudioStore((s) => s.recentColors);
  const palettes = useStudioStore((s) => s.palettes);
  const activePalette = useStudioStore((s) => s.activePalette);
  const setActivePalette = useStudioStore((s) => s.setActivePalette);
  const addPalette = useStudioStore((s) => s.addPalette);
  const gradient = useStudioStore((s) => s.gradient);
  const setGradientType = useStudioStore((s) => s.setGradientType);
  const upsertGradientStop = useStudioStore((s) => s.upsertGradientStop);
  const removeGradientStop = useStudioStore((s) => s.removeGradientStop);
  const applyPresetToLayer = useStudioStore((s) => s.applyPresetToLayer);

  const tools = [
    { id: 'Transform', icon: Hammer, label: 'Transform (V)' },
    { id: 'Brush', icon: BrushIcon, label: 'Brush (B)' },
    { id: 'Pen', icon: PenTool, label: 'Pen (P)' },
    { id: 'Pencil', icon: Minus, label: 'Pencil (P)' },
    { id: 'Ink', icon: BrushIcon, label: 'Ink (I)' },
    { id: 'Eraser', icon: Eraser, label: 'Eraser (E)' },
    { id: 'Line', icon: Minus, label: 'Line (L)' },
    { id: 'Rectangle', icon: Square, label: 'Rectangle (R)' },
    { id: 'Ellipse', icon: Circle, label: 'Ellipse (O)' },
    { id: 'Polygon', icon: Pentagon, label: 'Polygon (G)' },
    { id: 'Star', icon: Star, label: 'Star' },
    { id: 'Text', icon: Type, label: 'Text (T)' },
    { id: 'Eyedropper', icon: Pipette, label: 'Eyedropper (Alt)' },
    { id: 'PaintBucket', icon: PaintBucket, label: 'Paint Bucket (K)' },
    { id: 'RubberStamp', icon: Stamp, label: 'Rubber Stamp (S)' },
  ];

  const activePaletteColors = useMemo(() => palettes[activePalette] ?? [], [palettes, activePalette]);
  const visibleLayers = useMemo(
    () =>
      scene.layers.filter((layer) => {
        const queryPass = layer.name.toLowerCase().includes(layerQuery.toLowerCase());
        const typePass = layerTypeFilter === 'all' ? true : layer.type === layerTypeFilter;
        return queryPass && typePass;
      }),
    [scene.layers, layerQuery, layerTypeFilter],
  );

  return (
    <div className="flex-1 flex flex-col min-h-0 select-none text-xs">
      <div className="flex border-b border-[#222] bg-[#0a0a0a] flex-shrink-0">
        {(['Tools', 'Layers', 'Presets', 'Assets'] as const).map((tab) => (
          <button key={tab} onClick={() => setActiveTab(tab)} className={`flex-1 py-2 font-bold text-[10px] uppercase tracking-wider transition-colors ${activeTab === tab ? 'text-[var(--gold)] border-b border-[var(--gold)] bg-[#151515]' : 'text-[#666] hover:text-[#aaa] hover:bg-[#111]'}`}>
            {tab}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-4">
        {activeTab === 'Tools' && (
          <>
            <div className="grid grid-cols-4 gap-2">
              {tools.map((tool) => {
                const Icon = tool.icon;
                return (
                  <button key={tool.id} onClick={() => setActiveTool(tool.id)} title={tool.label} className={`p-2 rounded flex flex-col items-center justify-center border transition-all ${activeTool === tool.id ? 'border-[var(--gold)] bg-[var(--gold)]/10 text-[var(--gold)]' : 'border-[#222] bg-[#0d0d0d] text-[#aaa] hover:border-[#333] hover:text-white'}`}>
                    <Icon className="w-4 h-4 mb-1" />
                    <span className="text-[8px] truncate w-full text-center">{tool.id}</span>
                  </button>
                );
              })}
            </div>

            <div className="space-y-3 border-t border-[#222] pt-3 mt-2">
              <h4 className="text-[10px] font-bold text-[#888] uppercase tracking-wider">Tool Options</h4>
              <div className="space-y-2">
                <div className="flex justify-between items-center"><span className="text-[#aaa]">Size</span><span className="text-[var(--gold)] font-mono">{brushSettings.size.toFixed(1)}px</span></div>
                <input type="range" min="0.1" max="500" step="0.1" value={brushSettings.size} onChange={(e) => setBrushSettings({ size: parseFloat(e.target.value) })} className="w-full accent-[var(--gold)] bg-[#222]" />
              </div>
              <div className="space-y-2">
                <div className="flex justify-between items-center"><span className="text-[#aaa]">Opacity</span><span className="text-[var(--gold)] font-mono">{Math.round(brushSettings.opacity * 100)}%</span></div>
                <input type="range" min="0" max="1" step="0.01" value={brushSettings.opacity} onChange={(e) => setBrushSettings({ opacity: parseFloat(e.target.value) })} className="w-full accent-[var(--gold)] bg-[#222]" />
              </div>
              <div className="space-y-2">
                <div className="flex justify-between items-center"><span className="text-[#aaa]">Hardness</span><span className="text-[var(--gold)] font-mono">{Math.round(brushSettings.hardness * 100)}%</span></div>
                <input type="range" min="0" max="1" step="0.01" value={brushSettings.hardness} onChange={(e) => setBrushSettings({ hardness: parseFloat(e.target.value) })} className="w-full accent-[var(--gold)] bg-[#222]" />
              </div>
              <div className="space-y-2">
                <div className="flex justify-between items-center"><span className="text-[#aaa]">Stabilizer</span><span className="text-[var(--gold)] font-mono">{brushSettings.stabilizer}%</span></div>
                <input type="range" min="0" max="100" step="1" value={brushSettings.stabilizer} onChange={(e) => setBrushSettings({ stabilizer: parseInt(e.target.value, 10) })} className="w-full accent-[var(--gold)] bg-[#222]" />
              </div>
              <div className="space-y-1">
                <label className="text-[#aaa]">Blend Mode</label>
                <select value={brushSettings.blendMode} onChange={(e) => setBrushSettings({ blendMode: e.target.value as any })} className="w-full bg-[#0d0d0d] border border-[#222] rounded px-2 py-1 text-white">
                  <option value="normal">Normal</option><option value="multiply">Multiply</option><option value="screen">Screen</option><option value="add">Add</option><option value="overlay">Overlay</option>
                </select>
              </div>
              {(activeTool === 'Polygon' || activeTool === 'Star') && (
                <>
                  {activeTool === 'Polygon' && <div className="space-y-2"><div className="flex justify-between"><span className="text-[#aaa]">Sides</span><span className="text-[var(--gold)]">{shapeSettings.polygonSides}</span></div><input type="range" min="3" max="12" value={shapeSettings.polygonSides} onChange={(e)=>setShapeSettings({ polygonSides: parseInt(e.target.value,10) })} className="w-full accent-[var(--gold)]"/></div>}
                  {activeTool === 'Star' && <div className="space-y-2"><div className="flex justify-between"><span className="text-[#aaa]">Points</span><span className="text-[var(--gold)]">{shapeSettings.starPoints}</span></div><input type="range" min="3" max="12" value={shapeSettings.starPoints} onChange={(e)=>setShapeSettings({ starPoints: parseInt(e.target.value,10) })} className="w-full accent-[var(--gold)]"/></div>}
                </>
              )}
            </div>

            <div className="border-t border-[#222] pt-3 mt-2 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2"><Palette className="w-4 h-4 text-[var(--gold)]" /><span className="text-[10px] font-bold text-[#888] uppercase tracking-wider">Color System</span></div>
                <button onClick={() => addSwatch(color.foreground)} className="text-[10px] text-[var(--gold)] hover:underline">+ Swatch</button>
              </div>

              <div className="flex gap-1">
                {(['wheel','square','sliders','values'] as const).map((mode) => (
                  <button key={mode} onClick={() => setColorPickerMode(mode)} className={`px-2 py-1 text-[10px] rounded border ${colorPickerMode === mode ? 'bg-[var(--gold)] text-black border-[var(--gold)]' : 'bg-[#151515] text-[#aaa] border-[#333]'}`}>{mode}</button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-2">
                  <label className="text-[#666] text-[10px]">Foreground</label>
                  <input type="text" value={color.foreground} onChange={(e) => setColor({ foreground: e.target.value })} className="bg-[#0d0d0d] border border-[#222] rounded px-2 py-1 text-white font-mono text-[10px] w-full uppercase" />
                </div>
                <div className="space-y-2">
                  <label className="text-[#666] text-[10px]">Background</label>
                  <input type="text" value={color.background} onChange={(e) => setColor({ background: e.target.value })} className="bg-[#0d0d0d] border border-[#222] rounded px-2 py-1 text-white font-mono text-[10px] w-full uppercase" />
                </div>
              </div>

              <div className="flex gap-2">
                <button onClick={resetColors} className="flex-1 text-[10px] text-[#aaa] hover:text-white bg-[#151515] border border-[#333] rounded py-1">Reset (D)</button>
                <button onClick={swapColors} className="flex-1 text-[10px] text-[#aaa] hover:text-white bg-[#151515] border border-[#333] rounded py-1">Swap (X)</button>
              </div>

              <div className="space-y-2">
                <label className="text-[#666] text-[10px]">Global Opacity {Math.round(opacity * 100)}%</label>
                <input type="range" min="0" max="1" step="0.01" value={opacity} onChange={(e) => setOpacity(parseFloat(e.target.value))} className="w-full accent-[var(--gold)]" />
              </div>

              <div className="flex justify-center"><HexColorPicker color={color.foreground} onChange={(newColor) => setColor({ foreground: newColor })} style={{ width: '100%', height: '120px' }} /></div>

              <div className="space-y-2">
                <div className="flex items-center justify-between"><span className="text-[10px] text-[#888]">Recent</span></div>
                <div className="grid grid-cols-10 gap-1">
                  {recentColors.map((swatch, i) => <button key={`r-${i}`} onClick={() => setColor({ foreground: swatch })} className="w-full aspect-square rounded border border-black/50" style={{ backgroundColor: swatch }} title={swatch} />)}
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-[#888]">Palettes</span>
                  <button onClick={() => addPalette(`Palette ${Object.keys(palettes).length + 1}`)} className="text-[10px] text-[var(--gold)]">+ New</button>
                </div>
                <select value={activePalette} onChange={(e)=>setActivePalette(e.target.value)} className="w-full bg-[#0d0d0d] border border-[#222] rounded px-2 py-1 text-white text-[10px]">
                  {Object.keys(palettes).map((name) => <option key={name} value={name}>{name}</option>)}
                </select>
                <div className="grid grid-cols-6 gap-1">
                  {activePaletteColors.map((swatch, i) => <button key={`p-${i}`} onClick={() => setColor({ foreground: swatch })} className="w-full aspect-square rounded border border-black/50" style={{ backgroundColor: swatch }} title={swatch} />)}
                </div>
              </div>

              <div className="space-y-2 border-t border-[#222] pt-2">
                <div className="flex items-center justify-between"><span className="text-[10px] text-[#888]">Gradient Editor</span>
                  <select value={gradient.type} onChange={(e)=>setGradientType(e.target.value as any)} className="bg-[#0d0d0d] border border-[#222] rounded px-2 py-1 text-white text-[10px]">
                    <option value="linear">Linear</option><option value="radial">Radial</option><option value="angular">Angular</option><option value="conical">Conical</option>
                  </select>
                </div>
                {gradient.stops.map((stop) => (
                  <div key={stop.id} className="flex items-center gap-2">
                    <input type="color" value={stop.color} onChange={(e)=>upsertGradientStop({ ...stop, color: e.target.value })} className="w-7 h-7 p-0" />
                    <input type="range" min="0" max="1" step="0.01" value={stop.offset} onChange={(e)=>upsertGradientStop({ ...stop, offset: parseFloat(e.target.value) })} className="flex-1" />
                    <button onClick={() => removeGradientStop(stop.id)} className="text-red-400 text-[10px]">Del</button>
                  </div>
                ))}
                <button onClick={() => upsertGradientStop({ id: `g-${Date.now()}`, color: '#ffffff', offset: 0.5, opacity: 1 })} className="w-full text-[10px] bg-[#1b1b1b] border border-[#333] rounded py-1 text-[#bbb]">+ Add Stop</button>
              </div>

              <div className="grid grid-cols-6 gap-1">
                {swatches.map((swatch, i) => <button key={i} onClick={() => setColor({ foreground: swatch })} className="w-full aspect-square rounded border border-black/50" style={{ backgroundColor: swatch }} title={swatch} />)}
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
                <button onClick={() => addLayer('audio')} className="text-xs bg-[#222] hover:bg-[#333] px-2 py-1 rounded" title="Add Audio">🎵</button>
                <button onClick={() => addLayer('particle')} className="text-xs bg-[#222] hover:bg-[#333] px-2 py-1 rounded" title="Add Particle">✨</button>
              </div>
            </div>
            <div className="flex gap-2">
              <input value={layerQuery} onChange={(e) => setLayerQuery(e.target.value)} placeholder="Search layers" className="flex-1 bg-[#0d0d0d] border border-[#222] rounded px-2 py-1 text-white text-[10px]" />
              <select value={layerTypeFilter} onChange={(e) => setLayerTypeFilter(e.target.value as any)} className="bg-[#0d0d0d] border border-[#222] rounded px-2 py-1 text-white text-[10px]">
                <option value="all">All</option>
                <option value="drawing">Drawing</option>
                <option value="bitmap">Bitmap</option>
                <option value="vector">Vector</option>
                <option value="effect">Effect</option>
                <option value="audio">Audio</option>
              </select>
            </div>
            <div className="space-y-1">
              {visibleLayers.map((layer) => (
                <div key={layer.id} onClick={() => setSelectedLayerId(layer.id)} className={`p-2 rounded border text-[10px] flex flex-col gap-1 transition-colors cursor-pointer ${selectedLayerId === layer.id ? 'border-[var(--gold)] bg-[#222]' : 'border-[#333] bg-[#111] hover:bg-[#1a1a1a]'}`}>
                  <div className="flex justify-between items-center">
                    <div className="flex items-center space-x-2">
                      <div className="w-2 h-2 rounded-full" style={{ backgroundColor: layer.color }} />
                      <span className="font-bold text-white truncate max-w-[100px]">{layer.name}</span>
                      <span className="text-[8px] text-[#888] uppercase">{layer.type}</span>
                    </div>
                    <div className="flex items-center space-x-1 text-base">
                      <button onClick={(e) => (e.stopPropagation(), updateLayer(layer.id, { visible: !layer.visible }))} className={`hover:opacity-100 ${layer.visible ? 'opacity-80 text-white' : 'opacity-30'}`}>👁</button>
                      <button onClick={(e) => (e.stopPropagation(), updateLayer(layer.id, { locked: !layer.locked }))} className={`hover:opacity-100 ${layer.locked ? 'opacity-80 text-red-500' : 'opacity-30'}`}>🔒</button>
                      <button onClick={(e) => (e.stopPropagation(), removeLayer(layer.id))} className="hover:text-red-500 opacity-30 hover:opacity-100" title="Delete">×</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'Presets' && (
          <div className="space-y-3">
            <h4 className="text-[10px] font-bold text-[#888] uppercase tracking-wider">Presets</h4>
            <div className="grid grid-cols-1 gap-2">
              {[
                { name: 'fadeIn', run: () => selectedLayerId && applyPresetToLayer(selectedLayerId, 'fadeIn') },
                { name: 'fadeOut', run: () => selectedLayerId && applyPresetToLayer(selectedLayerId, 'fadeOut') },
                { name: 'slideRight', run: () => selectedLayerId && applyPresetToLayer(selectedLayerId, 'slideRight') },
                { name: 'zoomIn', run: () => selectedLayerId && applyPresetToLayer(selectedLayerId, 'zoomIn') },
                { name: 'bounceIn', run: () => selectedLayerId && applyPresetToLayer(selectedLayerId, 'bounceIn') },
                { name: 'rotateIn', run: () => selectedLayerId && applyPresetToLayer(selectedLayerId, 'rotateIn') },
                { name: 'pulse', run: () => selectedLayerId && applyPresetToLayer(selectedLayerId, 'pulse') },
                { name: 'floatLoop', run: () => selectedLayerId && applyPresetToLayer(selectedLayerId, 'floatLoop') },
              ].map((preset) => (
                <button key={preset.name} onClick={preset.run} className="p-2 bg-[#0d0d0d] border border-[#222] rounded hover:border-[var(--gold)] text-left">
                  <div className="text-[10px] font-bold">{preset.name}</div>
                </button>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'Assets' && <div className="text-center text-[#444] mt-10">Assets Manager (Files, Lottie, Audio, Fonts)</div>}
      </div>
    </div>
  );
}
