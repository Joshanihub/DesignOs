"use client"

import { useEffect, useRef } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { requestUtils } from '@/lib/request-cancellation'

// Global navigation listener component
export function NavigationRequestCanceller() {
  const pathname = usePathname()
  const router = useRouter()
  const previousPathname = useRef(pathname)

  // Cancel all requests when pathname changes (navigation)
  useEffect(() => {
    if (previousPathname.current !== pathname) {
      const cancelled = requestUtils.cancelAll()
      console.debug(`🧹 Navigation detected: ${previousPathname.current} → ${pathname}`)
      console.debug(`🚫 Cancelled ${cancelled} active requests due to navigation`)
      
      // Clear any pending operations
      if (cancelled > 0) {
        // Optional: Show toast notification for cancelled operations
        console.debug('⚠️ Some operations were cancelled due to navigation')
      }
    }
    previousPathname.current = pathname
  }, [pathname])

  // Intercept router events for more granular control
  useEffect(() => {
    const originalPush = router.push
    const originalReplace = router.replace
    const originalBack = router.back

    const handleRouteChange = () => {
      // Cancel requests immediately when route change starts
      const cancelled = requestUtils.cancelAll()
      console.debug(`🛣️ Route change initiated: ${cancelled} requests cancelled`)
    }

    // Create wrapped router methods
    const wrappedPush = (href: string, options?: any) => {
      handleRouteChange()
      return originalPush(href, options)
    }

    const wrappedReplace = (href: string, options?: any) => {
      handleRouteChange()
      return originalReplace(href, options)
    }

    const wrappedBack = () => {
      handleRouteChange()
      return originalBack()
    }

    // Only wrap if not already wrapped to avoid infinite loops
    if ((router.push as any).__wrapped) {
      return
    }

    // Assign wrapped methods
    ;(router.push as any) = wrappedPush
    ;(router.replace as any) = wrappedReplace
    ;(router.back as any) = wrappedBack

    // Mark as wrapped
    ;(router.push as any).__wrapped = true

    return () => {
      // Restore original methods
      ;(router.push as any) = originalPush
      ;(router.replace as any) = originalReplace
      ;(router.back as any) = originalBack
    }
  }, [router])

  // Cleanup on page unload
  useEffect(() => {
    const handlePageUnload = () => {
      requestUtils.cancelAll()
      console.debug('🧹 Page unloading: All requests cancelled')
    }

    window.addEventListener('beforeunload', handlePageUnload)
    window.addEventListener('pagehide', handlePageUnload)

    return () => {
      window.removeEventListener('beforeunload', handlePageUnload)
      window.removeEventListener('pagehide', handlePageUnload)
      requestUtils.cancelAll()
    }
  }, [])

  // This component doesn't render anything
  return null
}

// Hook for individual components to add page-specific cancellation
export function usePageRequestCleanup(pageId: string) {
  const pathname = usePathname()

  useEffect(() => {
    return () => {
      // Cancel page-specific requests when component unmounts
      const cancelled = requestUtils.cancelByPattern(pageId)
      if (cancelled > 0) {
        console.debug(`🧹 Page cleanup: Cancelled ${cancelled} requests for ${pageId}`)
      }
    }
  }, [pageId, pathname])

  // Cancel requests when leaving this specific page
  useEffect(() => {
    const currentPath = pathname
    
    return () => {
      // This runs when component unmounts (navigating away)
      if (pathname !== currentPath) {
        const cancelled = requestUtils.cancelByPattern(pageId)
        console.debug(`🚫 Leaving page ${pageId}: ${cancelled} requests cancelled`)
      }
    }
  }, [pageId, pathname])

  const cancelPageRequests = () => {
    return requestUtils.cancelByPattern(pageId)
  }

  return { cancelPageRequests }
}

