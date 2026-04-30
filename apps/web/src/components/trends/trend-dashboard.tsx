/**
 * Community Trend Dashboard
 * 
 * Visualizes trending styles, palettes, and frameworks across the platform.
 * Part of the DesignOS Intelligence suite.
 */

'use client';

import React, { useState, useEffect } from 'react';
import { DesignTrend } from '@/lib/ai/trend-engine';
import { TrendingUp, Users, Target, Palette, Cpu, Layout } from 'lucide-react';

export function TrendDashboard() {
  const [trends, setTrends] = useState<DesignTrend[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchTrends = async () => {
      try {
        const res = await fetch('/api/ai/trends');
        if (res.ok) {
          const data = await res.json();
          setTrends(data.data.trends);
        }
      } catch (e) {
        console.error('Failed to load trends');
      } finally {
        setIsLoading(false);
      }
    };
    fetchTrends();
  }, []);

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {[1, 2, 3].map(i => (
          <div key={i} className="h-[120px] bg-white/5 rounded-2xl animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-[var(--gold)]" />
          <h3 className="text-xs font-black uppercase tracking-[0.2em] text-white">Platform Echoes</h3>
        </div>
        <div className="flex items-center gap-2 px-3 py-1 bg-[var(--gold)]/10 rounded-full">
          <Users className="w-3 h-3 text-[var(--gold)]" />
          <span className="text-[9px] font-bold text-[var(--gold)] uppercase tracking-widest">Active Community Hub</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {trends.map((trend) => (
          <TrendCard key={trend.id} trend={trend} />
        ))}
      </div>
    </div>
  );
}

function TrendCard({ trend }: { trend: DesignTrend }) {
  const getIcon = () => {
    switch (trend.type) {
      case 'style': return <Layout className="w-4 h-4" />;
      case 'framework': return <Cpu className="w-4 h-4" />;
      case 'color': return <Palette className="w-4 h-4" />;
      default: return <Target className="w-4 h-4" />;
    }
  };

  return (
    <div className="group bg-[#111] border border-white/5 rounded-2xl p-4 hover:border-[var(--gold)]/40 transition-all cursor-crosshair">
      <div className="flex items-center justify-between mb-3">
        <div className="p-2 bg-white/5 rounded-lg text-white/40 group-hover:text-[var(--gold)] transition-colors">
          {getIcon()}
        </div>
        <div className={`text-[10px] font-black ${trend.growth > 0 ? 'text-green-400' : 'text-rose-400'}`}>
          {trend.growth > 0 ? '+' : ''}{trend.growth}%
        </div>
      </div>
      
      <h4 className="text-sm font-bold text-white mb-1">{trend.name}</h4>
      <div className="text-[9px] text-[var(--text-muted)] uppercase tracking-widest mb-3">{trend.type} Density</div>
      
      <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
        <div 
          className="h-full bg-gradient-to-r from-[var(--gold)]/40 to-[var(--gold)] transition-all duration-1000"
          style={{ width: `${trend.popularity}%` }}
        />
      </div>

      {trend.metadata?.colors && (
        <div className="mt-3 flex gap-1">
          {trend.metadata.colors.map((c: string) => (
            <div key={c} className="w-3 h-3 rounded-full border border-white/10" style={{ backgroundColor: c }} />
          ))}
        </div>
      )}
    </div>
  );
}
