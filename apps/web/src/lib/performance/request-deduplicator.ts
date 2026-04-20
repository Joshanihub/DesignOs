'use client'

import { useState, useCallback, useEffect } from 'react'

interface PendingRequest {
  promise: Promise<any>
  resolve: (value: any) => void
  reject: (error: any) => void
  timestamp: number
}

interface RequestConfig {
  timeout?: number
  retryAttempts?: number
  retryDelay?: number
}

class RequestDeduplicator {
  private pendingRequests = new Map<string, PendingRequest>()
  private requestHistory = new Map<string, number>()
  private defaultConfig: RequestConfig = {
    timeout: 30000, // 30 seconds
    retryAttempts: 3,
    retryDelay: 1000, // 1 second
  }

  private generateKey(url: string, options?: RequestInit): string {
    const method = options?.method || 'GET'
    const body = options?.body ? JSON.stringify(options.body) : ''
    const headers = options?.headers ? JSON.stringify(options.headers) : ''
    return `${method}:${url}:${body}:${headers}`
  }

  async execute<T>(
    url: string,
    fetcher: () => Promise<T>,
    options?: RequestInit,
    config?: RequestConfig
  ): Promise<T> {
    const key = this.generateKey(url, options)
    const finalConfig = { ...this.defaultConfig, ...config }

    // Check if we recently made this exact request
    const recentRequest = this.requestHistory.get(key)
    if (recentRequest && Date.now() - recentRequest < 1000) {
      // If request was made less than 1 second ago, wait for it
      const pending = this.pendingRequests.get(key)
      if (pending) {
        return pending.promise
      }
    }

    // Check if request is already pending
    if (this.pendingRequests.has(key)) {
      return this.pendingRequests.get(key)!.promise
    }

    // Create new pending request
    let resolve: (value: any) => void
    let reject: (error: any) => void
    
    const promise = new Promise<T>((res, rej) => {
      resolve = res
      reject = rej
    })

    const pendingRequest: PendingRequest = {
      promise,
      resolve: resolve!,
      reject: reject!,
      timestamp: Date.now(),
    }

    this.pendingRequests.set(key, pendingRequest)
    this.requestHistory.set(key, Date.now())

    // Execute the request with retry logic
    this.executeWithRetry(fetcher, finalConfig)
      .then((result) => {
        pendingRequest.resolve(result)
        this.cleanup(key)
      })
      .catch((error) => {
        pendingRequest.reject(error)
        this.cleanup(key)
      })

    // Set timeout
    if (finalConfig.timeout) {
      setTimeout(() => {
        if (this.pendingRequests.has(key)) {
          const pending = this.pendingRequests.get(key)!
          pending.reject(new Error('Request timeout'))
          this.cleanup(key)
        }
      }, finalConfig.timeout)
    }

    return promise
  }

  private async executeWithRetry<T>(
    fetcher: () => Promise<T>,
    config: RequestConfig,
    attempt: number = 1
  ): Promise<T> {
    try {
      return await fetcher()
    } catch (error) {
      if (attempt < (config.retryAttempts || 3)) {
        // Exponential backoff
        const delay = (config.retryDelay || 1000) * Math.pow(2, attempt - 1)
        await new Promise(resolve => setTimeout(resolve, delay))
        return this.executeWithRetry(fetcher, config, attempt + 1)
      }
      throw error
    }
  }

  private cleanup(key: string): void {
    this.pendingRequests.delete(key)
    
    // Clean old request history (keep only last 100 requests per key)
    const history = Array.from(this.requestHistory.entries())
    if (history.length > 100) {
      const toDelete = history.slice(0, history.length - 100)
      toDelete.forEach(([k]) => this.requestHistory.delete(k))
    }
  }

  // Cancel a pending request
  cancel(url: string, options?: RequestInit): boolean {
    const key = this.generateKey(url, options)
    const pending = this.pendingRequests.get(key)
    
    if (pending) {
      pending.reject(new Error('Request cancelled'))
      this.cleanup(key)
      return true
    }
    
    return false
  }

