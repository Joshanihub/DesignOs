/**
 * Performance optimization hooks for DesignOS
 */

import { useCallback, useRef, useEffect, useState } from 'react'

// Debounce hook for performance optimization
export function useDebounce<T extends (...args: any[]) => any>(
  callback: T,
  delay: number
): T {
  const timeoutRef = useRef<NodeJS.Timeout | undefined>(undefined)
  
  return useCallback((...args: Parameters<T>) => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
    }
    
    timeoutRef.current = setTimeout(() => {
      callback(...args)
    }, delay)
  }, [callback, delay]) as T
}

// Throttle hook for scroll events
export function useThrottle<T extends (...args: any[]) => any>(
  callback: T,
  delay: number
): T {
  const lastRun = useRef(Date.now())
  
  return useCallback((...args: Parameters<T>) => {
    if (Date.now() - lastRun.current >= delay) {
      callback(...args)
      lastRun.current = Date.now()
    }
  }, [callback, delay]) as T
}

// Intersection Observer hook for lazy loading
export function useIntersectionObserver(
  callback: (entries: IntersectionObserverEntry[]) => void,
  options?: IntersectionObserverInit
) {
  const targetRef = useRef<HTMLElement | undefined>(undefined)
  const callbackRef = useRef(callback)
  
  useEffect(() => {
    callbackRef.current = callback
  }, [callback])
  
  useEffect(() => {
    const target = targetRef.current
    if (!target) return
    
    const observer = new IntersectionObserver(
      (entries) => callbackRef.current(entries),
      options
    )
    
    observer.observe(target)
    
    return () => {
      observer.unobserve(target)
      observer.disconnect()
    }
  }, [options])
  
  return targetRef
}

// Performance monitoring hook
export function usePerformanceMonitor(name: string) {
  const startTimeRef = useRef<number | undefined>(undefined)
  
  const start = useCallback(() => {
    startTimeRef.current = performance.now()
  }, [])
  
  const end = useCallback(() => {
    if (startTimeRef.current) {
      const duration = performance.now() - startTimeRef.current
      console.log(`${name} took ${duration.toFixed(2)}ms`)
      return duration
    }
  }, [name])
  
  return { start, end }
}

// Memory usage monitoring
export function useMemoryMonitor() {
  const getMemoryUsage = useCallback(() => {
    if ('memory' in performance) {
      const memory = (performance as any).memory
      return {
        used: Math.round(memory.usedJSHeapSize / 1048576), // MB
        total: Math.round(memory.totalJSHeapSize / 1048576), // MB
        limit: Math.round(memory.jsHeapSizeLimit / 1048576), // MB
      }
    }
    return null
  }, [])
  
  return { getMemoryUsage }
}

// Optimized scroll handler
export function useOptimizedScroll(
  callback: (scrollTop: number) => void,
  delay: number = 16 // ~60fps
) {
  const throttledCallback = useThrottle(callback, delay)
  
  useEffect(() => {
    const handleScroll = () => {
      throttledCallback(window.scrollY)
    }
    
    window.addEventListener('scroll', handleScroll, { passive: true })
    
    return () => {
      window.removeEventListener('scroll', handleScroll)
    }
  }, [throttledCallback])
}

// Image lazy loading hook
export function useLazyImage(src: string, placeholder?: string) {
  const [imageSrc, setImageSrc] = useState(placeholder)
  const [isLoading, setIsLoading] = useState(true)
  const imgRef = useRef<HTMLImageElement | undefined>(undefined)
  
  useEffect(() => {
    const img = imgRef.current
    if (!img) return
    
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const image = new Image()
            image.onload = () => {
              setImageSrc(src)
              setIsLoading(false)
            }
            image.src = src
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.1 }
    )
    
    observer.observe(img)
    
    return () => observer.disconnect()
  }, [src])
  
  return { imageSrc, isLoading, imgRef }
}
