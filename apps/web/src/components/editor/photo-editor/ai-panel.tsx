'use client'

/**
 * ai-panel.tsx
 * ─────────────────────────────────────────────────────────────────────────────
 * AI Power Pack panel for DesignOS Photo Studio.
 *
 * Exposes all AI features from ai-power-pack.ts as a polished,
 * dark/gold themed side panel with live progress indicators:
 *
 *   • Background Removal (client-side, MediaPipe or CPU fallback)
 *   • Smart Inpainting  (Replicate proxy — requires REPLICATE_API_TOKEN)
 *   • 4× AI Upscaling  (Real-ESRGAN via Replicate proxy)
 *   • Noise Reduction  (CPU bilateral filter)
 *   • Preset LUT Looks (applies instantly on active layer)
 */

import React, { useState, useRef, useCallback } from 'react';
import {
  Sparkles, Scissors, Layers, ZoomIn, Wind,
  Loader2, CheckCircle2, AlertCircle, ChevronDown, ChevronRight
} from 'lucide-react';
import {
  removeBackground,
  inpaintRegion,
  upscaleImage,
  denoiseImage,
  applyPresetLUT,
  type PresetName,
} from './ai-power-pack';

// ─── Types ───────────────────────────────────────────────────────────────────

interface AIPanelProps {
  /** Canvas element for the active raster layer (from studio engine) */
  getActiveLayerCanvas: () => HTMLCanvasElement | null;
  /** Called when AI produces a new processed canvas to apply as layer result */
  onApplyResult: (canvas: HTMLCanvasElement, label: string) => void;
  /** Canvas for the current selection mask (B&W); null = no selection */
  getMaskCanvas: () => HTMLCanvasElement | null;
}

type TaskState = 'idle' | 'running' | 'done' | 'error';

interface AITask {
  id: string;
  label: string;
  state: TaskState;
  progress: number;
  error?: string;
}

// ─── Preset config ────────────────────────────────────────────────────────────

const PRESET_LOOKS: { id: PresetName; name: string; desc: string; gradient: string }[] = [
  { id: 'golden-hour',       name: 'Golden Hour',     desc: 'Warm amber ambient glow',       gradient: 'from-amber-600/30 to-yellow-500/10' },
  { id: 'high-contrast-bw',  name: 'High Contrast B&W', desc: 'Deep shadows, bold whites',   gradient: 'from-gray-600/30 to-gray-400/10' },
  { id: 'cyberpunk',         name: 'Cyberpunk Neon',  desc: 'Vibrant cyan & magenta glow',    gradient: 'from-cyan-600/30 to-fuchsia-500/10' },
  { id: 'matte-film',        name: 'Matte Film',      desc: 'Low sat, lifted blacks',         gradient: 'from-stone-600/30 to-stone-400/10' },
  { id: 'dynamic-hdr',       name: 'Dynamic HDR',     desc: 'Boost highlight & shadow detail', gradient: 'from-blue-600/30 to-violet-500/10' },
];

// ─── Component ────────────────────────────────────────────────────────────────

