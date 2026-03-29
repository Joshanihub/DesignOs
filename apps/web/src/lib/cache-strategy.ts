"use client"

import { useEffect, useState, useCallback } from 'react'

// Cache configuration
export interface CacheConfig {
  // Browser caching
  enableServiceWorker: boolean
  enableHTTPCache: boolean
  enableIndexedDB: boolean
  
  // Application caching
  enableAPICache: boolean
  enableImageCache: boolean
  enableComponentCache: boolean
  
  // Cache durations (in seconds)
  apiCacheDuration: number
  imageCacheDuration: number
  componentCacheDuration: number
  staticAssetCacheDuration: number
  
  // Cache limits
  maxCacheSize: number // in bytes
  maxCacheEntries: number
  
  // Cache strategies
  cacheStrategy: 'cache-first' | 'network-first' | 'stale-while-revalidate' | 'cache-only'
}

export interface CacheEntry<T = any> {
  key: string
  value: T
  timestamp: number
  ttl: number
  hits: number
  size: number
  lastAccessed: number
}

// Cache statistics
export interface CacheStats {
  totalEntries: number
  totalSize: number
  hitRate: number
  missRate: number
  evictionRate: number
  oldestEntry: number
  newestEntry: number
  topHitEntries: CacheEntry[]
}

// Advanced cache manager
export class CacheManager {
  private config: CacheConfig
  private memoryCache: Map<string, CacheEntry> = new Map()
  private dbCache: IDBDatabase | null = null
  private stats: CacheStats = {
    totalEntries: 0,
    totalSize: 0,
    hitRate: 0,
    missRate: 0,
    evictionRate: 0,
    oldestEntry: 0,
    newestEntry: 0,
    topHitEntries: []
  }
  private hits = 0
  private misses = 0
  private evictions = 0

  constructor(config: Partial<CacheConfig> = {}) {
    this.config = {
      enableServiceWorker: true,
      enableHTTPCache: true,
      enableIndexedDB: true,
      enableAPICache: true,
      enableImageCache: true,
      enableComponentCache: true,
      apiCacheDuration: 300, // 5 minutes
      imageCacheDuration: 86400, // 24 hours
      componentCacheDuration: 3600, // 1 hour
      staticAssetCacheDuration: 31536000, // 1 year
      maxCacheSize: 50 * 1024 * 1024, // 50MB
      maxCacheEntries: 1000,
      cacheStrategy: 'stale-while-revalidate',
      ...config
    }

    this.initializeIndexedDB()
  }

