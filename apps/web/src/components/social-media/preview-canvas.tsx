'use client'

import React, { useRef } from 'react'
import { motion } from 'framer-motion'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Heart, MessageCircle, Send, Bookmark, MoreHorizontal, RotateCw } from 'lucide-react'

interface PreviewCanvasProps {
  design: any
  platform: string
}

export default function SocialPreviewCanvas({ design, platform }: PreviewCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null)

  if (!design) return null

  const getPlatformStyle = () => {
    switch (platform) {
      case 'instagram':
        return 'max-w-[400px] bg-black text-white rounded-xl'
      case 'twitter':
        return 'max-w-[500px] bg-black text-white rounded-xl border border-white/10'
      default:
        return 'max-w-[400px] bg-white text-black rounded-xl'
    }
  }

  return (
    <div className="flex flex-col items-center justify-center p-8 bg-[var(--dark1)] rounded-2xl border border-[var(--border)] overflow-hidden">
      <h3 className="text-xs font-bold uppercase tracking-widest text-[var(--text-muted)] mb-6 flex items-center gap-2">
        <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
        Live Visual Preview
      </h3>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className={`${getPlatformStyle()} shadow-2xl overflow-hidden w-full relative group`}
        ref={containerRef}
      >
        {/* Mock Social UI */}
        {(platform === 'instagram' || platform === 'twitter') && (
           <div className="p-3 flex items-center justify-between">
              <div className="flex items-center gap-3">
                 <Avatar className="w-8 h-8 border border-[var(--gold)]/30">
                    <AvatarFallback className="bg-[var(--dark2)] text-[var(--gold)] text-[10px]">DS</AvatarFallback>
                 </Avatar>
                 <div className="flex flex-col">
                    <span className="text-[12px] font-bold">DesignOS_Official</span>
                    <span className="text-[10px] text-gray-400">Sponsored</span>
                 </div>
              </div>
              <MoreHorizontal className="w-5 h-5 text-gray-400" />
           </div>
        )}

        {/* The Actual AI Generated Design */}
        <div 
          className="aspect-square w-full relative flex flex-col justify-center items-center p-8 text-center"
          style={{ 
            backgroundColor: design.colorScheme?.background || '#000000',
            backgroundImage: `linear-gradient(rgba(0,0,0,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,0,0.1) 1px, transparent 1px)`,
            backgroundSize: '20px 20px'
          }}
        >
          {/* Headline */}
          <motion.h2 
            className="font-bold mb-4 z-10"
            style={{ 
              color: design.colorScheme?.primary?.[0] || 'var(--gold)',
              fontSize: '2rem',
              fontFamily: design.typography?.headline?.font || 'inherit',
              lineHeight: '1.2'
            }}
          >
            {design.content?.headline}
          </motion.h2>

          {/* Subheadline */}
          {design.content?.subheadline && (
            <motion.p 
              className="text-lg opacity-90 mb-6 z-10"
              style={{ 
                color: design.colorScheme?.secondary?.[0] || '#ffffff',
                fontFamily: design.typography?.body?.font || 'inherit'
              }}
            >
              {design.content.subheadline}
            </motion.p>
          )}

          {/* CTA Button */}
          {design.content?.callToAction && (
            <motion.div
              whileHover={{ scale: 1.05 }}
              className="px-6 py-3 rounded-full font-bold shadow-lg z-10 cursor-pointer"
              style={{ 
                backgroundColor: design.colorScheme?.accent?.[0] || 'var(--gold)',
                color: '#000000'
              }}
            >
              {design.content.callToAction}
            </motion.div>
          )}

          {/* Abstract visual elements (Mood/Style) */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-30">
             <div className="absolute top-[-10%] right-[-10%] w-64 h-64 rounded-full blur-[100px]" style={{ backgroundColor: design.colorScheme?.primary?.[0] }} />
             <div className="absolute bottom-[-10%] left-[-10%] w-64 h-64 rounded-full blur-[100px]" style={{ backgroundColor: design.colorScheme?.secondary?.[0] }} />
          </div>
        </div>

        {/* Platform Interactions */}
        {platform === 'instagram' && (
           <div className="p-4 space-y-3 bg-black">
              <div className="flex items-center justify-between">
                 <div className="flex items-center gap-4">
                    <Heart className="w-6 h-6" />
                    <MessageCircle className="w-6 h-6" />
                    <Send className="w-6 h-6" />
                 </div>
                 <Bookmark className="w-6 h-6" />
              </div>
              <div className="text-sm font-bold">1,248 likes</div>
              <div className="text-sm">
                 <span className="font-bold mr-2">DesignOS_Official</span>
                 <span className="text-gray-300">{design.design?.description}</span>
              </div>
           </div>
        )}

        {platform === 'twitter' && (
           <div className="p-4 border-t border-white/10 bg-black">
              <div className="flex items-center justify-between text-gray-400">
                 <MessageCircle className="w-5 h-5" />
                 <RotateCw className="w-5 h-5" />
                 <Heart className="w-5 h-5" />
                 <Send className="w-5 h-5" />
              </div>
           </div>
        )}
      </motion.div>
      
      <p className="mt-6 text-[10px] text-[var(--text-muted)] italic text-center max-w-[300px]">
        * This is a live AI-driven preview based on your design specifications. Layout elements are dynamically positioned for engagement.
      </p>
    </div>
  )
}
