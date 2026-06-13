'use client'

import React from 'react';
import { Clock, Undo2, Redo2 } from 'lucide-react';

interface HistoryPanelProps {
  steps: any[];
  currentIndex: number;
  onJumpTo: (index: number) => void;
  onUndo: () => void;
  onRedo: () => void;
}

export const HistoryPanel: React.FC<HistoryPanelProps> = ({
  steps,
  currentIndex,
  onJumpTo,
  onUndo,
  onRedo
}) => {
  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-[#0a0a0a] border-l border-white/5 w-[280px]">
      <div className="h-10 border-b border-white/5 flex items-center justify-between px-4 text-xs font-black uppercase tracking-widest text-[var(--gold)]">
        <div className="flex items-center gap-1.5">
          <Clock className="w-4 h-4" /> History State
        </div>
        <div className="flex gap-2">
          <button 
            title="Undo"
            onClick={onUndo}
            disabled={currentIndex <= 0}
            className="text-gray-400 hover:text-white p-1 hover:bg-white/5 rounded disabled:opacity-30 disabled:pointer-events-none"
          >
            <Undo2 className="w-3.5 h-3.5" />
          </button>
          <button 
            title="Redo"
            onClick={onRedo}
            disabled={currentIndex >= steps.length - 1}
            className="text-gray-400 hover:text-white p-1 hover:bg-white/5 rounded disabled:opacity-30 disabled:pointer-events-none"
          >
            <Redo2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-2 flex flex-col gap-1">
        {steps.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center text-[10px] text-gray-500 py-20">
            Open document to log actions.
          </div>
        ) : (
          steps.map((step, index) => {
            const isActive = index === currentIndex;
            const isFuture = index > currentIndex;
            return (
              <button
                key={step.id || index}
                onClick={() => onJumpTo(index)}
                className={`w-full text-left p-2 rounded text-[11px] font-bold transition-all border flex justify-between items-center ${
                  isActive 
                    ? 'bg-[var(--gold)]/10 border-[var(--gold)]/30 text-white' 
                    : isFuture 
                      ? 'text-gray-600 border-transparent bg-transparent hover:bg-white/[0.01]' 
                      : 'text-gray-300 border-transparent bg-transparent hover:bg-white/5'
                }`}
              >
                <span>{step.label}</span>
                <span className="text-[8px] text-gray-500 font-mono uppercase font-bold">
                  {step.time}
                </span>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
};
