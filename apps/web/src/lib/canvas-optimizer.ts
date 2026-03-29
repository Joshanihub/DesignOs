"use client"

import { useEffect, useState, useCallback, useRef } from 'react'

// Canvas optimization configuration
export interface CanvasOptimizationConfig {
  // Performance targets
  targetFPS: number
  maxFrameTime: number // milliseconds
  
  // Rendering optimization
  enableVirtualization: boolean
  enableObjectPooling: boolean
  enableDirtyRegions: boolean
  enableLevelOfDetail: boolean
  
  // Memory management
  maxMemoryUsage: number // in MB
  gcThreshold: number // percentage
  
  // Quality settings
  enableAdaptiveQuality: boolean
  qualityLevels: number[]
  currentQualityLevel: number
  
  // Throttling
  enableThrottling: boolean
  throttleThreshold: number // FPS
  throttleDuration: number // milliseconds
}

// Canvas performance metrics
export interface CanvasMetrics {
  currentFPS: number
  averageFPS: number
  frameTime: number
  memoryUsage: number
  objectCount: number
  renderTime: number
  updateCount: number
  qualityLevel: number
  droppedFrames: number
  adaptiveQualityChanges: number
}

// Canvas object pool
interface CanvasObject {
  id: string
  type: string
  visible: boolean
  bounds: { x: number, y: number, width: number, height: number }
  lastUpdated: number
  complexity: number // 1-10
}

// Canvas optimizer class
export class CanvasOptimizer {
  private config: CanvasOptimizationConfig
  private canvas: HTMLCanvasElement | null = null
  private context: CanvasRenderingContext2D | null = null
  private metrics: CanvasMetrics = {
    currentFPS: 60,
    averageFPS: 60,
    frameTime: 16.67,
    memoryUsage: 0,
    objectCount: 0,
    renderTime: 0,
    updateCount: 0,
    qualityLevel: 1,
    droppedFrames: 0,
    adaptiveQualityChanges: 0
  }
  
  private objects: Map<string, CanvasObject> = new Map()
  private objectPool: CanvasObject[] = []
  private dirtyRegions: Array<{ x: number, y: number, width: number, height: number }> = []
  private frameCount = 0
  private lastFrameTime = performance.now()
  private fpsHistory: number[] = []
  private isThrottled = false
  private throttleEndTime = 0
  private animationId: number | null = null

  constructor(config: Partial<CanvasOptimizationConfig> = {}) {
    this.config = {
      targetFPS: 60,
      maxFrameTime: 16.67,
      enableVirtualization: true,
      enableObjectPooling: true,
      enableDirtyRegions: true,
      enableLevelOfDetail: true,
      maxMemoryUsage: 100, // 100MB
      gcThreshold: 80,
      enableAdaptiveQuality: true,
      qualityLevels: [0.25, 0.5, 0.75, 1.0],
      currentQualityLevel: 3, // Start at highest quality
      enableThrottling: true,
      throttleThreshold: 30,
      throttleDuration: 2000
    }
  }

  // Initialize canvas
  public initialize(canvas: HTMLCanvasElement): void {
    this.canvas = canvas
    this.context = canvas.getContext('2d')
    
    if (!this.context) {
      throw new Error('Failed to get 2D context')
    }

    // Set up performance monitoring
    this.setupPerformanceMonitoring()
    
    // Start render loop
    this.startRenderLoop()
  }

  // Add object to canvas
  public addObject(object: Partial<CanvasObject>): string {
    const id = object.id || this.generateId()
    const canvasObject: CanvasObject = {
      id,
      type: object.type || 'unknown',
      visible: object.visible !== false,
      bounds: object.bounds || { x: 0, y: 0, width: 100, height: 100 },
      lastUpdated: Date.now(),
      complexity: object.complexity || 1
    }

    this.objects.set(id, canvasObject)
    this.markDirtyRegion(canvasObject.bounds)
    this.metrics.objectCount = this.objects.size

    return id
  }

