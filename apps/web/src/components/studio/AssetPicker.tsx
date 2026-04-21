"use client"

import React, { useState, useRef } from 'react'
import { 
  Upload, 
  Link as LinkIcon, 
  X, 
  Check, 
  Loader2, 
  Image as ImageIcon,
  AlertCircle,
  Plus
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { motion, AnimatePresence } from 'framer-motion'

interface AssetPickerProps {
  onSelect: (url: string) => void
  onClose: () => void
  currentUrl?: string
}

export function AssetPicker({ onSelect, onClose, currentUrl }: AssetPickerProps) {
  const [activeMode, setActiveMode] = useState<'url' | 'upload'>('url')
  const [url, setUrl] = useState(currentUrl || '')
  const [isUploading, setIsUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleUrlSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (url) {
      onSelect(url)
      onClose()
    }
  }

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setIsUploading(true)
    setError(null)

    const formData = new FormData()
    formData.append('file', file)

    try {
      const response = await fetch('/api/assets/upload', {
        method: 'POST',
        body: formData
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Upload failed')
      }

      onSelect(data.url)
      onClose()
    } catch (err: any) {
      setError(err.message)
    } finally {
      setIsUploading(false)
    }
  }

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95, y: 20 }}
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
      onClick={onClose}
    >
      <div 
        className="w-full max-w-md studio-card bg-[#111] border border-white/10 shadow-2xl"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-sm font-bold uppercase tracking-widest text-gold">Select Asset</h3>
          <button onClick={onClose} className="text-text-muted hover:text-text"><X className="w-5 h-5" /></button>
        </div>

        <div className="flex bg-white/5 rounded-xl p-1 mb-6">
          <button 
            onClick={() => setActiveMode('url')}
            className={cn(
              "flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-medium transition-all",
              activeMode === 'url' ? "bg-white/10 text-gold shadow-sm" : "text-text-muted hover:text-text"
            )}
          >
            <LinkIcon className="w-3.5 h-3.5" />
            URL
          </button>
          <button 
            onClick={() => setActiveMode('upload')}
            className={cn(
              "flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-medium transition-all",
              activeMode === 'upload' ? "bg-white/10 text-gold shadow-sm" : "text-text-muted hover:text-text"
            )}
          >
            <Upload className="w-3.5 h-3.5" />
            Upload
          </button>
        </div>

        {activeMode === 'url' ? (
          <form onSubmit={handleUrlSubmit} className="space-y-4">
            <div className="space-y-2">
              <label className="text-[10px] uppercase tracking-widest text-text-muted font-bold">Image URL</label>
              <div className="relative">
                <input 
                  autoFocus
                  className="studio-input w-full pr-10"
                  placeholder="https://example.com/logo.svg"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                />
                {url && (
                  <div className="absolute right-3 top-1/2 -translate-y-1/2">
                    <img src={url} className="w-5 h-5 object-contain" alt="Preview" onError={() => setError('Invalid image URL')} onLoad={() => setError(null)} />
                  </div>
                )}
              </div>
            </div>
            {error && <div className="flex items-center gap-2 text-red-500 text-[10px] uppercase font-bold"><AlertCircle className="w-3 h-3" /> {error}</div>}
            <Button type="submit" className="w-full studio-btn-primary h-11" disabled={!url || !!error}>Apply Asset</Button>
          </form>
        ) : (
          <div className="space-y-4">
             <div 
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-white/5 rounded-2xl p-12 flex flex-col items-center justify-center gap-4 hover:border-gold/30 hover:bg-gold/5 transition-all cursor-pointer group"
             >
                <input type="file" ref={fileInputRef} className="hidden" onChange={handleFileUpload} accept="image/*" />
                {isUploading ? (
                  <Loader2 className="w-10 h-10 text-gold animate-spin" />
                ) : (
                  <>
                    <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center group-hover:scale-110 transition-all">
                      <Upload className="w-6 h-6 text-text-muted group-hover:text-gold" />
                    </div>
                    <div className="text-center">
                      <p className="text-sm font-bold">Drop image or click to upload</p>
                      <p className="text-[10px] text-text-muted mt-1 uppercase tracking-widest">PNG, JPG, SVG, WebP (Max 5MB)</p>
                    </div>
                  </>
                )}
             </div>
             {error && <div className="flex items-center gap-2 text-red-500 text-[10px] uppercase font-bold"><AlertCircle className="w-3 h-3" /> {error}</div>}
          </div>
        )}

        <div className="mt-8 pt-6 border-t border-white/5">
           <p className="text-[10px] text-text-muted uppercase tracking-widest mb-4">Quick Presets</p>
           <div className="grid grid-cols-4 gap-3">
              {[1,2,3,4].map(i => (
                <div key={i} className="aspect-square rounded-lg bg-white/5 border border-white/5 hover:border-gold/30 cursor-pointer transition-all flex items-center justify-center">
                   <ImageIcon className="w-4 h-4 text-text-muted" />
                </div>
              ))}
           </div>
        </div>
      </div>
    </motion.div>
  )
}
