'use client'

import { useState, useEffect, useCallback, useRef } from 'react'

interface CacheEntry<T> {
  data: T
  timestamp: number
  ttl: number
}

interface CacheConfig {
  ttl: number // Time to live in milliseconds
  staleWhileRevalidate?: boolean
  revalidateOnFocus?: boolean
  revalidateOnReconnect?: boolean
}

class APICache {
  private cache = new Map<string, CacheEntry<any>>()
  private subscribers = new Map<string, Set<(data: any) => void>>()
  private pendingRequests = new Map<string, Promise<any>>()

  // Default cache configurations
  private defaultConfigs: Record<string, CacheConfig> = {
    '/api/auth/me': { ttl: 30000, revalidateOnFocus: true }, // 30 seconds
    '/api/projects': { ttl: 60000, revalidateOnFocus: true }, // 1 minute
    '/api/folders': { ttl: 60000, revalidateOnFocus: true }, // 1 minute
    '/api/notifications': { ttl: 30000, revalidateOnFocus: true }, // 30 seconds
    '/api/config/deployment-platforms': { ttl: 300000 }, // 5 minutes
    '/api/config/quick-prompts': { ttl: 300000 }, // 5 minutes
    '/api/config/shuffle-options': { ttl: 300000 }, // 5 minutes
    '/api/config/export-options': { ttl: 300000 }, // 5 minutes
  }

  private generateKey(url: string, options?: RequestInit): string {
    const method = options?.method || 'GET'
    const body = options?.body ? JSON.stringify(options.body) : ''
    return `${method}:${url}:${body}`
  }

  private isExpired(entry: CacheEntry<any>): boolean {
    return Date.now() - entry.timestamp > entry.ttl
  }

  private isStale(entry: CacheEntry<any>): boolean {
    return Date.now() - entry.timestamp > entry.ttl * 0.8 // 80% of TTL
  }

  private cleanupExpired(): void {
    const now = Date.now()
    for (const [key, entry] of this.cache.entries()) {
      if (now - entry.timestamp > entry.ttl * 2) {
        this.cache.delete(key)
        this.subscribers.delete(key)
      }
    }
  }

  async get<T>(url: string, options?: RequestInit, config?: Partial<CacheConfig>): Promise<T> {
    const key = this.generateKey(url, options)
    const cacheConfig = { ...this.defaultConfigs[url], ...config }

    // Check if request is already pending
    if (this.pendingRequests.has(key)) {
      return this.pendingRequests.get(key)
    }

    // Check cache first
    const cached = this.cache.get(key)
    if (cached && !this.isExpired(cached)) {
      // Return cached data immediately
      if (cacheConfig.staleWhileRevalidate && this.isStale(cached)) {
        // Revalidate in background
        this.revalidate<T>(url, options, config)
      }
      return cached.data
    }

    // Fetch fresh data
    const fetchPromise = this.fetchData<T>(url, options, cacheConfig)
    this.pendingRequests.set(key, fetchPromise)

    try {
      const data = await fetchPromise
      return data
    } finally {
      this.pendingRequests.delete(key)
    }
  }

  private async revalidate<T>(url: string, options?: RequestInit, config?: Partial<CacheConfig>): Promise<void> {
    try {
      // Convert Partial<CacheConfig> to CacheConfig by merging with defaults
      const cacheConfig: CacheConfig = {
        ttl: 300000, // 5 minutes default
        revalidateOnFocus: false,
        revalidateOnReconnect: false,
        ...config
      }
      await this.fetchData<T>(url, options, cacheConfig)
    } catch (error) {
      console.warn('Background revalidation failed:', error)
    }
  }

  private async fetchData<T>(url: string, options?: RequestInit, config?: CacheConfig): Promise<T> {
    const key = this.generateKey(url, options)
    
    try {
      const response = await fetch(url, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          ...options?.headers,
        },
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data = await response.json()

      // Cache the response
      this.cache.set(key, {
        data,
        timestamp: Date.now(),
        ttl: config?.ttl || 60000, // Default 1 minute
      })

      // Notify subscribers
      const subscribers = this.subscribers.get(key)
      if (subscribers) {
        subscribers.forEach(callback => callback(data))
      }

      return data
    } catch (error) {
      // Return cached data if available on error
      const cached = this.cache.get(key)
      if (cached) {
        console.warn('API request failed, returning cached data:', error)
        return cached.data
      }
      throw error
    }
  }

  subscribe(url: string, callback: (data: any) => void, options?: RequestInit): () => void {
    const key = this.generateKey(url, options)
    
    if (!this.subscribers.has(key)) {
      this.subscribers.set(key, new Set())
    }
    
    this.subscribers.get(key)!.add(callback)

    // Return unsubscribe function
    return () => {
      const subscribers = this.subscribers.get(key)
      if (subscribers) {
        subscribers.delete(callback)
        if (subscribers.size === 0) {
          this.subscribers.delete(key)
        }
      }
    }
  }

  invalidate(url: string, options?: RequestInit): void {
    const key = this.generateKey(url, options)
    this.cache.delete(key)
  }

