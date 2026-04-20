import { backgroundPrefetcher } from './api-cache'

interface BackgroundTask {
  id: string
  type: 'prefetch' | 'sync' | 'cleanup'
  priority: 'high' | 'medium' | 'low'
  url?: string
  options?: RequestInit
  interval?: number // For recurring tasks
  lastRun?: number
  condition?: () => boolean // Condition to run the task
}

class BackgroundService {
  private tasks = new Map<string, BackgroundTask>()
  private isRunning = false
  private intervalId: NodeJS.Timeout | null = null

  constructor() {
    this.setupDefaultTasks()
    this.start()
  }

  private setupDefaultTasks(): void {
    // Prefetch user data when authenticated
    this.addTask({
      id: 'prefetch-user-data',
      type: 'prefetch',
      priority: 'high',
      condition: () => this.isUserAuthenticated(),
      handler: () => {
        backgroundPrefetcher.prefetch('/api/auth/me', undefined, 'high')
        backgroundPrefetcher.prefetch('/api/projects', undefined, 'high')
        backgroundPrefetcher.prefetch('/api/folders', undefined, 'high')
        backgroundPrefetcher.prefetch('/api/notifications?filter=unread', undefined, 'high')
      }
    })

    // Prefetch configuration data
    this.addTask({
      id: 'prefetch-config',
      type: 'prefetch',
      priority: 'medium',
      handler: () => {
        backgroundPrefetcher.prefetch('/api/config/deployment-platforms')
        backgroundPrefetcher.prefetch('/api/config/quick-prompts')
        backgroundPrefetcher.prefetch('/api/config/shuffle-options')
        backgroundPrefetcher.prefetch('/api/config/export-options')
      }
    })

    // Sync notifications periodically
    this.addTask({
      id: 'sync-notifications',
      type: 'sync',
      priority: 'medium',
      interval: 30000, // 30 seconds
      condition: () => this.isUserAuthenticated(),
      handler: () => {
        backgroundPrefetcher.prefetch('/api/notifications?filter=all', undefined, 'medium')
      }
    })

    // Cleanup old cache entries
    this.addTask({
      id: 'cleanup-cache',
      type: 'cleanup',
      priority: 'low',
      interval: 300000, // 5 minutes
      handler: () => {
        this.cleanupCache()
      }
    })
  }

  private isUserAuthenticated(): boolean {
    // Only check auth in browser environment
    if (typeof window === 'undefined') return false
    
    // Check for auth tokens in localStorage or cookies
    const hasToken = localStorage.getItem('accessToken') || 
                    document.cookie.includes('accessToken=') ||
                    sessionStorage.getItem('accessToken')
    return !!hasToken
  }

  private cleanupCache(): void {
    // Only clean cache in browser environment
    if (typeof window === 'undefined') return
    
    // Clean up expired cache entries
    if ('caches' in window) {
      caches.keys().then(cacheNames => {
        cacheNames.forEach(cacheName => {
          if (cacheName.includes('api-cache-')) {
            caches.open(cacheName).then(cache => {
              cache.keys().then(requests => {
                requests.forEach(request => {
                  // Remove old entries
                  if (request.url.includes('timestamp=')) {
                    const url = new URL(request.url)
                    const timestamp = parseInt(url.searchParams.get('timestamp') || '0')
                    if (Date.now() - timestamp > 300000) { // 5 minutes
                      cache.delete(request)
                    }
                  }
                })
              })
            })
          }
        })
      })
    }
  }

  addTask(task: BackgroundTask & { handler: () => void }): void {
    this.tasks.set(task.id, task)
  }

  removeTask(id: string): void {
    this.tasks.delete(id)
  }

  private async runTask(task: BackgroundTask): Promise<void> {
    try {
      if (task.condition && !task.condition()) {
        return
      }

      const now = Date.now()
      
      // Check interval for recurring tasks
      if (task.interval && task.lastRun && (now - task.lastRun) < task.interval) {
        return
      }

      // Run the task
      const handler = (task as any).handler
      if (typeof handler === 'function') {
        await handler()
      }

      // Update last run time
      task.lastRun = now
    } catch (error) {
      console.warn(`Background task ${task.id} failed:`, error)
    }
  }