export const AIPanel: React.FC<AIPanelProps> = ({
  getActiveLayerCanvas,
  onApplyResult,
  getMaskCanvas,
}) => {
  const [tasks, setTasks] = useState<Record<string, AITask>>({});
  const [inpaintPrompt, setInpaintPrompt] = useState('seamless background fill, photorealistic');
  const [expanded, setExpanded] = useState<Record<string, boolean>>({
    removal: true,
    inpaint: false,
    upscale: false,
    denoise: false,
    presets: true,
  });

  // Track latest task id per action to avoid stale closures
  const taskCountRef = useRef(0);

  // ── Task management helpers ───────────────────────────────────────────────

  const startTask = useCallback((id: string, label: string): string => {
    taskCountRef.current += 1;
    const taskId = `${id}-${taskCountRef.current}`;
    setTasks(prev => ({
      ...prev,
      [id]: { id: taskId, label, state: 'running', progress: 0 }
    }));
    return taskId;
  }, []);

  const updateProgress = useCallback((id: string, progress: number) => {
    setTasks(prev => ({
      ...prev,
      [id]: { ...prev[id], progress }
    }));
  }, []);

  const finishTask = useCallback((id: string, error?: string) => {
    setTasks(prev => ({
      ...prev,
      [id]: { ...prev[id], state: error ? 'error' : 'done', progress: 1, error }
    }));
    // Auto-clear after 4 s
    setTimeout(() => {
      setTasks(prev => {
        const next = { ...prev };
        if (next[id]?.state !== 'running') delete next[id];
        return next;
      });
    }, 4000);
  }, []);

  const getTask = (id: string): AITask | undefined => tasks[id];

  // ── Action handlers ───────────────────────────────────────────────────────

  const handleRemoveBackground = async () => {
    const canvas = getActiveLayerCanvas();
    if (!canvas) return alert('No active raster layer selected.');
    startTask('removal', 'Removing background…');

    try {
      const result = await removeBackground(canvas, {
        onProgress: (p) => updateProgress('removal', p)
      });
      onApplyResult(result.canvas, 'BG Removed');
      finishTask('removal');
    } catch (e: any) {
      finishTask('removal', e.message);
    }
  };

  const handleInpaint = async () => {
    const canvas = getActiveLayerCanvas();
    if (!canvas) return alert('No active raster layer selected.');
    const mask = getMaskCanvas();
    if (!mask) return alert('Draw a selection over the region to inpaint first (Lasso or Marquee tool).');
    startTask('inpaint', 'Inpainting region…');

    try {
      const result = await inpaintRegion(canvas, mask, inpaintPrompt, {
        onProgress: (p) => updateProgress('inpaint', p)
      });
      // Convert data URL result back to canvas
      const img = new Image();
      img.onload = () => {
        const out = document.createElement('canvas');
        out.width = canvas.width;
        out.height = canvas.height;
        out.getContext('2d')!.drawImage(img, 0, 0, out.width, out.height);
        onApplyResult(out, 'AI Inpainted');
        finishTask('inpaint');
      };
      img.onerror = () => finishTask('inpaint', 'Failed to load inpainted image');
      img.src = result.dataUrl;
    } catch (e: any) {
      finishTask('inpaint', e.message);
    }
  };

  const handleUpscale = async () => {
    const canvas = getActiveLayerCanvas();
    if (!canvas) return alert('No active raster layer selected.');
    startTask('upscale', 'Upscaling 4×…');

    try {
      const result = await upscaleImage(canvas, {
        onProgress: (p) => updateProgress('upscale', p)
      });
      const img = new Image();
      img.onload = () => {
        const out = document.createElement('canvas');
        out.width = result.newWidth;
        out.height = result.newHeight;
        out.getContext('2d')!.drawImage(img, 0, 0);
        onApplyResult(out, `Upscaled 4× (${result.newWidth}×${result.newHeight})`);
        finishTask('upscale');
      };
      img.onerror = () => finishTask('upscale', 'Failed to load upscaled image');
      img.src = result.dataUrl;
    } catch (e: any) {
      finishTask('upscale', e.message);
    }
  };

  const handleDenoise = async () => {
    const canvas = getActiveLayerCanvas();
    if (!canvas) return alert('No active raster layer selected.');
    startTask('denoise', 'Reducing noise…');

    try {
      // Clone canvas so we don't mutate original before applying
      const cloned = document.createElement('canvas');
      cloned.width = canvas.width;
      cloned.height = canvas.height;
      cloned.getContext('2d')!.drawImage(canvas, 0, 0);

      const result = denoiseImage(cloned, {
        onProgress: (p) => updateProgress('denoise', p)
      });
      onApplyResult(result, 'AI Denoised');
      finishTask('denoise');
    } catch (e: any) {
      finishTask('denoise', e.message);
    }
  };

  const handleApplyPreset = async (preset: PresetName, name: string) => {
    const canvas = getActiveLayerCanvas();
    if (!canvas) return alert('No active raster layer selected.');
    const taskKey = `preset-${preset}`;
    startTask(taskKey, `Applying ${name}…`);

    try {
      const cloned = document.createElement('canvas');
      cloned.width = canvas.width;
      cloned.height = canvas.height;
      cloned.getContext('2d')!.drawImage(canvas, 0, 0);
      const result = applyPresetLUT(cloned, preset);
      onApplyResult(result, `Look: ${name}`);
      finishTask(taskKey);
    } catch (e: any) {
      finishTask(taskKey, e.message);
    }
  };

  // ── Section toggle helper ─────────────────────────────────────────────────

  const toggle = (key: string) =>
    setExpanded(prev => ({ ...prev, [key]: !prev[key] }));

  // ── Render helpers ────────────────────────────────────────────────────────

  const TaskIndicator = ({ taskKey }: { taskKey: string }) => {
    const task = getTask(taskKey);
    if (!task) return null;
    return (
      <div className="mt-2 flex flex-col gap-1">
        <div className="flex items-center gap-2 text-[10px]">
          {task.state === 'running' && <Loader2 className="w-3 h-3 animate-spin text-[var(--gold)]" />}
          {task.state === 'done' && <CheckCircle2 className="w-3 h-3 text-emerald-400" />}
          {task.state === 'error' && <AlertCircle className="w-3 h-3 text-red-400" />}
          <span className={
            task.state === 'error' ? 'text-red-400' :
            task.state === 'done' ? 'text-emerald-400' : 'text-gray-400'
          }>
            {task.state === 'error' ? task.error : task.label}
          </span>
          {task.state === 'running' && (
            <span className="ml-auto font-mono text-gray-500">
              {Math.round(task.progress * 100)}%
            </span>
          )}
        </div>
        {task.state === 'running' && (
          <div className="h-[2px] bg-white/5 rounded-full overflow-hidden">
            <div
              className="h-full bg-[var(--gold)] rounded-full transition-all duration-300"
              style={{ width: `${task.progress * 100}%` }}
            />
          </div>
        )}
      </div>
    );
  };

  const SectionHeader = ({
    icon: Icon, label, sectionKey, badge
  }: { icon: any; label: string; sectionKey: string; badge?: string }) => (
    <button
      onClick={() => toggle(sectionKey)}
      className="w-full flex items-center justify-between py-2 px-1 group"
    >
      <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-wider text-gray-400 group-hover:text-white transition-colors">
        <Icon className="w-3.5 h-3.5 text-[var(--gold)]" />
        {label}
        {badge && (
          <span className="px-1.5 py-0.5 bg-[var(--gold)]/20 text-[var(--gold)] rounded text-[8px] font-bold">
            {badge}
          </span>
        )}
      </div>
      {expanded[sectionKey]
        ? <ChevronDown className="w-3.5 h-3.5 text-gray-600" />
        : <ChevronRight className="w-3.5 h-3.5 text-gray-600" />}
    </button>
  );

  const AIButton = ({
    onClick, label, taskKey, disabled
  }: { onClick: () => void; label: string; taskKey: string; disabled?: boolean }) => {
    const task = getTask(taskKey);
    const isRunning = task?.state === 'running';

    return (
      <button
        onClick={onClick}
        disabled={isRunning || disabled}
        className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg border border-[var(--gold)]/20 bg-[var(--gold)]/5 hover:bg-[var(--gold)]/10 hover:border-[var(--gold)]/40 text-[var(--gold)] text-[10px] font-bold uppercase tracking-wider transition-all disabled:opacity-40 disabled:pointer-events-none"
      >
        {isRunning ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
        ) : (
          <Sparkles className="w-3.5 h-3.5" />
        )}
        {isRunning ? 'Processing…' : label}
      </button>
    );
  };

  // ─── Main render ──────────────────────────────────────────────────────────

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-[#0a0a0a] border-l border-white/5 w-[280px]">
      {/* Panel header */}
      <div className="h-10 border-b border-white/5 flex items-center px-4 gap-1.5 text-xs font-black uppercase tracking-widest text-[var(--gold)] flex-shrink-0">
        <Sparkles className="w-4 h-4" />
        AI Power Pack
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-3 flex flex-col gap-1 text-white">

        {/* ── Background Removal ─────────────────────────────────────────── */}
        <div className="border-b border-white/5 pb-3">
          <SectionHeader icon={Scissors} label="Background Removal" sectionKey="removal" badge="LOCAL" />
          {expanded.removal && (
            <div className="mt-1 flex flex-col gap-2">
              <p className="text-[9px] text-gray-500 leading-relaxed">
                Runs entirely in-browser using MediaPipe Selfie Segmentation.
                No data leaves your device.
              </p>
              <AIButton onClick={handleRemoveBackground} label="Remove Background" taskKey="removal" />
              <TaskIndicator taskKey="removal" />
            </div>
          )}
        </div>

        {/* ── Smart Inpainting ───────────────────────────────────────────── */}
        <div className="border-b border-white/5 pb-3">
          <SectionHeader icon={Layers} label="Smart Inpainting" sectionKey="inpaint" badge="CLOUD" />
          {expanded.inpaint && (
            <div className="mt-1 flex flex-col gap-2">
              <p className="text-[9px] text-gray-500 leading-relaxed">
                Select a region with Lasso/Marquee, then describe what to fill.
                Uses Stable Diffusion Inpainting via Replicate.
              </p>
              <div className="flex flex-col gap-1">
                <label className="text-[9px] text-gray-500 uppercase font-bold tracking-wider">Fill prompt</label>
                <textarea
                  value={inpaintPrompt}
                  onChange={(e) => setInpaintPrompt(e.target.value)}
                  rows={2}
                  placeholder="Describe what to paint in the masked area…"
                  className="w-full bg-black/40 border border-white/8 rounded-lg px-3 py-2 text-[10px] text-white resize-none outline-none focus:border-[var(--gold)]/30 placeholder-gray-600 leading-relaxed"
                />
              </div>
              <AIButton onClick={handleInpaint} label="Inpaint Selection" taskKey="inpaint" />
              <TaskIndicator taskKey="inpaint" />
            </div>
          )}
        </div>

        {/* ── AI Upscaling ───────────────────────────────────────────────── */}
        <div className="border-b border-white/5 pb-3">
          <SectionHeader icon={ZoomIn} label="4× AI Upscaling" sectionKey="upscale" badge="CLOUD" />
          {expanded.upscale && (
            <div className="mt-1 flex flex-col gap-2">
              <p className="text-[9px] text-gray-500 leading-relaxed">
                Quadruple the resolution using Real-ESRGAN. A new upscaled layer
                will be added above the current one.
              </p>
              <AIButton onClick={handleUpscale} label="Upscale 4×" taskKey="upscale" />
              <TaskIndicator taskKey="upscale" />
            </div>
          )}
        </div>

        {/* ── Noise Reduction ────────────────────────────────────────────── */}
        <div className="border-b border-white/5 pb-3">
          <SectionHeader icon={Wind} label="Noise Reduction" sectionKey="denoise" badge="LOCAL" />
          {expanded.denoise && (
            <div className="mt-1 flex flex-col gap-2">
              <p className="text-[9px] text-gray-500 leading-relaxed">
                CPU bilateral filter — preserves edges while smoothing noise.
                Best on images ≤ 4 MP for instant results.
              </p>
              <AIButton onClick={handleDenoise} label="Reduce Noise" taskKey="denoise" />
              <TaskIndicator taskKey="denoise" />
            </div>
          )}
        </div>

        {/* ── Preset Looks ───────────────────────────────────────────────── */}
        <div className="pb-3">
          <SectionHeader icon={Sparkles} label="Preset Looks" sectionKey="presets" />
          {expanded.presets && (
            <div className="mt-1 grid grid-cols-1 gap-2">
              {PRESET_LOOKS.map((preset) => {
                const taskKey = `preset-${preset.id}`;
                const task = getTask(taskKey);
                return (
                  <button
                    key={preset.id}
                    onClick={() => handleApplyPreset(preset.id, preset.name)}
                    disabled={task?.state === 'running'}
                    className={`relative overflow-hidden text-left p-3 rounded-lg border transition-all group disabled:opacity-40 disabled:pointer-events-none
                      bg-gradient-to-br ${preset.gradient} border-white/5 hover:border-[var(--gold)]/25`}
                  >
                    <div className="text-[11px] font-bold text-white group-hover:text-[var(--gold)] transition-colors">
                      {preset.name}
                    </div>
                    <div className="text-[9px] text-gray-500 mt-0.5">
                      {preset.desc}
                    </div>
                    {task?.state === 'running' && (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/50 backdrop-blur-sm">
                        <Loader2 className="w-4 h-4 animate-spin text-[var(--gold)]" />
                      </div>
                    )}
                    {task?.state === 'done' && (
                      <div className="absolute top-2 right-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Disclaimer */}
        <div className="pt-2 pb-4">
          <p className="text-[8px] text-gray-600 leading-relaxed text-center">
            CLOUD features require a <span className="text-[var(--gold)]">REPLICATE_API_TOKEN</span> env variable.
            LOCAL features run entirely in-browser with no external calls.
          </p>
        </div>
      </div>
    </div>
  );
};