  invalidatePattern(pattern: string): void {
    for (const key of this.cache.keys()) {
      if (key.includes(pattern)) {
        this.cache.delete(key)
      }
    }
  }

  clear(): void {
    this.cache.clear()
    this.subscribers.clear()
  }

  // Get cache statistics
  getStats() {
    return {
      size: this.cache.size,
      pendingRequests: this.pendingRequests.size,
      subscribers: this.subscribers.size,
      keys: Array.from(this.cache.keys()),
    }
  }
}

// Global cache instance
export const apiCache = new APICache()

// Hook for using the cache
export function useAPICache<T>(
  url: string,
  options?: RequestInit,
  config?: Partial<CacheConfig>
) {
  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)
  const mountedRef = useRef(true)

  const fetchData = useCallback(async () => {
    if (!mountedRef.current) return
    
    setLoading(true)
    setError(null)

    try {
      const result = await apiCache.get<T>(url, options, config)
      if (mountedRef.current) {
        setData(result)
      }
    } catch (err) {
      if (mountedRef.current) {
        setError(err instanceof Error ? err : new Error('Unknown error'))
      }
    } finally {
      if (mountedRef.current) {
        setLoading(false)
      }
    }
  }, [url, options, config])

  useEffect(() => {
    fetchData()

    // Subscribe to cache updates
    const unsubscribe = apiCache.subscribe(url, (newData) => {
      if (mountedRef.current) {
        setData(newData)
      }
    }, options)

    return () => {
      unsubscribe()
      mountedRef.current = false
    }
  }, [fetchData])

  // Revalidate on focus if enabled
  useEffect(() => {
    const cacheConfig = { ...apiCache['defaultConfigs'][url], ...config }
    if (cacheConfig.revalidateOnFocus) {
      const handleFocus = () => {
        fetchData()
      }
      window.addEventListener('focus', handleFocus)
      return () => window.removeEventListener('focus', handleFocus)
    }
  }, [fetchData, url, config])

  // Revalidate on reconnect if enabled
  useEffect(() => {
    const cacheConfig = { ...apiCache['defaultConfigs'][url], ...config }
    if (cacheConfig.revalidateOnReconnect) {
      const handleReconnect = () => {
        fetchData()
      }
      window.addEventListener('online', handleReconnect)
      return () => window.removeEventListener('online', handleReconnect)
    }
  }, [fetchData, url, config])

  return {
    data,
    loading,
    error,
    revalidate: fetchData,
    invalidate: () => apiCache.invalidate(url, options),
  }
}

// Background prefetching service
export class BackgroundPrefetcher {
  private prefetchQueue = new Set<string>()
  private isProcessing = false

  prefetch(url: string, options?: RequestInit, priority: 'high' | 'medium' | 'low' = 'low'): void {
    const key = apiCache['generateKey'](url, options)
    
    if (this.prefetchQueue.has(key)) return
    
    this.prefetchQueue.add(key)
    
    if (priority === 'high') {
      this.processQueue()
    } else if (priority === 'medium') {
      setTimeout(() => this.processQueue(), 50)
    } else {
      // Process low priority items when browser is idle
      if ('requestIdleCallback' in window) {
        requestIdleCallback(() => this.processQueue())
      } else {
        setTimeout(() => this.processQueue(), 100)
      }
    }
  }

  private async processQueue(): Promise<void> {
    if (this.isProcessing || this.prefetchQueue.size === 0) return
    
    this.isProcessing = true
    
    try {
      for (const key of this.prefetchQueue) {
        const [method, url, body] = key.split(':')
        const options = { method, body: body ? JSON.parse(body) : undefined }
        
        // Prefetch without waiting for completion
        apiCache.get(url, options).catch(() => {
          // Ignore errors during prefetch
        })
        
        this.prefetchQueue.delete(key)
      }
    } finally {
      this.isProcessing = false
    }
  }
}

export const backgroundPrefetcher = new BackgroundPrefetcher()

// Performance monitoring
export class PerformanceMonitor {
  private metrics = {
    requestCount: 0,
    cacheHits: 0,
    cacheMisses: 0,
    averageResponseTime: 0,
    totalResponseTime: 0,
  }

  recordRequest(responseTime: number, fromCache: boolean): void {
    this.metrics.requestCount++
    this.metrics.totalResponseTime += responseTime
    this.metrics.averageResponseTime = this.metrics.totalResponseTime / this.metrics.requestCount
    
    if (fromCache) {
      this.metrics.cacheHits++
    } else {
      this.metrics.cacheMisses++
    }
  }

  getMetrics() {
    return {
      ...this.metrics,
      cacheHitRate: this.metrics.requestCount > 0 
        ? (this.metrics.cacheHits / this.metrics.requestCount) * 100 
        : 0,
    }
  }

  reset(): void {
    this.metrics = {
      requestCount: 0,
      cacheHits: 0,
      cacheMisses: 0,
      averageResponseTime: 0,
      totalResponseTime: 0,
    }
  }
}

export const performanceMonitor = new PerformanceMonitor()
