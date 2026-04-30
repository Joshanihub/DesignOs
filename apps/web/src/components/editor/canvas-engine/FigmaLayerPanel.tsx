'use client';

import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { useUnifiedAuth } from '@/hooks/use-unified-auth';
import { useCanvasStore, CanvasNode } from '@/store/canvas-store';
import { ChevronDown, ChevronRight, Eye, EyeOff, Lock, Unlock, Square, Circle, Type, Frame, Component, CopyPlus, Layers, Package, Search, Plus, Minus, Sparkles, Layout, History, Upload, Download } from 'lucide-react';
import { AssetService } from '@/lib/asset-service';
import { FigmaImporter } from '@/lib/importers/figma-importer';
import { FigmaExporter } from '@/lib/exporters/figma-exporter';
import { downloadFile } from '@/lib/export-engine';

export const FigmaLayerPanel: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'layers' | 'assets' | 'templates' | 'history'>('layers');
  const [isPagesOpen, setIsPagesOpen] = useState(false);
  const [activityLogs, setActivityLogs] = useState<any[]>([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [editingPageId, setEditingPageId] = useState<string | null>(null);
  const [assetResults, setAssetResults] = useState<any[]>([]);
  const { pages, currentPageId, switchPage, addPage, renamePage, deletePage, setSelection, updateNode, addNode, selection } = useCanvasStore();
  const { user } = useUnifiedAuth();
  const searchParams = useSearchParams();
  const projectId = searchParams.get('id');
  
  const page = pages[currentPageId];
  const rootChildren = page.rootChildren;
  const nodes = page.nodes;

  useEffect(() => {
    if (activeTab === 'history') {
      const fetchHistory = async () => {
        setIsLoadingHistory(true);
        try {
          const url = projectId 
            ? `/api/activity?resourceType=PROJECT&resourceId=${projectId}`
            : '/api/activity';
            
          const res = await fetch(url, {
            headers: user?.id ? { 'x-user-id': user.id } : {}
          });
          const data = await res.json();
          if (data.logs) setActivityLogs(data.logs);
        } catch (err) {
          console.error('Failed to fetch history:', err);
        } finally {
          setIsLoadingHistory(false);
        }
      };
      fetchHistory();
    }
  }, [activeTab, projectId, user?.id]);

  const renderNode = (id: string, depth: number) => {
    const node = nodes[id];
    if (!node) return null;

    const isSelected = selection.selectedIds.includes(id);
    const hasChildren = 'children' in node && node.children.length > 0;

    const getIcon = () => {
      switch (node.type) {
        case 'frame': return <Frame className="w-3.5 h-3.5" />;
        case 'component': return <Component className="w-3.5 h-3.5 text-purple-500" />;
        case 'instance': return <CopyPlus className="w-3.5 h-3.5 text-purple-400" />;
        case 'text': return <Type className="w-3.5 h-3.5" />;
        case 'rectangle': return <Square className="w-3.5 h-3.5" />;
        case 'ellipse': return <Circle className="w-3.5 h-3.5" />;
        default: return <Square className="w-3.5 h-3.5" />;
      }
    };

    return (
      <React.Fragment key={id}>
        <div 
          className={`flex items-center gap-2 px-3 py-1.5 cursor-pointer hover:bg-[var(--dark)] transition-colors group ${isSelected ? 'bg-blue-500/10 text-blue-400' : 'text-[var(--text-muted)] hover:text-[var(--text)]'}`}
          style={{ paddingLeft: `${depth * 12 + 12}px` }}
          onClick={(e) => {
            if (e.shiftKey) {
               setSelection([...selection.selectedIds, id]);
            } else {
               setSelection([id]);
            }
          }}
        >
          <div className="w-4 flex items-center justify-center">
            {hasChildren && <ChevronDown className="w-3 h-3" />}
          </div>
          {getIcon()}
          <span className="flex-1 truncate text-[11px] font-medium">{node.name}</span>
          
          <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100">
             <button 
                className="p-1 hover:bg-[var(--dark2)] rounded transition-colors"
                onClick={(e) => { e.stopPropagation(); updateNode(id, { visible: !node.visible }); }}
             >
               {node.visible ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3 text-red-500" />}
             </button>
             <button 
                className="p-1 hover:bg-[var(--dark2)] rounded transition-colors"
                onClick={(e) => { e.stopPropagation(); updateNode(id, { locked: !node.locked }); }}
             >
               {node.locked ? <Lock className="w-3 h-3 text-gold" /> : <Unlock className="w-3 h-3" />}
             </button>
          </div>
        </div>
        {'children' in node && node.children.map(childId => renderNode(childId, depth + 1))}
      </React.Fragment>
    );
  };

  return (
    <div className="absolute top-16 left-4 w-72 bg-[var(--dark2)] border border-[var(--border)] rounded-xl shadow-lg flex flex-col z-50 text-xs overflow-hidden max-h-[calc(100vh-120px)] select-none">
      {/* Pages Selector */}
      <div className="border-b border-[var(--border)]">
        <div 
          className="flex items-center justify-between p-3 cursor-pointer hover:bg-[var(--dark)] transition-colors"
          onClick={() => setIsPagesOpen(!isPagesOpen)}
        >
          <div className="flex items-center gap-2">
            <Layers className="w-3.5 h-3.5 text-[var(--gold)]" />
            <span className="font-bold text-[10px] uppercase tracking-widest">{page.name}</span>
          </div>
          <div className="flex items-center gap-1">
             <button 
                onClick={async (e) => {
                  e.stopPropagation();
                  const key = window.prompt('Figma File Key:');
                  const token = window.prompt('Figma Access Token:');
                  if (key && token) {
                    try {
                      const nodes = await FigmaImporter.importFile(key, token);
                      nodes.forEach(node => addNode(node, 'root'));
                    } catch (err) {
                      alert('Failed to import from Figma');
                    }
                  }
                }}
                className="p-1 hover:bg-[var(--dark2)] rounded transition-colors text-[var(--text-muted)] hover:text-[var(--gold)]"
                title="Import from Figma"
             >
                <Upload className="w-3 h-3" />
             </button>
             <button 
                onClick={(e) => {
                  e.stopPropagation();
                  const figmaJson = FigmaExporter.exportProject(page.name, pages);
                  downloadFile(JSON.stringify(figmaJson, null, 2), `${page.name}.figma.json`, 'application/json');
                }}
                className="p-1 hover:bg-[var(--dark2)] rounded transition-colors text-[var(--text-muted)] hover:text-[var(--gold)]"
                title="Export to Figma JSON"
             >
                <Download className="w-3 h-3" />
             </button>
             <button 
                onClick={(e) => { e.stopPropagation(); addPage('New Page'); }}
                className="p-1 hover:bg-[var(--dark2)] rounded transition-colors text-[var(--text-muted)] hover:text-[var(--text)]"
             >
                <Plus className="w-3 h-3" />
             </button>
             {isPagesOpen ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
          </div>
        </div>
        
        {isPagesOpen && (
          <div className="bg-[var(--dark)] py-1 border-t border-[var(--border)]">
            {Object.values(pages).map(p => (
              <div 
                key={p.id}
                className={`flex items-center justify-between px-3 py-2 cursor-pointer hover:bg-[var(--dark2)] text-[11px] group ${p.id === currentPageId ? 'text-[var(--gold)] font-bold' : 'text-[var(--text-muted)]'}`}
                onClick={() => switchPage(p.id)}
                onDoubleClick={(e) => { e.stopPropagation(); setEditingPageId(p.id); }}
              >
                {editingPageId === p.id ? (
                  <input 
                    autoFocus
                    className="bg-[var(--dark2)] border border-[var(--gold)] rounded px-1 outline-none w-full text-white font-normal"
                    defaultValue={p.name}
                    onBlur={(e) => {
                      renamePage(p.id, e.target.value);
                      setEditingPageId(null);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        renamePage(p.id, (e.target as HTMLInputElement).value);
                        setEditingPageId(null);
                      }
                    }}
                  />
                ) : (
                  <span>{p.name}</span>
                )}
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100">
                  {Object.keys(pages).length > 1 && (
                    <button 
                      onClick={(e) => { e.stopPropagation(); deletePage(p.id); }}
                      className="p-0.5 hover:text-red-500 transition-colors"
                    >
                      <Minus className="w-2.5 h-2.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="flex border-b border-[var(--border)] bg-[var(--dark)]/50 overflow-x-auto scrollbar-thin">
        <button 
          onClick={() => setActiveTab('layers')}
          className={`flex-1 min-w-[80px] p-3 flex items-center justify-center gap-2 font-bold transition-all border-b-2 ${activeTab === 'layers' ? 'text-[var(--gold)] border-[var(--gold)] bg-[var(--dark2)]' : 'text-[var(--text-muted)] border-transparent hover:text-[var(--text)]'}`}
        >
          <Layers className="w-4 h-4" />
          LAYERS
        </button>
        <button 
          onClick={() => setActiveTab('assets')}
          className={`flex-1 min-w-[80px] p-3 flex items-center justify-center gap-2 font-bold transition-all border-b-2 ${activeTab === 'assets' ? 'text-[var(--gold)] border-[var(--gold)] bg-[var(--dark2)]' : 'text-[var(--text-muted)] border-transparent hover:text-[var(--text)]'}`}
        >
          <Package className="w-4 h-4" />
          ASSETS
        </button>
        <button 
          onClick={() => setActiveTab('templates')}
          className={`flex-1 min-w-[80px] p-3 flex items-center justify-center gap-2 font-bold transition-all border-b-2 ${activeTab === 'templates' ? 'text-[var(--gold)] border-[var(--gold)] bg-[var(--dark2)]' : 'text-[var(--text-muted)] border-transparent hover:text-[var(--text)]'}`}
        >
          <Sparkles className="w-4 h-4" />
          SMART
        </button>
        <button 
          onClick={() => setActiveTab('history')}
          className={`flex-1 min-w-[80px] p-3 flex items-center justify-center gap-2 font-bold transition-all border-b-2 ${activeTab === 'history' ? 'text-[var(--gold)] border-[var(--gold)] bg-[var(--dark2)]' : 'text-[var(--text-muted)] border-transparent hover:text-[var(--text)]'}`}
        >
          <History className="w-4 h-4" />
          LOG
        </button>
      </div>

      {activeTab === 'layers' && (
        <div className="flex-1 overflow-auto py-2">
          <div className="min-w-max">
            {rootChildren.length === 0 ? (
              <div className="px-6 py-12 text-center text-[var(--text-muted)] text-[10px] uppercase tracking-tighter">
                No Layers Yet
              </div>
            ) : (
              rootChildren.map(id => renderNode(id, 0))
            )}
          </div>
        </div>
      )}

      {activeTab === 'assets' && (
        <div className="flex-1 overflow-y-auto flex flex-col">
          <div className="p-3 border-b border-[var(--border)]">
             <div className="relative mb-2">
                <Search className="w-3 h-3 absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
                <input 
                  type="text" 
                  placeholder="Search assets..." 
                  className="w-full bg-[var(--dark)] border border-[var(--border)] rounded-md py-1.5 pl-8 pr-3 outline-none focus:border-[var(--gold)] text-[11px]"
                  onKeyDown={async (e) => {
                    if (e.key === 'Enter') {
                       const results = await AssetService.searchImages((e.target as HTMLInputElement).value);
                       setAssetResults(results);
                    }
                  }}
                />
             </div>
             <div className="flex gap-2">
                <button className="flex-1 py-1 bg-[var(--dark2)] border border-[var(--border)] rounded text-[9px] font-bold text-[var(--gold)]">UNSPLASH</button>
                <button className="flex-1 py-1 hover:bg-[var(--dark)] rounded text-[9px] font-bold text-[var(--text-muted)]">ICONS</button>
             </div>
          </div>
          
          <div className="p-2 grid grid-cols-2 gap-2">
             {assetResults.map((asset: any) => (
               <div 
                 key={asset.id}
                 className="aspect-square bg-[var(--dark)] border border-[var(--border)] rounded-lg overflow-hidden cursor-pointer hover:border-[var(--gold)] group"
                 onClick={() => {
                    const viewport = useCanvasStore.getState().viewport;
                    addNode({
                      id: `node-${Date.now()}`,
                      name: asset.source,
                      type: 'image',
                      x: -viewport.x/viewport.scale + 100,
                      y: -viewport.y/viewport.scale + 100,
                      width: 400,
                      height: 300,
                      src: asset.url,
                      rotation: 0, opacity: 1, blendMode: 'normal', visible: true, locked: false,
                      fills: [], strokes: [], effects: [], parentId: 'root', interactions: []
                    } as any);
                 }}
               >
                  <img src={asset.thumb} className="w-full h-full object-cover group-hover:scale-110 transition-transform" />
               </div>
             ))}
             {assetResults.length === 0 && (
               <div className="col-span-2 py-8 text-center text-[var(--text-muted)] text-[9px]">
                  Search for images to see results
               </div>
             )}
          </div>
        </div>
      )}

      {activeTab === 'templates' && (
         <div className="flex-1 overflow-y-auto flex flex-col">
            <div className="p-4 bg-[var(--gold)]/5 rounded-lg m-3 border border-[var(--gold)]/10">
               <div className="flex items-center gap-2 text-[var(--gold)] font-bold text-[10px] uppercase tracking-widest mb-1">
                  <Sparkles className="w-3.5 h-3.5" />
                  AI Synthesis
               </div>
               <p className="text-[10px] text-[var(--text-muted)]">Select a template and the AI will adapt it to your current Design DNA.</p>
            </div>
            
            <div className="px-3 pb-4 grid grid-cols-1 gap-3">
               {[
                 { name: 'Luxury Landing', type: 'hero' },
                 { name: 'SaaS Dashboard', type: 'app' },
                 { name: 'Login Portal', type: 'auth' },
                 { name: 'Pricing Matrix', type: 'table' }
               ].map(template => (
                 <div 
                   key={template.name}
                   className="group relative h-24 bg-[var(--dark)] border border-[var(--border)] rounded-xl overflow-hidden cursor-pointer hover:border-[var(--gold)] transition-all"
                   onClick={() => {
                      // Logic to trigger AI Synthesis based on template
                      alert(`Synthesizing ${template.name}...`);
                   }}
                 >
                    <div className="absolute inset-0 bg-gradient-to-br from-[var(--gold)]/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                    <div className="relative p-3 flex flex-col h-full justify-between">
                       <span className="font-bold text-[11px] group-hover:text-[var(--gold)] transition-colors">{template.name}</span>
                       <div className="flex items-center gap-2 text-[9px] text-[var(--text-muted)]">
                          <Layout className="w-3 h-3" />
                          PRO TEMPLATE
                       </div>
                    </div>
                 </div>
               ))}
            </div>
         </div>
      )}

      {activeTab === 'history' && (
         <div className="flex-1 overflow-y-auto flex flex-col p-3">
            <div className="text-[10px] uppercase tracking-widest text-[var(--text-muted)] font-bold mb-4 px-1">Recent Activity</div>
            {isLoadingHistory ? (
               <div className="flex flex-col gap-3">
                  {[1,2,3].map(i => (
                    <div key={i} className="flex gap-3 animate-pulse">
                       <div className="w-6 h-6 rounded-full bg-[var(--dark)]" />
                       <div className="flex-1 flex flex-col gap-1.5 pt-1">
                          <div className="h-2 w-3/4 bg-[var(--dark)] rounded" />
                          <div className="h-1.5 w-1/4 bg-[var(--dark)] rounded" />
                       </div>
                    </div>
                  ))}
               </div>
            ) : activityLogs.length === 0 ? (
               <div className="text-[10px] text-[var(--text-muted)] italic px-1">No activity logged yet.</div>
            ) : (
               <div className="flex flex-col gap-4">
                  {activityLogs.map((log, i) => (
                    <div key={i} className="flex gap-3">
                       <div className="w-6 h-6 rounded-full flex-shrink-0 flex items-center justify-center text-[10px] font-bold bg-[var(--gold)] text-black">
                          {log.user?.name?.[0] || 'A'}
                       </div>
                       <div className="flex flex-col gap-0.5">
                          <div className="text-[11px] leading-tight">
                             <span className="font-bold">{log.user?.name || 'Automated'}</span> {log.action.replace(/_/g, ' ').toLowerCase()}
                          </div>
                          <span className="text-[9px] text-[var(--text-muted)]">{new Date(log.createdAt).toLocaleTimeString()}</span>
                       </div>
                    </div>
                  ))}
               </div>
            )}
         </div>
      )}
    </div>
  );
};
