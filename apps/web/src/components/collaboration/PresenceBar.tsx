"use client"

import React, { useState, useEffect, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Users, Globe, User, Circle } from 'lucide-react'
import { cn } from '@/lib/utils'
import { 
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

interface UserPresence {
  id: string
  name: string
  avatar?: string
  color: string
  isMe?: boolean
}

// Global Presence Component (shows total users in DesignOS)
export function GlobalPresence() {
  const [activeUsers, setActiveUsers] = useState(0)

  useEffect(() => {
    // Simulated global presence for this phase
    // In production, this would subscribe to a global presence channel
    setActiveUsers(Math.floor(Math.random() * 50) + 120)
    
    const interval = setInterval(() => {
      setActiveUsers(prev => prev + (Math.random() > 0.5 ? 1 : -1))
    }, 5000)
    
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="flex items-center gap-2 px-3 py-1.5 bg-white/5 rounded-full border border-white/5 hover:bg-white/10 transition-all group">
      <div className="relative">
        <Globe className="w-3.5 h-3.5 text-gold-light group-hover:rotate-12 transition-transform" />
        <span className="absolute -top-1 -right-1 w-2 h-2 bg-green-500 rounded-full border border-dark animate-pulse" />
      </div>
      <div className="flex flex-col">
        <span className="text-[10px] font-black tracking-tighter text-text leading-none">{activeUsers}</span>
        <span className="text-[7px] font-bold uppercase tracking-widest text-text-muted leading-none mt-0.5">Online Now</span>
      </div>
    </div>
  )
}

// Project Presence Bar (shows users in the same project)
interface ProjectPresenceBarProps {
  users: UserPresence[]
}

export function ProjectPresenceBar({ users }: ProjectPresenceBarProps) {
  return (
    <TooltipProvider>
      <div className="flex items-center">
        <div className="flex -space-x-2 mr-3">
          <AnimatePresence>
            {users.map((user, idx) => (
              <Tooltip key={user.id}>
                <TooltipTrigger asChild>
                  <motion.div
                    initial={{ opacity: 0, scale: 0.5, x: -10 }}
                    animate={{ opacity: 1, scale: 1, x: 0 }}
                    exit={{ opacity: 0, scale: 0.5, x: -10 }}
                    className="relative group cursor-pointer"
                    style={{ zIndex: users.length - idx }}
                  >
                    <div 
                      className={cn(
                        "w-8 h-8 rounded-full border-2 border-dark transition-all group-hover:scale-110 flex items-center justify-center overflow-hidden bg-white/5 text-[10px] font-bold",
                        user.isMe ? "ring-2 ring-gold/50 ring-offset-2 ring-offset-dark" : ""
                      )}
                      style={{ backgroundColor: `${user.color}33`, borderColor: user.color }}
                    >
                      {user.avatar ? (
                        <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                      ) : (
                        <span style={{ color: user.color }}>{user.name.charAt(0)}</span>
                      )}
                    </div>
                  </motion.div>
                </TooltipTrigger>
                <TooltipContent side="bottom" className="bg-dark border border-white/10 text-[10px] font-bold uppercase tracking-widest">
                  {user.name} {user.isMe && '(You)'}
                </TooltipContent>
              </Tooltip>
            ))}
          </AnimatePresence>
        </div>
        
        {users.length > 3 && (
          <div className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-[10px] font-bold text-text-muted">
            +{users.length - 3}
          </div>
        )}
      </div>
    </TooltipProvider>
  )
}
