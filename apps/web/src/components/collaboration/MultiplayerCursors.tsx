"use client"

import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MousePointer2 } from 'lucide-react'

interface Cursor {
  user_id: string
  name: string
  color: string
  x: number
  y: number
}

interface MultiplayerCursorsProps {
  cursors: Cursor[]
}

export function MultiplayerCursors({ cursors }: MultiplayerCursorsProps) {
  return (
    <div className="fixed inset-0 z-[100] pointer-events-none overflow-hidden">
      <AnimatePresence>
        {cursors.map((cursor) => (
          <motion.div
            key={cursor.user_id}
            className="absolute left-0 top-0 flex flex-col items-start gap-1 transition-all duration-75"
            style={{ 
              x: `${cursor.x}px`, 
              y: `${cursor.y}px`,
              zIndex: 9999
            }}
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.5 }}
          >
            <div 
              style={{ color: cursor.color }}
              className="drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]"
            >
              <MousePointer2 className="w-5 h-5 -rotate-90 fill-current" />
            </div>
            
            <motion.div 
               initial={{ opacity: 0, y: 5 }}
               animate={{ opacity: 1, y: 0 }}
               className="px-2 py-0.5 rounded-full border border-white/10 text-[9px] font-black uppercase tracking-widest text-white shadow-xl flex items-center gap-1.5 whitespace-nowrap"
               style={{ backgroundColor: cursor.color }}
            >
               {cursor.name}
            </motion.div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
