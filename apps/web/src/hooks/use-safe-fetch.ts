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
    const { operationId, timeout = 30000, ...fetchOptions } = options
    const { controller, requestId } = createRequest(operationId)

    try {
      const response = await fetch(url, {
        ...fetchOptions,
        credentials: 'include',
        signal: controller.signal
      })

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`)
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
    const { operationId, onChunk, timeout = 60000, ...fetchOptions } = options
    const { controller, requestId } = createRequest(operationId)

    let timeoutId: NodeJS.Timeout | undefined
    if (timeout > 0) {
      timeoutId = setTimeout(() => {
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
        try {
          errorData = await response.json()
        } catch {
          // If JSON parsing fails, use status text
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
      
      while (true) {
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
              if (onChunk) {
                onChunk(data)
              }
              if (data.content) {
                result += data.content
              }
            } catch (e) {
              // Ignore parsing errors
            }
          }
        }
      }

      return result
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        console.log(`🚫 Stream ${requestId} was cancelled`)
        throw new Error('Stream was cancelled due to navigation or timeout')
      }
      throw error
    } finally {
      if (timeoutId) {
        clearTimeout(timeoutId)
      }
    }
  }, [createRequest])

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
