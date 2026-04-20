// Performance optimization system for DesignOS
// This module provides intelligent caching, background prefetching, request deduplication,
// authentication optimization, and performance monitoring

import { apiCache, useAPICache, backgroundPrefetcher, performanceMonitor as apiPerformanceMonitor } from './api-cache'
import { backgroundService, useBackgroundService } from './background-service'
import { requestDeduplicator, deduplicatedFetch, useDeduplicatedFetch, batchProcessor } from './request-deduplicator'
import { authOptimizer, useAuthOptimizer, authenticatedFetch, useAuthenticatedAPI } from './auth-optimizer'
import { performanceMonitor, usePerformanceMonitor, withPerformanceMonitoring, withAsyncPerformanceMonitoring } from './performance-monitor'

// Core performance modules
export { apiCache, useAPICache, backgroundPrefetcher, apiPerformanceMonitor }
export { backgroundService, useBackgroundService }
export { requestDeduplicator, deduplicatedFetch, useDeduplicatedFetch, batchProcessor }
export { authOptimizer, useAuthOptimizer, authenticatedFetch, useAuthenticatedAPI }
export { performanceMonitor, usePerformanceMonitor, withPerformanceMonitoring, withAsyncPerformanceMonitoring }

// Utility functions for easy integration
export const PerformanceUtils = {
  // Quick cache wrapper for any API call
  async cachedFetch<T>(url: string, options?: RequestInit, ttl?: number): Promise<T> {
    return apiCache.get(url, options, { ttl })
  },

  // Quick deduplicated fetch
  async dedupedFetch<T>(url: string, options?: RequestInit): Promise<T> {
    return deduplicatedFetch(url, options)
  },

  // Prefetch multiple URLs
  prefetchUrls(urls: string[], priority: 'high' | 'medium' | 'low' = 'low'): void {
    urls.forEach(url => backgroundPrefetcher.prefetch(url, undefined, priority))
  },

  // Get current auth status
  async getAuthStatus() {
    return authOptimizer.checkAuth()
  },

  // Get performance report
  getPerformanceReport() {
    return performanceMonitor.getReport()
  },

  // Export all performance data
  exportPerformanceData() {
    return performanceMonitor.exportMetrics()
  }
}

// Initialize performance system
export function initializePerformanceSystem(): void {
  // Start background service
  backgroundService.start()
  
  // Set up global error handling for performance tracking
  if (typeof window !== 'undefined') {
    window.addEventListener('error', (event) => {
      performanceMonitor.recordMetric({
        timestamp: Date.now(),
        type: 'render',
        name: 'javascript_error',
        duration: 0,
        success: false,
        metadata: {
          message: event.message,
          filename: event.filename,
          lineno: event.lineno,
          colno: event.colno,
        }
      })
    })

    // Track unhandled promise rejections
    window.addEventListener('unhandledrejection', (event) => {
      performanceMonitor.recordMetric({
        timestamp: Date.now(),
        type: 'api',
        name: 'unhandled_promise_rejection',
        duration: 0,
        success: false,
        metadata: {
          reason: event.reason,
        }
      })
    })
  }

  console.log('Performance system initialized')
}

// Performance system configuration
export const PerformanceConfig = {
  // Cache TTL settings (in milliseconds)
  cache: {
    auth: 30000,        // 30 seconds
    user: 60000,        // 1 minute
    projects: 60000,    // 1 minute
    notifications: 30000, // 30 seconds
    config: 300000,      // 5 minutes
  },

  // Background task intervals
  background: {
    authCheck: 30000,    // 30 seconds
    notificationSync: 30000, // 30 seconds
    cacheCleanup: 300000, // 5 minutes
  },

  // Performance thresholds
  thresholds: {
    slowRequest: 2000,   // 2 seconds
    highErrorRate: 0.1,  // 10%
    memoryUsage: 0.8,    // 80%
    cacheMissRate: 0.3,  // 30%
  },

  // Request settings
  requests: {
    timeout: 30000,      // 30 seconds
    retryAttempts: 3,
    retryDelay: 1000,    // 1 second
  }
}

export default {
  initializePerformanceSystem,
  PerformanceUtils,
  PerformanceConfig,
  // Individual exports for granular usage
  apiCache,
  backgroundService,
  requestDeduplicator,
  authOptimizer,
  performanceMonitor,
}
