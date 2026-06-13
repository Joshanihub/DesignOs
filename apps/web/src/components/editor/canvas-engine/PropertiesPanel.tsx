import React, { useState } from 'react';
import { useCanvasStore, Fill, Stroke, Effect, TextNode, LayoutGrid, FrameNode, Interaction } from '@/store/canvas-store';
import { Plus, Minus, AlignLeft, AlignCenter, AlignRight, AlignJustify, Grid3X3, LayoutTemplate, Zap, Clipboard, Check, Download } from 'lucide-react';
import { loadFont } from '@/lib/font-manager';
import { CodeGenerator, generateTailwind } from '@/lib/code-generator';
import { exportToSVG, downloadFile } from '@/lib/export-engine';
import { ReactGenerator } from '@/lib/react-generator';

export const PropertiesPanel: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'design' | 'prototype' | 'inspect' | 'variables'>('design');
  const [copyStatus, setCopyStatus] = useState<string | null>(null);
  const { selection, pages, currentPageId, updateNode, variables, setVariable } = useCanvasStore();
  const nodes = pages[currentPageId].nodes;

  if (selection.selectedIds.length === 0) {
    return (
      <div className="absolute top-16 right-4 w-72 bg-[var(--dark2)] border border-[var(--border)] rounded-xl shadow-lg flex flex-col z-50 text-xs overflow-hidden">
        <div className="flex border-b border-[var(--border)] bg-[var(--dark)]/30">
          {['design', 'prototype', 'inspect', 'variables'].map((tab) => (
            <button 
              key={tab}
              onClick={() => setActiveTab(tab as any)}
              className={`flex-1 p-2.5 font-bold uppercase tracking-tighter transition-all border-b-2 ${activeTab === tab ? 'text-[var(--gold)] border-[var(--gold)] bg-[var(--dark2)]' : 'text-[var(--text-muted)] border-transparent hover:text-[var(--text)]'}`}
            >
              {tab}
            </button>
          ))}
        </div>
        <div className="flex-1 flex items-center justify-center p-12 text-center text-[var(--text-muted)] uppercase tracking-widest text-[10px]">
          Select a layer to view properties
        </div>
      </div>
    );
  }

  const activeNode = nodes[selection.selectedIds[0]];
  if (!activeNode) return null;

  const updateFills = (fills: Fill[]) => updateNode(activeNode.id, { fills });
  const updateStrokes = (strokes: Stroke[]) => updateNode(activeNode.id, { strokes });
  const updateEffects = (effects: Effect[]) => updateNode(activeNode.id, { effects });

  const addFill = () => updateFills([...activeNode.fills, { id: `f-${Date.now()}`, type: 'solid', color: '#D4AF37', opacity: 1, blendMode: 'normal', visible: true }]);
  const removeFill = (idx: number) => updateFills(activeNode.fills.filter((_: Fill, i: number) => i !== idx));
  const updateFillColor = (idx: number, color: string) => {
    const newFills = [...activeNode.fills];
    newFills[idx] = { ...newFills[idx], color };
    updateFills(newFills);
  };

  const addStroke = () => updateStrokes([...activeNode.strokes, { id: `s-${Date.now()}`, type: 'solid', color: '#000000', width: 1, align: 'inside', cap: 'none', join: 'miter', opacity: 1, blendMode: 'normal', visible: true }]);
  const removeStroke = (idx: number) => updateStrokes(activeNode.strokes.filter((_: Stroke, i: number) => i !== idx));

  const addEffect = () => updateEffects([...activeNode.effects, { id: `e-${Date.now()}`, type: 'dropShadow', radius: 4, offset: { x: 0, y: 4 }, color: 'rgba(0,0,0,0.25)', blendMode: 'normal', visible: true }]);
  const removeEffect = (idx: number) => updateEffects(activeNode.effects.filter((_: Effect, i: number) => i !== idx));

  const addLayoutGrid = () => {
    if (activeNode.type !== 'frame') return;
    const frame = activeNode as FrameNode;
    const grids = frame.layoutGrids || [];
    updateNode(frame.id, { 
      layoutGrids: [...grids, { id: `lg-${Date.now()}`, pattern: 'columns', alignment: 'stretch', gutterSize: 20, count: 5, offset: 0, color: 'rgba(255, 0, 0, 0.1)', visible: true }] 
    });
  };
  
  const removeLayoutGrid = (idx: number) => {
    if (activeNode.type !== 'frame') return;
    const frame = activeNode as FrameNode;
    if (!frame.layoutGrids) return;
    updateNode(frame.id, { layoutGrids: frame.layoutGrids.filter((_: LayoutGrid, i: number) => i !== idx) });
  };

  const addInteraction = () => {
    const interactions = activeNode.interactions || [];
    const newInteraction: Interaction = {
       id: `int-${Date.now()}`,
       trigger: 'onClick',
       action: 'navigate',
       transition: 'instant',
       duration: 300,
       easing: 'easeInOut'
    };
    updateNode(activeNode.id, { interactions: [...interactions, newInteraction] });
  };

  const removeInteraction = (id: string) => {
    updateNode(activeNode.id, { 
      interactions: (activeNode.interactions || []).filter(i => i.id !== id) 
    });
  };

  const copyToClipboard = (text: string, type: string) => {
     navigator.clipboard.writeText(text);
     setCopyStatus(type);
     setTimeout(() => setCopyStatus(null), 2000);
  };

  const handleTextUpdate = (updates: Partial<TextNode>) => {
    if (updates.fontFamily) {
      loadFont(updates.fontFamily).then(() => {
        updateNode(activeNode.id, updates);
      });
    } else {
      updateNode(activeNode.id, updates);
    }
  };

  return (
    <div className="absolute top-16 right-4 w-72 bg-[var(--dark2)] border border-[var(--border)] rounded-xl shadow-lg flex flex-col z-50 text-xs overflow-hidden max-h-[calc(100vh-120px)] select-none">
      <div className="flex border-b border-[var(--border)] bg-[var(--dark)]/30">
        <button onClick={() => setActiveTab('design')} className={`flex-1 p-2.5 font-bold uppercase tracking-tighter transition-all border-b-2 ${activeTab === 'design' ? 'text-[var(--gold)] border-[var(--gold)] bg-[var(--dark2)]' : 'text-[var(--text-muted)] border-transparent hover:text-[var(--text)]'}`}>Design</button>
        <button onClick={() => setActiveTab('prototype')} className={`flex-1 p-2.5 font-bold uppercase tracking-tighter transition-all border-b-2 ${activeTab === 'prototype' ? 'text-[var(--gold)] border-[var(--gold)] bg-[var(--dark2)]' : 'text-[var(--text-muted)] border-transparent hover:text-[var(--text)]'}`}>Prototype</button>
        <button onClick={() => setActiveTab('inspect')} className={`flex-1 p-2.5 font-bold uppercase tracking-tighter transition-all border-b-2 ${activeTab === 'inspect' ? 'text-[var(--gold)] border-[var(--gold)] bg-[var(--dark2)]' : 'text-[var(--text-muted)] border-transparent hover:text-[var(--text)]'}`}>Inspect</button>
      </div>

      <div className="flex-1 overflow-y-auto  pb-4">
        {activeTab === 'design' && (
          <>
            <div className="p-3 border-b border-[var(--border)] font-semibold flex items-center justify-between">
              <div className="flex items-center gap-2">
                {activeNode.type === 'component' && <div className="w-2.5 h-2.5 bg-purple-500 rotate-45 border border-purple-300" />}
                {activeNode.type === 'instance' && <div className="w-2.5 h-2.5 border-2 border-purple-500 rotate-45" />}
                <span className="capitalize">{activeNode.type}</span>
              </div>
              <span className="text-[var(--text-muted)] text-[10px] font-mono">{Math.round(activeNode.x)}, {Math.round(activeNode.y)}</span>
            </div>

            {activeNode.type === 'instance' && (activeNode as any).mainComponentId && (
              <div className="p-2 px-3 bg-purple-500/10 border-b border-purple-500/20 flex items-center justify-between">
                <div className="flex items-center gap-2 text-purple-400 font-medium text-[10px]"><span className="uppercase tracking-tighter">Linked to Master</span></div>
              </div>
            )}

            {activeNode.type === 'text' && (
              <div className="p-3 border-b border-[var(--border)] flex flex-col gap-3">
                <div className="flex justify-between items-center font-semibold mb-1"><span>Typography</span></div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="col-span-2">
                    <select className="w-full bg-[var(--dark)] border border-[var(--border)] rounded px-2 py-1 outline-none focus:border-blue-500" value={(activeNode as TextNode).fontFamily} onChange={(e) => handleTextUpdate({ fontFamily: e.target.value })}>
                      <option value="Inter">Inter</option>
                      <option value="Roboto">Roboto</option>
                      <option value="Outfit">Outfit</option>
                      <option value="Playfair Display">Playfair Display</option>
                      <option value="Fira Code">Fira Code</option>
                      <option value="Montserrat">Montserrat</option>
                      <option value="Open Sans">Open Sans</option>
                      <option value="Poppin">Poppins</option>
                      <option value="Lora">Lora</option>
                    </select>
                  </div>
                  <div className="flex items-center gap-2 bg-[var(--dark)] border border-[var(--border)] rounded px-2 py-1">
                    <span className="text-[var(--text-muted)]">W</span>
                    <select className="bg-transparent outline-none flex-1 w-full" value={(activeNode as TextNode).fontWeight} onChange={(e) => handleTextUpdate({ fontWeight: parseInt(e.target.value) })}>
                      <option value="300">Light</option>
                      <option value="400">Regular</option>
                      <option value="500">Medium</option>
                      <option value="600">SemiBold</option>
                      <option value="700">Bold</option>
                    </select>
                  </div>
                  <div className="flex items-center gap-2 bg-[var(--dark)] border border-[var(--border)] rounded px-2 py-1">
                    <span className="text-[var(--text-muted)]">S</span>
                    <input type="number" className="bg-transparent outline-none w-full" value={(activeNode as TextNode).fontSize} onChange={(e) => handleTextUpdate({ fontSize: parseInt(e.target.value) || 16 })} />
                  </div>
                  <div className="flex items-center gap-2 bg-[var(--dark)] border border-[var(--border)] rounded px-2 py-1">
                    <span className="text-[var(--text-muted)]">LH</span>
                    <input type="number" className="bg-transparent outline-none w-full" value={typeof (activeNode as TextNode).lineHeight === 'number' ? (activeNode as TextNode).lineHeight as number : ''} onChange={(e) => handleTextUpdate({ lineHeight: parseInt(e.target.value) || 24 })} />
                  </div>
                  <div className="flex items-center gap-2 bg-[var(--dark)] border border-[var(--border)] rounded px-2 py-1">
                    <span className="text-[var(--text-muted)]">LS</span>
                    <input type="number" className="bg-transparent outline-none w-full" value={typeof (activeNode as TextNode).letterSpacing === 'number' ? (activeNode as TextNode).letterSpacing as number : ''} onChange={(e) => handleTextUpdate({ letterSpacing: parseInt(e.target.value) || 0 })} />
                  </div>
                </div>
                <div className="flex bg-[var(--dark)] rounded border border-[var(--border)] p-1 w-full justify-between mt-1">
                  <button className={`p-1 rounded ${((activeNode as TextNode).textAlignHorizontal === 'left') ? 'bg-[var(--dark2)] shadow' : 'text-[var(--text-muted)]'}`} onClick={() => handleTextUpdate({ textAlignHorizontal: 'left' })}><AlignLeft className="w-4 h-4" /></button>
                  <button className={`p-1 rounded ${((activeNode as TextNode).textAlignHorizontal === 'center') ? 'bg-[var(--dark2)] shadow' : 'text-[var(--text-muted)]'}`} onClick={() => handleTextUpdate({ textAlignHorizontal: 'center' })}><AlignCenter className="w-4 h-4" /></button>
                  <button className={`p-1 rounded ${((activeNode as TextNode).textAlignHorizontal === 'right') ? 'bg-[var(--dark2)] shadow' : 'text-[var(--text-muted)]'}`} onClick={() => handleTextUpdate({ textAlignHorizontal: 'right' })}><AlignRight className="w-4 h-4" /></button>
                  <button className={`p-1 rounded ${((activeNode as TextNode).textAlignHorizontal === 'justified') ? 'bg-[var(--dark2)] shadow' : 'text-[var(--text-muted)]'}`} onClick={() => handleTextUpdate({ textAlignHorizontal: 'justified' })}><AlignJustify className="w-4 h-4" /></button>
                </div>
              </div>
            )}

            <div className="p-3 border-b border-[var(--border)] flex flex-col gap-2">
              <div className="flex justify-between items-center group">
                <span className="font-semibold">Fill</span>
                <button onClick={addFill} className="opacity-60 group-hover:opacity-100 p-1 hover:bg-[var(--dark)] rounded transition-opacity"><Plus className="w-3 h-3" /></button>
              </div>
              {activeNode.fills.map((fill: Fill, i: number) => (
                <div key={fill.id} className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded border border-[var(--border)]" style={{ backgroundColor: fill.color || 'transparent' }} />
                  <input type="text" value={fill.color || ''} onChange={(e) => updateFillColor(i, e.target.value)} className="bg-transparent border-none outline-none flex-1 font-mono uppercase text-[10px]" />
                  <span className="text-[var(--text-muted)]">{Math.round(fill.opacity * 100)}%</span>
                  <button onClick={() => removeFill(i)} className="p-1 hover:bg-[var(--dark)] rounded text-[var(--text-muted)] hover:text-red-400"><Minus className="w-3 h-3" /></button>
                </div>
              ))}
            </div>

            <div className="p-3 border-b border-[var(--border)] flex flex-col gap-2">
              <div className="flex justify-between items-center group">
                <span className="font-semibold">Stroke</span>
                <button onClick={addStroke} className="opacity-60 group-hover:opacity-100 p-1 hover:bg-[var(--dark)] rounded transition-opacity"><Plus className="w-3 h-3" /></button>
              </div>
              {activeNode.strokes.map((stroke: Stroke, i: number) => (
                <div key={stroke.id} className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded border border-[var(--border)]" style={{ backgroundColor: stroke.color || 'transparent' }} />
                  <span className="flex-1 font-mono uppercase text-[10px]">{stroke.color}</span>
                  <span className="text-[var(--text-muted)]">{stroke.width}</span>
                  <button onClick={() => removeStroke(i)} className="p-1 hover:bg-[var(--dark)] rounded text-[var(--text-muted)] hover:text-red-400"><Minus className="w-3 h-3" /></button>
                </div>
              ))}
            </div>

            {activeNode.type === 'frame' && (
              <div className="p-3 border-b border-[var(--border)] flex flex-col gap-2">
                <div className="flex justify-between items-center group">
                  <span className="font-semibold flex items-center gap-1"><LayoutTemplate className="w-3 h-3" /> Auto Layout</span>
                  <div className="flex items-center gap-1">
                    <button onClick={() => updateNode(activeNode.id, { layoutMode: (activeNode as FrameNode).layoutMode === 'horizontal' ? 'none' : 'horizontal' })} className={`p-1 rounded text-[10px] uppercase font-bold ${(activeNode as FrameNode).layoutMode === 'horizontal' ? 'bg-[var(--gold)] text-black' : 'hover:bg-[var(--dark)]'}`}>H</button>
                    <button onClick={() => updateNode(activeNode.id, { layoutMode: (activeNode as FrameNode).layoutMode === 'vertical' ? 'none' : 'vertical' })} className={`p-1 rounded text-[10px] uppercase font-bold ${(activeNode as FrameNode).layoutMode === 'vertical' ? 'bg-[var(--gold)] text-black' : 'hover:bg-[var(--dark)]'}`}>V</button>
                  </div>
                </div>
                {(activeNode as FrameNode).layoutMode && (activeNode as FrameNode).layoutMode !== 'none' && (
                  <div className="grid grid-cols-2 gap-2 text-[10px]">
                    <div className="flex items-center gap-2 bg-[var(--dark)] border border-[var(--border)] rounded px-2 py-1">
                      <span className="text-[var(--text-muted)] w-8">Space</span>
                      <input type="number" className="bg-transparent outline-none w-full text-right font-mono" value={(activeNode as FrameNode).itemSpacing || 0} onChange={(e) => updateNode(activeNode.id, { itemSpacing: parseInt(e.target.value) || 0 })} />
                    </div>
                    <div className="flex items-center gap-2 bg-[var(--dark)] border border-[var(--border)] rounded px-2 py-1">
                      <span className="text-[var(--text-muted)] w-8">Pad</span>
                      <input type="number" className="bg-transparent outline-none w-full text-right font-mono" value={(activeNode as FrameNode).paddingLeft || 0} onChange={(e) => updateNode(activeNode.id, { paddingLeft: parseInt(e.target.value) || 0, paddingRight: parseInt(e.target.value) || 0, paddingTop: parseInt(e.target.value) || 0, paddingBottom: parseInt(e.target.value) || 0 })} />
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeNode.type === 'frame' && (
              <div className="p-3 border-b border-[var(--border)] flex flex-col gap-2">
                <div className="flex justify-between items-center group">
                  <span className="font-semibold flex items-center gap-1"><Grid3X3 className="w-3 h-3" /> Layout Grid</span>
                  <button onClick={addLayoutGrid} className="opacity-60 group-hover:opacity-100 p-1 hover:bg-[var(--dark)] rounded transition-opacity"><Plus className="w-3 h-3" /></button>
                </div>
                {(activeNode as FrameNode).layoutGrids?.map((grid: LayoutGrid, i: number) => (
                  <div key={grid.id} className="flex flex-col gap-1 bg-[var(--dark)] border border-[var(--border)] rounded p-2">
                    <div className="flex justify-between items-center">
                      <span className="capitalize">{grid.pattern}</span>
                      <button onClick={() => removeLayoutGrid(i)} className="p-1 hover:bg-[var(--dark)] rounded text-[var(--text-muted)] hover:text-red-400"><Minus className="w-3 h-3" /></button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="p-3 flex flex-col gap-2">
              <div className="flex justify-between items-center group">
                <span className="font-semibold">Effects</span>
                <button onClick={addEffect} className="opacity-60 group-hover:opacity-100 p-1 hover:bg-[var(--dark)] rounded transition-opacity"><Plus className="w-3 h-3" /></button>
              </div>
              {activeNode.effects.map((effect: Effect, i: number) => (
                <div key={effect.id} className="flex items-center justify-between">
                  <span className="capitalize">{effect.type.replace(/([A-Z])/g, ' $1').trim()}</span>
                  <button onClick={() => removeEffect(i)} className="p-1 hover:bg-[var(--dark)] rounded text-[var(--text-muted)] hover:text-red-400"><Minus className="w-3 h-3" /></button>
                </div>
              ))}
            </div>

            <div className="p-3 border-t border-[var(--border)] mt-2">
              <div className="flex justify-between items-center mb-3">
                 <span className="font-bold text-[10px] uppercase tracking-widest text-[var(--text-muted)]">Export</span>
              </div>
              <button 
                onClick={() => {
                   const svg = exportToSVG(activeNode, nodes);
                   downloadFile(svg, `${activeNode.name}.svg`, 'image/svg+xml');
                }}
                className="w-full py-2 bg-[var(--dark)] hover:bg-[var(--dark2)] border border-[var(--border)] rounded flex items-center justify-center gap-2 font-bold text-[10px] uppercase tracking-tighter transition-all hover:border-[var(--gold)] hover:text-[var(--gold)]"
              >
                <Download className="w-3.5 h-3.5" /> Export {activeNode.name}
              </button>
            </div>
          </>
        )}

        {activeTab === 'prototype' && (
           <div className="p-3 flex flex-col gap-4">
              <div className="flex justify-between items-center group">
                <span className="font-bold text-[10px] uppercase tracking-widest text-[var(--text-muted)]">Interactions</span>
                <button onClick={addInteraction} className="opacity-60 group-hover:opacity-100 p-1 hover:bg-[var(--dark)] rounded transition-opacity"><Plus className="w-3 h-3" /></button>
              </div>
              {(!activeNode.interactions || activeNode.interactions.length === 0) ? (
                <div className="text-[10px] text-[var(--text-muted)] italic px-1">No interactions defined. Click + to add one.</div>
              ) : (
                (activeNode.interactions || []).map((interaction: Interaction) => (
                  <div key={interaction.id} className="bg-[var(--dark)] border border-[var(--border)] rounded-lg p-2.5 flex flex-col gap-2">
                    <div className="flex items-center justify-between">
                       <div className="flex items-center gap-2">
                          <Zap className="w-3 h-3 text-[var(--gold)]" />
                          <span className="font-medium text-[11px]">{interaction.trigger} → {interaction.action}</span>
                       </div>
                       <button onClick={() => removeInteraction(interaction.id)} className="text-red-500 hover:bg-red-500/10 p-1 rounded"><Minus className="w-3 h-3" /></button>
                    </div>
                  </div>
                ))
              )}
           </div>
        )}

        {activeTab === 'inspect' && (
           <div className="p-3 flex flex-col gap-5">
              <div className="flex flex-col gap-2">
                 <div className="flex justify-between items-center px-1">
                    <span className="font-bold text-[10px] uppercase tracking-widest text-[var(--text-muted)]">Tailwind CSS</span>
                    <button onClick={() => copyToClipboard(generateTailwind(activeNode), 'tailwind')} className="p-1 hover:bg-[var(--dark)] rounded transition-colors">
                       {copyStatus === 'tailwind' ? <Check className="w-3 h-3 text-green-500" /> : <Clipboard className="w-3 h-3 text-[var(--text-muted)]" />}
                    </button>
                 </div>
                 <div className="bg-[var(--dark)] border border-[var(--border)] rounded-lg p-3 font-mono text-[10px] text-blue-400 break-words leading-relaxed">{generateTailwind(activeNode)}</div>
              </div>
              <div className="flex flex-col gap-2">
                 <div className="flex justify-between items-center px-1">
                    <span className="font-bold text-[10px] uppercase tracking-widest text-[var(--text-muted)]">Standard CSS</span>
                    <button onClick={() => copyToClipboard(CodeGenerator.generateCSS(activeNode), 'css')} className="p-1 hover:bg-[var(--dark)] rounded transition-colors">
                       {copyStatus === 'css' ? <Check className="w-3 h-3 text-green-500" /> : <Clipboard className="w-3 h-3 text-[var(--text-muted)]" />}
                    </button>
                 </div>
                 <pre className="bg-[var(--dark)] border border-[var(--border)] rounded-lg p-3 font-mono text-[10px] text-purple-400 overflow-x-auto  leading-relaxed"><code>{CodeGenerator.generateCSS(activeNode)}</code></pre>
              </div>
           </div>
        )}

        {activeTab === 'variables' && (
           <div className="p-3 flex flex-col gap-6 overflow-y-auto">
              <div className="flex flex-col gap-3">
                 <div className="flex justify-between items-center group">
                    <span className="font-bold text-[10px] uppercase tracking-widest text-[var(--text-muted)]">Global Variables</span>
                    <button onClick={() => setVariable(`var_${Date.now()}`, '')} className="opacity-60 group-hover:opacity-100 p-1 hover:bg-[var(--dark)] rounded transition-opacity"><Plus className="w-3 h-3" /></button>
                 </div>
                 {Object.entries(variables).length === 0 ? (
                    <div className="text-[10px] text-[var(--text-muted)] italic px-1">No variables defined.</div>
                 ) : (
                    Object.entries(variables).map(([name, value]) => (
                       <div key={name} className="flex items-center gap-2 bg-[var(--dark)] border border-[var(--border)] rounded px-2 py-1.5">
                          <span className="text-[10px] font-mono text-[var(--gold)] w-20 truncate">{name}</span>
                          <input 
                            type="text" 
                            className="bg-transparent border-none outline-none flex-1 text-[10px]" 
                            value={String(value)} 
                            onChange={(e) => setVariable(name, e.target.value)}
                          />
                       </div>
                    ))
                 )}
              </div>

              <div className="flex flex-col gap-3 pt-4 border-t border-[var(--border)]">
                 <div className="flex justify-between items-center group">
                    <span className="font-bold text-[10px] uppercase tracking-widest text-[var(--text-muted)]">External Data Binding</span>
                 </div>
                 <div className="flex flex-col gap-2">
                    <div className="text-[10px] text-[var(--text-muted)] mb-1">Bind this node to an API endpoint</div>
                    <div className="flex gap-2">
                       <input 
                         type="text" 
                         placeholder="https://api.example.com/data" 
                         className="flex-1 bg-[var(--dark)] border border-[var(--border)] rounded px-2 py-1.5 text-[10px] outline-none focus:border-[var(--gold)]"
                       />
                       <button className="px-3 py-1 bg-[var(--gold)] text-black rounded text-[10px] font-bold uppercase">Fetch</button>
                    </div>
                 </div>
              </div>
           </div>
        )}
      </div>
      {activeTab === 'inspect' && (
        <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-6">
          <div className="flex flex-col gap-2">
             <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-widest text-[var(--gold)]">CSS Styles</span>
                <button 
                  onClick={() => copyToClipboard(CodeGenerator.generateCSS(activeNode), 'css')}
                  className="p-1.5 hover:bg-[var(--dark)] rounded transition-colors text-[var(--text-muted)] hover:text-[var(--text)]"
                >
                  {copyStatus === 'css' ? <Check className="w-3.5 h-3.5 text-green-500" /> : <Clipboard className="w-3.5 h-3.5" />}
                </button>
             </div>
             <pre className="p-3 bg-[var(--dark)] border border-[var(--border)] rounded-lg text-[11px] font-mono text-[var(--text-muted)] overflow-x-auto whitespace-pre">
                {CodeGenerator.generateCSS(activeNode)}
             </pre>
          </div>

          <div className="flex flex-col gap-2">
             <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-widest text-[var(--gold)]">SwiftUI</span>
                <button 
                  onClick={() => copyToClipboard(CodeGenerator.generateSwiftUI(activeNode), 'swift')}
                  className="p-1.5 hover:bg-[var(--dark)] rounded transition-colors text-[var(--text-muted)] hover:text-[var(--text)]"
                >
                  {copyStatus === 'swift' ? <Check className="w-3.5 h-3.5 text-green-500" /> : <Clipboard className="w-3.5 h-3.5" />}
                </button>
             </div>
             <pre className="p-3 bg-[var(--dark)] border border-[var(--border)] rounded-lg text-[11px] font-mono text-[var(--text-muted)] overflow-x-auto whitespace-pre">
                {CodeGenerator.generateSwiftUI(activeNode)}
             </pre>
          </div>

          <div className="mt-4 pt-4 border-t border-[var(--border)]">
             <div className="text-[10px] uppercase tracking-widest text-[var(--text-muted)] mb-3">Export Assets</div>
             <div className="grid grid-cols-2 gap-2">
                <button 
                  onClick={() => {
                    const svg = exportToSVG(activeNode, nodes);
                    downloadFile(svg, `${activeNode.name}.svg`, 'image/svg+xml');
                  }}
                  className="flex items-center justify-center gap-2 py-2 bg-[var(--dark)] border border-[var(--border)] rounded-lg hover:border-[var(--gold)] transition-colors text-[10px] font-bold"
                >
                   <Download className="w-3.5 h-3.5" />
                   SVG
                </button>
                <button className="flex items-center justify-center gap-2 py-2 bg-[var(--dark)] border border-[var(--border)] rounded-lg hover:border-[var(--gold)] opacity-50 cursor-not-allowed text-[10px] font-bold">
                   <Download className="w-3.5 h-3.5" />
                   PNG
                </button>
             </div>
          </div>
        </div>
      )}
    </div>
  );
};
