'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { CanvasEngine, CanvasElement } from '@/lib/canvas/canvas-engine';
import { CanvasViewport, ToolType } from './canvas-engine/CanvasViewport';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { 
  Home, LayoutGrid, Box, Mail, Settings, ChevronDown,
  MousePointer2, Hand, Square, Type, Frame, Bot, 
  Layers, Settings2, Trash2, Maximize, Circle, Image as ImageIcon,
  Copy, BringToFront, SendToBack, Sparkles, Search,
  PanelLeftClose, PanelRightClose, PanelLeft, PanelRight,
  Component, Library
} from 'lucide-react';

export const MultiScreenCanvas = ({ projectId }: { projectId?: string }) => {
  const [engine] = useState(() => new CanvasEngine());
  const [activeTool, setActiveTool] = useState<ToolType>('SELECT');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isLeftSidebarOpen, setIsLeftSidebarOpen] = useState(true);
  const [isRightSidebarOpen, setIsRightSidebarOpen] = useState(true);
  const [leftTab, setLeftTab] = useState<'LAYERS' | 'COMPONENTS' | 'ASSETS'>('LAYERS');
  
  const [, setTick] = useState(0);
  const triggerUpdate = useCallback(() => setTick(t => t + 1), []);

  useEffect(() => {
    if (!projectId) {
      engine.addElement({
        id: 'frame_1', type: 'FRAME', name: 'Homepage AI', x: 100, y: 100, width: 1440, height: 900, fill: '#0a0a0a', stroke: '#c9a96e'
      });
      engine.addElement({
        id: 'rect_1', type: 'RECTANGLE', name: 'Hero Background', x: 200, y: 200, width: 1240, height: 400, fill: '#1f1a10', strokeWidth: 1, stroke: '#c9a96e'
      });
      engine.addElement({
        id: 'text_1', type: 'TEXT', name: 'Header Text', x: 300, y: 350, width: 600, height: 100, text: 'Design The Future', fontSize: 64, fill: '#ffffff', fontWeight: 'bold'
      });
      engine.addElement({
        id: 'ai_1', type: 'AI_NODE', name: 'Layout Generator', x: -400, y: 100, width: 350, height: 250, text: 'Scanning Frame "Homepage AI"...\nSuggestions ready for hero section.'
      });
      engine.setViewport({ x: 300, y: 100, zoom: 0.5 });
      triggerUpdate();
    }
  }, [projectId, engine, triggerUpdate]);

  const elements = engine.getElements();
  const selectedElement = selectedIds.length === 1 ? elements.find(e => e.id === selectedIds[0]) : null;

  const handlePropertyChange = (key: keyof CanvasElement, value: any) => {
    if (selectedElement) {
      engine.updateElement(selectedElement.id, { [key]: value });
      triggerUpdate();
    }
  };

  const [containerWidth, setContainerWidth] = useState(1000);
  const [containerHeight, setContainerHeight] = useState(800);
  useEffect(() => {
    setContainerWidth(window.innerWidth);
    setContainerHeight(window.innerHeight);
    const cb = () => { setContainerWidth(window.innerWidth); setContainerHeight(window.innerHeight); };
    window.addEventListener('resize', cb);
    return () => window.removeEventListener('resize', cb);
  }, []);

  const Minimap = () => {
    const vp = engine.getViewport();
    const mapScale = 0.015;
    return (
      <div className="absolute bottom-4 left-4 w-[160px] h-[100px] bg-black/60 backdrop-blur border border-white/10 rounded-lg overflow-hidden shadow-2xl z-30 pointer-events-none">
        {elements.map(el => (
          <div key={`mini_${el.id}`} style={{
            position: 'absolute',
            left: 80 + el.x * mapScale,
            top: 50 + el.y * mapScale,
            width: Math.max(2, el.width * mapScale),
            height: Math.max(2, el.height * mapScale),
            backgroundColor: el.id === selectedElement?.id ? 'var(--gold)' : 'rgba(255,255,255,0.4)',
          }} />
        ))}
        <div style={{
          position: 'absolute',
          left: 80 + (-vp.x / vp.zoom) * mapScale,
          top: 50 + (-vp.y / vp.zoom) * mapScale,
          width: (containerWidth / vp.zoom) * mapScale,
          height: (containerHeight / vp.zoom) * mapScale,
          border: '1px solid var(--gold)',
          backgroundColor: 'rgba(212, 175, 55, 0.1)'
        }} />
      </div>
    );
  };

  const ToolBtn = ({ tool, icon: Icon, label }: { tool: ToolType; icon: any; label: string }) => (
    <button
      onClick={() => setActiveTool(tool)}
      className={`p-2 rounded-lg flex items-center justify-center transition-all ${
        activeTool === tool ? 'bg-[var(--gold)] text-black' : 'text-[var(--text-muted)] hover:bg-[var(--dark-lighter)] hover:text-[var(--text)]'
      }`}
      title={label}
    >
      <Icon size={18} />
    </button>
  );

  const NavLink = ({ href, icon: Icon, label }: { href: string; icon: any; label: string }) => (
    <Link 
      href={href} 
      className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-[var(--gold)]/10 text-[var(--text-muted)] hover:text-[var(--gold)] transition-all group/nav"
    >
      <Icon size={16} className="group-hover/nav:scale-110 transition-transform" />
      <span className="text-sm font-medium">{label}</span>
    </Link>
  );

  return (
    <div className="w-full h-screen flex flex-col bg-[var(--dark)] text-[var(--text)] overflow-hidden font-sans">
      
      {/* Top Toolbar */}
      <div className="h-14 border-b border-white/5 bg-[var(--dark)] flex items-center justify-between px-4 z-20">
        <div className="flex items-center gap-4">
          <Link href="/dashboard" className="flex items-center gap-2 group/logo">
            <div className="w-8 h-8 bg-gradient-to-br from-[var(--gold)] to-yellow-600 rounded-lg flex items-center justify-center font-black text-black group-hover/logo:scale-110 transition-transform shadow-[0_0_15px_rgba(201,169,110,0.3)]">
              D
            </div>
          </Link>
          <div className="w-px h-6 bg-white/10 mx-1" />
          
          <div className="relative group">
            <button className="flex items-center gap-2 text-sm font-bold text-[var(--text)] hover:text-[var(--gold)] transition-colors py-1">
              Infinite Canvas <ChevronDown size={14} className="group-hover:rotate-180 transition-transform text-[var(--text-muted)]" />
            </button>
            
            <div className="absolute top-full left-0 mt-2 w-64 bg-[#1a1a1a] border border-white/10 rounded-xl shadow-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50 overflow-hidden backdrop-blur-xl">
              <div className="p-2 space-y-1">
                <NavLink href="/dashboard" icon={LayoutGrid} label="Studio Dashboard" />
                <NavLink href="/projects" icon={Box} label="Project Library" />
                <div className="h-px bg-white/10 my-2" />
                <NavLink href="/ai-generator" icon={Sparkles} label="AI Concept Lab" />
                <NavLink href="/3d-demo" icon={Maximize} label="3D Spatial Studio" />
                <NavLink href="/visual-builder" icon={Mail} label="Email Visual Suite" />
                <div className="h-px bg-white/10 my-2" />
                <NavLink href="/settings" icon={Settings} label="Global Settings" />
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1 bg-[var(--dark-lighter)] p-1 rounded-xl border border-white/5 ml-2">
            <ToolBtn tool="SELECT" icon={MousePointer2} label="Select" />
            <ToolBtn tool="HAND" icon={Hand} label="Pan (Hand)" />
            <div className="w-px h-4 bg-white/10 mx-1" />
            <ToolBtn tool="FRAME" icon={Frame} label="Frame" />
            <ToolBtn tool="RECTANGLE" icon={Square} label="Rectangle" />
            <ToolBtn tool="ELLIPSE" icon={Circle} label="Ellipse" />
            <ToolBtn tool="TEXT" icon={Type} label="Text" />
            <ToolBtn tool="IMAGE" icon={ImageIcon} label="Add Image" />
            <div className="w-px h-4 bg-white/10 mx-1" />
            <ToolBtn tool="AI_NODE" icon={Bot} label="AI Agent Node" />
            <div className="w-px h-4 bg-white/10 mx-1" />
            
            <button
              onClick={() => setIsLeftSidebarOpen(!isLeftSidebarOpen)}
              className={`p-2 rounded-lg transition-colors ${isLeftSidebarOpen ? 'text-[var(--gold)] bg-[var(--gold)]/10' : 'text-[var(--text-muted)] hover:text-[var(--text)]'}`}
              title={isLeftSidebarOpen ? "Hide Tools" : "Show Tools"}
            >
              {isLeftSidebarOpen ? <PanelLeftClose size={18} /> : <PanelLeft size={18} />}
            </button>

            <button
              onClick={() => setIsRightSidebarOpen(!isRightSidebarOpen)}
              className={`p-2 rounded-lg transition-colors ${isRightSidebarOpen ? 'text-[var(--gold)] bg-[var(--gold)]/10' : 'text-[var(--text-muted)] hover:text-[var(--text)]'}`}
              title={isRightSidebarOpen ? "Hide Properties" : "Show Properties"}
            >
              {isRightSidebarOpen ? <PanelRightClose size={18} /> : <PanelRight size={18} />}
            </button>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-xs text-[var(--text-muted)] font-mono">
            {Math.round(engine.getViewport().zoom * 100)}%
          </div>
          <button className="px-4 py-1.5 bg-[var(--gold)] text-black rounded-full font-bold text-sm hover:opacity-90 transition-opacity">
            Share
          </button>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden relative">
        <AnimatePresence initial={false}>
          {isLeftSidebarOpen && (
            <motion.div 
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 400, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.3, ease: 'easeInOut' }}
              className="border-r border-white/5 bg-[#0a0a0a] flex flex-col z-10 overflow-hidden whitespace-nowrap"
            >
              {/* Sidebar Tabs */}
              <div className="flex border-b border-white/5">
                <button 
                  onClick={() => setLeftTab('LAYERS')}
                  className={`flex-1 py-3 text-[10px] font-black uppercase tracking-tighter transition-all border-b-2 flex flex-col items-center gap-1 ${leftTab === 'LAYERS' ? 'text-[var(--gold)] border-[var(--gold)]' : 'text-[var(--text-muted)] border-transparent hover:text-[var(--text)]'}`}
                >
                  <Layers size={14} />
                  Layers
                </button>
                <button 
                  onClick={() => setLeftTab('COMPONENTS')}
                  className={`flex-1 py-3 text-[10px] font-black uppercase tracking-tighter transition-all border-b-2 flex flex-col items-center gap-1 ${leftTab === 'COMPONENTS' ? 'text-[var(--gold)] border-[var(--gold)]' : 'text-[var(--text-muted)] border-transparent hover:text-[var(--text)]'}`}
                >
                  <Component size={14} />
                  Assets
                </button>
                <button 
                  onClick={() => setLeftTab('ASSETS')}
                  className={`flex-1 py-3 text-[10px] font-black uppercase tracking-tighter transition-all border-b-2 flex flex-col items-center gap-1 ${leftTab === 'ASSETS' ? 'text-[var(--gold)] border-[var(--gold)]' : 'text-[var(--text-muted)] border-transparent hover:text-[var(--text)]'}`}
                >
                  <Library size={14} />
                  Library
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-0 scrollbar-thin">
                {leftTab === 'LAYERS' && (
                  <div className="p-2">
                    {elements.slice().reverse().map(el => (
                      <div 
                        key={el.id}
                        onClick={() => setSelectedIds([el.id])}
                        className={`px-3 py-2 text-sm rounded-lg cursor-pointer mb-1 flex items-center justify-between group ${
                          selectedIds.includes(el.id) ? 'bg-[var(--gold)]/10 text-[var(--gold)] font-bold' : 'hover:bg-white/5'
                        }`}
                      >
                        <div className="flex items-center gap-2 truncate">
                          <span className="text-[10px] opacity-30 font-mono">#{el.id.split('_')[1] || el.id.slice(-4)}</span>
                          <div className="truncate">{el.name || el.type}</div>
                        </div>
                        {selectedIds.includes(el.id) && (
                          <button 
                            onClick={(e) => { e.stopPropagation(); engine.removeElement(el.id); setSelectedIds([]); triggerUpdate(); }}
                            className="opacity-0 group-hover:opacity-100 text-red-500 hover:text-red-400 p-1"
                          >
                            <Trash2 size={12} />
                          </button>
                        )}
                      </div>
                    ))}
                    {elements.length === 0 && (
                      <div className="text-center py-20 text-[var(--text-muted)] text-sm italic">
                        No elements on canvas yet.
                      </div>
                    )}
                  </div>
                )}

                {leftTab === 'COMPONENTS' && (
                  <div className="p-4 space-y-6">
                    <div className="space-y-4">
                      <div className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-widest">Global Elements</div>
                      <div className="grid grid-cols-2 gap-2">
                        {['Nav Bar', 'Action Button', 'User Card', 'Pricing Table', 'Footer Section', 'Hero Unit'].map(name => (
                          <button key={name} className="p-4 border border-white/5 rounded-xl bg-white/5 hover:bg-[var(--gold)]/10 hover:border-[var(--gold)]/30 transition-all text-left group">
                            <div className="w-10 h-10 rounded-lg bg-black/40 mb-3 flex items-center justify-center text-[var(--text-muted)] group-hover:text-[var(--gold)]">
                              <Box size={20} />
                            </div>
                            <div className="text-xs font-bold">{name}</div>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {leftTab === 'ASSETS' && (
                  <div className="p-4 space-y-4">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" size={14} />
                      <input 
                        placeholder="Search Brand Library..." 
                        className="w-full bg-white/5 border border-white/5 rounded-lg py-2 pl-10 pr-4 text-xs outline-none focus:border-[var(--gold)]/50 transition-all"
                      />
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      {[1,2,3,4,5,6,7,8,9].map(i => (
                        <div key={i} className="aspect-square bg-white/5 rounded-lg border border-white/5 hover:border-[var(--gold)]/30 transition-all cursor-pointer overflow-hidden flex items-center justify-center text-[var(--text-muted)]">
                          <ImageIcon size={20} className="opacity-20" />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main Canvas Viewport */}
        <div className="flex-1 relative overflow-hidden">
          <CanvasViewport 
            engine={engine}
            activeTool={activeTool}
            onSelectionChange={setSelectedIds}
            onElementsChange={triggerUpdate}
            selectedIds={selectedIds}
          />
          <Minimap />
          
          {/* Floating Context Menu */}
          {selectedElement && (
            <div 
              style={{
                position: 'absolute',
                left: engine.canvasToScreen(selectedElement.x, selectedElement.y).x,
                top: engine.canvasToScreen(selectedElement.x, selectedElement.y).y - 48, // slightly above
              }}
              className="bg-[#1a1a1a] border border-[#333] rounded-lg shadow-2xl flex items-center p-1 gap-1 z-40 animate-in fade-in zoom-in-95 duration-200"
            >
              <button className="p-1.5 text-xs text-[var(--text-muted)] hover:bg-white/10 hover:text-white rounded" title="Duplicate"><Copy size={14} /></button>
              <button className="p-1.5 text-xs text-[var(--text-muted)] hover:bg-white/10 hover:text-white rounded" title="Bring to Front"><BringToFront size={14} /></button>
              <button className="p-1.5 text-xs text-[var(--text-muted)] hover:bg-white/10 hover:text-white rounded" title="Send to Back"><SendToBack size={14} /></button>
              <div className="w-px h-4 bg-white/10 mx-1" />
              <button className="p-1.5 text-xs text-[var(--gold)] hover:bg-[var(--gold)]/20 rounded flex items-center gap-1 font-bold" title="AI Magic"><Sparkles size={14} /> AI</button>
            </div>
          )}
        </div>

        {/* Right Sidebar - Properties */}
        <AnimatePresence initial={false}>
          {isRightSidebarOpen && (
            <motion.div 
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 400, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.3, ease: 'easeInOut' }}
              className="border-l border-white/5 bg-[#0a0a0a] flex flex-col z-10 overflow-hidden whitespace-nowrap"
            >
          <div className="p-3 border-b border-white/5 text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] flex items-center gap-2">
            <Settings2 size={14} /> Properties
          </div>
          
          <div className="flex-1 overflow-y-auto p-4 space-y-6">
            {!selectedElement ? (
              <div className="text-sm text-[var(--text-muted)] italic text-center mt-10">No element selected</div>
            ) : (
              <>
                {/* Layout Properties */}
                <div className="space-y-3">
                  <div className="font-bold text-xs uppercase text-[var(--text-muted)]">Layout</div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <label className="text-[10px] text-[var(--text-muted)] uppercase">X</label>
                      <input type="number" value={Math.round(selectedElement.x)} onChange={e => handlePropertyChange('x', Number(e.target.value))} className="w-full bg-[#1a1a1a] rounded p-1.5 text-sm border border-transparent focus:border-[var(--gold)] outline-none" />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] text-[var(--text-muted)] uppercase">Y</label>
                      <input type="number" value={Math.round(selectedElement.y)} onChange={e => handlePropertyChange('y', Number(e.target.value))} className="w-full bg-[#1a1a1a] rounded p-1.5 text-sm border border-transparent focus:border-[var(--gold)] outline-none" />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] text-[var(--text-muted)] uppercase">Width</label>
                      <input type="number" value={Math.round(selectedElement.width)} onChange={e => handlePropertyChange('width', Number(e.target.value))} className="w-full bg-[#1a1a1a] rounded p-1.5 text-sm border border-transparent focus:border-[var(--gold)] outline-none" />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] text-[var(--text-muted)] uppercase">Height</label>
                      <input type="number" value={Math.round(selectedElement.height)} onChange={e => handlePropertyChange('height', Number(e.target.value))} className="w-full bg-[#1a1a1a] rounded p-1.5 text-sm border border-transparent focus:border-[var(--gold)] outline-none" />
                    </div>
                  </div>
                </div>

                {/* Appearance Properties */}
                <div className="space-y-3">
                  <div className="font-bold text-xs uppercase text-[var(--text-muted)]">Appearance</div>
                  <div className="space-y-2">
                    <div className="flex items-center gap-3">
                      <div className="w-6 h-6 rounded border border-white/20" style={{ backgroundColor: selectedElement.fill || 'transparent' }}></div>
                      <input type="text" value={selectedElement.fill || ''} onChange={e => handlePropertyChange('fill', e.target.value)} className="flex-1 bg-[#1a1a1a] rounded p-1.5 text-sm border border-transparent focus:border-[var(--gold)] outline-none font-mono" placeholder="hex/rgba" />
                    </div>
                    
                    <div className="flex flex-col space-y-1">
                      <label className="text-[10px] text-[var(--text-muted)] uppercase">Opacity</label>
                      <input type="range" min="0" max="1" step="0.1" value={selectedElement.opacity ?? 1} onChange={e => handlePropertyChange('opacity', Number(e.target.value))} className="w-full accent-[var(--gold)]" />
                    </div>
                  </div>
                </div>

                {/* Text Properties */}
                {selectedElement.type === 'TEXT' && (
                  <div className="space-y-3">
                    <div className="font-bold text-xs uppercase text-[var(--text-muted)]">Text</div>
                    <div className="space-y-2">
                      <textarea value={selectedElement.text || ''} onChange={e => handlePropertyChange('text', e.target.value)} className="w-full bg-[#1a1a1a] rounded p-2 text-sm border border-transparent focus:border-[var(--gold)] outline-none min-h-[80px]" />
                      <div className="grid grid-cols-2 gap-2">
                        <div className="space-y-1">
                          <label className="text-[10px] text-[var(--text-muted)] uppercase">Size</label>
                          <input type="number" value={selectedElement.fontSize || 16} onChange={e => handlePropertyChange('fontSize', Number(e.target.value))} className="w-full bg-[#1a1a1a] rounded p-1.5 text-sm border border-transparent focus:border-[var(--gold)] outline-none" />
                        </div>
                      </div>
                    </div>
                  </div>
                )}
                
                {/* AI Node Content */}
                {selectedElement.type === 'AI_NODE' && (
                  <div className="space-y-3">
                    <div className="font-bold text-xs uppercase text-[var(--gold)] flex items-center gap-2">
                      <Bot size={14} /> Agent Instructions
                    </div>
                    <div className="space-y-2">
                      <textarea value={selectedElement.text || ''} onChange={e => handlePropertyChange('text', e.target.value)} className="w-full bg-yellow-900/10 text-yellow-500 rounded p-2 text-sm border border-[var(--gold)]/20 outline-none min-h-[120px]" placeholder="Ask the agent to do something..." />
                      <button className="w-full py-2 bg-[var(--gold)] text-black font-bold rounded-lg hover:opacity-90 text-sm">
                        Run Agent
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>

      </div>
    </div>
  );
};
