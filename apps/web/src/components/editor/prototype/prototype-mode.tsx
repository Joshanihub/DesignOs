'use client';

import React, { useState } from 'react';
import { PrototypePlayer } from './prototype-player';
import { HotspotEditor, Hotspot } from './hotspot-editor';
import { Play } from 'lucide-react';

interface PrototypeModeProps {
  screens: any[]; // ProjectScreen from DB converted
  hotspots: Hotspot[];
  onAddHotspot: (hotspot: Hotspot) => void;
  onUpdateHotspot: (id: string, hotspot: Partial<Hotspot>) => void;
  onDeleteHotspot: (id: string) => void;
  panX: number;
  panY: number;
  zoom: number;
}

export const PrototypeMode: React.FC<PrototypeModeProps> = ({
  screens,
  hotspots,
  onAddHotspot,
  onUpdateHotspot,
  onDeleteHotspot,
  panX,
  panY,
  zoom
}) => {
  const [isPlaying, setIsPlaying] = useState(false);

  return (
    <>
      <HotspotEditor
        screens={screens}
        hotspots={hotspots}
        onAddHotspot={onAddHotspot}
        onUpdateHotspot={onUpdateHotspot}
        onDeleteHotspot={onDeleteHotspot}
        panX={panX}
        panY={panY}
        zoom={zoom}
      />
      
      {/* Floating Action to Play Prototype */}
      <div className="absolute top-6 right-6 z-50">
        <button 
          onClick={() => setIsPlaying(true)}
          className="flex items-center gap-2 px-4 py-2 bg-[var(--gold)] text-[var(--dark)] rounded shadow-lg hover:bg-[var(--gold-light)] font-bold tracking-wider text-xs uppercase"
        >
          <Play size={16} fill="currentColor" /> Present
        </button>
      </div>

      {isPlaying && (
        <PrototypePlayer 
          screens={screens} 
          hotspots={hotspots} 
          onClose={() => setIsPlaying(false)} 
        />
      )}
    </>
  );
};

