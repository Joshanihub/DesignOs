import { useState, useCallback, useEffect, useRef } from 'react'
import { useSafeFetch } from '@/hooks/use-safe-fetch'
import { useScreenReader } from '@/hooks/use-accessibility'

// Types for performance optimization
interface PerformanceMetric {
  name: string
  value: number
  unit: string
  threshold: {
    good: number
    warning: number
    poor: number
  }
  status: 'good' | 'warning' | 'poor'
  trend?: number[]
  recommendations?: string[]
}

interface BundleAnalysis {
  totalSize: number
  gzippedSize: number
  chunks: Array<{
    name: string
    size: number
    gzippedSize: number
    modules: Array<{
      name: string
      size: number
      path: string
    }>
  }>
  dependencies: Array<{
    name: string
    version: string
    size: number
    used: boolean
  }>
}

interface RenderPerformance {
  firstContentfulPaint: number
  largestContentfulPaint: number
  cumulativeLayoutShift: number
  firstInputDelay: number
  timeToInteractive: number
  renderPath: Array<{
    component: string
    renderTime: number
    reRenderCount: number
  }>
}

interface OptimizationSuggestion {
  id: string
  type: 'bundle' | 'render' | 'network' | 'memory' | 'code'
  title: string
  description: string
  impact: 'low' | 'medium' | 'high'
  effort: 'low' | 'medium' | 'high'
  savings: {
    bundleSize?: number
    renderTime?: number
    memoryUsage?: number
  }
  implementation: {
    code?: string
    steps?: string[]
    automated?: boolean
  }
}

interface PerformanceOptimizationOptions {
  autoOptimize?: boolean
  analyzeBundle?: boolean
  analyzeRender?: boolean
  analyzeNetwork?: boolean
  analyzeMemory?: boolean
}