  // Update object
  public updateObject(id: string, updates: Partial<CanvasObject>): void {
    const object = this.objects.get(id)
    if (!object) return

    const oldBounds = { ...object.bounds }
    Object.assign(object, updates)
    object.lastUpdated = Date.now()

    // Mark both old and new bounds as dirty
    this.markDirtyRegion(oldBounds)
    this.markDirtyRegion(object.bounds)
  }

  // Remove object
  public removeObject(id: string): void {
    const object = this.objects.get(id)
    if (!object) return

    this.markDirtyRegion(object.bounds)
    this.objects.delete(id)
    
    // Return to pool if pooling is enabled
    if (this.config.enableObjectPooling) {
      this.objectPool.push(object)
    }
    
    this.metrics.objectCount = this.objects.size
  }

  // Main render loop
  private startRenderLoop(): void {
    const render = (currentTime: number) => {
      // Check if throttling should be applied
      if (this.shouldThrottle()) {
        this.animationId = requestAnimationFrame(render)
        return
      }

      const frameStartTime = performance.now()
      
      // Update metrics
      this.updateFrameMetrics(currentTime)
      
      // Render frame
      this.renderFrame()
      
      const frameEndTime = performance.now()
      this.metrics.frameTime = frameEndTime - frameStartTime
      this.metrics.renderTime = frameEndTime - frameStartTime

      // Adaptive quality adjustment
      if (this.config.enableAdaptiveQuality) {
        this.adjustQuality()
      }

      // Memory management
      this.manageMemory()

      this.animationId = requestAnimationFrame(render)
    }

    this.animationId = requestAnimationFrame(render)
  }

  // Render single frame
  private renderFrame(): void {
    if (!this.context || !this.canvas) return

    // Clear only dirty regions if enabled
    if (this.config.enableDirtyRegions && this.dirtyRegions.length > 0) {
      this.renderDirtyRegions()
    } else {
      // Full clear
      this.context.clearRect(0, 0, this.canvas.width, this.canvas.height)
    }

    // Get visible objects (virtualization)
    const visibleObjects = this.getVisibleObjects()
    
    // Apply quality level
    const qualityScale = this.config.qualityLevels[this.config.currentQualityLevel]
    
    // Render objects
    for (const object of visibleObjects) {
      if (object.visible) {
        this.renderObject(object, qualityScale)
      }
    }

    // Clear dirty regions
    this.dirtyRegions = []
  }

  // Render dirty regions only
  private renderDirtyRegions(): void {
    if (!this.context || !this.canvas) return

    for (const region of this.dirtyRegions) {
      this.context.clearRect(region.x, region.y, region.width, region.height)
    }
  }

  // Get visible objects (viewport culling)
  private getVisibleObjects(): CanvasObject[] {
    if (!this.config.enableVirtualization || !this.canvas) {
      return Array.from(this.objects.values())
    }

    const viewport = {
      x: 0,
      y: 0,
      width: this.canvas.width,
      height: this.canvas.height
    }

    return Array.from(this.objects.values()).filter(object => {
      return this.intersects(object.bounds, viewport)
    })
  }

  // Check if two rectangles intersect
  private intersects(a: { x: number, y: number, width: number, height: number }, 
                     b: { x: number, y: number, width: number, height: number }): boolean {
    return !(a.x + a.width < b.x || 
             b.x + b.width < a.x || 
             a.y + a.height < b.y || 
             b.y + b.height < a.y)
  }

  // Render individual object
  private renderObject(object: CanvasObject, qualityScale: number): void {
    if (!this.context) return

    this.context.save()
    
    // Apply quality scaling
    if (qualityScale < 1.0) {
      this.context.scale(qualityScale, qualityScale)
    }

    // Simple rendering based on object type
    switch (object.type) {
      case 'rectangle':
        this.context.fillStyle = '#4a5568'
        this.context.fillRect(object.bounds.x, object.bounds.y, object.bounds.width, object.bounds.height)
        break
      case 'circle':
        this.context.fillStyle = '#667eea'
        this.context.beginPath()
        this.context.arc(
          object.bounds.x + object.bounds.width / 2,
          object.bounds.y + object.bounds.height / 2,
          Math.min(object.bounds.width, object.bounds.height) / 2,
          0,
          Math.PI * 2
        )
        this.context.fill()
        break
      default:
        // Default rendering
        this.context.fillStyle = '#a0aec0'
        this.context.fillRect(object.bounds.x, object.bounds.y, object.bounds.width, object.bounds.height)
    }

    this.context.restore()
  }

