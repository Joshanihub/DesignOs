'use client'

/**
 * Adjustments & Presets Panel
 * ─────────────────────────────────────────────────────────────────────────────
 * Professional-grade adjustment controls for non-destructive photo editing.
 *
 * Features:
 *   • Interactive Curves canvas editor with draggable spline control points
 *   • Levels 3-handle slider (black point, gamma/midtones, white point)
 *   • Full slider controls for all 13 adjustment types
 *   • Preset effects with one-click application
 *   • Per-channel curves switching (RGB / R / G / B)
 *   • Visual histogram display (placeholder for future)
 */

import React, { useState, useRef, useCallback, useEffect } from 'react';
import {
  Sliders, Sun, Contrast, Palette, Droplets, Eclipse,
  SunMedium, CloudFog, Columns3, Filter, CircleDot,
  Sparkles, RotateCcw, ChevronDown, ChevronUp
} from 'lucide-react';
import {
  AdjustmentParams,
  AdjustmentType,
  CurvePoint,
  ADJUSTMENT_PRESETS,
  calculateSplineLUT
} from './adjustment-shaders';

// ─── Types ────────────────────────────────────────────────────────────────────

interface AdjustmentsPanelProps {
  activeAdjustmentLayer: {
    id: string;
    name: string;
    adjustmentType?: string;
    adjustmentParams?: AdjustmentParams;
  } | null | undefined;
  onParamsChange: (params: Partial<AdjustmentParams>) => void;
  onAddAdjustmentLayer: (type: AdjustmentType) => void;
  onApplyPreset: (params: AdjustmentParams) => void;
}

// ─── Adjustment Type Definitions ──────────────────────────────────────────────

const ADJUSTMENT_TYPES: {
  id: AdjustmentType;
  label: string;
  icon: React.FC<{ className?: string }>;
  description: string;
}[] = [
  { id: 'exposure',            label: 'Exposure',            icon: Sun,         description: 'Exposure, Contrast, Saturation' },
  { id: 'levels',              label: 'Levels',              icon: Sliders,     description: 'Input/Output range & gamma' },
  { id: 'curves',              label: 'Curves',              icon: Contrast,    description: 'Per-channel spline tone mapping' },
  { id: 'hue-saturation',      label: 'Hue / Saturation',    icon: Palette,     description: 'HSL color space manipulation' },
  { id: 'vibrance',            label: 'Vibrance',            icon: Droplets,    description: 'Intelligent saturation boost' },
  { id: 'color-balance',       label: 'Color Balance',       icon: Eclipse,     description: 'Shadow/Mid/Highlight tinting' },
  { id: 'highlights-shadows',  label: 'Highlights / Shadows', icon: SunMedium,  description: 'Tone recovery & emphasis' },
  { id: 'clarity',             label: 'Clarity',             icon: CircleDot,   description: 'Midtone local contrast' },
  { id: 'dehaze',              label: 'Dehaze',              icon: CloudFog,    description: 'Atmospheric haze removal' },
  { id: 'channel-mixer',       label: 'Channel Mixer',       icon: Columns3,    description: 'RGB channel redistribution' },
  { id: 'photo-filter',        label: 'Photo Filter',        icon: Filter,      description: 'Warm/cool tint overlay' },
  { id: 'black-white',         label: 'Black & White',       icon: Contrast,    description: 'Weighted luminance conversion' },
  { id: 'vignette',            label: 'Vignette',            icon: CircleDot,   description: 'Radial edge darkening' },
];

// ─── Custom Slider Component ──────────────────────────────────────────────────

