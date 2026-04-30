'use client';

import React, { useState, useEffect } from 'react';
import { useCanvasStore } from '@/store/canvas-store';
import { MousePointer2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const MultiplayerCursors: React.FC = () => {
  const others = useCanvasStore(state => state.others);
  const viewport = useCanvasStore(state => state.viewport);
  const updateCursorChat = useCanvasStore(state => state.updateCursorChat);
  
  const [isChatting, setIsChatting] = useState(false);
  const [chatText, setChatText] = useState('');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === '/' && !isChatting) {
        e.preventDefault();
        setIsChatting(true);
      }
      if (e.key === 'Escape' && isChatting) {
        setIsChatting(false);
        setChatText('');
        updateCursorChat('');
      }
      if (e.key === 'Enter' && isChatting) {
        setIsChatting(false);
        setChatText('');
        setTimeout(() => updateCursorChat(''), 3000);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isChatting, updateCursorChat]);

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      <AnimatePresence>
        {Object.values(others).map(user => (
          <motion.div
            key={user.id}
            initial={{ opacity: 0 }}
            animate={{ 
              opacity: 1,
              x: user.cursor.x * viewport.scale + viewport.x,
              y: user.cursor.y * viewport.scale + viewport.y
            }}
            exit={{ opacity: 0 }}
            transition={{ type: 'spring', damping: 30, stiffness: 200, mass: 0.5 }}
            className="absolute flex flex-col items-start gap-1 z-[60]"
          >
            <MousePointer2 
              className="w-4 h-4" 
              style={{ color: user.color, fill: user.color }} 
            />
            <div 
              className="px-1.5 py-0.5 rounded-sm text-[9px] font-bold text-white shadow-sm whitespace-nowrap"
              style={{ backgroundColor: user.color }}
            >
              {user.name}
            </div>

            {user.cursorChat && (
              <motion.div
                initial={{ scale: 0.8, opacity: 0, y: 5 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                className="bg-white text-black px-3 py-1.5 rounded-full rounded-tl-none shadow-xl text-[11px] font-medium border border-gray-200"
              >
                {user.cursorChat}
              </motion.div>
            )}
          </motion.div>
        ))}

        {/* Local Chat Bubble Simulation */}
        {isChatting && (
           <div 
             className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-auto z-[100]"
           >
              <div className="bg-[var(--gold)] text-black px-3 py-1.5 rounded-full rounded-tl-none shadow-2xl flex items-center gap-2 border-2 border-black/10">
                 <input 
                   autoFocus
                   type="text"
                   className="bg-transparent border-none outline-none text-[11px] font-bold placeholder-black/50 w-48"
                   placeholder="Type to chat..."
                   value={chatText}
                   onChange={(e) => {
                     setChatText(e.target.value);
                     updateCursorChat(e.target.value);
                   }}
                 />
              </div>
           </div>
        )}
      </AnimatePresence>
    </div>
  );
};