  private async processQueue(): Promise<void> {
    const tasks = Array.from(this.tasks.values())
    
    // Sort by priority
    tasks.sort((a, b) => {
      const priorityOrder = { high: 0, medium: 1, low: 2 }
      return priorityOrder[a.priority] - priorityOrder[b.priority]
    })

    // Process tasks based on browser state
    for (const task of tasks) {
      if (task.priority === 'high') {
        // Run high priority tasks immediately
        await this.runTask(task)
      } else if (task.priority === 'medium') {
        // Run medium priority tasks with a small delay
        setTimeout(() => this.runTask(task), 100)
      } else {
        // Run low priority tasks when browser is idle
        if ('requestIdleCallback' in window) {
          requestIdleCallback(() => this.runTask(task))
        } else {
          setTimeout(() => this.runTask(task), 1000)
        }
      }
    }
  }

  start(): void {
    if (this.isRunning) return
    if (typeof window === 'undefined') return // Only start in browser environment

    this.isRunning = true

    // Process queue every 5 seconds
    this.intervalId = setInterval(() => {
      this.processQueue()
    }, 5000)

    // Process initial queue
    this.processQueue()

    // Set up visibility change listener
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) {
        // Page became visible, process high priority tasks
        const highPriorityTasks = Array.from(this.tasks.values())
          .filter(task => task.priority === 'high')
        
        highPriorityTasks.forEach(task => this.runTask(task))
      }
    })

    // Set up online/offline listeners
    window.addEventListener('online', () => {
      // Came back online, sync all tasks
      this.processQueue()
    })
  }

  stop(): void {
    this.isRunning = false
    if (this.intervalId) {
      clearInterval(this.intervalId)
      this.intervalId = null
    }
  }

  // Smart prefetching based on user behavior
  prefetchBasedOnBehavior(): void {
    // Only prefetch in browser environment
    if (typeof window === 'undefined') return
    
    // Prefetch data when user is likely to need it
    const currentPath = window.location.pathname

    // Dashboard prefetches
    if (currentPath === '/') {
      // User is on homepage, prefetch dashboard data
      setTimeout(() => {
        if (this.isUserAuthenticated()) {
          backgroundPrefetcher.prefetch('/api/projects', undefined, 'medium')
          backgroundPrefetcher.prefetch('/api/folders', undefined, 'medium')
        }
      }, 2000)
    }

    // AI Generator prefetches
    if (currentPath === '/ai-generator') {
      // User is on AI generator, prefetch related data
      setTimeout(() => {
        backgroundPrefetcher.prefetch('/api/config/quick-prompts', undefined, 'medium')
        backgroundPrefetcher.prefetch('/api/config/shuffle-options', undefined, 'medium')
      }, 1000)
    }

    // Settings prefetches
    if (currentPath === '/settings') {
      // User is on settings, prefetch user preferences
      setTimeout(() => {
        if (this.isUserAuthenticated()) {
          backgroundPrefetcher.prefetch('/api/user/preferences', undefined, 'medium')
        }
      }, 1000)
    }
  }

  // Get task statistics
  getStats() {
    const tasks = Array.from(this.tasks.values())
    return {
      totalTasks: tasks.length,
      running: this.isRunning,
      tasksByPriority: {
        high: tasks.filter(t => t.priority === 'high').length,
        medium: tasks.filter(t => t.priority === 'medium').length,
        low: tasks.filter(t => t.priority === 'low').length,
      },
      lastRun: tasks.map(t => ({ id: t.id, lastRun: t.lastRun }))
    }
  }
}

// Global background service instance
export const backgroundService = new BackgroundService()

// Hook for components to interact with background service
export function useBackgroundService() {
  const addTask = (task: BackgroundTask & { handler: () => void }) => {
    backgroundService.addTask(task)
  }

  const removeTask = (id: string) => {
    backgroundService.removeTask(id)
  }

  const prefetchBasedOnBehavior = () => {
    backgroundService.prefetchBasedOnBehavior()
  }

  return {
    addTask,
    removeTask,
    prefetchBasedOnBehavior,
    getStats: () => backgroundService.getStats(),
    stop: () => backgroundService.stop(),
    start: () => backgroundService.start(),
  }
}
