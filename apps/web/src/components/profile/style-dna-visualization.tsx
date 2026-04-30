/**
 * Style DNA Visualization Component
 * 
 * Renders a sophisticated radial chart representing the user's learned design preferences.
 * High-end aesthetic using DesignOS Midnight & Gold palette.
 */

'use client';

import React from 'react';
import { StyleDNAProfile } from '@/lib/ai/style-dna';

interface Props {
  profile: StyleDNAProfile;
  size?: number;
}

export function StyleDNAVisualization({ profile, size = 300 }: Props) {
  const center = size / 2;
  const radius = size * 0.35;
  const metrics = [
    { label: 'Complexity', value: profile.preferences.complexity.preferred === 'minimal' ? 0.2 : profile.preferences.complexity.preferred === 'balanced' ? 0.6 : 0.9 },
    { label: 'Animation', value: profile.preferences.animation.preferred === 'none' ? 0.1 : profile.preferences.animation.preferred === 'subtle' ? 0.5 : 0.9 },
    { label: 'Layout', value: profile.preferences.layout.preferred === 'flexbox' ? 0.3 : profile.preferences.layout.preferred === 'grid' ? 0.7 : 0.9 },
    { label: 'Typography', value: profile.preferences.typography.preferred === 'sans' ? 0.3 : profile.preferences.typography.preferred === 'serif' ? 0.6 : 0.9 },
    { label: 'Confidence', value: profile.confidence || 0.1 },
  ];

  const angleStep = (Math.PI * 2) / metrics.length;
  
  // Calculate points for the polygon
  const points = metrics.map((m, i) => {
    const angle = i * angleStep - Math.PI / 2;
    const x = center + radius * m.value * Math.cos(angle);
    const y = center + radius * m.value * Math.sin(angle);
    return `${x},${y}`;
  }).join(' ');

  // Calculate grid rings
  const rings = [0.2, 0.4, 0.6, 0.8, 1.0].map(scale => {
    const ringPoints = metrics.map((_, i) => {
      const angle = i * angleStep - Math.PI / 2;
      const x = center + radius * scale * Math.cos(angle);
      const y = center + radius * scale * Math.sin(angle);
      return `${x},${y}`;
    }).join(' ');
    return ringPoints;
  });

  return (
    <div className="relative flex flex-col items-center">
      <svg width={size} height={size} className="overflow-visible filter drop-shadow-2xl">
        {/* Background Glow */}
        <defs>
          <radialGradient id="dnaGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="var(--gold)" stopOpacity="0.15" />
            <stop offset="100%" stopColor="transparent" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx={center} cy={center} r={radius * 1.5} fill="url(#dnaGlow)" />

        {/* Grid Rings */}
        {rings.map((r, i) => (
          <polygon
            key={i}
            points={r}
            fill="none"
            stroke="rgba(255,255,255,0.05)"
            strokeWidth="1"
          />
        ))}

        {/* Axis Lines */}
        {metrics.map((_, i) => {
          const angle = i * angleStep - Math.PI / 2;
          const x2 = center + radius * Math.cos(angle);
          const y2 = center + radius * Math.sin(angle);
          return (
            <line
              key={i}
              x1={center}
              y1={center}
              x2={x2}
              y2={y2}
              stroke="rgba(255,255,255,0.1)"
              strokeWidth="1"
              strokeDasharray="4 4"
            />
          );
        })}

        {/* The DNA Area */}
        <polygon
          points={points}
          fill="rgba(245, 197, 24, 0.2)"
          stroke="var(--gold)"
          strokeWidth="3"
          className="transition-all duration-1000 ease-in-out shadow-[0_0_20px_rgba(245,197,24,0.5)]"
          style={{ strokeLinejoin: 'round' }}
        />

        {/* Labels */}
        {metrics.map((m, i) => {
          const angle = i * angleStep - Math.PI / 2;
          const x = center + (radius + 30) * Math.cos(angle);
          const y = center + (radius + 30) * Math.sin(angle);
          return (
            <text
              key={i}
              x={x}
              y={y}
              textAnchor="middle"
              className="text-[9px] font-black fill-[var(--text-muted)] uppercase tracking-widest"
              alignmentBaseline="middle"
            >
              {m.label}
            </text>
          );
        })}
      </svg>

      <div className="mt-4 text-center">
        <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-[var(--gold)] mb-1">
          Visual Signature
        </h4>
        <p className="text-[10px] text-[var(--text-muted)] uppercase tracking-widest">
          Confidence Score: {Math.round(profile.confidence * 100)}%
        </p>
      </div>
    </div>
  );
}
