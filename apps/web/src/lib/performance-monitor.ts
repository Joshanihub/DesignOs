"use client"

import { useEffect, useRef, useCallback, useState } from 'react'

// Performance metrics interface
export interface PerformanceMetrics {
  // Core Web Vitals
  lcp: number // Largest Contentful Paint
  fcp: number // First Contentful Paint  
  cls: number // Cumulative Layout Shift
  fid: number // First Input Delay
  ttfb: number // Time to First Byte
  tti: number // Time to Interactive
  
  // Custom metrics
  bundleSize: number
  firstRender: number
  routeChange: number
  aiGeneration: number
  canvasFps: number
  shuffleTime: number
  exportTime: number
  realtimeLatency: number
}

// Target performance metrics
export const PERFORMANCE_TARGETS = {
  marketingPageLCP: 1200, // < 1.2s
  appEditorLoad: 2000, // < 2.0s
  aiFirstToken: 800, // < 800ms
  aiFullGeneration: 8000, // < 8s
  canvasOperations: 60, // 60fps
  shuffleOperation: 3000, // < 3s
  exportGeneration: 4000, // < 4s
  realtimeCollaboration: 100, // < 100ms
  initialJSBundle: 250000, // < 250KB gzipped
  lighthouseScore: 95, // 95+ all categories
  cls: 0.05, // < 0.05
} as const

// Performance monitoring class
export class PerformanceMonitor {
  private observers: Map<string, PerformanceObserver> = new Map()
  private metrics: Partial<PerformanceMetrics> = {}
  private startTime: number = Date.now()
  private callbacks: Map<string, ((metric: string, value: number) => void)[]> = new Map()

  constructor() {
    this.initializeObservers()
  }

