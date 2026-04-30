"use client"

import React, { useState, useEffect } from 'react'
import { 
  History, 
  ChevronRight, 
  Clock, 
  User, 
  RotateCcw, 
  Save, 
  Trash2,
  Check,
  AlertCircle
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'

interface Version {
  id: string
  name: string
  createdAt: string
  creator: {
    name: string | null
    avatar: string | null
  }
}

interface VersionHistoryPanelProps {
  projectId?: string
  isOpen: boolean
  onClose: () => void
  onRestore: (versionId: string) => void
  currentDesignState: any
}

export function VersionHistoryPanel({ 
  projectId, 
  isOpen, 
  onClose, 
  onRestore,
  currentDesignState
}: VersionHistoryPanelProps) {
  const [versions, setVersions] = useState<Version[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [newVersionName, setNewVersionName] = useState('')

  useEffect(() => {
    if (isOpen && projectId) {
      fetchVersions()
    }
  }, [isOpen, projectId])

  const fetchVersions = async () => {
    if (!projectId) return
    setIsLoading(true)
    try {
      const res = await fetch(`/api/projects/${projectId}/versions`)
      const data = await res.json()
      if (Array.isArray(data)) setVersions(data)
    } finally {
      setIsLoading(false)
    }
  }

  const handleSaveVersion = async () => {
    if (!projectId) return
    setIsSaving(true)
    try {
      const res = await fetch(`/api/projects/${projectId}/versions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newVersionName || `Snapshot ${new Date().toLocaleTimeString()}`,
          ...currentDesignState
        })
      })
      if (res.ok) {
        setNewVersionName('')
        fetchVersions()
      }
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.aside
          initial={{ x: 400, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: 400, opacity: 0 }}
          className="fixed top-20 right-6 bottom-6 w-80 studio-glass rounded-3xl border border-white/5 z-[60] flex flex-col overflow-hidden shadow-[0_32px_64px_rgba(0,0,0,0.5)]"
        >
          {/* Header */}
          <div className="p-6 border-b border-white/5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-500/10 rounded-lg text-blue-400">
                <History className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold tracking-tight gold-gradient-text uppercase">Version History</h3>
                <p className="text-[10px] text-text-muted font-bold uppercase tracking-widest">Restore Design Points</p>
              </div>
            </div>
            <Button variant="ghost" size="icon" onClick={onClose} className="hover:bg-white/5">
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>

          <div className="flex-1 overflow-y-auto px-6 py-6 space-y-8">
            {/* Save Current State Section */}
            <div className="space-y-4">
               <div className="text-[10px] uppercase font-black tracking-widest text-text-muted pl-1">New Milestone</div>
               <div className="p-4 bg-white/2 border border-white/5 rounded-2xl space-y-3">
                  <input 
                    type="text" 
                    placeholder="Label this version..." 
                    value={newVersionName}
                    onChange={(e) => setNewVersionName(e.target.value)}
                    className="w-full bg-white/5 border border-white/5 p-2.5 rounded-xl text-xs font-medium focus:outline-none focus:border-gold/50"
                  />
                  <Button 
                    onClick={handleSaveVersion}
                    disabled={isSaving}
                    className="w-full studio-btn-primary h-10 rounded-xl gap-2 text-[10px] font-black uppercase tracking-widest"
                  >
                    {isSaving ? (
                      <History className="w-4 h-4 animate-spin" />
                    ) : (
                      <Save className="w-3.5 h-3.5" />
                    )}
                    Snapshot Design
                  </Button>
               </div>
            </div>

            {/* Version List */}
            <div className="space-y-4">
              <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-widest text-text-muted">
                <span>Stored Milestones</span>
                <span className="bg-white/5 px-2 py-0.5 rounded">{versions.length}</span>
              </div>
              
              <div className="space-y-3">
                {isLoading ? (
                  <div className="p-12 flex flex-col items-center gap-4 text-text-muted">
                    <History className="w-8 h-8 animate-spin opacity-20" />
                    <p className="text-[10px] font-bold uppercase tracking-widest">Chronologically indexing...</p>
                  </div>
                ) : versions.length > 0 ? (
                  versions.map((ver, idx) => (
                    <motion.div
                      key={ver.id}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      className="p-4 bg-white/2 border border-white/5 rounded-2xl group hover:border-blue-500/30 transition-all hover:bg-white/4 cursor-pointer"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <Clock className="w-3 h-3 text-gold" />
                          <span className="text-[9px] font-bold uppercase tracking-widest text-text-muted">
                            {new Date(ver.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                        <div className="flex items-center gap-1">
                          <div className="w-4 h-4 rounded-full bg-white/5 flex items-center justify-center overflow-hidden">
                             {ver.creator.avatar ? <img src={ver.creator.avatar} /> : <User className="w-2.5 h-2.5" />}
                          </div>
                          <span className="text-[8px] font-black uppercase tracking-widest text-text-muted">
                             {ver.creator.name?.split(' ')[0] || 'Member'}
                          </span>
                        </div>
                      </div>
                      
                      <h4 className="text-xs font-bold text-text mb-3 group-hover:text-blue-400 transition-colors">{ver.name}</h4>
                      
                      <div className="flex gap-2">
                        <Button 
                          variant="ghost" 
                          onClick={() => onRestore(ver.id)}
                          className="h-8 flex-1 bg-white/3 border border-white/5 text-[9px] uppercase font-black tracking-widest hover:bg-blue-500 hover:text-dark transition-all gap-2"
                        >
                           Restore <RotateCcw className="w-3 h-3" />
                        </Button>
                        <Button variant="ghost" className="h-8 w-8 bg-white/3 border border-white/5 text-text-muted hover:text-red-400">
                           <Trash2 className="w-3 h-3" />
                        </Button>
                      </div>
                    </motion.div>
                  ))
                ) : (
                  <div className="p-8 bg-white/2 rounded-2xl border border-dashed border-white/10 flex flex-col items-center text-center">
                    <AlertCircle className="w-8 h-8 text-white/10 mb-3" />
                    <p className="text-xs text-text-muted font-medium">No versions saved yet.</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Footer Stats */}
          <div className="p-6 bg-white/2 border-t border-white/5">
             <div className="flex items-center justify-between">
                <span className="text-[10px] uppercase font-bold text-text-muted tracking-widest">Retention</span>
                <span className="text-[10px] font-black text-gold uppercase tracking-widest">Unlimited (Pro)</span>
             </div>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  )
}