  // Mark region as dirty
  private markDirtyRegion(bounds: { x: number, y: number, width: number, height: number }): void {
    if (!this.config.enableDirtyRegions) return

    // Check if this region overlaps with existing dirty regions
    for (const existingRegion of this.dirtyRegions) {
      if (this.intersects(bounds, existingRegion)) {
        // Merge regions
        const mergedRegion = this.mergeRegions(bounds, existingRegion)
        Object.assign(existingRegion, mergedRegion)
        return
      }
    }

    // Add new dirty region
    this.dirtyRegions.push({ ...bounds })
  }

  // Merge two regions
  private mergeRegions(a: { x: number, y: number, width: number, height: number }, 
                      b: { x: number, y: number, width: number, height: number }): { x: number, y: number, width: number, height: number } {
    const x1 = Math.min(a.x, b.x)
    const y1 = Math.min(a.y, b.y)
    const x2 = Math.max(a.x + a.width, b.x + b.width)
    const y2 = Math.max(a.y + a.height, b.y + b.height)

    return {
      x: x1,
      y: y1,
      width: x2 - x1,
      height: y2 - y1
    }
  }

  // Update frame metrics
  private updateFrameMetrics(currentTime: number): void {
    const deltaTime = currentTime - this.lastFrameTime
    const fps = 1000 / deltaTime

    // Update FPS history
    this.fpsHistory.push(fps)
    if (this.fpsHistory.length > 60) {
      this.fpsHistory.shift()
    }

    // Calculate average FPS
    this.metrics.currentFPS = fps
    this.metrics.averageFPS = this.fpsHistory.reduce((sum, fps) => sum + fps, 0) / this.fpsHistory.length

    // Track dropped frames
    if (deltaTime > this.config.maxFrameTime) {
      this.metrics.droppedFrames++
    }

    this.lastFrameTime = currentTime
    this.frameCount++
  }

  // Adaptive quality adjustment
  private adjustQuality(): void {
    const targetFPS = this.config.targetFPS
    const currentFPS = this.metrics.currentFPS
    const currentLevel = this.config.currentQualityLevel

    // Decrease quality if FPS is too low
    if (currentFPS < targetFPS * 0.8 && currentLevel > 0) {
      this.config.currentQualityLevel--
      this.metrics.adaptiveQualityChanges++
      this.metrics.qualityLevel = this.config.currentQualityLevel
    }
    // Increase quality if FPS is good and we're not at max quality
    else if (currentFPS > targetFPS * 0.95 && currentLevel < this.config.qualityLevels.length - 1) {
      this.config.currentQualityLevel++
      this.metrics.adaptiveQualityChanges++
      this.metrics.qualityLevel = this.config.currentQualityLevel
    }
  }

  // Memory management
  private manageMemory(): void {
    // Estimate memory usage (simplified)
    const estimatedMemory = (this.objects.size * 1000) / (1024 * 1024) // Rough estimate in MB
    this.metrics.memoryUsage = estimatedMemory

    // Garbage collection if memory usage is high
    if (estimatedMemory > this.config.maxMemoryUsage * (this.config.gcThreshold / 100)) {
      this.performGarbageCollection()
    }
  }

  // Perform garbage collection
  private performGarbageCollection(): void {
    // Remove old unused objects
    const now = Date.now()
    const maxAge = 5 * 60 * 1000 // 5 minutes

    for (const [id, object] of this.objects.entries()) {
      if (now - object.lastUpdated > maxAge && !object.visible) {
        this.removeObject(id)
      }
    }

    // Limit object pool size
    if (this.config.enableObjectPooling && this.objectPool.length > 100) {
      this.objectPool.splice(50)
    }
  }