  private initializeObservers() {
    // LCP observer
    if ('PerformanceObserver' in window) {
      const lcpObserver = new PerformanceObserver((list) => {
        const entries = list.getEntries()
        const lastEntry = entries[entries.length - 1]
        this.metrics.lcp = lastEntry.startTime
        this.notifyCallbacks('lcp', this.metrics.lcp)
      })
      lcpObserver.observe({ entryTypes: ['largest-contentful-paint'] })
      this.observers.set('lcp', lcpObserver)
    }

    // FCP observer
    if ('PerformanceObserver' in window) {
      const fcpObserver = new PerformanceObserver((list) => {
        const entries = list.getEntries()
        const fcpEntry = entries.find(entry => entry.name === 'first-contentful-paint')
        if (fcpEntry) {
          this.metrics.fcp = fcpEntry.startTime
          this.notifyCallbacks('fcp', this.metrics.fcp)
        }
      })
      fcpObserver.observe({ entryTypes: ['paint'] })
      this.observers.set('fcp', fcpObserver)
    }

    // CLS observer
    if ('PerformanceObserver' in window) {
      const clsObserver = new PerformanceObserver((list) => {
        let clsValue = 0
        for (const entry of list.getEntries()) {
          if (!(entry as any).hadRecentInput) {
            clsValue += (entry as any).value
          }
        }
        this.metrics.cls = clsValue
        this.notifyCallbacks('cls', this.metrics.cls)
      })
      clsObserver.observe({ entryTypes: ['layout-shift'] })
      this.observers.set('cls', clsObserver)
    }

    // FID observer
    if ('PerformanceObserver' in window) {
      const fidObserver = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          this.metrics.fid = (entry as any).processingStart - entry.startTime
          this.notifyCallbacks('fid', this.metrics.fid)
        }
      })
      fidObserver.observe({ entryTypes: ['first-input'] })
      this.observers.set('fid', fidObserver)
    }

    // TTFB observer
    if ('performance' in window && 'getEntriesByType' in performance) {
      const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming
      if (navigation) {
        this.metrics.ttfb = navigation.responseStart - navigation.requestStart
        this.notifyCallbacks('ttfb', this.metrics.ttfb)
      }
    }
  }

  // Custom metric tracking
  public startTimer(name: string): () => void {
    const startTime = performance.now()
    return () => {
      const duration = performance.now() - startTime
      this.metrics[name as keyof PerformanceMetrics] = duration
      this.notifyCallbacks(name, duration)
    }
  }

  // Bundle size tracking
  public trackBundleSize(): void {
    if ('performance' in window && 'getEntriesByType' in performance) {
      const resources = performance.getEntriesByType('resource')
      const jsResources = resources.filter(resource => 
        resource.name.endsWith('.js') && resource.name.includes('/_next/')
      )
      const totalSize = jsResources.reduce((sum, resource) => 
        sum + (resource as any).transferSize || 0, 0
      )
      this.metrics.bundleSize = totalSize
      this.notifyCallbacks('bundleSize', totalSize)
    }
  }

  // Canvas FPS monitoring
  public monitorCanvasFPS(canvas: HTMLCanvasElement): void {
    let frameCount = 0
    let lastTime = performance.now()
    
    const measureFPS = () => {
      frameCount++
      const currentTime = performance.now()
      
      if (currentTime - lastTime >= 1000) {
        const fps = Math.round((frameCount * 1000) / (currentTime - lastTime))
        this.metrics.canvasFps = fps
        this.notifyCallbacks('canvasFps', fps)
        frameCount = 0
        lastTime = currentTime
      }
      
      requestAnimationFrame(measureFPS)
    }
    
    measureFPS()
  }

  // AI generation timing
  public trackAIGeneration(): () => void {
    return this.startTimer('aiGeneration')
  }

  // Shuffle operation timing
  public trackShuffle(): () => void {
    return this.startTimer('shuffleTime')
  }

  // Export generation timing
  public trackExport(): () => void {
    return this.startTimer('exportTime')
  }

  // Real-time collaboration latency
  public trackRealtimeLatency(): ((latency: number) => void) {
    return (latency: number) => {
      this.metrics.realtimeLatency = latency
      this.notifyCallbacks('realtimeLatency', latency)
    }
  }

  // Route change timing
  public trackRouteChange(): () => void {
    return this.startTimer('routeChange')
  }

  // Get current metrics
  public getMetrics(): PerformanceMetrics {
    return {
      lcp: this.metrics.lcp || 0,
      fcp: this.metrics.fcp || 0,
      cls: this.metrics.cls || 0,
      fid: this.metrics.fid || 0,
      ttfb: this.metrics.ttfb || 0,
      tti: this.metrics.tti || 0,
      bundleSize: this.metrics.bundleSize || 0,
      firstRender: this.metrics.firstRender || 0,
      routeChange: this.metrics.routeChange || 0,
      aiGeneration: this.metrics.aiGeneration || 0,
      canvasFps: this.metrics.canvasFps || 0,
      shuffleTime: this.metrics.shuffleTime || 0,
      exportTime: this.metrics.exportTime || 0,
      realtimeLatency: this.metrics.realtimeLatency || 0,
    }
  }

  // Check if metrics meet targets
  public checkTargets(): { passed: string[], failed: string[], warnings: string[] } {
    const metrics = this.getMetrics()
    const passed: string[] = []
    const failed: string[] = []
    const warnings: string[] = []

    // Core Web Vitals checks
    if (metrics.lcp <= PERFORMANCE_TARGETS.marketingPageLCP) {
      passed.push(`LCP: ${metrics.lcp.toFixed(0)}ms`)
    } else {
      failed.push(`LCP: ${metrics.lcp.toFixed(0)}ms (target: <${PERFORMANCE_TARGETS.marketingPageLCP}ms)`)
    }

    if (metrics.cls <= PERFORMANCE_TARGETS.cls) {
      passed.push(`CLS: ${metrics.cls.toFixed(3)}`)
    } else {
      failed.push(`CLS: ${metrics.cls.toFixed(3)} (target: <${PERFORMANCE_TARGETS.cls})`)
    }

    // Custom metrics checks
    if (metrics.bundleSize > 0 && metrics.bundleSize <= PERFORMANCE_TARGETS.initialJSBundle) {
      passed.push(`Bundle Size: ${(metrics.bundleSize / 1024).toFixed(0)}KB`)
    } else if (metrics.bundleSize > 0) {
      warnings.push(`Bundle Size: ${(metrics.bundleSize / 1024).toFixed(0)}KB (target: <${PERFORMANCE_TARGETS.initialJSBundle / 1024}KB)`)
    }

    if (metrics.aiGeneration > 0) {
      if (metrics.aiGeneration <= PERFORMANCE_TARGETS.aiFullGeneration) {
        passed.push(`AI Generation: ${metrics.aiGeneration.toFixed(0)}ms`)
      } else {
        failed.push(`AI Generation: ${metrics.aiGeneration.toFixed(0)}ms (target: <${PERFORMANCE_TARGETS.aiFullGeneration}ms)`)
      }
    }

    if (metrics.canvasFps > 0) {
      if (metrics.canvasFps >= PERFORMANCE_TARGETS.canvasOperations) {
        passed.push(`Canvas FPS: ${metrics.canvasFps}`)
      } else {
        warnings.push(`Canvas FPS: ${metrics.canvasFps} (target: ${PERFORMANCE_TARGETS.canvasOperations})`)
      }
    }

    if (metrics.shuffleTime > 0) {
      if (metrics.shuffleTime <= PERFORMANCE_TARGETS.shuffleOperation) {
        passed.push(`Shuffle Time: ${metrics.shuffleTime.toFixed(0)}ms`)
      } else {
        warnings.push(`Shuffle Time: ${metrics.shuffleTime.toFixed(0)}ms (target: <${PERFORMANCE_TARGETS.shuffleOperation}ms)`)
      }
    }

    return { passed, failed, warnings }
  }

  // Performance scoring
  public calculateScore(): number {
    const metrics = this.getMetrics()
    let score = 100

    // LCP scoring (40% weight)
    if (metrics.lcp > PERFORMANCE_TARGETS.marketingPageLCP) {
      score -= Math.min(40, ((metrics.lcp - PERFORMANCE_TARGETS.marketingPageLCP) / PERFORMANCE_TARGETS.marketingPageLCP) * 40)
    }

    // CLS scoring (30% weight)
    if (metrics.cls > PERFORMANCE_TARGETS.cls) {
      score -= Math.min(30, ((metrics.cls - PERFORMANCE_TARGETS.cls) / PERFORMANCE_TARGETS.cls) * 30)
    }

    // Bundle size scoring (15% weight)
    if (metrics.bundleSize > PERFORMANCE_TARGETS.initialJSBundle) {
      score -= Math.min(15, ((metrics.bundleSize - PERFORMANCE_TARGETS.initialJSBundle) / PERFORMANCE_TARGETS.initialJSBundle) * 15)
    }

    // AI generation scoring (10% weight)
    if (metrics.aiGeneration > PERFORMANCE_TARGETS.aiFullGeneration) {
      score -= Math.min(10, ((metrics.aiGeneration - PERFORMANCE_TARGETS.aiFullGeneration) / PERFORMANCE_TARGETS.aiFullGeneration) * 10)
    }

    // Canvas performance scoring (5% weight)
    if (metrics.canvasFps < PERFORMANCE_TARGETS.canvasOperations) {
      score -= Math.min(5, ((PERFORMANCE_TARGETS.canvasOperations - metrics.canvasFps) / PERFORMANCE_TARGETS.canvasOperations) * 5)
    }

    return Math.max(0, Math.round(score))
  }

  // Subscribe to metric changes
  public onMetric(metric: string, callback: (metric: string, value: number) => void): void {
    if (!this.callbacks.has(metric)) {
      this.callbacks.set(metric, [])
    }
    this.callbacks.get(metric)?.push(callback)
  }

  // Unsubscribe from metric changes
  public offMetric(metric: string, callback: (metric: string, value: number) => void): void {
    const callbacks = this.callbacks.get(metric)
    if (callbacks) {
      const index = callbacks.findIndex(cb => cb === callback)
      if (index > -1) {
        callbacks.splice(index, 1)
      }
    }
  }

  private notifyCallbacks(metric: string, value: number): void {
    const callbacks = this.callbacks.get(metric)
    if (callbacks) {
      callbacks.forEach(callback => callback(metric, value))
    }
  }

  // Cleanup
  public dispose(): void {
    this.observers.forEach(observer => observer.disconnect())
    this.observers.clear()
    this.callbacks.clear()
  }
}

