'use client'

import { useState, useEffect, useCallback } from 'react'
import { performanceMonitor as apiPerformanceMonitor } from './api-cache'
import { requestDeduplicator } from './request-deduplicator'
import { authOptimizer } from './auth-optimizer'

interface PerformanceMetrics {
  timestamp: number
  type: 'api' | 'auth' | 'cache' | 'render' | 'navigation'
  name: string
  duration: number
  success: boolean
  metadata?: Record<string, any>
}

interface PerformanceAlert {
  type: 'slow_request' | 'high_error_rate' | 'memory_usage' | 'cache_miss_rate'
  severity: 'low' | 'medium' | 'high' | 'critical'
  message: string
  timestamp: number
  metrics?: PerformanceMetrics
}

class PerformanceMonitor {
  private metrics: PerformanceMetrics[] = []
  private alerts: PerformanceAlert[] = []
  private observers: PerformanceObserver[] = []
  private config = {
    maxMetrics: 1000,
    slowRequestThreshold: 2000, // 2 seconds
    highErrorRateThreshold: 0.1, // 10%
    memoryThreshold: 0.8, // 80% of available memory
    cacheMissThreshold: 0.3, // 30% cache miss rate
  }

  constructor() {
    this.setupBrowserObservers()
    this.setupPeriodicCleanup()
  }

