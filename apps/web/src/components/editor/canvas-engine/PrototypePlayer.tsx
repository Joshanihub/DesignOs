'use client';

import React, { useState, useEffect } from 'react';
import { useCanvasStore, FrameNode } from '@/store/canvas-store';
import { NodeRenderer } from './NodeRenderer';
import { X, ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface PrototypePlayerProps {
  onClose: () => void;
}

export const PrototypePlayer: React.FC<PrototypePlayerProps> = ({ onClose }) => {
  const currentPageId = useCanvasStore(state => state.currentPageId);
  const variables = useCanvasStore(state => state.variables);
  const page = useCanvasStore(state => state.pages[currentPageId]);
  const nodes = page.nodes;
  const rootChildren = page.rootChildren;
  
  const frames = Object.values(nodes).filter(n => n.type === 'frame') as FrameNode[];
  const [currentFrameId, setCurrentFrameId] = useState<string | null>(frames[0]?.id || null);
  const [history, setHistory] = useState<string[]>([]);

  const handleInteraction = (destinationId?: string) => {
    if (!destinationId || !nodes[destinationId]) return;
    if (currentFrameId) setHistory(prev => [...prev, currentFrameId]);
    setCurrentFrameId(destinationId);
  };

  const handleBack = () => {
    if (history.length === 0) return;
    const prev = history[history.length - 1];
    setHistory(prev => prev.slice(0, -1));
    setCurrentFrameId(prev);
  };

  const resetPrototype = () => {
    setCurrentFrameId(frames[0]?.id || null);
    setHistory([]);
  };

  if (!currentFrameId) {
    return (
      <div className="fixed inset-0 bg-black flex flex-col items-center justify-center z-[100] text-white">
        <button onClick={onClose} className="absolute top-6 right-6 p-2 hover:bg-white/10 rounded-full transition-colors"><X /></button>
        <div className="text-xl font-bold mb-2">No Frames Found</div>
        <p className="text-white/60">Create a frame to start prototyping.</p>
      </div>
    );
  }

  const currentFrame = nodes[currentFrameId] as FrameNode;

  return (
    <div className="fixed inset-0 bg-[#0f0f0f] flex flex-col z-[100] text-white overflow-hidden">
      {/* Top Bar */}
      <div className="h-14 bg-[#1a1a1a] border-b border-white/10 flex items-center justify-between px-6 shrink-0">
        <div className="flex items-center gap-4">
           <span className="font-bold text-sm tracking-tight text-[var(--gold)]">DesignOS Player</span>
           <div className="h-4 w-px bg-white/10" />
           <span className="text-xs text-white/60">{currentFrame.name}</span>
        </div>
        
        <div className="flex items-center gap-2">
           <button onClick={handleBack} disabled={history.length === 0} className="p-2 hover:bg-white/10 rounded disabled:opacity-30"><ChevronLeft className="w-4 h-4" /></button>
           <button onClick={resetPrototype} className="p-2 hover:bg-white/10 rounded"><RotateCcw className="w-4 h-4" /></button>
           <div className="w-px h-4 bg-white/10 mx-2" />
           <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full"><X className="w-5 h-5" /></button>
        </div>
      </div>

      {/* Main Viewport */}
      <div className="flex-1 relative flex items-center justify-center p-12 overflow-auto ">
         <AnimatePresence mode="wait">
            <motion.div
              key={currentFrameId}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
              transition={{ duration: 0.3, ease: 'easeInOut' }}
              className="relative shadow-[0_30px_60px_rgba(0,0,0,0.5)] bg-white overflow-hidden shrink-0"
              style={{ width: currentFrame.width, height: currentFrame.height }}
            >
               {/* We render a simplified version of the frame content */}
               <div className="absolute inset-0 pointer-events-none">
                  {currentFrame.children.map(childId => (
                     <InteractionWrapper key={childId} id={childId} onNavigate={handleInteraction} variables={variables} />
                  ))}
               </div>
            </motion.div>
         </AnimatePresence>
      </div>
    </div>
  );
};

const InteractionWrapper: React.FC<{ id: string, onNavigate: (destId: string) => void, variables: Record<string, any> }> = ({ id, onNavigate, variables }) => {
  const currentPageId = useCanvasStore(state => state.currentPageId);
  const node = useCanvasStore(state => state.pages[currentPageId].nodes[id]);
  if (!node) return null;

  const hasInteraction = node.interactions && node.interactions.length > 0;

  return (
    <motion.div 
      layoutId={id}
      className={`absolute ${hasInteraction ? 'cursor-pointer pointer-events-auto' : 'pointer-events-none'}`}
      style={{
        left: node.x,
        top: node.y,
        width: node.width,
        height: node.height,
        transform: `rotate(${node.rotation}deg)`,
        opacity: node.opacity,
        backgroundColor: node.fills.find(f => f.visible)?.color || 'transparent',
        borderRadius: typeof (node as any).cornerRadius === 'number' ? (node as any).cornerRadius : 0,
      }}
      onClick={(e) => {
        if (hasInteraction) {
          e.stopPropagation();
          const int = node.interactions[0]; // Just use first for now
          
          // Evaluate condition
          if (int.condition) {
             const varValue = variables[int.condition.variable];
             const targetValue = int.condition.value;
             let satisfied = false;
             switch (int.condition.operator) {
                case '==': satisfied = varValue === targetValue; break;
                case '!=': satisfied = varValue !== targetValue; break;
                case '>': satisfied = varValue > targetValue; break;
                case '<': satisfied = varValue < targetValue; break;
             }
             if (!satisfied) return;
          }

          if (int.action === 'navigate' && int.destinationId) {
             onNavigate(int.destinationId);
          } else if (int.action === 'url' && int.url) {
             window.open(int.url, '_blank');
          }
        }
      }}
    >
      {node.type === 'text' && (
        <div style={{
          fontFamily: (node as any).fontFamily,
          fontSize: (node as any).fontSize,
          fontWeight: (node as any).fontWeight,
          textAlign: (node as any).textAlignHorizontal as any,
          color: node.fills.find(f => f.visible)?.color || 'black',
          width: '100%',
          height: '100%'
        }}>
          {(node as any).characters}
        </div>
      )}
      {(node as any).children && (node as any).children.map((childId: string) => (
        <InteractionWrapper key={childId} id={childId} onNavigate={onNavigate} variables={variables} />
      ))}
    </motion.div>
  );
};
