"use client"

import { useEffect, useRef, useCallback } from 'react'

// Global request registry for tracking active requests
const activeRequests = new Map<string, AbortController>()

// Request Manager Class for centralized request handling
class RequestManager {
  private static instance: RequestManager
  private requestCounter = 0

  static getInstance(): RequestManager {
    if (!RequestManager.instance) {
      RequestManager.instance = new RequestManager()
    }
    return RequestManager.instance
  }

  // Create a new abortable request
  createRequest(id?: string): { controller: AbortController; requestId: string } {
    const requestId = id || `req_${++this.requestCounter}_${Date.now()}`
    const controller = new AbortController()
    
    // Cancel any existing request with same ID
    this.cancelRequest(requestId)
    
    // Store new controller
    activeRequests.set(requestId, controller)
    
    return { controller, requestId }
  }

  // Cancel specific request
  cancelRequest(requestId: string): boolean {
    const controller = activeRequests.get(requestId)
    if (controller) {
      controller.abort()
      activeRequests.delete(requestId)
      return true
    }
    return false
  }

  // Cancel all requests
  cancelAllRequests(): number {
    let cancelled = 0
    activeRequests.forEach((controller, id) => {
      controller.abort()
      activeRequests.delete(id)
      cancelled++
    })
    return cancelled
  }

  // Cancel requests by pattern
  cancelRequestsByPattern(pattern: string): number {
    let cancelled = 0
    activeRequests.forEach((controller, id) => {
      if (id.includes(pattern)) {
        controller.abort()
        activeRequests.delete(id)
        cancelled++
      }
    })
    return cancelled
  }

  // Get active request count
  getActiveRequestCount(): number {
    return activeRequests.size
  }

  // Clean up completed requests
  cleanupRequest(requestId: string): void {
    activeRequests.delete(requestId)
  }
}

// Enhanced fetch function with automatic cancellation
export async function fetchWithCancel<T>(
  url: string,
  options: RequestInit & { requestId?: string; timeout?: number } = {}
): Promise<T> {
  const requestManager = RequestManager.getInstance()
  const { requestId: customId, timeout = 30000, ...fetchOptions } = options
  
  const { controller, requestId } = requestManager.createRequest(customId)
  
  // Set up timeout
  let timeoutId: NodeJS.Timeout | undefined
  if (timeout > 0) {
    timeoutId = setTimeout(() => {
      requestManager.cancelRequest(requestId)
    }, timeout)
  }

  try {
    const response = await fetch(url, {
      ...fetchOptions,
      signal: controller.signal
    })

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`)
    }

    const data = await response.json()
    return data
  } catch (error) {
    if (error instanceof Error) {
      if (error.name === 'AbortError') {
        throw new Error('Request was cancelled')
      }
      throw error
    }
    throw new Error('Unknown fetch error')
  } finally {
    if (timeoutId) {
      clearTimeout(timeoutId)
    }
    requestManager.cleanupRequest(requestId)
  }
}

// Hook for managing requests in components
export function useRequestCancellation(componentId: string) {
  const requestManager = RequestManager.getInstance()
  const activeRequestIds = useRef<Set<string>>(new Set())

  // Create a new request with component-specific ID
  const createRequest = useCallback((operationId?: string) => {
    const requestId = `${componentId}_${operationId || 'req'}_${Date.now()}`
    const { controller, requestId: fullId } = requestManager.createRequest(requestId)
    
    activeRequestIds.current.add(fullId)
    
    return { controller, requestId: fullId }
  }, [componentId])

  // Cancel all component requests
  const cancelAllRequests = useCallback(() => {
    let cancelled = 0
    activeRequestIds.current.forEach(id => {
      if (requestManager.cancelRequest(id)) {
        cancelled++
      }
    })
    activeRequestIds.current.clear()
    return cancelled
  }, [])

  // Cancel specific request
  const cancelRequest = useCallback((requestId: string) => {
    if (activeRequestIds.current.has(requestId)) {
      requestManager.cancelRequest(requestId)
      activeRequestIds.current.delete(requestId)
      return true
    }
    return false
  }, [])

  // Auto-cleanup on unmount
  useEffect(() => {
    return () => {
      cancelAllRequests()
    }
  }, [cancelAllRequests])

  return {
    createRequest,
    cancelRequest,
    cancelAllRequests,
    getActiveRequestCount: () => activeRequestIds.current.size
  }
}

// Hook for navigation-based cancellation
export function useNavigationCancellation() {
  const requestManager = RequestManager.getInstance()

  // Cancel all requests when navigation occurs
  const cancelAllRequests = useCallback(() => {
    const cancelled = requestManager.cancelAllRequests()
    console.log(`🚫 Cancelled ${cancelled} active requests due to navigation`)
    return cancelled
  }, [])

  // Cancel requests by page pattern
  const cancelPageRequests = useCallback((pageId: string) => {
    const cancelled = requestManager.cancelRequestsByPattern(pageId)
    console.log(`🚫 Cancelled ${cancelled} requests for page: ${pageId}`)
    return cancelled
  }, [])

  return {
    cancelAllRequests,
    cancelPageRequests
  }
}

// Streaming response handler with cancellation
export async function* streamWithCancel<T>(
  response: Response,
  controller: AbortController
): AsyncGenerator<T, void, unknown> {
  const reader = response.body?.getReader()
  const decoder = new TextDecoder()

  if (!reader) {
    throw new Error('No response body reader available')
  }

  try {
    while (true) {
      // Check if aborted
      if (controller.signal.aborted) {
        throw new Error('Stream was cancelled')
      }

      const { done, value } = await reader.read()
      if (done) break

      const chunk = decoder.decode(value, { stream: true })
      const lines = chunk.split('\n')

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          try {
            const data = JSON.parse(line.slice(6))
            yield data as T
          } catch (e) {
            // Ignore parsing errors
          }
        }
      }
    }
  } finally {
    reader.releaseLock()
  }
}

// Global utility functions
export const requestUtils = {
  // Cancel all requests globally
  cancelAll: () => RequestManager.getInstance().cancelAllRequests(),
  
  // Get active request count
  getActiveCount: () => RequestManager.getInstance().getActiveRequestCount(),
  
  // Cancel requests by pattern
  cancelByPattern: (pattern: string) => 
    RequestManager.getInstance().cancelRequestsByPattern(pattern),
  
  // Check if request is active
  isActive: (requestId: string) => 
    RequestManager.getInstance().getActiveRequestCount() > 0
}

export default RequestManager
