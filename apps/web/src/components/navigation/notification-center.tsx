'use client'

import React, { useState, useRef, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { useNotifications } from '@/components/providers/notification-provider'
import { 
  Bell, 
  Check, 
  Trash2, 
  X, 
  Info, 
  CheckCircle, 
  AlertTriangle, 
  AlertCircle, 
  Settings,
  ExternalLink,
  ChevronRight
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { cn } from '@/lib/utils'
import Link from 'next/link'

export function NotificationCenter() {
  const { 
    notifications, 
    unreadCount, 
    isLoading, 
    markAsRead, 
    markAllAsRead, 
    deleteNotification, 
    clearAll 
  } = useNotifications()
  
  const [isOpen, setIsOpen] = useState(false)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node
      if (
        buttonRef.current &&
        !buttonRef.current.contains(target) &&
        (!panelRef.current || !panelRef.current.contains(target))
      ) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const getIcon = (type: string) => {
    switch (type) {
      case 'SUCCESS': return <CheckCircle className="w-4 h-4 text-emerald-400" />
      case 'WARNING': return <AlertTriangle className="w-4 h-4 text-amber-400" />
      case 'ERROR': return <AlertCircle className="w-4 h-4 text-red-400" />
      case 'SECURITY': return <AlertCircle className="w-4 h-4 text-purple-400" />
      default: return <Info className="w-4 h-4 text-blue-400" />
    }
  }

  return (
    <div className="relative">
      <button
        ref={buttonRef}
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 rounded-full hover:bg-[var(--mid)]/50 transition-colors duration-200 group"
        aria-label="Notifications"
      >
        <Bell className={cn(
          "w-5 h-5 transition-colors",
          isOpen ? "text-[var(--gold)]" : "text-[var(--text-muted)] group-hover:text-[var(--text)]"
        )} />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-[var(--gold)] text-[10px] font-bold text-black ring-2 ring-[var(--dark2)]">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      <AnimatePresence>
        {isOpen && (
          createPortal(
          <div className="fixed top-16 right-4 z-[9999] isolate sm:right-5" style={{ position: 'fixed', top: '60px' }}>
          <motion.div
            ref={panelRef}
            initial={{ opacity: 0, y: -4, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            className="w-[calc(100vw-2rem)] max-w-sm origin-top-right overflow-hidden rounded-lg border border-[var(--border)] bg-[var(--dark2)] shadow-lg"
          >
            <div className="flex items-center justify-between border-b border-[var(--border)] bg-[var(--dark)]/50 px-4 py-3">
              <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                Notifications
                {unreadCount > 0 && (
                  <span className="text-[10px] bg-[var(--gold)]/10 text-[var(--gold)] px-1.5 py-0.5 rounded-full border border-[var(--gold)]/20">
                    {unreadCount} new
                  </span>
                )}
              </h3>
              <div className="flex items-center gap-2">
                <button 
                  onClick={markAllAsRead}
                  className="p-1.5 rounded-md hover:bg-[var(--mid)] text-[var(--text-muted)] hover:text-[var(--text)] transition-colors"
                  title="Mark all as read"
                >
                  <Check className="w-4 h-4" />
                </button>
                <button 
                  onClick={clearAll}
                  className="p-1.5 rounded-md hover:bg-[var(--mid)] text-[var(--text-muted)] hover:text-red-400 transition-colors"
                  title="Clear all"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="max-h-[min(420px,calc(100vh-130px))] overflow-y-auto scrollbar-thin scrollbar-thumb-[var(--border)]">
              {isLoading && notifications.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 px-4 space-y-3">
                  <div className="w-8 h-8 border-2 border-[var(--gold)] border-t-transparent rounded-full animate-spin" />
                  <p className="text-xs text-[var(--text-muted)]">Fetching your notifications...</p>
                </div>
              ) : notifications.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 px-4 space-y-4 text-center">
                  <div className="w-12 h-12 rounded-full bg-[var(--dark)] flex items-center justify-center">
                    <Bell className="w-6 h-6 text-[var(--text-muted)] opacity-20" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-white">All caught up!</p>
                    <p className="text-xs text-[var(--text-muted)]">No new notifications at the moment.</p>
                  </div>
                </div>
              ) : (
                <div className="divide-y divide-[var(--border)]">
                  {notifications.map((notification) => (
                    <div 
                      key={notification.id}
                      className={cn(
                        "group relative flex gap-3 p-4 transition-colors hover:bg-[var(--mid)]/30",
                        !notification.read && "bg-[var(--gold)]/[0.03]"
                      )}
                    >
                      <div className="mt-0.5 flex-shrink-0">
                        {getIcon(notification.type)}
                      </div>
                      <div className="flex-1 space-y-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <p className={cn(
                            "text-[13px] leading-tight",
                            notification.read ? "text-[var(--text)]" : "text-white font-medium"
                          )}>
                            {notification.title}
                          </p>
                          <span className="text-[10px] text-[var(--text-muted)] whitespace-nowrap mt-0.5">
                            {new Date(notification.createdAt).toLocaleDateString() === new Date().toLocaleDateString()
                              ? new Date(notification.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                              : new Date(notification.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric' })
                            }
                          </span>
                        </div>
                        <p className="text-[12px] text-[var(--text-muted)] leading-normal line-clamp-2">
                          {notification.message}
                        </p>
                        
                        {(notification.actionUrl || !notification.read) && (
                          <div className="flex items-center gap-3 pt-1">
                            {notification.actionUrl && (
                              <Link 
                                href={notification.actionUrl}
                                onClick={() => {
                                  markAsRead(notification.id)
                                  setIsOpen(false)
                                }}
                                className="text-[11px] font-bold text-[var(--gold)] flex items-center gap-1 hover:underline"
                              >
                                {notification.actionText || 'View'}
                                <ExternalLink className="w-3 h-3" />
                              </Link>
                            )}
                            {!notification.read && (
                              <button 
                                onClick={() => markAsRead(notification.id)}
                                className="text-[11px] font-medium text-[var(--text-muted)] hover:text-white transition-colors"
                              >
                                Mark as read
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                      
                      <button 
                        onClick={() => deleteNotification(notification.id)}
                        className="absolute right-2 top-2 p-1.5 rounded-md bg-[var(--dark)] opacity-0 group-hover:opacity-100 transition-all hover:text-red-400 border border-[var(--border)]"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
            
            {notifications.length > 0 && (
              <Link 
                href="/notifications" 
                onClick={() => setIsOpen(false)}
                className="block w-full text-center py-2.5 text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] hover:text-[var(--gold)] hover:bg-[var(--dark)] transition-all border-t border-[var(--border)] bg-[var(--dark)]/30"
              >
                View all notifications
              </Link>
            )}
          </motion.div>
          </div>,
          document.body
          )
        )}
      </AnimatePresence>
    </div>
  )
}