  // Initialize IndexedDB for persistent caching
  private async initializeIndexedDB(): Promise<void> {
    if (!this.config.enableIndexedDB || typeof window === 'undefined') return

    return new Promise((resolve, reject) => {
      const request = indexedDB.open('DesignOSCache', 1)

      request.onerror = () => reject(request.error)
      request.onsuccess = () => {
        this.dbCache = request.result
        resolve()
      }

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result
        
        // Create object stores for different cache types
        if (!db.objectStoreNames.contains('api-cache')) {
          const apiStore = db.createObjectStore('api-cache', { keyPath: 'key' })
          apiStore.createIndex('timestamp', 'timestamp', { unique: false })
          apiStore.createIndex('ttl', 'ttl', { unique: false })
        }

        if (!db.objectStoreNames.contains('image-cache')) {
          const imageStore = db.createObjectStore('image-cache', { keyPath: 'key' })
          imageStore.createIndex('timestamp', 'timestamp', { unique: false })
          imageStore.createIndex('ttl', 'ttl', { unique: false })
        }

        if (!db.objectStoreNames.contains('component-cache')) {
          const componentStore = db.createObjectStore('component-cache', { keyPath: 'key' })
          componentStore.createIndex('timestamp', 'timestamp', { unique: false })
          componentStore.createIndex('ttl', 'ttl', { unique: false })
        }
      }
    })
  }

  // Generic cache get
  public async get<T>(key: string, type: 'memory' | 'persistent' = 'memory'): Promise<T | null> {
    const now = Date.now()

    // Try memory cache first
    if (type === 'memory') {
      const entry = this.memoryCache.get(key)
      if (entry && entry.timestamp + entry.ttl > now) {
        entry.hits++
        entry.lastAccessed = now
        this.hits++
        this.updateStats()
        return entry.value
      } else if (entry) {
        // Expired, remove it
        this.memoryCache.delete(key)
        this.evictions++
      }
    }

    // Try persistent cache
    if (type === 'persistent' && this.dbCache) {
      try {
        const transaction = this.dbCache.transaction(['api-cache', 'image-cache', 'component-cache'], 'readonly')
        
        // Try each store
        for (const storeName of ['api-cache', 'image-cache', 'component-cache']) {
          if (!this.dbCache?.objectStoreNames.contains(storeName)) continue
          
          const store = transaction.objectStore(storeName)
          const request = store.get(key)
          
          await new Promise((resolve, reject) => {
            request.onsuccess = resolve
            request.onerror = reject
          })

          const entry = request.result as CacheEntry<T>
          if (entry && entry.timestamp + entry.ttl > now) {
            entry.hits++
            entry.lastAccessed = now
            this.hits++
            
            // Move to memory cache for faster access
            this.memoryCache.set(key, entry)
            this.updateStats()
            
            return entry.value
          } else if (entry) {
            // Remove expired entry
            const deleteTransaction = this.dbCache.transaction([storeName], 'readwrite')
            deleteTransaction.objectStore(storeName).delete(key)
            this.evictions++
          }
        }
      } catch (error) {
        console.error('Cache get error:', error)
      }
    }

    this.misses++
    this.updateStats()
    return null
  }

  // Generic cache set
  public async set<T>(
    key: string, 
    value: T, 
    ttl: number = this.config.apiCacheDuration,
    type: 'memory' | 'persistent' = 'memory'
  ): Promise<void> {
    const now = Date.now()
    const size = this.calculateSize(value)

    const entry: CacheEntry<T> = {
      key,
      value,
      timestamp: now,
      ttl: ttl * 1000, // Convert to milliseconds
      hits: 0,
      size,
      lastAccessed: now
    }

    // Memory cache
    if (type === 'memory') {
      this.memoryCache.set(key, entry)
      this.enforceMemoryLimits()
    }

    // Persistent cache
    if (type === 'persistent' && this.dbCache) {
      try {
        let storeName: string
        
        // Determine store based on key pattern
        if (key.startsWith('/api/')) {
          storeName = 'api-cache'
        } else if (key.startsWith('/images/') || key.includes('image')) {
          storeName = 'image-cache'
        } else if (key.startsWith('component-')) {
          storeName = 'component-cache'
        } else {
          storeName = 'api-cache' // Default
        }

        if (!this.dbCache.objectStoreNames.contains(storeName)) return

        const transaction = this.dbCache.transaction([storeName], 'readwrite')
        const store = transaction.objectStore(storeName)
        store.put(entry)

        await new Promise((resolve, reject) => {
          transaction.oncomplete = resolve
          transaction.onerror = reject
        })

        this.enforcePersistentLimits(storeName)
      } catch (error) {
        console.error('Cache set error:', error)
      }
    }

    this.updateStats()
  }

  // API response caching
  public async cacheAPIResponse(url: string, response: any, ttl?: number): Promise<void> {
    if (!this.config.enableAPICache) return
    
    const key = `api-${url}`
    await this.set(key, response, ttl || this.config.apiCacheDuration, 'persistent')
  }

  public async getCachedAPIResponse(url: string): Promise<any | null> {
    if (!this.config.enableAPICache) return null
    
    return this.get(`api-${url}`, 'persistent')
  }

  // Image caching
  public async cacheImage(url: string, imageData: Blob | string, ttl?: number): Promise<void> {
    if (!this.config.enableImageCache) return
    
    const key = `image-${url}`
    await this.set(key, imageData, ttl || this.config.imageCacheDuration, 'persistent')
  }

  public async getCachedImage(url: string): Promise<Blob | string | null> {
    if (!this.config.enableImageCache) return null
    
    return this.get(`image-${url}`, 'persistent')
  }

  // Component caching
  public async cacheComponent(componentName: string, componentData: any, ttl?: number): Promise<void> {
    if (!this.config.enableComponentCache) return
    
    const key = `component-${componentName}`
    await this.set(key, componentData, ttl || this.config.componentCacheDuration, 'memory')
  }

  public async getCachedComponent(componentName: string): Promise<any | null> {
    if (!this.config.enableComponentCache) return null
    
    return this.get(`component-${componentName}`, 'memory')
  }

  // Cache invalidation
  public invalidate(pattern: string | RegExp): void {
    const keys = Array.from(this.memoryCache.keys())
    
    for (const key of keys) {
      if (typeof pattern === 'string') {
        if (key.includes(pattern)) {
          this.memoryCache.delete(key)
        }
      } else {
        if (pattern.test(key)) {
          this.memoryCache.delete(key)
        }
      }
    }

    // Also invalidate persistent cache
    if (this.dbCache) {
      this.invalidatePersistentCache(pattern)
    }

    this.updateStats()
  }

  private async invalidatePersistentCache(pattern: string | RegExp): Promise<void> {
    if (!this.dbCache) return

    const stores = ['api-cache', 'image-cache', 'component-cache']
    
    for (const storeName of stores) {
      if (!this.dbCache.objectStoreNames.contains(storeName)) continue

      try {
        const transaction = this.dbCache.transaction([storeName], 'readwrite')
        const store = transaction.objectStore(storeName)
        const request = store.openCursor()

        request.onsuccess = (event) => {
          const cursor = (event.target as IDBRequest).result
          if (cursor) {
            const key = cursor.key as string
            
            if (typeof pattern === 'string') {
              if (key.includes(pattern)) {
                cursor.delete()
              }
            } else {
              if (pattern.test(key)) {
                cursor.delete()
              }
            }
            
            cursor.continue()
          }
        }
      } catch (error) {
        console.error('Persistent cache invalidation error:', error)
      }
    }
  }

  // Cache statistics
  private updateStats(): void {
    const entries = Array.from(this.memoryCache.values())
    
    this.stats.totalEntries = entries.length
    this.stats.totalSize = entries.reduce((sum, entry) => sum + entry.size, 0)
    this.stats.hitRate = this.hits + this.misses > 0 ? (this.hits / (this.hits + this.misses)) * 100 : 0
    this.stats.missRate = this.hits + this.misses > 0 ? (this.misses / (this.hits + this.misses)) * 100 : 0
    this.stats.evictionRate = this.hits + this.misses > 0 ? (this.evictions / (this.hits + this.misses)) * 100 : 0
    
    if (entries.length > 0) {
      const timestamps = entries.map(entry => entry.timestamp)
      this.stats.oldestEntry = Math.min(...timestamps)
      this.stats.newestEntry = Math.max(...timestamps)
      
      this.stats.topHitEntries = entries
        .sort((a, b) => b.hits - a.hits)
        .slice(0, 10)
    }
  }

  public getStats(): CacheStats {
    return { ...this.stats }
  }

  // Cache size management
  private enforceMemoryLimits(): void {
    // Check size limit
    let totalSize = Array.from(this.memoryCache.values())
      .reduce((sum, entry) => sum + entry.size, 0)

    // Remove least recently used entries if over size limit
    if (totalSize > this.config.maxCacheSize) {
      const entries = Array.from(this.memoryCache.entries())
        .sort(([, a], [, b]) => a.lastAccessed - b.lastAccessed)

      while (totalSize > this.config.maxCacheSize * 0.8 && entries.length > 0) {
        const [key, entry] = entries.shift()!
        this.memoryCache.delete(key)
        totalSize -= entry.size
        this.evictions++
      }
    }

    // Check entry count limit
    if (this.memoryCache.size > this.config.maxCacheEntries) {
      const entries = Array.from(this.memoryCache.entries())
        .sort(([, a], [, b]) => a.lastAccessed - b.lastAccessed)

      while (this.memoryCache.size > this.config.maxCacheEntries * 0.8 && entries.length > 0) {
        const [key] = entries.shift()!
        this.memoryCache.delete(key)
        this.evictions++
      }
    }
  }

  private async enforcePersistentLimits(storeName: string): Promise<void> {
    if (!this.dbCache) return

    try {
      const transaction = this.dbCache.transaction([storeName], 'readonly')
      const store = transaction.objectStore(storeName)
      const request = store.getAll()

      await new Promise((resolve, reject) => {
        request.onsuccess = resolve
        request.onerror = reject
      })

      const entries = request.result as CacheEntry[]
      
      // Remove expired entries
      const now = Date.now()
      const expiredEntries = entries.filter(entry => entry.timestamp + entry.ttl <= now)
      
      if (expiredEntries.length > 0) {
        const deleteTransaction = this.dbCache.transaction([storeName], 'readwrite')
        const deleteStore = deleteTransaction.objectStore(storeName)
        
        for (const entry of expiredEntries) {
          deleteStore.delete(entry.key)
          this.evictions++
        }
      }

    } catch (error) {
      console.error('Persistent cache limit enforcement error:', error)
    }
  }

  // Utility methods
  private calculateSize(value: any): number {
    if (typeof value === 'string') {
      return value.length * 2 // UTF-16
    } else if (value instanceof Blob) {
      return value.size
    } else {
      return JSON.stringify(value).length * 2
    }
  }

  // Clear all caches
  public async clear(): Promise<void> {
    this.memoryCache.clear()
    
    if (this.dbCache) {
      const stores = ['api-cache', 'image-cache', 'component-cache']
      
      for (const storeName of stores) {
        if (!this.dbCache.objectStoreNames.contains(storeName)) continue

        try {
          const transaction = this.dbCache.transaction([storeName], 'readwrite')
          const store = transaction.objectStore(storeName)
          store.clear()
        } catch (error) {
          console.error(`Error clearing ${storeName}:`, error)
        }
      }
    }

    this.hits = 0
    this.misses = 0
    this.evictions = 0
    this.updateStats()
  }

  // Export cache data
  public async export(): Promise<any> {
    return {
      stats: this.getStats(),
      memoryEntries: Array.from(this.memoryCache.entries()).map(([entryKey, entry]) => ({
        key: entryKey,
        timestamp: entry.timestamp,
        ttl: entry.ttl,
        hits: entry.hits,
        size: entry.size,
        lastAccessed: entry.lastAccessed,
        value: undefined // Don't export actual values for privacy
      }))
    }
  }
}

