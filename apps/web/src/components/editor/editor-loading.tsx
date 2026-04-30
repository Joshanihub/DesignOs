'use client'

import { motion } from 'framer-motion'

export function EditorLoading() {
  return (
    <div className="min-h-screen bg-[var(--dark)] text-[var(--text)] flex items-center justify-center">
      <motion.div
        className="flex flex-col items-center gap-4"
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
      >
        <div className="relative">
          <div className="w-16 h-16 border-4 border-[var(--gold)]/20 rounded-full"></div>
          <div className="absolute top-0 left-0 w-16 h-16 border-4 border-[var(--gold)] border-t-transparent rounded-full animate-spin"></div>
        </div>
        <motion.div
          className="text-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <h2 className="text-xl font-semibold text-[var(--text)] mb-2">Loading Editor</h2>
          <p className="text-sm text-[var(--text-muted)]">Preparing your design workspace...</p>
        </motion.div>
      </motion.div>
    </div>
  )
}