  // Throttling logic
  private shouldThrottle(): boolean {
    if (!this.config.enableThrottling) return false

    const now = Date.now()
    
    // Check if we're in a throttling period
    if (now < this.throttleEndTime) {
      return true
    }

    // Check if we should start throttling based on FPS
    if (this.metrics.currentFPS < this.config.throttleThreshold) {
      this.isThrottled = true
      this.throttleEndTime = now + this.config.throttleDuration
      return true
    }

    return false
  }

  // Performance monitoring
  private setupPerformanceMonitoring(): void {
    // Monitor memory usage if available
    if ('memory' in performance) {
      setInterval(() => {
        const memory = (performance as any).memory
        this.metrics.memoryUsage = memory.usedJSHeapSize / (1024 * 1024)
      }, 1000)
    }
  }

  // Get current metrics
  public getMetrics(): CanvasMetrics {
    return { ...this.metrics }
  }

  // Check if performance targets are met
  public checkTargets(): { met: string[], missed: string[] } {
    const met: string[] = []
    const missed: string[] = []

    if (this.metrics.averageFPS >= this.config.targetFPS * 0.9) {
      met.push(`Average FPS: ${this.metrics.averageFPS.toFixed(1)}`)
    } else {
      missed.push(`Average FPS: ${this.metrics.averageFPS.toFixed(1)} (target: ≥${this.config.targetFPS})`)
    }

    if (this.metrics.frameTime <= this.config.maxFrameTime * 1.2) {
      met.push(`Frame Time: ${this.metrics.frameTime.toFixed(2)}ms`)
    } else {
      missed.push(`Frame Time: ${this.metrics.frameTime.toFixed(2)}ms (target: ≤${this.config.maxFrameTime}ms)`)
    }

    if (this.metrics.memoryUsage <= this.config.maxMemoryUsage) {
      met.push(`Memory Usage: ${this.metrics.memoryUsage.toFixed(1)}MB`)
    } else {
      missed.push(`Memory Usage: ${this.metrics.memoryUsage.toFixed(1)}MB (target: ≤${this.config.maxMemoryUsage}MB)`)
    }

    return { met, missed }
  }

  // Utility methods
  private generateId(): string {
    return `obj-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
  }

  // Cleanup
  public dispose(): void {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId)
    }
    
    this.objects.clear()
    this.objectPool = []
    this.dirtyRegions = []
    this.fpsHistory = []
  }
}

// React hook for canvas optimization
export function useCanvasOptimizer(config?: Partial<CanvasOptimizationConfig>) {
  const [optimizer] = useState(() => new CanvasOptimizer(config))
  const [metrics, setMetrics] = useState<CanvasMetrics>(optimizer.getMetrics())
  const [targets, setTargets] = useState<{ met: string[], missed: string[] }>({ met: [], missed: [] })
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  const initializeCanvas = useCallback((canvas: HTMLCanvasElement) => {
    optimizer.initialize(canvas)
    if (canvasRef.current !== canvas) {
      canvasRef.current = canvas
    }
  }, [optimizer])

  const addObject = useCallback((object: Partial<CanvasObject>) => {
    const id = optimizer.addObject(object)
    setMetrics(optimizer.getMetrics())
    return id
  }, [optimizer])

  const updateObject = useCallback((id: string, updates: Partial<CanvasObject>) => {
    optimizer.updateObject(id, updates)
    setMetrics(optimizer.getMetrics())
  }, [optimizer])

  const removeObject = useCallback((id: string) => {
    optimizer.removeObject(id)
    setMetrics(optimizer.getMetrics())
  }, [optimizer])

  useEffect(() => {
    // Update metrics periodically
    const interval = setInterval(() => {
      setMetrics(optimizer.getMetrics())
      setTargets(optimizer.checkTargets())
    }, 1000)

    return () => {
      clearInterval(interval)
      optimizer.dispose()
    }
  }, [optimizer])

  return {
    metrics,
    targets,
    initializeCanvas,
    addObject,
    updateObject,
    removeObject,
    canvasRef
  }
}
