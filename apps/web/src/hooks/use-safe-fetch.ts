"use client"

import { useEffect, useRef, useCallback } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { useNavigationCancellation, requestUtils } from '@/lib/request-cancellation'

// Type declarations for Next.js modules
declare module 'next/navigation' {
  export function usePathname(): string;
  export function useRouter(): {
    push: (...args: any[]) => Promise<any>;
    replace: (...args: any[]) => Promise<any>;
    back: () => void;
  };
}

// Hook to automatically cancel requests on navigation
export function useAutoCancelOnNavigation(componentId: string) {
  const pathname = usePathname()
  const router = useRouter()
  const { cancelAllRequests, cancelPageRequests } = useNavigationCancellation()
  const previousPathname = useRef(pathname)
  const isNavigating = useRef(false)

  // Cancel requests when pathname changes
  useEffect(() => {
    if (previousPathname.current !== pathname && isNavigating.current) {
      // User navigated to a new page
      const cancelled = cancelAllRequests()
      console.log(`🧹 Navigation cleanup: Cancelled ${cancelled} requests when moving from ${previousPathname.current} to ${pathname}`)
    }
    previousPathname.current = pathname
  }, [pathname, cancelAllRequests])

  // Intercept router.push to track navigation
  useEffect(() => {
    const originalPush = router.push
    const originalReplace = router.replace
    const originalBack = router.back

    const trackNavigation = () => {
      isNavigating.current = true
      // Small delay to allow navigation to complete
      setTimeout(() => {
        isNavigating.current = false
      }, 100)
    }

    router.push = (...args: any[]) => {
      trackNavigation()
      return originalPush(...args)
    }

    router.replace = (...args: any[]) => {
      trackNavigation()
      return originalReplace(...args)
    }

    router.back = () => {
      trackNavigation()
      return originalBack()
    }

    return () => {
      router.push = originalPush
      router.replace = originalReplace
      router.back = originalBack
    }
  }, [router])

  // Page-specific cleanup on unmount
  useEffect(() => {
    return () => {
      const cancelled = cancelPageRequests(componentId)
      if (cancelled > 0) {
        console.log(`🧹 Component cleanup: Cancelled ${cancelled} requests for ${componentId}`)
      }
    }
  }, [componentId, cancelPageRequests])

  return {
    cancelAllRequests,
    cancelPageRequests,
    isNavigating: isNavigating.current
  }
}

