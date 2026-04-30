'use client';

import React, { useState } from 'react';
import { useStudioStore } from './store';

export default function GraphEditor() {
  const { project, selectedLayerId, updateKeyframe } = useStudioStore();
  const [selectedProp, setSelectedProp] = useState<string>('opacity');

  const selectedLayer = project.layers.find(l => l.id === selectedLayerId);
  const keyframes = selectedLayer?.keyframes[selectedProp] || [];
  const totalFrames = project.duration * project.fps;

  const width = 600;
  const height = 200;
  const padding = 20;

  // Map frame to X
  const getX = (frame: number) => {
    return padding + (frame / totalFrames) * (width - padding * 2);
  };

  // Map value to Y (assuming value is between 0 and 1 for opacity)
  const getY = (value: any) => {
    const val = typeof value === 'number' ? value : 1;
    return height - padding - val * (height - padding * 2);
  };

  // Build SVG Path
  const getPathData = () => {
    if (keyframes.length === 0) return '';
    if (keyframes.length === 1) {
      const x = getX(keyframes[0].frame);
      const y = getY(keyframes[0].value);
      return `M ${x} ${y} L ${width - padding} ${y}`;
    }

    let d = `M ${getX(keyframes[0].frame)} ${getY(keyframes[0].value)}`;

    for (let i = 1; i < keyframes.length; i++) {
      const prev = keyframes[i - 1];
      const curr = keyframes[i];
      const x1 = getX(prev.frame);
      const y1 = getY(prev.value);
      const x2 = getX(curr.frame);
      const y2 = getY(curr.value);

      if (curr.easing === 'bezier') {
        const cx1 = x1 + (x2 - x1) / 3;
        const cy1 = y1;
        const cx2 = x2 - (x2 - x1) / 3;
        const cy2 = y2;
        d += ` C ${cx1} ${cy1}, ${cx2} ${cy2}, ${x2} ${y2}`;
      } else if (curr.easing === 'constant') {
        d += ` L ${x2} ${y1} L ${x2} ${y2}`;
      } else {
        // Linear
        d += ` L ${x2} ${y2}`;
      }
    }

    // Extend to end of timeline
    const lastKf = keyframes[keyframes.length - 1];
    d += ` L ${width - padding} ${getY(lastKf.value)}`;

    return d;
  };

  return (
    <div className="flex flex-col h-full bg-[#111] p-3 text-xs select-none">
      <div className="flex items-center justify-between mb-2">
        <span className="text-[10px] font-bold text-[#888] uppercase tracking-wider">Graph Editor</span>
        <select
          value={selectedProp}
          onChange={(e) => setSelectedProp(e.target.value)}
          className="bg-[#0d0d0d] border border-[#222] rounded px-1 py-0.5 text-white"
        >
          <option value="opacity">Opacity</option>
          <option value="x">Position X</option>
          <option value="y">Position Y</option>
        </select>
      </div>

      <div className="flex-1 bg-[#0d0d0d] border border-[#222] rounded relative">
        {keyframes.length > 0 ? (
          <svg width="100%" height="100%" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none">
            {/* Grid lines */}
            <line x1={padding} y1={height - padding} x2={width - padding} y2={height - padding} stroke="#222" strokeWidth={1} />
            <line x1={padding} y1={padding} x2={padding} y2={height - padding} stroke="#222" strokeWidth={1} />

            {/* Curve */}
            <path d={getPathData()} fill="none" stroke="var(--gold)" strokeWidth={2} />

            {/* Keyframe Points */}
            {keyframes.map((kf, i) => (
              <circle
                key={kf.id}
                cx={getX(kf.frame)}
                cy={getY(kf.value)}
                r={4}
                fill="#111"
                stroke="var(--gold)"
                strokeWidth={2}
                className="cursor-pointer hover:fill-[var(--gold)]"
                onClick={() => {
                  const easings: any[] = ['linear', 'bezier', 'constant'];
                  const currIndex = easings.indexOf(kf.easing);
                  const nextEasing = easings[(currIndex + 1) % easings.length];
                  if (selectedLayerId) updateKeyframe(selectedLayerId, selectedProp, kf.id, { easing: nextEasing });
                }}
              />

            ))}
          </svg>
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-[#444]">
            No keyframes for {selectedProp}
          </div>
        )}
      </div>
      <div className="text-[8px] text-[#666] mt-1 text-right">Click points to toggle interpolation</div>
    </div>
  );
}
}