  private setupBrowserObservers(): void {
    if (typeof window === 'undefined') return

    // Navigation timing
    if ('PerformanceObserver' in window) {
      const navObserver = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (entry.entryType === 'navigation') {
            const navEntry = entry as PerformanceNavigationTiming
            this.recordMetric({
              timestamp: Date.now(),
              type: 'navigation',
              name: 'page_load',
              duration: navEntry.loadEventEnd - navEntry.loadEventStart,
              success: true,
              metadata: {
                domContentLoaded: navEntry.domContentLoadedEventEnd - navEntry.domContentLoadedEventStart,
                firstPaint: this.getFirstPaint(),
                firstContentfulPaint: this.getFirstContentfulPaint(),
              }
            })
          }
        }
      })
      
      navObserver.observe({ entryTypes: ['navigation'] })
      this.observers.push(navObserver)

      // Resource timing
      const resourceObserver = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (entry.entryType === 'resource') {
            const resourceEntry = entry as PerformanceResourceTiming
            this.recordMetric({
              timestamp: Date.now(),
              type: 'api',
              name: resourceEntry.name,
              duration: resourceEntry.responseEnd - resourceEntry.requestStart,
              success: resourceEntry.responseStatus < 400,
              metadata: {
                size: resourceEntry.transferSize,
                type: resourceEntry.initiatorType,
              }
            })
          }
        }
      })
      
      resourceObserver.observe({ entryTypes: ['resource'] })
      this.observers.push(resourceObserver)
    }
  }

  private getFirstPaint(): number | null {
    const paintEntries = performance.getEntriesByType('paint')
    const firstPaint = paintEntries.find(entry => entry.name === 'first-paint')
    return firstPaint ? firstPaint.startTime : null
  }

  private getFirstContentfulPaint(): number | null {
    const paintEntries = performance.getEntriesByType('paint')
    const fcp = paintEntries.find(entry => entry.name === 'first-contentful-paint')
    return fcp ? fcp.startTime : null
  }

  private setupPeriodicCleanup(): void {
    setInterval(() => {
      this.cleanupOldMetrics()
      this.checkPerformanceAlerts()
    }, 60000) // Every minute
  }

  recordMetric(metric: PerformanceMetrics): void {
    this.metrics.push(metric)
    
    // Keep only recent metrics
    if (this.metrics.length > this.config.maxMetrics) {
      this.metrics = this.metrics.slice(-this.config.maxMetrics)
    }

    // Check for immediate alerts
    this.checkImmediateAlerts(metric)
  }

  private checkImmediateAlerts(metric: PerformanceMetrics): void {
    if (metric.type === 'api' && metric.duration > this.config.slowRequestThreshold) {
      this.createAlert({
        type: 'slow_request',
        severity: 'medium',
        message: `Slow API request: ${metric.name} took ${metric.duration}ms`,
        timestamp: Date.now(),
        metrics: metric,
      })
    }

    if (!metric.success) {
      this.createAlert({
        type: 'high_error_rate',
        severity: 'high',
        message: `Failed request: ${metric.name}`,
        timestamp: Date.now(),
        metrics: metric,
      })
    }
  }

  private checkPerformanceAlerts(): void {
    const now = Date.now()
    const recentMetrics = this.metrics.filter(m => now - m.timestamp < 300000) // Last 5 minutes

    // Check error rate
    const apiMetrics = recentMetrics.filter(m => m.type === 'api')
    if (apiMetrics.length > 0) {
      const errorRate = apiMetrics.filter(m => !m.success).length / apiMetrics.length
      if (errorRate > this.config.highErrorRateThreshold) {
        this.createAlert({
          type: 'high_error_rate',
          severity: 'high',
          message: `High error rate: ${(errorRate * 100).toFixed(1)}%`,
          timestamp: now,
        })
      }
    }

    // Check memory usage
    if ('memory' in performance) {
      const memory = (performance as any).memory
      const memoryUsage = memory.usedJSHeapSize / memory.jsHeapSizeLimit
      if (memoryUsage > this.config.memoryThreshold) {
        this.createAlert({
          type: 'memory_usage',
          severity: 'medium',
          message: `High memory usage: ${(memoryUsage * 100).toFixed(1)}%`,
          timestamp: now,
        })
      }
    }

    // Check cache performance
    const cacheStats = apiPerformanceMonitor.getMetrics()
    if (cacheStats.requestCount > 0) {
      const missRate = cacheStats.cacheMisses / cacheStats.requestCount
      if (missRate > this.config.cacheMissThreshold) {
        this.createAlert({
          type: 'cache_miss_rate',
          severity: 'low',
          message: `High cache miss rate: ${(missRate * 100).toFixed(1)}%`,
          timestamp: now,
        })
      }
    }
  }

  private createAlert(alert: PerformanceAlert): void {
    // Avoid duplicate alerts
    const isDuplicate = this.alerts.some(existing => 
      existing.type === alert.type && 
      existing.message === alert.message &&
      (alert.timestamp - existing.timestamp) < 60000 // Within 1 minute
    )

    if (!isDuplicate) {
      this.alerts.push(alert)
      
      // Keep only recent alerts
      if (this.alerts.length > 100) {
        this.alerts = this.alerts.slice(-100)
      }

      // Log to console in development
      if (process.env.NODE_ENV === 'development') {
        console.warn(`Performance Alert [${alert.severity.toUpperCase()}]: ${alert.message}`)
      }
    }
  }

  private cleanupOldMetrics(): void {
    const cutoff = Date.now() - 3600000 // Keep only last hour
    this.metrics = this.metrics.filter(m => m.timestamp > cutoff)
    
    const alertCutoff = Date.now() - 1800000 // Keep alerts for 30 minutes
    this.alerts = this.alerts.filter(a => a.timestamp > alertCutoff)
  }

  // Get comprehensive performance report
  getReport() {
    const now = Date.now()
    const recentMetrics = this.metrics.filter(m => now - m.timestamp < 300000) // Last 5 minutes
    
    const apiMetrics = recentMetrics.filter(m => m.type === 'api')
    const authMetrics = recentMetrics.filter(m => m.type === 'auth')
    const navigationMetrics = recentMetrics.filter(m => m.type === 'navigation')

    return {
      summary: {
        totalRequests: apiMetrics.length,
        averageResponseTime: apiMetrics.length > 0 
          ? apiMetrics.reduce((sum, m) => sum + m.duration, 0) / apiMetrics.length 
          : 0,
        errorRate: apiMetrics.length > 0 
          ? apiMetrics.filter(m => !m.success).length / apiMetrics.length 
          : 0,
        cacheStats: apiPerformanceMonitor.getMetrics(),
        authStats: authOptimizer.getStats(),
        deduplicationStats: requestDeduplicator.getStats(),
      },
      alerts: this.alerts.slice(-10), // Last 10 alerts
      slowRequests: apiMetrics
        .filter(m => m.duration > this.config.slowRequestThreshold)
        .sort((a, b) => b.duration - a.duration)
        .slice(0, 10),
      navigation: navigationMetrics[0] || null,
      memory: 'memory' in performance ? {
        used: (performance as any).memory.usedJSHeapSize,
        total: (performance as any).memory.totalJSHeapSize,
        limit: (performance as any).memory.jsHeapSizeLimit,
      } : null,
    }
  }

  // Get metrics for specific time range
  getMetricsInTimeRange(startTime: number, endTime: number) {
    return this.metrics.filter(m => m.timestamp >= startTime && m.timestamp <= endTime)
  }

  // Get alerts by severity
  getAlertsBySeverity(severity: PerformanceAlert['severity']) {
    return this.alerts.filter(a => a.severity === severity)
  }

  // Clear all metrics and alerts
  clear(): void {
    this.metrics = []
    this.alerts = []
  }

  // Export metrics for analysis
  exportMetrics(): string {
    return JSON.stringify({
      metrics: this.metrics,
      alerts: this.alerts,
      report: this.getReport(),
      exportedAt: Date.now(),
    }, null, 2)
  }

  // Setup performance monitoring for a specific component
  measureComponent<T>(name: string, fn: () => T): T {
    const start = performance.now()
    try {
      const result = fn()
      this.recordMetric({
        timestamp: Date.now(),
        type: 'render',
        name,
        duration: performance.now() - start,
        success: true,
      })
      return result
    } catch (error) {
      this.recordMetric({
        timestamp: Date.now(),
        type: 'render',
        name,
        duration: performance.now() - start,
        success: false,
      })
      throw error
    }
  }

  // Measure async function
  async measureAsync<T>(name: string, fn: () => Promise<T>): Promise<T> {
    const start = performance.now()
    try {
      const result = await fn()
      this.recordMetric({
        timestamp: Date.now(),
        type: 'api',
        name,
        duration: performance.now() - start,
        success: true,
      })
      return result
    } catch (error) {
      this.recordMetric({
        timestamp: Date.now(),
        type: 'api',
        name,
        duration: performance.now() - start,
        success: false,
      })
      throw error
    }
  }

  // Cleanup observers
  destroy(): void {
    this.observers.forEach(observer => observer.disconnect())
    this.observers = []
    this.clear()
  }
}

