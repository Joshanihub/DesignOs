'use client';

import React, { useMemo, useState } from 'react';
import { selectActiveScene, useStudioStore } from './store';

export default function GraphEditor() {
  const scene = useStudioStore(selectActiveScene);
  const selectedLayerId = useStudioStore((s) => s.selectedLayerId);
  const updateKeyframe = useStudioStore((s) => s.updateKeyframe);
  const [selectedProp, setSelectedProp] = useState<string>('opacity');

  const selectedLayer = scene.layers.find((l) => l.id === selectedLayerId);
  const keyframes = selectedLayer?.keyframes[selectedProp] || [];
  const totalFrames = scene.duration * scene.fps;

  const width = 900;
  const height = 280;
  const padding = 32;

  const valueRange = useMemo(() => {
    if (!keyframes.length) return { min: 0, max: 1 };
    const values = keyframes.map((k) => Number(k.value));
    const min = Math.min(...values);
    const max = Math.max(...values);
    return { min: min === max ? min - 1 : min, max: min === max ? max + 1 : max };
  }, [keyframes]);

  const getX = (frame: number) => padding + (frame / totalFrames) * (width - padding * 2);
  const getY = (value: number) => {
    const t = (value - valueRange.min) / (valueRange.max - valueRange.min || 1);
    return height - padding - t * (height - padding * 2);
  };

  const getPathData = () => {
    if (keyframes.length === 0) return '';
    if (keyframes.length === 1) {
      const x = getX(keyframes[0].frame);
      const y = getY(Number(keyframes[0].value));
      return `M ${x} ${y} L ${width - padding} ${y}`;
    }

    const sorted = [...keyframes].sort((a, b) => a.frame - b.frame);
    let d = `M ${getX(sorted[0].frame)} ${getY(Number(sorted[0].value))}`;

    for (let i = 1; i < sorted.length; i += 1) {
      const prev = sorted[i - 1];
      const curr = sorted[i];
      const x1 = getX(prev.frame);
      const y1 = getY(Number(prev.value));
      const x2 = getX(curr.frame);
      const y2 = getY(Number(curr.value));

      if (curr.easing === 'bezier' || curr.easing === 'ease-in-out') {
        const cx1 = x1 + (x2 - x1) / 3;
        const cy1 = y1;
        const cx2 = x2 - (x2 - x1) / 3;
        const cy2 = y2;
        d += ` C ${cx1} ${cy1}, ${cx2} ${cy2}, ${x2} ${y2}`;
      } else if (curr.easing === 'constant') {
        d += ` L ${x2} ${y1} L ${x2} ${y2}`;
      } else {
        d += ` L ${x2} ${y2}`;
      }
    }

    return d;
  };

  return (
    <div className="flex flex-col h-full bg-[#111] p-3 text-xs select-none">
      <div className="flex items-center justify-between mb-2">
        <span className="text-[10px] font-bold text-[#888] uppercase tracking-wider">Graph Editor</span>
        <select value={selectedProp} onChange={(e) => setSelectedProp(e.target.value)} className="bg-[#0d0d0d] border border-[#222] rounded px-1 py-0.5 text-white">
          {['opacity', 'x', 'y', 'rotation', 'scale', 'zoom'].map((prop) => (
            <option key={prop} value={prop}>
              {prop}
            </option>
          ))}
        </select>
      </div>

      <div className="flex-1 bg-[#0d0d0d] border border-[#222] rounded relative">
        {keyframes.length > 0 ? (
          <svg width="100%" height="100%" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none">
            {Array.from({ length: 8 }).map((_, i) => {
              const y = padding + (i / 7) * (height - padding * 2);
              return <line key={`h-${i}`} x1={padding} y1={y} x2={width - padding} y2={y} stroke="#1f1f1f" strokeWidth={1} />;
            })}
            {Array.from({ length: 10 }).map((_, i) => {
              const x = padding + (i / 9) * (width - padding * 2);
              return <line key={`v-${i}`} x1={x} y1={padding} x2={x} y2={height - padding} stroke="#1f1f1f" strokeWidth={1} />;
            })}

            <path d={getPathData()} fill="none" stroke="var(--gold)" strokeWidth={2} />

            {keyframes.map((kf) => (
              <circle
                key={kf.id}
                cx={getX(kf.frame)}
                cy={getY(Number(kf.value))}
                r={4}
                fill="#111"
                stroke="var(--gold)"
                strokeWidth={2}
                className="cursor-pointer hover:fill-[var(--gold)]"
                onClick={() => {
                  if (!selectedLayerId) return;
                  const easings = ['linear', 'bezier', 'constant', 'ease-in', 'ease-out', 'ease-in-out'] as const;
                  const currIndex = easings.indexOf(kf.easing as any);
                  const nextEasing = easings[(currIndex + 1) % easings.length];
                  updateKeyframe(selectedLayerId, selectedProp, kf.id, { easing: nextEasing });
                }}
              />
            ))}
          </svg>
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-[#444]">No keyframes for {selectedProp}</div>
        )}
      </div>
      <div className="text-[8px] text-[#666] mt-1 text-right">Click points to cycle interpolation</div>
    </div>
  );
}