const AdjSlider: React.FC<{
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  suffix?: string;
  onChange: (v: number) => void;
  onReset?: () => void;
}> = ({ label, value, min, max, step = 1, suffix = '', onChange, onReset }) => {
  const pct = ((value - min) / (max - min)) * 100;
  const midPct = ((0 - min) / (max - min)) * 100;
  const hasMid = min < 0;

  return (
    <div className="flex flex-col gap-1">
      <div className="flex justify-between items-center">
        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">{label}</span>
        <div className="flex items-center gap-1">
          <span className="text-[10px] font-mono text-white tabular-nums">{value}{suffix}</span>
          {onReset && value !== 0 && (
            <button
              onClick={onReset}
              className="p-0.5 hover:text-[var(--gold)] text-gray-600 transition-colors"
              title="Reset"
            >
              <RotateCcw className="w-2.5 h-2.5" />
            </button>
          )}
        </div>
      </div>
      <div className="relative h-4 flex items-center">
        <div className="absolute inset-x-0 h-[3px] rounded-full bg-white/5 overflow-hidden">
          {hasMid ? (
            <div
              className="absolute h-full bg-[var(--gold)]/60"
              style={{
                left: `${Math.min(pct, midPct)}%`,
                width: `${Math.abs(pct - midPct)}%`,
              }}
            />
          ) : (
            <div
              className="absolute h-full bg-[var(--gold)]/60 left-0"
              style={{ width: `${pct}%` }}
            />
          )}
        </div>
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(parseFloat(e.target.value))}
          className="w-full h-4 appearance-none bg-transparent cursor-pointer relative z-10
            [&::-webkit-slider-thumb]:appearance-none
            [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3
            [&::-webkit-slider-thumb]:rounded-full
            [&::-webkit-slider-thumb]:bg-[var(--gold)]
            [&::-webkit-slider-thumb]:border [&::-webkit-slider-thumb]:border-white/20
            [&::-webkit-slider-thumb]:shadow-[0_0_6px_rgba(201,169,110,0.4)]
            [&::-webkit-slider-thumb]:cursor-grab
            [&::-webkit-slider-thumb]:hover:scale-125
            [&::-webkit-slider-thumb]:transition-transform"
        />
      </div>
    </div>
  );
};

// ─── Interactive Curves Canvas ────────────────────────────────────────────────

const CurvesEditor: React.FC<{
  points: CurvePoint[];
  onChange: (points: CurvePoint[]) => void;
  channelColor?: string;
}> = ({ points, onChange, channelColor = 'var(--gold)' }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const size = 200;

  // Default diagonal if no points
  const activePoints = points.length > 0
    ? points
    : [{ x: 0, y: 0 }, { x: 255, y: 255 }];

  const drawCurves = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;
    const dpr = window.devicePixelRatio || 1;

    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.scale(dpr, dpr);

    // Background
    ctx.fillStyle = '#0a0a0a';
    ctx.fillRect(0, 0, size, size);

    // Grid lines
    ctx.strokeStyle = 'rgba(255,255,255,0.04)';
    ctx.lineWidth = 0.5;
    for (let i = 1; i < 4; i++) {
      const pos = (i / 4) * size;
      ctx.beginPath(); ctx.moveTo(pos, 0); ctx.lineTo(pos, size); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, pos); ctx.lineTo(size, pos); ctx.stroke();
    }

    // Diagonal reference line
    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, size);
    ctx.lineTo(size, 0);
    ctx.stroke();

    // Compute LUT for smooth curve preview
    const lut = calculateSplineLUT(activePoints);

    // Draw curve
    ctx.strokeStyle = channelColor;
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = 0; x < 256; x++) {
      const sx = (x / 255) * size;
      const sy = size - (lut[x] / 255) * size;
      if (x === 0) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
    }
    ctx.stroke();

    // Draw control points
    activePoints.forEach((pt, idx) => {
      const cx = (pt.x / 255) * size;
      const cy = size - (pt.y / 255) * size;

      // Outer glow
      ctx.beginPath();
      ctx.arc(cx, cy, 6, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(201,169,110,0.15)';
      ctx.fill();

      // Inner point
      ctx.beginPath();
      ctx.arc(cx, cy, 4, 0, Math.PI * 2);
      ctx.fillStyle = dragIdx === idx ? '#fff' : channelColor;
      ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.6)';
      ctx.lineWidth = 1;
      ctx.stroke();
    });
  }, [activePoints, size, channelColor, dragIdx]);

  useEffect(() => { drawCurves(); }, [drawCurves]);

  const getPointFromMouse = (e: React.MouseEvent): CurvePoint => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const x = Math.round(((e.clientX - rect.left) / rect.width) * 255);
    const y = Math.round((1 - (e.clientY - rect.top) / rect.height) * 255);
    return { x: Math.max(0, Math.min(255, x)), y: Math.max(0, Math.min(255, y)) };
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    const pt = getPointFromMouse(e);

    // Find closest point within threshold
    let closestIdx = -1;
    let closestDist = Infinity;
    activePoints.forEach((p, idx) => {
      const dist = Math.sqrt((p.x - pt.x) ** 2 + (p.y - pt.y) ** 2);
      if (dist < closestDist) { closestDist = dist; closestIdx = idx; }
    });

    if (closestDist < 20) {
      setDragIdx(closestIdx);
    } else {
      // Add new point
      const newPoints = [...activePoints, pt].sort((a, b) => a.x - b.x);
      onChange(newPoints);
      setDragIdx(newPoints.findIndex(p => p.x === pt.x && p.y === pt.y));
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (dragIdx === null) return;
    const pt = getPointFromMouse(e);
    const newPoints = [...activePoints];
    newPoints[dragIdx] = pt;
    onChange(newPoints.sort((a, b) => a.x - b.x));
  };

  const handleMouseUp = () => { setDragIdx(null); };

  const handleDoubleClick = (e: React.MouseEvent) => {
    const pt = getPointFromMouse(e);
    // Remove closest point (but keep at least 2)
    if (activePoints.length <= 2) return;
    let closestIdx = 0;
    let closestDist = Infinity;
    activePoints.forEach((p, idx) => {
      const dist = Math.sqrt((p.x - pt.x) ** 2 + (p.y - pt.y) ** 2);
      if (dist < closestDist) { closestDist = dist; closestIdx = idx; }
    });
    if (closestDist < 20) {
      const newPoints = activePoints.filter((_, i) => i !== closestIdx);
      onChange(newPoints);
    }
  };

  return (
    <canvas
      ref={canvasRef}
      style={{ width: size, height: size }}
      className="rounded-lg border border-white/5 cursor-crosshair select-none"
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onDoubleClick={handleDoubleClick}
    />
  );
};