// Global performance monitor instance
export const performanceMonitor = new PerformanceMonitor()

// Hook for React components
export function usePerformanceMonitor() {
  const [report, setReport] = useState(performanceMonitor.getReport())
  const [isMonitoring, setIsMonitoring] = useState(true)

  useEffect(() => {
    if (!isMonitoring) return

    const interval = setInterval(() => {
      setReport(performanceMonitor.getReport())
    }, 5000) // Update every 5 seconds

    return () => clearInterval(interval)
  }, [isMonitoring])

  const measureComponent = useCallback(<T>(name: string, fn: () => T): T => {
    return performanceMonitor.measureComponent(name, fn)
  }, [])

  const measureAsync = useCallback(async <T>(name: string, fn: () => Promise<T>): Promise<T> => {
    return performanceMonitor.measureAsync(name, fn)
  }, [])

  return {
    report,
    isMonitoring,
    measureComponent,
    measureAsync,
    getReport: () => performanceMonitor.getReport(),
    exportMetrics: () => performanceMonitor.exportMetrics(),
    clear: () => performanceMonitor.clear(),
    toggleMonitoring: () => setIsMonitoring((prev: boolean) => !prev),
  }
}

// Performance monitoring decorator for API calls
export function withPerformanceMonitoring<T extends any[], R>(
  name: string,
  fn: (...args: T) => R
): (...args: T) => R {
  return (...args: T): R => {
    return performanceMonitor.measureComponent(name, () => fn(...args))
  }
}

// Async version of the decorator
export function withAsyncPerformanceMonitoring<T extends any[], R>(
  name: string,
  fn: (...args: T) => Promise<R>
): (...args: T) => Promise<R> {
  return async (...args: T): Promise<R> => {
    return performanceMonitor.measureAsync(name, () => fn(...args))
  }
}