// React hook for cache management
export function useCacheManager(config?: Partial<CacheConfig>) {
  const [cacheManager] = useState(() => new CacheManager(config))
  const [stats, setStats] = useState<CacheStats>(cacheManager.getStats())

  useEffect(() => {
    // Update stats periodically
    const interval = setInterval(() => {
      setStats(cacheManager.getStats())
    }, 5000)

    return () => clearInterval(interval)
  }, [cacheManager])

  const get = useCallback(<T>(key: string, type?: 'memory' | 'persistent') => {
    return cacheManager.get<T>(key, type)
  }, [cacheManager])

  const set = useCallback(<T>(key: string, value: T, ttl?: number, type?: 'memory' | 'persistent') => {
    return cacheManager.set(key, value, ttl, type)
  }, [cacheManager])

  const cacheAPIResponse = useCallback((url: string, response: any, ttl?: number) => {
    return cacheManager.cacheAPIResponse(url, response, ttl)
  }, [cacheManager])

  const getCachedAPIResponse = useCallback((url: string) => {
    return cacheManager.getCachedAPIResponse(url)
  }, [cacheManager])

  const cacheImage = useCallback((url: string, imageData: Blob | string, ttl?: number) => {
    return cacheManager.cacheImage(url, imageData, ttl)
  }, [cacheManager])

  const getCachedImage = useCallback((url: string) => {
    return cacheManager.getCachedImage(url)
  }, [cacheManager])

  const cacheComponent = useCallback((componentName: string, componentData: any, ttl?: number) => {
    return cacheManager.cacheComponent(componentName, componentData, ttl)
  }, [cacheManager])

  const getCachedComponent = useCallback((componentName: string) => {
    return cacheManager.getCachedComponent(componentName)
  }, [cacheManager])

  const invalidate = useCallback((pattern: string | RegExp) => {
    cacheManager.invalidate(pattern)
    setStats(cacheManager.getStats())
  }, [cacheManager])

  const clear = useCallback(() => {
    return cacheManager.clear()
  }, [cacheManager])

  return {
    stats,
    get,
    set,
    cacheAPIResponse,
    getCachedAPIResponse,
    cacheImage,
    getCachedImage,
    cacheComponent,
    getCachedComponent,
    invalidate,
    clear
  }
}
