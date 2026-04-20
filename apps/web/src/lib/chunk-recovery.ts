import React from 'react'

// Chunk recovery utilities for handling chunk loading errors

export interface ChunkRecoveryOptions {
  maxRetries?: number
  retryDelay?: number
  clearCache?: boolean
  hardReset?: boolean
}

export class ChunkRecovery {
  private static instance: ChunkRecovery
  private retryAttempts = new Map<string, number>()
  private readonly defaultOptions: Required<ChunkRecoveryOptions> = {
    maxRetries: 3,
    retryDelay: 1000,
    clearCache: true,
    hardReset: false
  }

  static getInstance(): ChunkRecovery {
    if (!ChunkRecovery.instance) {
      ChunkRecovery.instance = new ChunkRecovery()
    }
    return ChunkRecovery.instance
  }

  // Detect if error is chunk-related
  isChunkError(error: Error | string): boolean {
    const message = typeof error === 'string' ? error : error.message
    return (
      message.includes('Loading chunk') ||
      message.includes('ChunkLoadError') ||
      message.includes('timeout') ||
      message.includes('_next/static/chunks') ||
      message.includes('Failed to fetch dynamically imported module') ||
      message.includes('Network error')
    )
  }

  // Get retry count for a specific chunk
  getRetryCount(chunkId: string): number {
    return this.retryAttempts.get(chunkId) || 0
  }

  // Increment retry count
  incrementRetry(chunkId: string): number {
    const current = this.getRetryCount(chunkId)
    this.retryAttempts.set(chunkId, current + 1)
    return current + 1
  }

  // Reset retry count
  resetRetry(chunkId: string): void {
    this.retryAttempts.delete(chunkId)
  }

  // Clear browser cache for chunks
  async clearChunkCache(): Promise<void> {
    if ('caches' in window) {
      try {
        const cacheNames = await caches.keys()
        const chunkCaches = cacheNames.filter(name => 
          name.includes('next-data') || 
          name.includes('chunks') || 
          name.includes('__next')
        )
        
        await Promise.all(chunkCaches.map(name => caches.delete(name)))
        console.log('Cleared chunk caches:', chunkCaches)
      } catch (error) {
        console.warn('Failed to clear chunk caches:', error)
      }
    }
  }

  // Clear all application data
  async clearAllData(): Promise<void> {
    try {
      // Clear storages
      localStorage.clear()
      sessionStorage.clear()
      
      // Clear all caches
      if ('caches' in window) {
        const cacheNames = await caches.keys()
        await Promise.all(cacheNames.map(name => caches.delete(name)))
      }
      
      console.log('Cleared all application data')
    } catch (error) {
      console.warn('Failed to clear all data:', error)
    }
  }

  // Retry loading a chunk
  async retryChunk(
    chunkId: string, 
    options: Partial<ChunkRecoveryOptions> = {}
  ): Promise<boolean> {
    const opts = { ...this.defaultOptions, ...options }
    const retryCount = this.getRetryCount(chunkId)

    if (retryCount >= opts.maxRetries) {
      console.warn(`Max retries (${opts.maxRetries}) exceeded for chunk: ${chunkId}`)
      return false
    }

    this.incrementRetry(chunkId)

    try {
      // Clear cache if requested
      if (opts.clearCache) {
        await this.clearChunkCache()
      }

      // Wait before retry
      if (opts.retryDelay > 0) {
        await new Promise(resolve => setTimeout(resolve, opts.retryDelay))
      }

      // Force reload
      if (opts.hardReset) {
        await this.clearAllData()
        window.location.href = `${window.location.origin}${window.location.pathname}?t=${Date.now()}`
      } else {
        window.location.reload()
      }

      return true
    } catch (error) {
      console.error(`Failed to retry chunk ${chunkId}:`, error)
      return false
    }
  }

  // Generate cache-busting URL
  getCacheBustingUrl(url: string): string {
    const separator = url.includes('?') ? '&' : '?'
    return `${url}${separator}_t=${Date.now()}`
  }

  // Check if browser is online
  isOnline(): boolean {
    return navigator.onLine
  }

  // Wait for connection to be restored
  async waitForConnection(timeout = 30000): Promise<boolean> {
    if (this.isOnline()) return true

    const startTime = Date.now()
    
    return new Promise((resolve) => {
      const checkConnection = () => {
        if (navigator.onLine) {
          resolve(true)
          return
        }
        
        if (Date.now() - startTime > timeout) {
          resolve(false)
          return
        }
        
        setTimeout(checkConnection, 1000)
      }
      
      checkConnection()
    })
  }

  // Get diagnostic information
  getDiagnostics(): {
    online: boolean
    connectionType?: string
    retryAttempts: Record<string, number>
    userAgent: string
    timestamp: string
  } {
    const retryAttempts: Record<string, number> = {}
    this.retryAttempts.forEach((count, id) => {
      retryAttempts[id] = count
    })

    return {
      online: this.isOnline(),
      connectionType: (navigator as any).connection?.effectiveType,
      retryAttempts,
      userAgent: navigator.userAgent,
      timestamp: new Date().toISOString()
    }
  }
}

// Export singleton instance
export const chunkRecovery = ChunkRecovery.getInstance()

// Hook for React components
export function useChunkRecovery() {
  const [isRecovering, setIsRecovering] = React.useState(false)
  const [diagnostics, setDiagnostics] = React.useState(() => chunkRecovery.getDiagnostics())

  const retry = React.useCallback(async (chunkId: string, options?: Partial<ChunkRecoveryOptions>) => {
    setIsRecovering(true)
    try {
      const success = await chunkRecovery.retryChunk(chunkId, options)
      setDiagnostics(chunkRecovery.getDiagnostics())
      return success
    } finally {
      setIsRecovering(false)
    }
  }, [])

  const clearCache = React.useCallback(async () => {
    await chunkRecovery.clearChunkCache()
    setDiagnostics(chunkRecovery.getDiagnostics())
  }, [])

  const clearAll = React.useCallback(async () => {
    await chunkRecovery.clearAllData()
    setDiagnostics(chunkRecovery.getDiagnostics())
  }, [])

  return {
    retry,
    clearCache,
    clearAll,
    isRecovering,
    diagnostics,
    isChunkError: chunkRecovery.isChunkError.bind(chunkRecovery),
    getRetryCount: chunkRecovery.getRetryCount.bind(chunkRecovery),
    resetRetry: chunkRecovery.resetRetry.bind(chunkRecovery),
    isOnline: chunkRecovery.isOnline(),
    waitForConnection: chunkRecovery.waitForConnection.bind(chunkRecovery)
  }
}