// Enhanced data fetching hook with automatic cancellation
export function useSafeFetch(componentId: string) {
  const { createRequest, cancelAllRequests } = useRequestCancellation(componentId)
  const { cancelPageRequests } = useNavigationCancellation()

  // Safe fetch with automatic cleanup
  const safeFetch = useCallback(async (
    url: string,
    options: RequestInit & { operationId?: string; timeout?: number } = {}
  ) => {
    const { operationId, timeout = 60000, ...fetchOptions } = options
    const { controller, requestId } = createRequest(operationId)

    try {
      const response = await fetch(url, {
        ...fetchOptions,
        credentials: 'include',
        signal: controller.signal
      })

      if (!response.ok) {
        // Try to parse structured error response
        let errorData
        const contentType = response.headers.get('content-type')
        
        if (contentType && contentType.includes('application/json')) {
          try {
            errorData = await response.json()
          } catch {
            // Fallback if JSON parsing fails
            throw new Error(`HTTP ${response.status}: ${response.statusText}`)
          }
        } else {
          // If not JSON, read as text to catch HTML error pages (e.g. Next.js default errors)
          const text = await response.text()
          if (text.includes('<!DOCTYPE')) {
            throw new Error(`Server error (${response.status}). The server returned an HTML page instead of JSON. This usually means a 500 error or a 404 page.`)
          }
          throw new Error(`HTTP ${response.status}: ${text || response.statusText}`)
        }
        
        throw new Error(errorData.message || errorData.error || `HTTP ${response.status}: ${response.statusText}`)
      }

      return await response.json()
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        console.log(`Request ${requestId} was cancelled`)
        // Don't throw error for cancelled requests - just log and return null
        return null
      }
      throw error
    }
  }, [createRequest])

  // Safe streaming fetch for AI generation
  const safeStreamFetch = useCallback(async (
    url: string,
    options: RequestInit & { operationId?: string; onChunk?: (chunk: any) => void; timeout?: number } = {}
  ) => {
    const { operationId, onChunk, timeout = 300000, ...fetchOptions } = options
    // Create a standalone controller for streaming requests (immune to navigation cancellation)
    const controller = new AbortController()
    const requestId = operationId || `stream_${Date.now()}`

    let timeoutId: NodeJS.Timeout | undefined
    let timeoutReached = false
    if (timeout > 0) {
      timeoutId = setTimeout(() => {
        timeoutReached = true
        controller.abort()
      }, timeout)
    }

    try {
      const response = await fetch(url, {
        ...fetchOptions,
        credentials: 'include',
        signal: controller.signal
      })

      if (!response.ok) {
        // Try to parse structured error response
        let errorData
        const contentType = response.headers.get('content-type')
        
        if (contentType && contentType.includes('application/json')) {
          try {
            errorData = await response.json()
          } catch {
            // If JSON parsing fails, use status text
            throw new Error(`HTTP ${response.status}: ${response.statusText}`)
          }
        } else {
          // If not JSON, read as text to get HTML error pages
          const text = await response.text()
          if (text.includes('<!DOCTYPE')) {
            throw new Error(`Server returned HTML error page instead of JSON. Status: ${response.status}`)
          }
          throw new Error(`HTTP ${response.status}: ${response.statusText}`)
        }
        
        // Create structured error with fallback information
        const error = new Error(errorData.error || `HTTP ${response.status}: ${response.statusText}`)
        ;(error as any).type = errorData.type || 'http_error'
        ;(error as any).status = response.status
        ;(error as any).retryable = errorData.retryable ?? false
        ;(error as any).fallbackRecommended = errorData.fallbackRecommended ?? false
        ;(error as any).fallbackOptions = errorData.fallbackOptions
        ;(error as any).provider = errorData.provider
        
        throw error
      }

      const reader = response.body?.getReader()
      const decoder = new TextDecoder()

      if (!reader) {
        throw new Error('No response body reader available')
      }

      let result = ''
      let buffer = ''
      
      while (true) {
        if (controller.signal.aborted) {
          throw new Error('Stream was cancelled')
        }

        const { done, value } = await reader.read()
        if (done) break

        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split('\n')
        
        // Keep the last part if it doesn't end with a newline
        buffer = lines.pop() || ''

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            let data: any
            try {
              data = JSON.parse(line.slice(6))
            } catch (e) {
              // Ignore JSON parse errors
              continue
            }
            // Call onChunk OUTSIDE the JSON parse try/catch so errors propagate
            if (onChunk) {
              onChunk(data)
            }
            if (data.content) {
              result += data.content
            }
          }
        }
      }
      
      // Process remaining buffer if it contains data
      if (buffer.startsWith('data: ')) {
        let data: any
        try {
          data = JSON.parse(buffer.slice(6))
        } catch (e) {
          // Ignore parsing errors
          data = null
        }
        if (data) {
          if (onChunk) {
            onChunk(data)
          }
          if (data.content) {
            result += data.content
          }
        }
      }

      return result
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        console.log(`🚫 Stream ${requestId} was cancelled`)
        // Check if it was a timeout or manual cancellation
        if (timeoutReached) {
          throw new Error('AI generation timed out. Please try again.')
        } else {
          throw new Error('AI generation was cancelled. Please try again.')
        }
      }
      throw error
    } finally {
      if (timeoutId) {
        clearTimeout(timeoutId)
      }
    }
  }, [])

  // Cleanup function
  const cleanup = useCallback(() => {
    return cancelAllRequests()
  }, [cancelAllRequests])

  return {
    safeFetch,
    safeStreamFetch,
    cleanup,
    cancelAllRequests,
    cancelPageRequests
  }
}

// Import the useRequestCancellation hook from the main file
import { useRequestCancellation } from '@/lib/request-cancellation'