// React hook for performance monitoring
export function usePerformanceMonitor() {
  const monitorRef = useRef<PerformanceMonitor | null>(null)
  const [metrics, setMetrics] = useState<PerformanceMetrics | null>(null)
  const [score, setScore] = useState<number>(0)
  const [targets, setTargets] = useState<{ passed: string[], failed: string[], warnings: string[] }>({ passed: [], failed: [], warnings: [] })

  useEffect(() => {
    monitorRef.current = new PerformanceMonitor()
    
    // Update metrics when they change
    const updateMetrics = () => {
      if (monitorRef.current) {
        const currentMetrics = monitorRef.current.getMetrics()
        setMetrics(currentMetrics)
        setScore(monitorRef.current.calculateScore())
        setTargets(monitorRef.current.checkTargets())
      }
    }

    // Subscribe to key metrics
    const keyMetrics = ['lcp', 'fcp', 'cls', 'fid', 'bundleSize', 'aiGeneration', 'canvasFps']
    keyMetrics.forEach(metric => {
      monitorRef.current?.onMetric(metric, (metricName: string, value: number) => {
        updateMetrics()
      })
    })

    // Initial update
    updateMetrics()

    return () => {
      monitorRef.current?.dispose()
    }
  }, [])

  const trackAIGeneration = useCallback(() => {
    return monitorRef.current?.trackAIGeneration()
  }, [])

  const trackShuffle = useCallback(() => {
    return monitorRef.current?.trackShuffle()
  }, [])

  const trackExport = useCallback(() => {
    return monitorRef.current?.trackExport()
  }, [])

  const monitorCanvasFPS = useCallback((canvas: HTMLCanvasElement) => {
    monitorRef.current?.monitorCanvasFPS(canvas)
  }, [])

  const trackRealtimeLatency = useCallback((latency: number) => {
    if (monitorRef.current) {
      const trackLatency = monitorRef.current.trackRealtimeLatency()
      trackLatency(latency)
    }
  }, [])

  return {
    metrics,
    score,
    targets,
    trackAIGeneration,
    trackShuffle,
    trackExport,
    monitorCanvasFPS,
    trackRealtimeLatency,
  }
}