// ─── Collapsible Section ──────────────────────────────────────────────────────

const Section: React.FC<{
  title: string;
  icon?: React.ReactNode;
  defaultOpen?: boolean;
  children: React.ReactNode;
}> = ({ title, icon, defaultOpen = true, children }) => {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="border-b border-white/5">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between py-2 px-1 text-[10px] font-black uppercase tracking-wider text-gray-400 hover:text-white transition-colors"
      >
        <span className="flex items-center gap-1.5">
          {icon}
          {title}
        </span>
        {open ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
      </button>
      {open && <div className="pb-3 flex flex-col gap-3">{children}</div>}
    </div>
  );
};

// ─── Main Panel ───────────────────────────────────────────────────────────────

export const AdjustmentsPresetsPanel: React.FC<AdjustmentsPanelProps> = ({
  activeAdjustmentLayer,
  onParamsChange,
  onAddAdjustmentLayer,
  onApplyPreset,
}) => {
  const [curveChannel, setCurveChannel] = useState<'rgb' | 'r' | 'g' | 'b'>('rgb');
  const params = activeAdjustmentLayer?.adjustmentParams || {};
  const adjType = activeAdjustmentLayer?.adjustmentType as AdjustmentType | undefined;

  const p = (key: keyof AdjustmentParams, fallback: number = 0): number =>
    (params[key] as number) ?? fallback;

  const set = (key: string, value: number | any) => onParamsChange({ [key]: value });

  const channelColors: Record<string, string> = {
    rgb: 'var(--gold)',
    r: '#ef4444',
    g: '#22c55e',
    b: '#3b82f6',
  };

  // ── Render controls based on adjustment type ──

  const renderControls = () => {
    if (!activeAdjustmentLayer || !adjType) {
      return (
        <div className="text-[10px] text-gray-500 italic py-6 text-center">
          Select an adjustment layer or create one below.
        </div>
      );
    }

    switch (adjType) {
      case 'exposure':
        return (
          <Section title="Exposure" icon={<Sun className="w-3 h-3 text-[var(--gold)]" />}>
            <AdjSlider label="Exposure" value={p('exposure')} min={-100} max={100} onChange={v => set('exposure', v)} onReset={() => set('exposure', 0)} />
            <AdjSlider label="Contrast" value={p('contrast')} min={-100} max={100} onChange={v => set('contrast', v)} onReset={() => set('contrast', 0)} />
            <AdjSlider label="Saturation" value={p('saturation')} min={-100} max={100} onChange={v => set('saturation', v)} onReset={() => set('saturation', 0)} />
          </Section>
        );

      case 'levels':
        return (
          <Section title="Levels" icon={<Sliders className="w-3 h-3 text-[var(--gold)]" />}>
            <AdjSlider label="Black Point" value={p('blackPoint', 0)} min={0} max={255} onChange={v => set('blackPoint', v)} />
            <AdjSlider label="White Point" value={p('whitePoint', 255)} min={0} max={255} onChange={v => set('whitePoint', v)} />
            <AdjSlider label="Midtones (Gamma)" value={p('midtones', 1.0)} min={0.1} max={9.9} step={0.1} onChange={v => set('midtones', v)} />
            <div className="h-px bg-white/5 my-1" />
            <AdjSlider label="Output Black" value={p('outputBlack', 0)} min={0} max={255} onChange={v => set('outputBlack', v)} />
            <AdjSlider label="Output White" value={p('outputWhite', 255)} min={0} max={255} onChange={v => set('outputWhite', v)} />
          </Section>
        );

      case 'curves':
        return (
          <Section title="Curves" icon={<Contrast className="w-3 h-3 text-[var(--gold)]" />} defaultOpen={true}>
            {/* Channel selector */}
            <div className="flex gap-1 mb-2">
              {(['rgb', 'r', 'g', 'b'] as const).map(ch => (
                <button
                  key={ch}
                  onClick={() => setCurveChannel(ch)}
                  className={`flex-1 py-1 text-[9px] font-black uppercase rounded transition-colors
                    ${curveChannel === ch
                      ? 'bg-white/10 text-white border border-white/10'
                      : 'text-gray-500 hover:text-gray-300 border border-transparent'
                    }`}
                  style={curveChannel === ch ? { color: channelColors[ch] } : {}}
                >
                  {ch.toUpperCase()}
                </button>
              ))}
            </div>

            {/* Curves canvas */}
            <div className="flex justify-center">
              <CurvesEditor
                points={
                  curveChannel === 'rgb' ? (params.curvesRGB || []) :
                  curveChannel === 'r' ? (params.curvesR || []) :
                  curveChannel === 'g' ? (params.curvesG || []) :
                  (params.curvesB || [])
                }
                onChange={(pts) => {
                  const key = curveChannel === 'rgb' ? 'curvesRGB' :
                              curveChannel === 'r' ? 'curvesR' :
                              curveChannel === 'g' ? 'curvesG' : 'curvesB';
                  set(key, pts);
                }}
                channelColor={channelColors[curveChannel]}
              />
            </div>

            <div className="text-[8px] text-gray-600 text-center mt-1">
              Click to add points • Double-click to remove • Drag to adjust
            </div>
          </Section>
        );

      case 'hue-saturation':
        return (
          <Section title="HSL" icon={<Palette className="w-3 h-3 text-[var(--gold)]" />}>
            <AdjSlider label="Hue" value={p('hueShift')} min={-180} max={180} suffix="°" onChange={v => set('hueShift', v)} onReset={() => set('hueShift', 0)} />
            <AdjSlider label="Saturation" value={p('hslSaturation')} min={-100} max={100} onChange={v => set('hslSaturation', v)} onReset={() => set('hslSaturation', 0)} />
            <AdjSlider label="Lightness" value={p('lightness')} min={-100} max={100} onChange={v => set('lightness', v)} onReset={() => set('lightness', 0)} />
          </Section>
        );

      case 'vibrance':
        return (
          <Section title="Vibrance" icon={<Droplets className="w-3 h-3 text-[var(--gold)]" />}>
            <AdjSlider label="Vibrance" value={p('vibranceAmount')} min={-100} max={100} onChange={v => set('vibranceAmount', v)} onReset={() => set('vibranceAmount', 0)} />
          </Section>
        );

      case 'color-balance':
        const cb = params.colorBalance || {
          shadows: [0, 0, 0] as [number, number, number],
          midtones: [0, 0, 0] as [number, number, number],
          highlights: [0, 0, 0] as [number, number, number],
        };
        return (
          <Section title="Color Balance" icon={<Eclipse className="w-3 h-3 text-[var(--gold)]" />}>
            <div className="text-[9px] text-gray-500 font-bold uppercase tracking-wider mb-1">Shadows</div>
            <AdjSlider label="Red / Cyan" value={cb.shadows[0]} min={-100} max={100} onChange={v => set('colorBalance', { ...cb, shadows: [v, cb.shadows[1], cb.shadows[2]] })} />
            <AdjSlider label="Green / Magenta" value={cb.shadows[1]} min={-100} max={100} onChange={v => set('colorBalance', { ...cb, shadows: [cb.shadows[0], v, cb.shadows[2]] })} />
            <AdjSlider label="Blue / Yellow" value={cb.shadows[2]} min={-100} max={100} onChange={v => set('colorBalance', { ...cb, shadows: [cb.shadows[0], cb.shadows[1], v] })} />
            <div className="h-px bg-white/5 my-1" />
            <div className="text-[9px] text-gray-500 font-bold uppercase tracking-wider mb-1">Midtones</div>
            <AdjSlider label="Red / Cyan" value={cb.midtones[0]} min={-100} max={100} onChange={v => set('colorBalance', { ...cb, midtones: [v, cb.midtones[1], cb.midtones[2]] })} />
            <AdjSlider label="Green / Magenta" value={cb.midtones[1]} min={-100} max={100} onChange={v => set('colorBalance', { ...cb, midtones: [cb.midtones[0], v, cb.midtones[2]] })} />
            <AdjSlider label="Blue / Yellow" value={cb.midtones[2]} min={-100} max={100} onChange={v => set('colorBalance', { ...cb, midtones: [cb.midtones[0], cb.midtones[1], v] })} />
            <div className="h-px bg-white/5 my-1" />
            <div className="text-[9px] text-gray-500 font-bold uppercase tracking-wider mb-1">Highlights</div>
            <AdjSlider label="Red / Cyan" value={cb.highlights[0]} min={-100} max={100} onChange={v => set('colorBalance', { ...cb, highlights: [v, cb.highlights[1], cb.highlights[2]] })} />
            <AdjSlider label="Green / Magenta" value={cb.highlights[1]} min={-100} max={100} onChange={v => set('colorBalance', { ...cb, highlights: [cb.highlights[0], v, cb.highlights[2]] })} />
            <AdjSlider label="Blue / Yellow" value={cb.highlights[2]} min={-100} max={100} onChange={v => set('colorBalance', { ...cb, highlights: [cb.highlights[0], cb.highlights[1], v] })} />
          </Section>
        );

      case 'highlights-shadows':
        return (
          <Section title="Highlights / Shadows" icon={<SunMedium className="w-3 h-3 text-[var(--gold)]" />}>
            <AdjSlider label="Highlights" value={p('highlightsAmount')} min={-100} max={100} onChange={v => set('highlightsAmount', v)} onReset={() => set('highlightsAmount', 0)} />
            <AdjSlider label="Shadows" value={p('shadowsAmount')} min={-100} max={100} onChange={v => set('shadowsAmount', v)} onReset={() => set('shadowsAmount', 0)} />
          </Section>
        );

      case 'clarity':
        return (
          <Section title="Clarity" icon={<CircleDot className="w-3 h-3 text-[var(--gold)]" />}>
            <AdjSlider label="Clarity" value={p('clarityAmount')} min={-100} max={100} onChange={v => set('clarityAmount', v)} onReset={() => set('clarityAmount', 0)} />
          </Section>
        );

      case 'dehaze':
        return (
          <Section title="Dehaze" icon={<CloudFog className="w-3 h-3 text-[var(--gold)]" />}>
            <AdjSlider label="Dehaze" value={p('dehazeAmount')} min={-100} max={100} onChange={v => set('dehazeAmount', v)} onReset={() => set('dehazeAmount', 0)} />
          </Section>
        );

      case 'channel-mixer':
        const cm = params.channelMixer || {
          redOut: [100, 0, 0] as [number, number, number],
          greenOut: [0, 100, 0] as [number, number, number],
          blueOut: [0, 0, 100] as [number, number, number],
        };
        return (
          <Section title="Channel Mixer" icon={<Columns3 className="w-3 h-3 text-[var(--gold)]" />}>
            <div className="text-[9px] text-red-400 font-bold uppercase tracking-wider mb-1">Red Output</div>
            <AdjSlider label="Red" value={cm.redOut[0]} min={-200} max={200} onChange={v => set('channelMixer', { ...cm, redOut: [v, cm.redOut[1], cm.redOut[2]] })} />
            <AdjSlider label="Green" value={cm.redOut[1]} min={-200} max={200} onChange={v => set('channelMixer', { ...cm, redOut: [cm.redOut[0], v, cm.redOut[2]] })} />
            <AdjSlider label="Blue" value={cm.redOut[2]} min={-200} max={200} onChange={v => set('channelMixer', { ...cm, redOut: [cm.redOut[0], cm.redOut[1], v] })} />
            <div className="h-px bg-white/5 my-1" />
            <div className="text-[9px] text-green-400 font-bold uppercase tracking-wider mb-1">Green Output</div>
            <AdjSlider label="Red" value={cm.greenOut[0]} min={-200} max={200} onChange={v => set('channelMixer', { ...cm, greenOut: [v, cm.greenOut[1], cm.greenOut[2]] })} />
            <AdjSlider label="Green" value={cm.greenOut[1]} min={-200} max={200} onChange={v => set('channelMixer', { ...cm, greenOut: [cm.greenOut[0], v, cm.greenOut[2]] })} />
            <AdjSlider label="Blue" value={cm.greenOut[2]} min={-200} max={200} onChange={v => set('channelMixer', { ...cm, greenOut: [cm.greenOut[0], cm.greenOut[1], v] })} />
            <div className="h-px bg-white/5 my-1" />
            <div className="text-[9px] text-blue-400 font-bold uppercase tracking-wider mb-1">Blue Output</div>
            <AdjSlider label="Red" value={cm.blueOut[0]} min={-200} max={200} onChange={v => set('channelMixer', { ...cm, blueOut: [v, cm.blueOut[1], cm.blueOut[2]] })} />
            <AdjSlider label="Green" value={cm.blueOut[1]} min={-200} max={200} onChange={v => set('channelMixer', { ...cm, blueOut: [cm.blueOut[0], v, cm.blueOut[2]] })} />
            <AdjSlider label="Blue" value={cm.blueOut[2]} min={-200} max={200} onChange={v => set('channelMixer', { ...cm, blueOut: [cm.blueOut[0], cm.blueOut[1], v] })} />
          </Section>
        );

      case 'photo-filter':
        const pfColor = params.photoFilterColor || [255, 180, 80];
        return (
          <Section title="Photo Filter" icon={<Filter className="w-3 h-3 text-[var(--gold)]" />}>
            <div className="flex items-center gap-3 mb-2">
              <span className="text-[10px] font-bold text-gray-400 uppercase">Tint Color</span>
              <input
                type="color"
                value={`#${pfColor.map(c => c.toString(16).padStart(2, '0')).join('')}`}
                onChange={(e) => {
                  const hex = e.target.value;
                  const r = parseInt(hex.slice(1, 3), 16);
                  const g = parseInt(hex.slice(3, 5), 16);
                  const b = parseInt(hex.slice(5, 7), 16);
                  set('photoFilterColor', [r, g, b]);
                }}
                className="w-8 h-6 rounded border border-white/10 bg-transparent cursor-pointer"
              />
              <div
                className="w-8 h-6 rounded border border-white/10"
                style={{ backgroundColor: `rgb(${pfColor[0]},${pfColor[1]},${pfColor[2]})` }}
              />
            </div>
            <AdjSlider label="Density" value={p('photoFilterDensity', 25)} min={0} max={100} suffix="%" onChange={v => set('photoFilterDensity', v)} />
          </Section>
        );

      case 'black-white':
        return (
          <Section title="Black & White" icon={<Contrast className="w-3 h-3 text-[var(--gold)]" />}>
            <AdjSlider label="Reds" value={p('bwRedWeight', 40)} min={-200} max={300} onChange={v => set('bwRedWeight', v)} />
            <AdjSlider label="Greens" value={p('bwGreenWeight', 40)} min={-200} max={300} onChange={v => set('bwGreenWeight', v)} />
            <AdjSlider label="Blues" value={p('bwBlueWeight', 20)} min={-200} max={300} onChange={v => set('bwBlueWeight', v)} />
            <div className="h-px bg-white/5 my-1" />
            <AdjSlider label="Cyans" value={p('bwCyanWeight', 60)} min={-200} max={300} onChange={v => set('bwCyanWeight', v)} />
            <AdjSlider label="Magentas" value={p('bwMagentaWeight', 80)} min={-200} max={300} onChange={v => set('bwMagentaWeight', v)} />
            <AdjSlider label="Yellows" value={p('bwYellowWeight', 60)} min={-200} max={300} onChange={v => set('bwYellowWeight', v)} />
          </Section>
        );

      case 'vignette':
        return (
          <Section title="Vignette" icon={<CircleDot className="w-3 h-3 text-[var(--gold)]" />}>
            <AdjSlider label="Amount" value={p('vignetteAmount')} min={-100} max={100} onChange={v => set('vignetteAmount', v)} onReset={() => set('vignetteAmount', 0)} />
            <AdjSlider label="Midpoint" value={p('vignetteRadius', 50)} min={0} max={100} onChange={v => set('vignetteRadius', v)} />
            <AdjSlider label="Softness" value={p('vignetteSoftness', 50)} min={0} max={100} onChange={v => set('vignetteSoftness', v)} />
          </Section>
        );

      default:
        return (
          <div className="text-[10px] text-gray-500 italic py-4 text-center">
            Unknown adjustment type: {adjType}
          </div>
        );
    }
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-[#0a0a0a] w-[280px]">
      {/* Header */}
      <div className="h-10 border-b border-white/5 flex items-center px-4 text-xs font-black uppercase tracking-widest text-[var(--gold)] gap-1.5 flex-shrink-0">
        <Sliders className="w-4 h-4" /> Adjustments
      </div>

      <div className="flex-1 overflow-y-auto">
        <div className="p-4 flex flex-col gap-2">
          {/* Active Adjustment Controls */}
          {activeAdjustmentLayer && (
            <div className="mb-2">
              <div className="text-[9px] text-gray-600 uppercase tracking-wider font-bold mb-2">
                Editing: <span className="text-white">{activeAdjustmentLayer.name}</span>
              </div>
              {renderControls()}
            </div>
          )}

          {/* Add New Adjustment Layer */}
          <Section title="Add Adjustment Layer" icon={<Sparkles className="w-3 h-3 text-[var(--gold)]" />} defaultOpen={!activeAdjustmentLayer}>
            <div className="grid grid-cols-2 gap-1.5">
              {ADJUSTMENT_TYPES.map(({ id, label, icon: Icon, description }) => (
                <button
                  key={id}
                  onClick={() => onAddAdjustmentLayer(id)}
                  className="flex flex-col items-start p-2.5 rounded-lg bg-black/30 border border-white/5
                    hover:border-[var(--gold)]/20 hover:bg-[var(--gold)]/[0.02]
                    transition-all group text-left"
                  title={description}
                >
                  <Icon className="w-3.5 h-3.5 text-gray-500 group-hover:text-[var(--gold)] transition-colors mb-1" />
                  <div className="text-[9px] font-bold text-gray-300 group-hover:text-white transition-colors leading-tight">
                    {label}
                  </div>
                </button>
              ))}
            </div>
          </Section>

          {/* Preset Effects */}
          <Section title="Preset Effects" icon={<Sparkles className="w-3 h-3 text-[var(--gold)]" />} defaultOpen={false}>
            <div className="flex flex-col gap-1.5">
              {ADJUSTMENT_PRESETS.map((preset) => (
                <button
                  key={preset.name}
                  onClick={() => onApplyPreset(preset.params)}
                  className="p-3 text-left rounded-lg bg-black/30 border border-white/5
                    hover:border-[var(--gold)]/20 hover:bg-[var(--gold)]/[0.01]
                    transition-all group"
                >
                  <div className="text-[11px] font-bold text-white group-hover:text-[var(--gold)] transition-colors">
                    {preset.name}
                  </div>
                  <div className="text-[9px] text-gray-500 mt-0.5">{preset.description}</div>
                </button>
              ))}
            </div>
          </Section>
        </div>
      </div>
    </div>
  );
};