export function usePerformanceOptimization(options: PerformanceOptimizationOptions = {}) {
  const {
    autoOptimize = false,
    analyzeBundle = true,
    analyzeRender = true,
    analyzeNetwork = true,
    analyzeMemory = true
  } = options

  const { safeFetch } = useSafeFetch('performance-optimization')
  const { announce } = useScreenReader()
  
  const [metrics, setMetrics] = useState<PerformanceMetric[]>([])
  const [bundleAnalysis, setBundleAnalysis] = useState<BundleAnalysis | null>(null)
  const [renderPerformance, setRenderPerformance] = useState<RenderPerformance | null>(null)
  const [suggestions, setSuggestions] = useState<OptimizationSuggestion[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isOptimizing, setIsOptimizing] = useState(false)
  
  const observerRef = useRef<PerformanceObserver | null>(null)
  const analysisTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  // Analyze performance metrics
  const analyzePerformance = useCallback(async () => {
    setLoading(true)
    setError(null)
    
    try {
      const response = await safeFetch('/api/performance/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          analyzeBundle,
          analyzeRender,
          analyzeNetwork,
          analyzeMemory
        })
      })
      
      if (response) {
        const { metrics: newMetrics, bundle, render, suggestions: newSuggestions } = response
        
        // Process metrics with status calculation
        const processedMetrics = newMetrics.map((metric: PerformanceMetric) => ({
          ...metric,
          status: metric.value <= metric.threshold.good ? 'good' :
                  metric.value <= metric.threshold.warning ? 'warning' : 'poor'
        }))
        
        setMetrics(processedMetrics)
        setBundleAnalysis(bundle)
        setRenderPerformance(render)
        setSuggestions(newSuggestions)
        
        announce(`Performance analysis complete. Found ${newSuggestions.length} optimization opportunities`)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to analyze performance')
      announce('Failed to analyze performance')
    } finally {
      setLoading(false)
    }
  }, [analyzeBundle, analyzeRender, analyzeNetwork, analyzeMemory, safeFetch, announce])

  // Apply optimization
  const applyOptimization = useCallback(async (suggestion: OptimizationSuggestion) => {
    try {
      setIsOptimizing(true)
      
      const response = await safeFetch('/api/performance/optimize', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          suggestionId: suggestion.id,
          automated: suggestion.implementation.automated
        })
      })
      
      if (response) {
        // Update metrics and suggestions
        if (response.updatedMetrics) {
          setMetrics(prev => prev.map(metric => {
            const updated = response.updatedMetrics.find((m: PerformanceMetric) => m.name === metric.name)
            return updated ? { ...updated, status: updated.value <= updated.threshold.good ? 'good' :
                              updated.value <= updated.threshold.warning ? 'warning' : 'poor' } : metric
          }))
        }
        
        // Remove applied suggestion
        setSuggestions(prev => prev.filter(s => s.id !== suggestion.id))
        
        announce(`Applied optimization: ${suggestion.title}`)
        
        return response.changes
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to apply optimization')
      announce('Failed to apply optimization')
      throw err
    } finally {
      setIsOptimizing(false)
    }
  }, [safeFetch, announce])

  // Monitor performance in real-time
  const startRealTimeMonitoring = useCallback(() => {
    if (observerRef.current) return
    
    observerRef.current = new PerformanceObserver((list) => {
      const entries = list.getEntries()
      
      entries.forEach(entry => {
        if (entry.entryType === 'measure') {
          // Update render performance metrics
          setRenderPerformance(prev => prev ? {
            ...prev,
            renderPath: prev.renderPath.map(path => 
              path.component === entry.name 
                ? { ...path, renderTime: entry.duration }
                : path
            )
          } : null)
        }
      })
    })
    
    observerRef.current.observe({ entryTypes: ['measure', 'navigation', 'resource'] })
  }, [])

  // Stop real-time monitoring
  const stopRealTimeMonitoring = useCallback(() => {
    if (observerRef.current) {
      observerRef.current.disconnect()
      observerRef.current = null
    }
  }, [])

  // Generate performance report
  const generateReport = useCallback(async () => {
    try {
      const response = await safeFetch('/api/performance/report', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          metrics,
          bundleAnalysis,
          renderPerformance,
          suggestions
        })
      })
      
      if (response) {
        return response.report
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate report')
      announce('Failed to generate performance report')
    }
  }, [metrics, bundleAnalysis, renderPerformance, suggestions, safeFetch, announce])

  // Get performance score
  const getPerformanceScore = useCallback(() => {
    if (metrics.length === 0) return 0
    
    const totalScore = metrics.reduce((sum, metric) => {
      const score = metric.status === 'good' ? 100 :
                   metric.status === 'warning' ? 60 : 20
      return sum + score
    }, 0)
    
    return Math.round(totalScore / metrics.length)
  }, [metrics])

  // Get optimization priority
  const getOptimizationPriority = useCallback(() => {
    return suggestions
      .sort((a, b) => {
        // Calculate priority score based on impact and effort
        const scoreA = (a.impact === 'high' ? 3 : a.impact === 'medium' ? 2 : 1) * 
                      (a.effort === 'low' ? 3 : a.effort === 'medium' ? 2 : 1)
        const scoreB = (b.impact === 'high' ? 3 : b.impact === 'medium' ? 2 : 1) * 
                      (b.effort === 'low' ? 3 : b.effort === 'medium' ? 2 : 1)
        return scoreB - scoreA
      })
      .slice(0, 5) // Top 5 priorities
  }, [suggestions])

  // Auto-apply safe optimizations
  const applyAutoOptimizations = useCallback(async () => {
    if (!autoOptimize) return
    
    const safeSuggestions = suggestions.filter(s => 
      s.implementation.automated && 
      s.impact === 'medium' && 
      s.effort === 'low'
    )
    
    for (const suggestion of safeSuggestions) {
      try {
        await applyOptimization(suggestion)
      } catch (err) {
        console.error(`Failed to apply auto-optimization: ${suggestion.title}`, err)
      }
    }
  }, [autoOptimize, suggestions, applyOptimization])

  // Monitor performance changes
  const monitorPerformanceChanges = useCallback(() => {
    if (analysisTimeoutRef.current) {
      clearTimeout(analysisTimeoutRef.current)
    }
    
    analysisTimeoutRef.current = setTimeout(() => {
      analyzePerformance()
    }, 5000) // Analyze after 5 seconds of inactivity
  }, [analyzePerformance])

  // Cleanup
  useEffect(() => {
    return () => {
      stopRealTimeMonitoring()
      if (analysisTimeoutRef.current) {
        clearTimeout(analysisTimeoutRef.current)
      }
    }
  }, [stopRealTimeMonitoring])

  return {
    // Data
    metrics,
    bundleAnalysis,
    renderPerformance,
    suggestions,
    loading,
    error,
    isOptimizing,
    
    // Actions
    analyzePerformance,
    applyOptimization,
    generateReport,
    startRealTimeMonitoring,
    stopRealTimeMonitoring,
    applyAutoOptimizations,
    monitorPerformanceChanges,
    
    // Utilities
    getPerformanceScore,
    getOptimizationPriority,
    clearError: () => setError(null)
  }
}

// Hook for bundle optimization
export function useBundleOptimization() {
  const { safeFetch } = useSafeFetch('bundle-optimization')
  const [bundleData, setBundleData] = useState<BundleAnalysis | null>(null)
  const [optimizing, setOptimizing] = useState(false)
  
  const optimizeBundle = useCallback(async (options: {
    codeSplitting?: boolean
    treeShaking?: boolean
    minification?: boolean
    compression?: boolean
  }) => {
    setOptimizing(true)
    
    try {
      const response = await safeFetch('/api/performance/bundle/optimize', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(options)
      })
      
      if (response) {
        setBundleData(response.optimizedBundle)
        return response
      }
    } catch (err) {
      console.error('Failed to optimize bundle:', err)
    } finally {
      setOptimizing(false)
    }
  }, [safeFetch])
  
  return {
    bundleData,
    optimizing,
    optimizeBundle
  }
}

// Hook for render optimization
export function useRenderOptimization() {
  const { safeFetch } = useSafeFetch('render-optimization')
  const [renderData, setRenderData] = useState<RenderPerformance | null>(null)
  const [optimizing, setOptimizing] = useState(false)
  
  const optimizeRender = useCallback(async (options: {
    memoization?: boolean
    virtualization?: boolean
    lazyLoading?: boolean
    codeSplitting?: boolean
  }) => {
    setOptimizing(true)
    
    try {
      const response = await safeFetch('/api/performance/render/optimize', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(options)
      })
      
      if (response) {
        setRenderData(response.optimizedRender)
        return response
      }
    } catch (err) {
      console.error('Failed to optimize render:', err)
    } finally {
      setOptimizing(false)
    }
  }, [safeFetch])
  
  return {
    renderData,
    optimizing,
    optimizeRender
  }
}
