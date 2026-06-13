'use client'

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { uploadThumbnail, CanvasStateJSON, SerializedLayer } from '@/lib/photo-studio/supabase-client';
import { useSupabaseSync } from '@/lib/photo-studio/supabase-sync';
import { AdjustmentType, AdjustmentParams } from './adjustment-shaders';
import { ToolPalette } from './tool-palette';
import { ToolOptionsBar } from './tool-options-bar';
import { StudioCanvasEngine } from './studio-canvas-engine';
import { LayersListPanel } from './layers-list-panel';
import { AdjustmentsPresetsPanel } from './adjustments-presets-panel';
import { HistoryPanel } from './history-panel';
import { AIPanel } from './ai-panel';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import {
  ArrowLeft, Download, Undo, Redo,
  Layers, Sliders, Clock, ChevronRight, Eye,
  Sparkles, Wifi, WifiOff, CheckCircle2, Loader2
} from 'lucide-react';

interface PhotoEditorProps {
  projectId: string;
  initialState: CanvasStateJSON | null;
}

export const PhotoEditor: React.FC<PhotoEditorProps> = ({ projectId, initialState }) => {
  const router = useRouter();
  const restoringHistoryRef = useRef(false);
  const lastHistoryHashRef = useRef('');

  // ── Tool State ──────────────────────────────────────────────────────────
  const [selectedTool, setSelectedTool] = useState<string>('select');
  const [toolOptions, setToolOptions] = useState<any>({
    brushSize: 40,
    brushOpacity: 100,
    brushFlow: 100,
    brushHardness: 80,
    wandTolerance: 32,
    wandContiguous: true,
  });

  // ── Layer State ─────────────────────────────────────────────────────────
  const [layers, setLayers] = useState<SerializedLayer[]>(
    initialState?.layers?.length
      ? initialState.layers
      : [{
          id: 'layer-bg',
          name: 'Background Layer',
          type: 'raster',
          visible: true,
          locked: false,
          opacity: 100,
          blendMode: 'normal',
        }]
  );
  const [selectedLayerId, setSelectedLayerId] = useState<string | null>(
    initialState?.activeLayerId || 'layer-bg'
  );

  // ── History Stack ───────────────────────────────────────────────────────
  const [historySteps, setHistorySteps] = useState<any[]>([
    { id: 'step-init', label: 'Open Document', time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }
  ]);
  const [historyIndex, setHistoryIndex] = useState<number>(0);
  const [historySnapshots, setHistorySnapshots] = useState<CanvasStateJSON[]>([
    initialState ? initialState : {
      version: '1.0',
      documentSize: { width: 1920, height: 1080, dpi: 72 },
      layers: [],
      activeLayerId: null,
    }
  ]);
  useEffect(() => {
    if (historySnapshots[0]) {
      lastHistoryHashRef.current = JSON.stringify(historySnapshots[0]);
    }
  }, []);

  // ── Layout State ────────────────────────────────────────────────────────
  const [rightPanelTab, setRightPanelTab] = useState<'layers' | 'adjustments' | 'history' | 'ai'>('layers');
  const [rightPanelCollapsed, setRightPanelCollapsed] = useState<boolean>(false);

  // ── Workspace Sizing ────────────────────────────────────────────────────
  const workspaceRef = useRef<HTMLDivElement>(null);
  const [workspaceSize, setWorkspaceSize] = useState({ width: 800, height: 600 });
  const canvasEngineRef = useRef<any>(null);

  const docWidth  = initialState?.documentSize?.width  || 1920;
  const docHeight = initialState?.documentSize?.height || 1080;
  const buildStateFrom = useCallback((nextLayers: SerializedLayer[], nextActiveLayerId: string | null): CanvasStateJSON => ({
    version: '1.0',
    documentSize: { width: docWidth, height: docHeight, dpi: 72 },
    layers: nextLayers,
    activeLayerId: nextActiveLayerId,
  }), [docHeight, docWidth]);

  // ── Supabase Auto-save ──────────────────────────────────────────────────
  const { push: pushSync, flush: flushSync, syncStatus } = useSupabaseSync({
    projectId,
    debounceMs: 2000,
    onSaveEnd: (status, err) => {
      if (status === 'error') {
        toast.error(`Auto-save failed: ${err?.message || 'Unknown error'}`);
      }
    },
  });

  // Trigger auto-save whenever layers or selection change
  useEffect(() => {
    const serializedState = canvasEngineRef.current?.getStateSerialized?.();
    const state: CanvasStateJSON = serializedState || {
      version: '1.0',
      documentSize: { width: docWidth, height: docHeight, dpi: 72 },
      layers,
      activeLayerId: selectedLayerId,
    };
    pushSync(state);
  }, [layers, selectedLayerId]);

  // ── Canvas Resize Observer ──────────────────────────────────────────────
  const updateWorkspaceSize = useCallback(() => {
    if (workspaceRef.current) {
      setWorkspaceSize({
        width:  workspaceRef.current.clientWidth,
        height: workspaceRef.current.clientHeight,
      });
    }
  }, []);

  useEffect(() => {
    updateWorkspaceSize();
    const observer = new ResizeObserver(updateWorkspaceSize);
    if (workspaceRef.current) observer.observe(workspaceRef.current);
    window.addEventListener('resize', updateWorkspaceSize);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', updateWorkspaceSize);
    };
  }, [updateWorkspaceSize]);

  // ── Keyboard Shortcuts Bus ──────────────────────────────────────────────
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const key = e.key.toLowerCase();

      if (!e.ctrlKey && !e.metaKey) {
        const toolMap: Record<string, string> = {
          v: 'select', m: 'marquee', l: 'lasso', w: 'wand',
          p: 'pen', b: 'brush', e: 'eraser', s: 'clone',
          g: 'bucket', o: 'dodge', t: 'text', h: 'hand', z: 'zoom',
        };
        if (toolMap[key]) handleToolChange(toolMap[key]);
      }

      if ((e.ctrlKey || e.metaKey) && key === 'z') {
        e.preventDefault();
        e.shiftKey ? handleRedo() : handleUndo();
      }
      if ((e.ctrlKey || e.metaKey) && key === 'y') {
        e.preventDefault();
        handleRedo();
      }
      if ((e.ctrlKey || e.metaKey) && key === 's') {
        e.preventDefault();
        // Force immediate flush of debounced save
        flushSync().then(() => toast.success('Saved to cloud.'));
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [historyIndex, historySteps]);

  // ── Tool Handlers ───────────────────────────────────────────────────────
  const handleToolOptionsChange = (newOpts: any) => {
    if (newOpts.penAction) {
      if (newOpts.penAction === 'selection') {
        canvasEngineRef.current?.commitPenToSelection();
      } else if (newOpts.penAction === 'stroke') {
        canvasEngineRef.current?.strokePenPath();
      } else if (newOpts.penAction === 'fill') {
        canvasEngineRef.current?.fillPenPath();
      } else if (newOpts.penAction === 'reset') {
        canvasEngineRef.current?.resetPenPath();
      }
      return;
    }

    setToolOptions((prev: any) => ({ ...prev, ...newOpts }));
  };

  useEffect(() => {
    canvasEngineRef.current?.setToolOptions(toolOptions);
  }, [toolOptions]);

  const handleToolChange = (toolId: string) => {
    setSelectedTool(toolId);
    canvasEngineRef.current?.setActiveTool(toolId);
  };

  // ── Layer Handlers ──────────────────────────────────────────────────────
  const addHistoryStep = useCallback((label: string, snapshot?: CanvasStateJSON) => {
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const newStep = { id: `step-${Date.now()}`, label, time };
    const nextSnapshot = snapshot || canvasEngineRef.current?.getStateSerialized?.() || buildStateFrom(layers, selectedLayerId);
    lastHistoryHashRef.current = JSON.stringify(nextSnapshot);

    setHistorySteps(prev => {
      const clean = prev.slice(0, historyIndex + 1);
      return [...clean, newStep];
    });
    setHistorySnapshots(prev => {
      const clean = prev.slice(0, historyIndex + 1);
      return [...clean, nextSnapshot];
    });
    setHistoryIndex(prev => prev + 1);
  }, [buildStateFrom, historyIndex, layers, selectedLayerId]);

  const handleAddLayer = (type: 'raster' | 'vector' | 'adjustment') => {
    const layerId = `layer-${Date.now()}`;
    const newLayer: SerializedLayer = {
      id: layerId,
      name: `${type.charAt(0).toUpperCase() + type.slice(1)} Layer ${layers.length + 1}`,
      type,
      visible: true,
      locked: false,
      opacity: 100,
      blendMode: 'normal',
    };
    const nextLayers = [newLayer, ...layers];
    setLayers(nextLayers);
    setSelectedLayerId(layerId);
    addHistoryStep(`Add ${type} layer`, buildStateFrom(nextLayers, layerId));
  };

  /** Create a new adjustment layer with the correct type and default params */
  const handleAddAdjustmentLayer = (adjType: AdjustmentType) => {
    const typeLabels: Record<AdjustmentType, string> = {
      'exposure': 'Exposure',
      'levels': 'Levels',
      'curves': 'Curves',
      'hue-saturation': 'Hue/Saturation',
      'color-balance': 'Color Balance',
      'vibrance': 'Vibrance',
      'vignette': 'Vignette',
      'black-white': 'Black & White',
      'highlights-shadows': 'Highlights/Shadows',
      'clarity': 'Clarity',
      'dehaze': 'Dehaze',
      'channel-mixer': 'Channel Mixer',
      'photo-filter': 'Photo Filter',
    };

    const defaultParams: Record<AdjustmentType, AdjustmentParams> = {
      'exposure':           { exposure: 0, contrast: 0, saturation: 0 },
      'levels':             { blackPoint: 0, whitePoint: 255, midtones: 1.0, outputBlack: 0, outputWhite: 255 },
      'curves':             { curvesRGB: [{ x: 0, y: 0 }, { x: 255, y: 255 }] },
      'hue-saturation':     { hueShift: 0, hslSaturation: 0, lightness: 0 },
      'color-balance':      { colorBalance: { shadows: [0,0,0], midtones: [0,0,0], highlights: [0,0,0] } },
      'vibrance':           { vibranceAmount: 0 },
      'vignette':           { vignetteAmount: 0, vignetteRadius: 50, vignetteSoftness: 50 },
      'black-white':        { bwRedWeight: 40, bwGreenWeight: 40, bwBlueWeight: 20, bwCyanWeight: 60, bwMagentaWeight: 80, bwYellowWeight: 60 },
      'highlights-shadows': { highlightsAmount: 0, shadowsAmount: 0 },
      'clarity':            { clarityAmount: 0 },
      'dehaze':             { dehazeAmount: 0 },
      'channel-mixer':      { channelMixer: { redOut: [100,0,0], greenOut: [0,100,0], blueOut: [0,0,100] } },
      'photo-filter':       { photoFilterColor: [255, 180, 80], photoFilterDensity: 25 },
    };

    const layerId = `layer-adj-${Date.now()}`;
    const newLayer: SerializedLayer = {
      id: layerId,
      name: `${typeLabels[adjType]} Adjustment`,
      type: 'adjustment',
      visible: true,
      locked: false,
      opacity: 100,
      blendMode: 'normal',
      adjustmentType: adjType,
      adjustmentParams: defaultParams[adjType],
    };

    const nextLayers = [newLayer, ...layers];
    setLayers(nextLayers);
    setSelectedLayerId(layerId);
    setRightPanelTab('adjustments');
    addHistoryStep(`Add ${typeLabels[adjType]} adjustment`, buildStateFrom(nextLayers, layerId));
    toast.success(`Added ${typeLabels[adjType]} adjustment layer`);
  };

  /** Apply a preset by creating an exposure adjustment layer with preset params */
  const handleApplyPreset = (presetParams: AdjustmentParams) => {
    const layerId = `layer-preset-${Date.now()}`;
    const newLayer: SerializedLayer = {
      id: layerId,
      name: 'Preset Effect',
      type: 'adjustment',
      visible: true,
      locked: false,
      opacity: 100,
      blendMode: 'normal',
      adjustmentType: 'exposure',
      adjustmentParams: presetParams,
    };
    const nextLayers = [newLayer, ...layers];
    setLayers(nextLayers);
    setSelectedLayerId(layerId);
    setRightPanelTab('adjustments');
    addHistoryStep('Apply preset effect', buildStateFrom(nextLayers, layerId));
    toast.success('Applied preset effect');
  };

  const handleToggleVisibility = (id: string) =>
    setLayers(prev => prev.map(l => l.id === id ? { ...l, visible: !l.visible } : l));

  const handleToggleLock = (id: string) =>
    setLayers(prev => prev.map(l => l.id === id ? { ...l, locked: !l.locked } : l));

  const handleDeleteLayer = (id: string) => {
    const nextLayers = layers.filter(l => l.id !== id);
    const nextSelected = selectedLayerId === id ? (nextLayers[0]?.id || null) : selectedLayerId;
    setLayers(nextLayers);
    if (selectedLayerId === id) setSelectedLayerId(nextSelected);
    addHistoryStep('Delete layer', buildStateFrom(nextLayers, nextSelected));
  };

  const handleReorderLayer = (activeId: string, overId: string) => {
    if (activeId === overId) return;
    const activeIndex = layers.findIndex(l => l.id === activeId);
    const overIndex = layers.findIndex(l => l.id === overId);
    if (activeIndex === -1 || overIndex === -1) return;
    const nextLayers = [...layers];
    const [moved] = nextLayers.splice(activeIndex, 1);
    nextLayers.splice(overIndex, 0, moved);
    setLayers(nextLayers);
    addHistoryStep('Reorder layer', buildStateFrom(nextLayers, selectedLayerId));
  };

  const handleSetOpacity = (id: string, opacity: number) =>
    setLayers(prev => prev.map(l => l.id === id ? { ...l, opacity } : l));

  const handleSetBlendMode = (id: string, blendMode: string) =>
    setLayers(prev => prev.map(l => l.id === id ? { ...l, blendMode } : l));

  const handleParamsChange = (newParams: Partial<AdjustmentParams>) =>
    setLayers(prev => prev.map(l =>
      l.id === selectedLayerId
        ? { ...l, adjustmentParams: { ...l.adjustmentParams, ...newParams } }
        : l
    ));

  // ── History Handlers ────────────────────────────────────────────────────
  const handleJumpToHistory = (index: number) => {
    const snapshot = historySnapshots[index];
    if (!snapshot) return;
    restoringHistoryRef.current = true;
    canvasEngineRef.current?.loadStateFromJSON?.(snapshot);
    setLayers(snapshot.layers || []);
    setSelectedLayerId(snapshot.activeLayerId || null);
    pushSync(snapshot);
    setHistoryIndex(index);
    toast.info(`Restored: ${historySteps[index]?.label}`);
    setTimeout(() => {
      restoringHistoryRef.current = false;
    }, 0);
  };

  const handleUndo = useCallback(() => {
    if (historyIndex > 0) handleJumpToHistory(historyIndex - 1);
  }, [historyIndex]);

  const handleRedo = useCallback(() => {
    if (historyIndex < historySteps.length - 1) handleJumpToHistory(historyIndex + 1);
  }, [historyIndex, historySteps.length]);

  // ── Export ──────────────────────────────────────────────────────────────
  const handleExport = async (format: 'png' | 'jpeg') => {
    const toastId = toast.loading(`Exporting ${format.toUpperCase()}…`);
    try {
      const blob = await canvasEngineRef.current?.exportToBlob?.(format, 0.95);
      if (!blob || !(blob instanceof Blob) || blob.size === 0) throw new Error('Canvas export failed.');

      // Upload thumbnail to Supabase as a side effect
      uploadThumbnail(projectId, blob).catch(() => {});

      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `designos-export.${format}`;
      a.click();
      URL.revokeObjectURL(url);
      toast.dismiss(toastId);
      toast.success('Export complete.');
    } catch (err: any) {
      toast.dismiss(toastId);
      toast.error(`Export failed: ${err.message}`);
    }
  };

  // ── AI Panel bridge callbacks ───────────────────────────────────────────
  const getActiveLayerCanvas = useCallback((): HTMLCanvasElement | null => {
    return canvasEngineRef.current?.getActiveLayerCanvas?.() || null;
  }, []);

  const getMaskCanvas = useCallback((): HTMLCanvasElement | null => {
    return canvasEngineRef.current?.getMaskCanvas?.() || null;
  }, []);

  const handleAIApplyResult = useCallback((canvas: HTMLCanvasElement, label: string) => {
    // Add a new raster layer from the AI result
    const layerId = `layer-ai-${Date.now()}`;
    const dataUrl = canvas.toDataURL('image/png');
    const newLayer: SerializedLayer = {
      id: layerId,
      name: label,
      type: 'raster',
      visible: true,
      locked: false,
      opacity: 100,
      blendMode: 'normal',
      imageDataUrl: dataUrl,
    };
    setLayers(prev => [newLayer, ...prev]);
    setSelectedLayerId(layerId);
    addHistoryStep(`AI: ${label}`);
    toast.success(`Applied: ${label}`);
  }, [addHistoryStep]);

  // ── Sync Status indicator ───────────────────────────────────────────────
  const SyncIndicator = () => {
    if (syncStatus === 'idle') return null;
    return (
      <div className="flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-wider">
        {syncStatus === 'pending' && <Loader2 className="w-3 h-3 animate-spin text-gray-500" />}
        {syncStatus === 'saving'  && <Loader2 className="w-3 h-3 animate-spin text-[var(--gold)]" />}
        {syncStatus === 'saved'   && <CheckCircle2 className="w-3 h-3 text-emerald-400" />}
        {syncStatus === 'error'   && <WifiOff className="w-3 h-3 text-red-400" />}
        <span className={
          syncStatus === 'error'  ? 'text-red-400' :
          syncStatus === 'saved'  ? 'text-emerald-400' :
          syncStatus === 'saving' ? 'text-[var(--gold)]' : 'text-gray-600'
        }>
          {syncStatus === 'pending' ? 'Pending save…' :
           syncStatus === 'saving'  ? 'Saving…' :
           syncStatus === 'saved'   ? 'Saved' : 'Save failed'}
        </span>
      </div>
    );
  };

  const activeAdjustmentLayer = layers.find(l => l.id === selectedLayerId && l.type === 'adjustment') as
    { id: string; name: string; adjustmentType?: string; adjustmentParams?: AdjustmentParams } | undefined;

  // ─── Render ──────────────────────────────────────────────────────────────
  return (
    <div className="h-screen bg-[#050505] text-white flex flex-col overflow-hidden relative">

      {/* ── Editor Header Bar ──────────────────────────────────────────── */}
      <header className="h-14 border-b border-white/5 bg-black/40 backdrop-blur-xl flex items-center justify-between px-6 z-30 flex-shrink-0">
        <div className="flex items-center gap-4">
          <button
            onClick={() => router.push('/photo-studio')}
            className="p-2 hover:bg-white/5 rounded-lg text-gray-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="flex items-center gap-3">
            <div className="w-7 h-7 bg-[var(--gold)] rounded-lg flex items-center justify-center">
              <Eye className="w-4 h-4 text-black" />
            </div>
            <span className="font-bold text-xs uppercase tracking-widest text-white">
              DesignOS Photo Studio
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <SyncIndicator />

          <div className="w-px h-4 bg-white/10" />

          <Button
            variant="ghost" size="sm"
            onClick={handleUndo}
            disabled={historyIndex <= 0}
            className="text-gray-400 hover:text-white disabled:opacity-20 text-[10px] uppercase font-bold h-8"
          >
            <Undo className="w-3.5 h-3.5 mr-1" /> Undo
          </Button>
          <Button
            variant="ghost" size="sm"
            onClick={handleRedo}
            disabled={historyIndex >= historySteps.length - 1}
            className="text-gray-400 hover:text-white disabled:opacity-20 text-[10px] uppercase font-bold h-8"
          >
            <Redo className="w-3.5 h-3.5 mr-1" /> Redo
          </Button>

          <div className="w-px h-4 bg-white/10" />

          <div className="flex items-center bg-black/60 rounded-lg p-0.5 border border-white/5">
            <Button
              onClick={() => handleExport('png')}
              variant="ghost"
              className="h-7 px-2.5 text-[9px] font-bold text-gray-400 hover:text-white uppercase"
            >
              <Download className="w-3 h-3 mr-1" /> PNG
            </Button>
            <Button
              onClick={() => handleExport('jpeg')}
              variant="ghost"
              className="h-7 px-2.5 text-[9px] font-bold text-gray-400 hover:text-white uppercase"
            >
              <Download className="w-3 h-3 mr-1" /> JPEG
            </Button>
          </div>
        </div>
      </header>

      {/* ── Tool Options Context Bar ───────────────────────────────────── */}
      <ToolOptionsBar
        activeTool={selectedTool}
        toolOptions={toolOptions}
        onOptionsChange={handleToolOptionsChange}
      />

      {/* ── Main Workspace ─────────────────────────────────────────────── */}
      <div className="flex-1 flex overflow-hidden">

        {/* Left Toolbar */}
        <ToolPalette
          selectedTool={selectedTool}
          onSelectTool={handleToolChange}
        />

        {/* Canvas Area */}
        <div
          ref={workspaceRef}
          className="flex-1 relative bg-[#050505] flex items-center justify-center overflow-hidden"
          style={{
            backgroundImage: `
              linear-gradient(to right, rgba(255,255,255,0.025) 1px, transparent 1px),
              linear-gradient(to bottom, rgba(255,255,255,0.025) 1px, transparent 1px)
            `,
            backgroundSize: '32px 32px',
          }}
        >
          <StudioCanvasEngine
            ref={canvasEngineRef}
            width={workspaceSize.width}
            height={workspaceSize.height}
            canvasWidth={docWidth}
            canvasHeight={docHeight}
            initialState={initialState}
            onStateChange={(state) => {
              if (state.layers) setLayers(state.layers);
              if (state.activeLayerId !== undefined) setSelectedLayerId(state.activeLayerId);
              pushSync(state);
              if (!restoringHistoryRef.current) {
                const nextHash = JSON.stringify(state);
                if (nextHash !== lastHistoryHashRef.current) {
                  addHistoryStep('Canvas Edit', state);
                }
              }
            }}
          />
        </div>

        {/* ── Right Panel Dock ──────────────────────────────────────────── */}
        <div className="flex z-20 relative flex-shrink-0">
          {!rightPanelCollapsed ? (
            <div className="flex bg-[#0a0a0a] border-l border-white/5 h-full overflow-hidden">

              {/* Icon tab strip */}
              <div className="w-[44px] bg-[#0c0c0c] border-r border-white/5 flex flex-col items-center py-4 gap-2">
                {([
                  { id: 'layers',      Icon: Layers,   title: 'Layers' },
                  { id: 'adjustments', Icon: Sliders,  title: 'Adjustments' },
                  { id: 'history',     Icon: Clock,    title: 'History' },
                  { id: 'ai',          Icon: Sparkles, title: 'AI Pack' },
                ] as const).map(({ id, Icon, title }) => (
                  <button
                    key={id}
                    onClick={() => setRightPanelTab(id)}
                    title={title}
                    className={`p-2 rounded-lg transition-colors ${
                      rightPanelTab === id
                        ? 'text-[var(--gold)] bg-white/5'
                        : 'text-gray-500 hover:text-gray-300'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </button>
                ))}

                <div className="mt-auto">
                  <button
                    onClick={() => setRightPanelCollapsed(true)}
                    className="p-2 rounded-lg text-gray-600 hover:text-white"
                    title="Collapse panel"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Active panel content */}
              <div className="flex-1 flex flex-col overflow-hidden">
                {rightPanelTab === 'layers' && (
                  <LayersListPanel
                    layers={layers}
                    selectedId={selectedLayerId}
                    onSelect={setSelectedLayerId}
                    onToggleVisibility={handleToggleVisibility}
                    onToggleLock={handleToggleLock}
                    onDelete={handleDeleteLayer}
                    onAddLayer={handleAddLayer}
                    onSetOpacity={handleSetOpacity}
                    onSetBlendMode={handleSetBlendMode}
                    onReorderLayer={handleReorderLayer}
                  />
                )}
                {rightPanelTab === 'adjustments' && (
                  <AdjustmentsPresetsPanel
                    activeAdjustmentLayer={activeAdjustmentLayer}
                    onParamsChange={handleParamsChange}
                    onAddAdjustmentLayer={handleAddAdjustmentLayer}
                    onApplyPreset={handleApplyPreset}
                  />
                )}
                {rightPanelTab === 'history' && (
                  <HistoryPanel
                    steps={historySteps}
                    currentIndex={historyIndex}
                    onJumpTo={handleJumpToHistory}
                    onUndo={handleUndo}
                    onRedo={handleRedo}
                  />
                )}
                {rightPanelTab === 'ai' && (
                  <AIPanel
                    getActiveLayerCanvas={getActiveLayerCanvas}
                    onApplyResult={handleAIApplyResult}
                    getMaskCanvas={getMaskCanvas}
                  />
                )}
              </div>
            </div>
          ) : (
            <button
              onClick={() => setRightPanelCollapsed(false)}
              className="absolute top-4 right-4 z-40 p-2 bg-black/80 border border-white/5 rounded-lg text-gray-400 hover:text-white shadow-xl hover:border-[var(--gold)]/30 transition-all"
              title="Expand panels"
            >
              <Layers className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
