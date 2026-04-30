"use client"

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { useToast } from '@/components/ui/use-toast'
import { SkipLink } from '@/components/accessibility/skip-link'
import { useScreenReader } from '@/hooks/use-accessibility'
import { useUnifiedAuth } from '@/hooks/use-unified-auth'
import { Navigation } from '@/components/navigation'
import { 
  Bell,
  Check,
  X,
  Settings,
  Archive,
  Trash2,
  Star,
  Clock,
  User,
  AlertTriangle,
  CheckCircle
} from 'lucide-react'

interface Notification {
  id: string
  title: string
  message: string
  type: 'INFO' | 'SUCCESS' | 'WARNING' | 'ERROR' | 'SYSTEM' | 'BILLING' | 'PROJECT' | 'AI_GENERATION' | 'COLLABORATION' | 'SECURITY'
  read: boolean
  created_at: string
  action_url?: string
  action_text?: string
  metadata?: Record<string, any>
  expires_at?: string
  updated_at: string
}

export default function NotificationsPage() {
  const { isSignedIn, isLoading, user } = useUnifiedAuth()
  const { announce } = useScreenReader()
  const router = useRouter()
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [filter, setFilter] = useState<'all' | 'unread' | 'read'>('all')
  const [loading, setLoading] = useState(true)
  const [selectedNotification, setSelectedNotification] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [counts, setCounts] = useState({ total: 0, unread: 0, read: 0 })

  useEffect(() => {
    if (!isSignedIn) {
      setLoading(false)
      return
    }

    loadNotifications()
  }, [isSignedIn, filter])

  const loadNotifications = async () => {
    try {
      setLoading(true)
      setError(null)
      
      const response = await fetch(`/api/notifications?filter=${filter}`, {
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        }
      })

      if (!response.ok) {
        throw new Error('Failed to fetch notifications')
      }

      const data = await response.json()
      setNotifications(data.notifications || [])
      setCounts(data.counts || { total: 0, unread: 0, read: 0 })
      announce(`Loaded ${data.notifications?.length || 0} notifications`)
    } catch (error) {
      console.error('Failed to load notifications:', error)
      setError('Failed to load notifications')
    } finally {
      setLoading(false)
    }
  }

  const filteredNotifications = notifications.filter(notification => {
    if (filter === 'all') return true
    if (filter === 'unread') return !notification.read
    if (filter === 'read') return notification.read
    return true
  })

  const markAsRead = async (id: string) => {
    try {
      const response = await fetch(`/api/notifications/${id}`, {
        method: 'PUT',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ read: true })
      })

      if (!response.ok) {
        throw new Error('Failed to mark notification as read')
      }

      setNotifications(prev => 
        prev.map(notification => 
          notification.id === id ? { ...notification, read: true } : notification
        )
      )
      setCounts(prev => ({
        ...prev,
        unread: Math.max(0, prev.unread - 1),
        read: prev.read + 1
      }))
      announce('Notification marked as read')
      if (selectedNotification === id) {
        setSelectedNotification(null)
      }
    } catch (error) {
      console.error('Failed to mark notification as read:', error)
      setError('Failed to mark notification as read')
    }
  }

  const markAllAsRead = async () => {
    try {
      const unreadIds = notifications.filter(n => !n.read).map(n => n.id)
      
      if (unreadIds.length === 0) {
        announce('No unread notifications to mark')
        return
      }

      const response = await fetch('/api/notifications', {
        method: 'PUT',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          ids: unreadIds,
          read: true 
        })
      })

      if (!response.ok) {
        throw new Error('Failed to mark all notifications as read')
      }

      setNotifications(prev => 
        prev.map(notification => ({ ...notification, read: true }))
      )
      setCounts(prev => ({
        ...prev,
        unread: 0,
        read: prev.total
      }))
      announce('All notifications marked as read')
      setSelectedNotification(null)
    } catch (error) {
      console.error('Failed to mark all notifications as read:', error)
      setError('Failed to mark all notifications as read')
    }
  }

  const deleteNotification = async (id: string) => {
    try {
      const notification = notifications.find(n => n.id === id)
      
      const response = await fetch(`/api/notifications/${id}`, {
        method: 'DELETE',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        }
      })

      if (!response.ok) {
        throw new Error('Failed to delete notification')
      }

      setNotifications(prev => prev.filter(n => n.id !== id))
      setCounts(prev => ({
        total: prev.total - 1,
        unread: notification?.read ? prev.unread : Math.max(0, prev.unread - 1),
        read: notification?.read ? Math.max(0, prev.read - 1) : prev.read
      }))
      announce('Notification deleted')
      if (selectedNotification === id) {
        setSelectedNotification(null)
      }
    } catch (error) {
      console.error('Failed to delete notification:', error)
      setError('Failed to delete notification')
    }
  }

  const viewNotificationDetails = (notification: Notification) => {
    setSelectedNotification(notification.id)
    announce(`Viewing details for ${notification.title}`)
  }

  const clearAll = async () => {
    try {
      if (notifications.length === 0) {
        announce('No notifications to clear')
        return
      }

      const response = await fetch(`/api/notifications?ids=${notifications.map(n => n.id).join(',')}`, {
        method: 'DELETE',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        }
      })

      if (!response.ok) {
        throw new Error('Failed to clear notifications')
      }

      setNotifications([])
      setCounts({ total: 0, unread: 0, read: 0 })
      announce('All notifications cleared')
      setSelectedNotification(null)
    } catch (error) {
      console.error('Failed to clear notifications:', error)
      setError('Failed to clear notifications')
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[var(--dark)] text-[var(--text)] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[var(--gold)] mx-auto mb-4"></div>
          <p>Loading notifications...</p>
        </div>
      </div>
    )
  }

  if (!isSignedIn) {
    return (
      <div className="min-h-screen bg-[var(--dark)] text-[var(--text)] flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-[var(--gold)] mb-4">Authentication Required</h1>
          <p className="mb-4">Please sign in to access your notifications.</p>
          <button 
            onClick={() => router.push('/sign-in')}
            className="px-4 py-2 bg-[var(--gold)] text-[var(--dark)] rounded hover:bg-[var(--gold-light)]"
          >
            Go to Sign-in
          </button>
        </div>
      </div>
    )
  }

  return (
    <>
      <SkipLink />
      
      {/* Custom Navbar - Sticky */}
      <div className="fixed top-0 left-0 right-0 z-50 bg-[var(--dark)]/95 backdrop-blur-md border-b border-[var(--border)]">
        <Navigation />
      </div>
      
      <div className="pt-20 min-h-screen bg-[var(--dark)] text-[var(--text)]">
        {/* Header */}
        <header className="border-b border-[var(--border)] bg-[var(--dark2)]/50 backdrop-blur-sm">
          <div className="max-w-7xl mx-auto px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <Bell className="w-6 h-6 text-[var(--gold)]" />
                <h1 className="text-2xl font-semibold text-[var(--text)]">Notifications</h1>
                <div className="text-sm text-[var(--text-muted)]">
                  {counts.unread} unread notifications
                </div>
              </div>
              
              <div className="flex items-center gap-4">
                <div className="flex gap-2">
                  <Button
                    variant={filter === 'all' ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => setFilter('all')}
                    className="text-sm"
                  >
                    All ({counts.total})
                  </Button>
                  <Button
                    variant={filter === 'unread' ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => setFilter('unread')}
                    className="text-sm"
                  >
                    Unread ({counts.unread})
                  </Button>
                  <Button
                    variant={filter === 'read' ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => setFilter('read')}
                    className="text-sm"
                  >
                    Read ({counts.read})
                  </Button>
                </div>
                
                <Button
                  variant="outline"
                  size="sm"
                  onClick={markAllAsRead}
                  className="text-sm text-[var(--text-muted)] border-[var(--border)]"
                >
                  Mark All as Read
                </Button>
                
                <Button
                  variant="outline"
                  size="sm"
                  onClick={clearAll}
                  disabled={notifications.length === 0}
                  className="text-sm text-[var(--text-muted)] border-[var(--border)] disabled:opacity-50"
                >
                  Clear All
                </Button>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="max-w-4xl mx-auto px-6 py-8">
          {error && (
            <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-lg">
              <div className="flex items-center gap-2 text-red-400">
                <AlertTriangle className="w-5 h-5" />
                <span>{error}</span>
              </div>
            </div>
          )}
          
          {selectedNotification ? (
            <div className="lg:col-span-3">
              <div className="bg-[var(--dark2)] border border-[var(--border)] rounded-lg p-6">
                <div className="flex items-center gap-4 mb-4">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setSelectedNotification(null)}
                    className="text-[var(--text-muted)] hover:text-[var(--text)]"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                  <h2 className="text-xl font-semibold text-[var(--text)]">Notification Details</h2>
                </div>
                
                {(() => {
                  const notification = notifications.find(n => n.id === selectedNotification)
                  if (!notification) {
                    return (
                      <div className="text-center py-8 text-[var(--text-muted)]">
                        <div className="w-12 h-12 bg-[var(--mid)] rounded-full flex items-center justify-center mx-auto mb-4">
                          <AlertTriangle className="w-6 h-6 text-[var(--text-muted)]" />
                        </div>
                        <p>Notification not found</p>
                      </div>
                    )
                  }
                  
                  return (
                    <div className="space-y-4">
                      <div className="flex items-center gap-4 mb-4">
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 ${
                          notification.type === 'SUCCESS' ? 'bg-green-500/20 text-green-400' :
                          notification.type === 'WARNING' ? 'bg-amber-500/20 text-amber-400' :
                          notification.type === 'ERROR' ? 'bg-red-500/20 text-red-400' :
                          notification.type === 'SECURITY' ? 'bg-purple-500/20 text-purple-400' :
                          notification.type === 'BILLING' ? 'bg-yellow-500/20 text-yellow-400' :
                          notification.type === 'PROJECT' ? 'bg-indigo-500/20 text-indigo-400' :
                          notification.type === 'AI_GENERATION' ? 'bg-cyan-500/20 text-cyan-400' :
                          notification.type === 'COLLABORATION' ? 'bg-pink-500/20 text-pink-400' :
                          'bg-blue-500/20 text-blue-400'
                        }`}>
                          {notification.type === 'SUCCESS' && <CheckCircle className="w-6 h-6" />}
                          {notification.type === 'WARNING' && <AlertTriangle className="w-6 h-6" />}
                          {notification.type === 'ERROR' && <X className="w-6 h-6" />}
                          {notification.type === 'SECURITY' && <AlertTriangle className="w-6 h-6" />}
                          {notification.type === 'BILLING' && <AlertTriangle className="w-6 h-6" />}
                          {notification.type === 'PROJECT' && <CheckCircle className="w-6 h-6" />}
                          {notification.type === 'AI_GENERATION' && <CheckCircle className="w-6 h-6" />}
                          {notification.type === 'COLLABORATION' && <CheckCircle className="w-6 h-6" />}
                          {notification.type === 'SYSTEM' && <Bell className="w-6 h-6" />}
                          {notification.type === 'INFO' && <Bell className="w-6 h-6" />}
                        </div>
                        <div className="flex-1">
                          <h3 className="text-2xl font-bold text-[var(--text)] mb-2">{notification.title}</h3>
                          <div className="text-sm text-[var(--text-muted)] mb-4">
                            <div className="flex items-center gap-2">
                              <Bell className="w-4 h-4" />
                              {new Date(notification.created_at).toLocaleDateString()} at {new Date(notification.created_at).toLocaleTimeString()}
                            </div>
                            <div className="flex items-center gap-2">
                              <span className={`px-2 py-1 rounded-full text-xs ${
                                notification.read ? 'bg-[var(--mid)] text-[var(--text-muted)]' : 'bg-[var(--gold)] text-[var(--dark)]'
                              }`}>
                                {notification.read ? 'Read' : 'Unread'}
                              </span>
                            </div>
                          </div>
                          <p className="text-[var(--text-muted)] leading-relaxed mb-4">
                            {notification.message}
                          </p>
                          
                          {(notification.action_url || notification.action_text) && (
                            <div className="flex gap-2">
                              <Button
                                onClick={() => {
                                  if (notification.action_url) {
                                    router.push(notification.action_url)
                                  }
                                }}
                                className="bg-[var(--gold)] hover:bg-[var(--gold-light)] text-[var(--dark)]"
                              >
                                {notification.action_text || 'View Details'}
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => markAsRead(notification.id)}
                                className="text-[var(--text-muted)] border-[var(--border)]"
                              >
                                Mark as Read
                              </Button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )
                })()}
              </div>
            </div>
          ) : (
            <>
              <div className="lg:col-span-2">
                <div className="bg-[var(--dark2)] border border-[var(--border)] rounded-lg p-6">
                  <h2 className="text-lg font-semibold text-[var(--text)] mb-4">Select Notification</h2>
                  <p className="text-sm text-[var(--text-muted)] mb-4">
                    Click on a notification to view its details.
                  </p>
                </div>
              </div>
              
              {filteredNotifications.length === 0 ? (
                <div className="text-center py-12">
                  <div className="w-16 h-16 bg-[var(--mid)] rounded-full flex items-center justify-center mx-auto mb-4">
                    <Bell className="w-8 h-8 text-[var(--text-muted)]" />
                  </div>
                  <h3 className="text-lg font-semibold text-[var(--text)] mb-2">
                    {filter === 'unread' ? 'No unread notifications' : 
                     filter === 'read' ? 'No read notifications' : 
                     'No notifications'}
                  </h3>
                  <p className="text-[var(--text-muted)]">
                    {filter === 'unread' ? 'All caught up! No unread notifications to show.' :
                     filter === 'read' ? 'No read notifications yet.' :
                     'You don\'t have any notifications yet.'}
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredNotifications.map((notification) => (
                  <div
                    key={notification.id}
                    className={`p-4 rounded-lg border transition-all cursor-pointer ${
                      notification.read 
                        ? 'bg-[var(--dark2)] border-[var(--border)] opacity-60' 
                        : 'bg-[var(--dark)] border-[var(--border)] hover:border-[var(--gold)] hover:shadow-lg'
                    }`}
                    onClick={() => viewNotificationDetails(notification)}
                  >
                    <div className="flex items-start gap-4">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                        notification.type === 'SUCCESS' ? 'bg-green-500/20 text-green-400' :
                        notification.type === 'WARNING' ? 'bg-amber-500/20 text-amber-400' :
                        notification.type === 'ERROR' ? 'bg-red-500/20 text-red-400' :
                        notification.type === 'SECURITY' ? 'bg-purple-500/20 text-purple-400' :
                        notification.type === 'BILLING' ? 'bg-yellow-500/20 text-yellow-400' :
                        notification.type === 'PROJECT' ? 'bg-indigo-500/20 text-indigo-400' :
                        notification.type === 'AI_GENERATION' ? 'bg-cyan-500/20 text-cyan-400' :
                        notification.type === 'COLLABORATION' ? 'bg-pink-500/20 text-pink-400' :
                        'bg-blue-500/20 text-blue-400'
                      }`}>
                        {notification.type === 'SUCCESS' && <CheckCircle className="w-5 h-5" />}
                        {notification.type === 'WARNING' && <AlertTriangle className="w-5 h-5" />}
                        {notification.type === 'ERROR' && <X className="w-5 h-5" />}
                        {notification.type === 'SECURITY' && <AlertTriangle className="w-5 h-5" />}
                        {notification.type === 'BILLING' && <AlertTriangle className="w-5 h-5" />}
                        {notification.type === 'PROJECT' && <CheckCircle className="w-5 h-5" />}
                        {notification.type === 'AI_GENERATION' && <CheckCircle className="w-5 h-5" />}
                        {notification.type === 'COLLABORATION' && <CheckCircle className="w-5 h-5" />}
                        {notification.type === 'SYSTEM' && <Bell className="w-5 h-5" />}
                        {notification.type === 'INFO' && <Bell className="w-5 h-5" />}
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-2">
                          <h3 className={`font-semibold text-sm ${
                            notification.read ? 'text-[var(--text-muted)]' : 'text-[var(--text)]'
                          }`}>
                            {notification.title}
                          </h3>
                          <div className="text-xs text-[var(--text-muted)]">
                            {new Date(notification.created_at).toLocaleDateString()}
                          </div>
                        </div>
                        
                        {!notification.read && (
                          <div className="w-2 h-2 bg-[var(--gold)] rounded-full"></div>
                        )}
                      </div>
                      
                      <p className={`text-sm leading-relaxed ${
                        notification.read ? 'text-[var(--text-muted)]' : 'text-[var(--text)]'
                      }`}>
                        {notification.message}
                      </p>
                      
                      {(notification.action_url || notification.action_text) && (
                        <div className="mt-3 pt-3 border-t border-[var(--border)]">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              if (notification.action_url) {
                                router.push(notification.action_url)
                              }
                            }}
                            className="text-xs"
                          >
                            {notification.action_text || 'View Details'}
                          </Button>
                        </div>
                      )}
                    </div>
                    
                    <div className="flex gap-2 ml-4">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => markAsRead(notification.id)}
                        className="text-[var(--text-muted)] hover:text-[var(--text)]"
                        aria-label={`Mark ${notification.title} as read`}
                      >
                        <Archive className="w-4 h-4" />
                      </Button>
                      
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => deleteNotification(notification.id)}
                        className="text-[var(--text-muted)] hover:text-red-400"
                        aria-label={`Delete ${notification.title}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}
                </div>
              )}
            </>
          )}
        </main>
      </div>
    </>
  )
}

