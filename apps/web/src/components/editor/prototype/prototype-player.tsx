'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, X, ChevronLeft, ChevronRight, Smartphone, Monitor } from 'lucide-react';
import { Hotspot } from './hotspot-editor';

interface PrototypePlayerProps {
  screens: { id: string; name: string; htmlContent: string; width: number; height: number }[];
  hotspots: Hotspot[];
  onClose: () => void;
  startScreenId?: string;
}

export const PrototypePlayer: React.FC<PrototypePlayerProps> = ({
  screens,
  hotspots,
  onClose,
  startScreenId
}) => {
  const [currentScreenId, setCurrentScreenId] = useState<string>(startScreenId || screens[0]?.id);
  const [history, setHistory] = useState<string[]>([]);
  const [showHotspots, setShowHotspots] = useState(false);

  const currentScreen = screens.find(s => s.id === currentScreenId);

  const handleNavigate = (targetId: string) => {
    setHistory(prev => [...prev, currentScreenId]);
    setCurrentScreenId(targetId);
  };

  const handleBack = () => {
    if (history.length > 0) {
      const prev = history[history.length - 1];
      setHistory(h => h.slice(0, -1));
      setCurrentScreenId(prev);
    }
  };

  // Temporarily highlight clickable areas
  const highlightHotspots = () => {
    setShowHotspots(true);
    setTimeout(() => setShowHotspots(false), 800);
  };

  if (!currentScreen) return null;

  const screenHotspots = hotspots.filter(h => h.sourceScreenId === currentScreenId);

  return (
    <div className="fixed inset-0 z-[100] bg-[var(--dark)]/95 backdrop-blur-md flex flex-col">
      {/* Top Bar */}
      <div className="h-14 border-b border-[var(--border)] flex items-center justify-between px-6 bg-[var(--dark2)] text-[var(--text)]">
        <div className="flex gap-4 items-center">
          <button 
            onClick={onClose}
            className="p-2 hover:bg-[var(--mid)] rounded-full transition-colors"
          >
            <X size={18} />
          </button>
          <span className="font-medium">{currentScreen.name}</span>
        </div>

        <div className="flex gap-2 items-center">
          <button 
            onClick={handleBack}
            disabled={history.length === 0}
            className="p-2 hover:bg-[var(--mid)] rounded-full transition-colors disabled:opacity-30"
          >
            <ChevronLeft size={18} />
          </button>
          <span className="text-xs text-[var(--text-muted)] w-16 text-center">
             {screens.findIndex(s => s.id === currentScreenId) + 1} / {screens.length}
          </span>
          <button 
            onClick={() => {
              const idx = screens.findIndex(s => s.id === currentScreenId);
              if (idx < screens.length - 1) {
                handleNavigate(screens[idx + 1].id);
              }
            }}
            disabled={screens.findIndex(s => s.id === currentScreenId) === screens.length - 1}
            className="p-2 hover:bg-[var(--mid)] rounded-full transition-colors disabled:opacity-30"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      {/* Canvas Area */}
      <div 
        className="flex-1 flex justify-center items-center overflow-auto p-8 relative"
        onClick={highlightHotspots}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={currentScreenId}
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.3 }}
            className="bg-[var(--dark2)] shadow-2xl relative overflow-hidden"
            style={{ width: currentScreen.width, height: currentScreen.height, maxHeight: '100%' }}
          >
            <iframe 
              srcDoc={`<!DOCTYPE html><html><head><style>body{margin:0;overflow:hidden;}</style></head><body>${currentScreen.htmlContent}</body></html>`}
              className="w-full h-full border-none pointer-events-none"
            />
            
            {/* Hotspot Overlays */}
            {screenHotspots.map(h => (
              <div
                key={h.id}
                onClick={(e) => {
                  e.stopPropagation();
                  handleNavigate(h.targetScreenId);
                }}
                className={`absolute cursor-pointer transition-all duration-300 ${
                  showHotspots ? 'bg-blue-500/30 border border-blue-500 shadow-[0_0_15px_rgba(59,130,246,0.5)]' : 'bg-transparent'
                }`}
                style={{
                  left: `${h.x || 0}%`,
                  top: `${h.y || 0}%`,
                  width: `${h.width || 100}%`,
                  height: `${h.height || 100}%`,
                }}
              />
            ))}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};

