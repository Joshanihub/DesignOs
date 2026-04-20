import { useEffect, useState, useCallback } from 'react'
import { useAPICache, useBackgroundService, useAuthOptimizer, usePerformanceMonitor } from '@/lib/performance'

// Hook for optimized data fetching with all performance features
export function usePerformanceData<T>(
  url: string,
  options?: {
    prefetch?: boolean
    priority?: 'high' | 'medium' | 'low'
    cacheTTL?: number
    revalidateOnFocus?: boolean
    revalidateOnReconnect?: boolean
    authenticated?: boolean
  }
) {
  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  // Use API cache for data fetching
  const { data: cachedData, loading: cacheLoading, error: cacheError, revalidate } = useAPICache<T>(url, undefined, {
    ttl: options?.cacheTTL,
    revalidateOnFocus: options?.revalidateOnFocus,
    revalidateOnReconnect: options?.revalidateOnReconnect,
  })

  // Use background service for prefetching
  const { prefetchBasedOnBehavior } = useBackgroundService()

  // Use auth optimizer for authenticated requests
  const { isAuthenticated } = useAuthOptimizer()

  // Use performance monitor for tracking
  const { measureAsync } = usePerformanceMonitor()

  // Prefetch data if enabled
  useEffect(() => {
    if (options?.prefetch && url) {
      prefetchBasedOnBehavior()
    }
  }, [url, options?.prefetch, prefetchBasedOnBehavior])

  // Fetch data with performance tracking
  const fetchData = useCallback(async () => {
    if (!url) return

    setLoading(true)
    setError(null)

    try {
      const result = await measureAsync(`fetch_${url}`, async () => {
        if (options?.authenticated && isAuthenticated) {
          // Use authenticated fetch if needed
          const { authenticatedFetch } = await import('@/lib/performance')
          const response = await authenticatedFetch(url)
          return response.json()
        } else {
          // Use regular cached fetch
          const { PerformanceUtils } = await import('@/lib/performance')
          return PerformanceUtils.cachedFetch<T>(url)
        }
      })

      setData(result)
      return result
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error')
      setError(error)
      throw error
    } finally {
      setLoading(false)
    }
  }, [url, options?.authenticated, isAuthenticated, measureAsync])

  // Sync with cache data
  useEffect(() => {
    if (cachedData !== undefined) {
      setData(cachedData)
    }
    setError(cacheError)
  }, [cachedData, cacheError])

  return {
    data,
    loading: loading || cacheLoading,
    error: error || cacheError,
    refetch: fetchData,
    revalidate,
  }
}

// Hook for multiple API calls with batching
export function useBatchPerformanceData<T>(
  requests: Array<{
    url: string
    key: string
    options?: {
      priority?: 'high' | 'medium' | 'low'
      cacheTTL?: number
    }
  }>
) {
  const [data, setData] = useState<Record<string, T>>({})
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState<Record<string, Error>>({})

  const { measureAsync } = usePerformanceMonitor()

  const fetchBatch = useCallback(async () => {
    setLoading(true)
    setErrors({})

    try {
      const results = await measureAsync('batch_fetch', async () => {
        const { PerformanceUtils } = await import('@/lib/performance')
        const promises = requests.map(async ({ url, key, options }) => {
          try {
            const result = await PerformanceUtils.cachedFetch<T>(url, undefined, options?.cacheTTL)
            return { key, data: result, error: null }
          } catch (error) {
            return { 
              key, 
              data: null, 
              error: error instanceof Error ? error : new Error('Unknown error')
            }
          }
        })

        return Promise.all(promises)
      })

      const newData: Record<string, T> = {}
      const newErrors: Record<string, Error> = {}

      results.forEach(({ key, data, error }) => {
        if (data !== null) {
          newData[key] = data
        }
        if (error) {
          newErrors[key] = error
        }
      })

      setData(newData)
      setErrors(newErrors)
    } catch (error) {
      console.error('Batch fetch failed:', error)
    } finally {
      setLoading(false)
    }
  }, [requests, measureAsync])

  useEffect(() => {
    if (requests.length > 0) {
      fetchBatch()
    }
  }, [requests, fetchBatch])

  return {
    data,
    loading,
    errors,
    refetch: fetchBatch,
  }
}

// Hook for real-time data with background updates
export function useRealTimeData<T>(
  url: string,
  options?: {
    updateInterval?: number
    priority?: 'high' | 'medium' | 'low'
    cacheTTL?: number
  }
) {
  const { data, loading, error, refetch } = usePerformanceData<T>(url, {
    ...options,
    revalidateOnFocus: true,
    revalidateOnReconnect: true,
  })

  useEffect(() => {
    if (!options?.updateInterval) return

    const interval = setInterval(() => {
      refetch()
    }, options.updateInterval)

    return () => clearInterval(interval)
  }, [options?.updateInterval, refetch])

  return { data, loading, error, refetch }
}

// Hook for paginated data with performance optimization
export function usePaginatedPerformanceData<T>(
  baseUrl: string,
  options?: {
    pageSize?: number
    initialPage?: number
    priority?: 'high' | 'medium' | 'low'
    cacheTTL?: number
  }
) {
  const [page, setPage] = useState(options?.initialPage || 1)
  const [allData, setAllData] = useState<T[]>([])
  const pageSize = options?.pageSize || 20

  const url = `${baseUrl}?page=${page}&limit=${pageSize}`
  const { data, loading, error, refetch } = usePerformanceData<{ data: T[]; total: number }>(url, options)

  useEffect(() => {
    if (data?.data) {
      if (page === 1) {
        setAllData(data.data)
      } else {
        setAllData(prev => [...prev, ...data.data])
      }
    }
  }, [data, page])

  const loadMore = useCallback(() => {
    setPage(prev => prev + 1)
  }, [])

  const reset = useCallback(() => {
    setPage(1)
    setAllData([])
  }, [])

  return {
    data: allData,
    currentPage: page,
    hasMore: data ? allData.length < data.total : false,
    total: data?.total || 0,
    loading,
    error,
    loadMore,
    reset,
    refetch,
  }
}
