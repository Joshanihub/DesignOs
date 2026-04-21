'use client'

import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Image as ImageIcon, 
  Sparkles, 
  Palette, 
  RefreshCw, 
  Download,
  Share2,
  Maximize2,
  X,
  Plus
} from 'lucide-react'
import { useSafeFetch } from '@/hooks/use-safe-fetch'
import { UserStyleProfile } from '@/lib/ai/design-intelligence'

export const MoodBoardCreator = () => {
  const [profile, setProfile] = useState<UserStyleProfile | null>(null)
  const [images, setImages] = useState<string[]>([])
  const [isGenerating, setIsGenerating] = useState(false)
  const [selectedImage, setSelectedImage] = useState<string | null>(null)
  const { safeFetch } = useSafeFetch('MoodBoardCreator')

  const loadProfile = async () => {
    try {
      const data = await safeFetch('/api/intelligence/style-dna')
      setProfile(data)
      if (data) {
        generateMoodBoard(data)
      }
    } catch (error) {
      console.error('Failed to load profile:', error)
    }
  }

  useEffect(() => {
    loadProfile()
  }, [])

  const generateMoodBoard = (prof: UserStyleProfile) => {
    setIsGenerating(true)
    
    // Curated Unsplash keywords based on Style DNA and preferences
    const styleKeywords = prof.preferences.layoutStyles.join(',')
    const colorKeywords = prof.preferences.colorPalettes.join(',')
    const industry = prof.preferences.industries[0] || 'modern technology'
    
    const keywords = [
      industry,
      'abstract texture',
      'minimal architecture',
      'cinematic lighting',
      colorKeywords.split(',')[0] + ' design',
      styleKeywords.split(',')[0] + ' layout',
      'premium product photography',
      'elegant typography specimen'
    ]

    const newImages = keywords.map((keyword, i) => 
      `https://images.unsplash.com/photo-${1600000000000 + (i * 1000000)}?q=80&w=800&auto=format&fit=crop&sig=${Math.random()}`
    )
    
    // In a real app, we'd fetch actual IDs from Unsplash API
    // Using varied IDs for demonstration
    const demoImages = [
      'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=1964&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1635776062127-d379bfcba9f8?q=80&w=1932&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?q=80&w=1740&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1494438639946-1ebd1d20bf85?q=80&w=1734&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=1746&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1518655061766-48c238e8ec9e?q=80&w=1740&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1558591710-4b4a1ae0f04d?q=80&w=1887&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1563089145-599997674d42?q=80&w=1740&auto=format&fit=crop'
    ]

    setTimeout(() => {
      setImages(demoImages)
      setIsGenerating(false)
    }, 1500)
  }

  return (
    <div className="space-y-8 p-6 pb-24">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="p-3 bg-emerald-500/10 rounded-xl">
            <ImageIcon className="w-6 h-6 text-emerald-400" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white tracking-tight italic uppercase">Atmosphere Studio</h2>
            <p className="text-sm text-white/40">DNA-Generated Inspiration Board</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-3">
          <button
            onClick={() => profile && generateMoodBoard(profile)}
            disabled={isGenerating}
            className="flex items-center space-x-2 px-4 py-2 bg-white/5 hover:bg-white/10 rounded-lg transition-all text-sm text-white/60"
          >
            <RefreshCw className={`w-4 h-4 ${isGenerating ? 'animate-spin' : ''}`} />
            <span>Generate New</span>
          </button>
          <button className="p-2 bg-[#E2C284] text-black rounded-lg hover:rotate-6 transition-all">
             <Download className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Grid Layout (Bento-style) */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 auto-rows-[200px]">
        {images.map((img, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.1 }}
            onClick={() => setSelectedImage(img)}
            className={`relative group rounded-2xl overflow-hidden cursor-zoom-in border border-white/5 ${
              i === 0 ? 'md:col-span-2 md:row-span-2' : 
              i === 5 ? 'md:col-span-2' : ''
            }`}
          >
            <img 
              src={img} 
              alt={`Inspiration ${i}`}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
            />
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <div className="p-2 bg-white/10 backdrop-blur-md rounded-full border border-white/20">
                <Maximize2 className="w-5 h-5 text-white" />
              </div>
            </div>
            
            {/* Texture/Pattern overlay based on random logic for flavor */}
            {i % 3 === 0 && (
              <div className="absolute top-4 left-4 p-2 bg-black/60 backdrop-blur-md rounded-lg border border-white/10">
                <Palette className="w-3 h-3 text-[#E2C284]" />
              </div>
            )}
          </motion.div>
        ))}

        {/* Empty state / Custom Addition */}
        <motion.button
          whileHover={{ scale: 0.98 }}
          className="flex flex-col items-center justify-center border-2 border-dashed border-white/10 rounded-2xl hover:border-[#E2C284]/50 transition-colors group"
        >
          <div className="p-3 bg-white/5 rounded-full mb-2 group-hover:bg-[#E2C284]/10 transition-colors">
            <Plus className="w-5 h-5 text-white/40 group-hover:text-[#E2C284]" />
          </div>
          <span className="text-[10px] text-white/30 uppercase tracking-widest font-black group-hover:text-white/60">Manual Asset</span>
        </motion.button>
      </div>

      {/* Style Details Bar */}
      {profile && (
        <div className="bg-[#1A1A1A] border border-white/5 rounded-2xl p-6 mt-12 flex flex-wrap items-center justify-between gap-6">
          <div className="space-y-1">
             <div className="text-[10px] text-white/30 uppercase tracking-widest font-black">Detected Industry</div>
             <div className="text-sm text-white/80">{profile.preferences.industries[0] || 'General Creative'}</div>
          </div>
          <div className="h-10 w-px bg-white/10 hidden md:block" />
          <div className="space-y-2">
             <div className="text-[10px] text-white/30 uppercase tracking-widest font-black">Dominant Palettes</div>
             <div className="flex items-center space-x-2">
                {profile.preferences.colorPalettes.slice(0, 4).map((c, i) => (
                  <div key={i} className="w-4 h-4 rounded-full border border-white/10 shadow-lg" style={{ backgroundColor: c }} />
                ))}
             </div>
          </div>
          <div className="h-10 w-px bg-white/10 hidden lg:block" />
          <div className="space-y-1">
             <div className="text-[10px] text-white/30 uppercase tracking-widest font-black">Atmosphere Tags</div>
             <div className="flex flex-wrap gap-2 text-[10px] text-emerald-400/60 italic">
                {profile.learning.recommendations.slice(0, 3).map((r, i) => (
                  <span key={i}>#{r.suggestion.split(' ').join('_')}</span>
                ))}
             </div>
          </div>
          <button className="flex items-center space-x-2 px-6 py-3 bg-[#E2C284] text-black font-bold uppercase text-[10px] tracking-widest rounded-xl hover:shadow-[0_0_20px_rgba(226,194,132,0.3)] transition-all">
             <Share2 className="w-4 h-4" />
             <span>Publish Board</span>
          </button>
        </div>
      )}

      {/* Lightbox */}
      <AnimatePresence>
        {selectedImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-8 bg-black/95 backdrop-blur-xl"
            onClick={() => setSelectedImage(null)}
          >
            <motion.button
              className="absolute top-8 right-8 p-3 bg-white/5 rounded-full text-white/60 hover:text-white"
              onClick={() => setSelectedImage(null)}
            >
              <X className="w-6 h-6" />
            </motion.button>
            <motion.img
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              src={selectedImage}
              className="max-w-full max-h-full object-contain rounded-2xl shadow-2xl border border-white/10"
              onClick={(e) => e.stopPropagation()}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
