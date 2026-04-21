"use client"

import React from 'react'
import { motion } from 'framer-motion'
import { Hexagon } from 'lucide-react'

export function PremiumLoading() {
  return (
    <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-dark overflow-hidden">
      {/* Background Ambience */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-[radial-gradient(circle_at_50%_50%,rgba(255,184,0,0.03),transparent_60%)]" />
      
      <div className="relative">
        {/* Shimmer Hexagon */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ 
            opacity: [0.3, 1, 0.3],
            scale: [0.95, 1, 0.95],
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
            ease: "easeInOut"
          }}
          className="relative z-10"
        >
          <div className="relative">
             <Hexagon className="w-24 h-24 text-gold/20" strokeWidth={1} />
             <Hexagon className="w-24 h-24 text-gold absolute inset-0 blur-md opacity-30" strokeWidth={1} />
             
             {/* Core Logo Placeholder or Icon */}
             <div className="absolute inset-0 flex items-center justify-center">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
                  className="w-12 h-12 border-t-2 border-r-2 border-gold rounded-full"
                />
             </div>
          </div>
        </motion.div>

        {/* Text Fade */}
        <motion.div 
           initial={{ opacity: 0, y: 20 }}
           animate={{ opacity: 1, y: 0 }}
           transition={{ delay: 0.5 }}
           className="mt-12 text-center"
        >
           <h2 className="text-xl font-black gold-gradient-text uppercase tracking-[0.3em] mb-2">DesignOS</h2>
           <p className="text-[10px] text-text-muted font-bold uppercase tracking-[0.5em] animate-pulse">Initializing Creative Intelligence</p>
        </motion.div>
      </div>

      {/* Cinematic Horizontal Bars */}
      <motion.div 
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ duration: 1.5, ease: "circOut" }}
        className="absolute bottom-12 w-32 h-[1px] bg-gradient-to-r from-transparent via-gold to-transparent opacity-30"
      />
    </div>
  )
}