  // Cancel all pending requests
  cancelAll(): void {
    for (const [key, pending] of this.pendingRequests.entries()) {
      pending.reject(new Error('All requests cancelled'))
    }
    this.pendingRequests.clear()
    this.requestHistory.clear()
  }

  // Get statistics
  getStats() {
    return {
      pendingRequests: this.pendingRequests.size,
      requestHistory: this.requestHistory.size,
      pendingKeys: Array.from(this.pendingRequests.keys()),
    }
  }

  // Clear old request history
  clearHistory(olderThan: number = 300000): void { // Default 5 minutes
    const cutoff = Date.now() - olderThan
    for (const [key, timestamp] of this.requestHistory.entries()) {
      if (timestamp < cutoff) {
        this.requestHistory.delete(key)
      }
    }
  }
}

// Global request deduplicator instance
export const requestDeduplicator = new RequestDeduplicator()

// Enhanced fetch function with deduplication
export async function deduplicatedFetch<T>(
  url: string,
  options?: RequestInit,
  config?: RequestConfig
): Promise<T> {
  return requestDeduplicator.execute(url, async () => {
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

    return response.json()
  }, options, config)
}

// Hook for React components
export function useDeduplicatedFetch<T>(
  url: string,
  options?: RequestInit,
  config?: RequestConfig
) {
  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  const execute = useCallback(async () => {
    if (!url) return

    setLoading(true)
    setError(null)

    try {
      const result = await deduplicatedFetch<T>(url, options, config)
      setData(result)
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Unknown error'))
    } finally {
      setLoading(false)
    }
  }, [url, options, config])

  useEffect(() => {
    execute()
  }, [execute])

  return {
    data,
    loading,
    error,
    refetch: execute,
    cancel: () => requestDeduplicator.cancel(url, options),
  }
}

// Batch request processor
export class BatchProcessor {
  private batchQueue = new Map<string, {
    requests: Array<{
      resolve: (value: any) => void
      reject: (error: any) => void
      timestamp: number
    }>
    timeout: NodeJS.Timeout
  }>()
  private batchDelay = 50 // 50ms to collect batch requests

  async batchRequest<T>(
    key: string,
    individualRequest: () => Promise<T>,
    batchProcessor: (requests: Array<() => Promise<T>>) => Promise<T[]>
  ): Promise<T> {
    return new Promise<T>((resolve, reject) => {
      if (!this.batchQueue.has(key)) {
        this.batchQueue.set(key, {
          requests: [],
          timeout: setTimeout(() => {
            this.processBatch(key, individualRequest, batchProcessor)
          }, this.batchDelay),
        })
      }

      const batch = this.batchQueue.get(key)!
      batch.requests.push({
        resolve,
        reject,
        timestamp: Date.now(),
      })
    })
  }

  private async processBatch<T>(
    key: string,
    individualRequest: () => Promise<T>,
    batchProcessor: (requests: Array<() => Promise<T>>) => Promise<T[]>
  ): Promise<void> {
    const batch = this.batchQueue.get(key)
    if (!batch) return

    this.batchQueue.delete(key)

    try {
      // Create individual request functions for each item in batch
      const requests = batch.requests.map(() => individualRequest)
      
      // Process all requests in batch
      const results = await batchProcessor(requests)

      // Resolve individual promises
      batch.requests.forEach((request, index) => {
        request.resolve(results[index])
      })
    } catch (error) {
      // Reject all requests if batch fails
      batch.requests.forEach(request => {
        request.reject(error)
      })
    }
  }

  // Clear all pending batches
  clearAll(): void {
    for (const [key, batch] of this.batchQueue.entries()) {
      clearTimeout(batch.timeout)
      batch.requests.forEach(request => {
        request.reject(new Error('Batch cleared'))
      })
    }
    this.batchQueue.clear()
  }

  // Get batch statistics
  getStats() {
    return {
      pendingBatches: this.batchQueue.size,
      totalRequests: Array.from(this.batchQueue.values())
        .reduce((total, batch) => total + batch.requests.length, 0),
    }
  }
}

export const batchProcessor = new BatchProcessor()
