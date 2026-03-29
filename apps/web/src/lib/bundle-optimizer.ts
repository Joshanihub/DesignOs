"use client"

import { useEffect, useState, useCallback } from 'react'

// Bundle optimization configuration
export interface BundleConfig {
  // Code splitting
  enableRouteSplitting: boolean
  enableComponentSplitting: boolean
  enableVendorSplitting: boolean
  
  // Tree shaking
  enableTreeShaking: boolean
  unusedExports: string[]
  
  // Compression
  enableGzip: boolean
  enableBrotli: boolean
  enableMinification: boolean
  
  // Dynamic imports
  dynamicImports: string[]
  
  // Critical resources
  criticalCSS: string[]
  criticalJS: string[]
  
  // Bundle size limits (in bytes)
  maxInitialBundle: number
  maxChunkSize: number
  maxVendorBundle: number
}

// Bundle analysis results
export interface BundleAnalysis {
  totalSize: number
  gzippedSize: number
  chunks: BundleChunk[]
  recommendations: BundleRecommendation[]
  score: number
  targetsMet: boolean
}

export interface BundleChunk {
  name: string
  size: number
  gzippedSize: number
  modules: string[]
  type: 'initial' | 'async' | 'vendor' | 'common'
}

export interface BundleRecommendation {
  type: 'split' | 'remove' | 'compress' | 'lazy-load' | 'critical'
  priority: 'high' | 'medium' | 'low'
  description: string
  impact: string
  effort: 'low' | 'medium' | 'high'
  savings: {
    bytes: number
    percentage: number
  }
  implementation: string
}

// Bundle optimizer class
export class BundleOptimizer {
  private config: BundleConfig
  private analysis: BundleAnalysis | null = null

  constructor(config: Partial<BundleConfig> = {}) {
    this.config = {
      enableRouteSplitting: true,
      enableComponentSplitting: true,
      enableVendorSplitting: true,
      enableTreeShaking: true,
      unusedExports: [],
      enableGzip: true,
      enableBrotli: true,
      enableMinification: true,
      dynamicImports: [],
      criticalCSS: [],
      criticalJS: [],
      maxInitialBundle: 250000, // 250KB
      maxChunkSize: 50000, // 50KB
      maxVendorBundle: 150000, // 150KB
      ...config
    }
  }

  // Analyze current bundle
  public async analyzeBundle(): Promise<BundleAnalysis> {
    const chunks = await this.getBundleChunks()
    const totalSize = chunks.reduce((sum, chunk) => sum + chunk.size, 0)
    const gzippedSize = chunks.reduce((sum, chunk) => sum + chunk.gzippedSize, 0)
    
    const recommendations = await this.generateRecommendations(chunks)
    const score = this.calculateBundleScore(totalSize, gzippedSize, chunks)
    const targetsMet = this.checkTargets(totalSize, gzippedSize, chunks)

    this.analysis = {
      totalSize,
      gzippedSize,
      chunks,
      recommendations,
      score,
      targetsMet
    }

    return this.analysis
  }

  // Get bundle chunks information
  private async getBundleChunks(): Promise<BundleChunk[]> {
    if (typeof window === 'undefined' || !('performance' in window)) {
      return []
    }

    const resources = performance.getEntriesByType('resource')
    const jsResources = resources.filter(resource => 
      resource.name.endsWith('.js') && 
      (resource.name.includes('/_next/static/chunks/') || 
       resource.name.includes('/_next/static/webpack/'))
    )

    return jsResources.map((resource, index) => {
      const url = new URL(resource.name)
      const pathParts = url.pathname.split('/')
      const fileName = pathParts[pathParts.length - 1]
      
      let type: BundleChunk['type'] = 'initial'
      let name = fileName

      // Determine chunk type
      if (fileName.includes('framework') || fileName.includes('vendor')) {
        type = 'vendor'
        name = 'vendor'
      } else if (fileName.includes('main')) {
        type = 'initial'
        name = 'main'
      } else if (fileName.includes('page') || fileName.includes('route')) {
        type = 'async'
        name = fileName.replace('.js', '')
      }

      return {
        name,
        size: (resource as any).transferSize || 0,
        gzippedSize: Math.round(((resource as any).transferSize || 0) * 0.7), // Estimate 70% compression
        modules: [], // Would need webpack bundle analyzer for actual modules
        type
      }
    })
  }

  // Generate optimization recommendations
  private async generateRecommendations(chunks: BundleChunk[]): Promise<BundleRecommendation[]> {
    const recommendations: BundleRecommendation[] = []

    // Check for large initial bundle
    const initialChunks = chunks.filter(chunk => chunk.type === 'initial')
    const initialSize = initialChunks.reduce((sum, chunk) => sum + chunk.size, 0)

    if (initialSize > this.config.maxInitialBundle) {
      recommendations.push({
        type: 'split',
        priority: 'high',
        description: `Initial bundle is ${(initialSize / 1024).toFixed(0)}KB, exceeds target of ${(this.config.maxInitialBundle / 1024).toFixed(0)}KB`,
        impact: `Reduce initial load time by ${((initialSize - this.config.maxInitialBundle) / 1024).toFixed(0)}KB`,
        effort: 'medium',
        savings: {
          bytes: initialSize - this.config.maxInitialBundle,
          percentage: ((initialSize - this.config.maxInitialBundle) / initialSize) * 100
        },
        implementation: `
1. Enable route-based code splitting
2. Move non-critical components to dynamic imports
3. Use React.lazy() for heavy components
4. Implement loading states for async chunks
        `
      })
    }

    // Check for large vendor bundles
    const vendorChunks = chunks.filter(chunk => chunk.type === 'vendor')
    const vendorSize = vendorChunks.reduce((sum, chunk) => sum + chunk.size, 0)

    if (vendorSize > this.config.maxVendorBundle) {
      recommendations.push({
        type: 'split',
        priority: 'medium',
        description: `Vendor bundle is ${(vendorSize / 1024).toFixed(0)}KB, consider splitting`,
        impact: `Better caching and parallel loading`,
        effort: 'low',
        savings: {
          bytes: Math.round(vendorSize * 0.2), // Estimate 20% savings
          percentage: 20
        },
        implementation: `
1. Split vendor bundles by library (React, Three.js, Fabric.js)
2. Use webpack's splitChunks optimization
3. Configure proper cache groups
4. Enable long-term caching for vendor chunks
        `
      })
    }

    // Check for large chunks
    const largeChunks = chunks.filter(chunk => chunk.size > this.config.maxChunkSize)
    largeChunks.forEach(chunk => {
      recommendations.push({
        type: 'split',
        priority: 'medium',
        description: `Chunk "${chunk.name}" is ${(chunk.size / 1024).toFixed(0)}KB, exceeds target of ${(this.config.maxChunkSize / 1024).toFixed(0)}KB`,
        impact: `Faster loading and better caching`,
        effort: 'medium',
        savings: {
          bytes: chunk.size - this.config.maxChunkSize,
          percentage: ((chunk.size - this.config.maxChunkSize) / chunk.size) * 100
        },
        implementation: `
1. Split the chunk into smaller logical pieces
2. Use dynamic imports for sub-modules
3. Consider if all code is needed immediately
4. Implement lazy loading where possible
        `
      })
    })

    // Check for compression opportunities
    const uncompressedChunks = chunks.filter(chunk => 
      chunk.gzippedSize > chunk.size * 0.8 // Less than 20% compression
    )

    if (uncompressedChunks.length > 0) {
      recommendations.push({
        type: 'compress',
        priority: 'high',
        description: `${uncompressedChunks.length} chunks have poor compression`,
        impact: `Significant bandwidth savings`,
        effort: 'low',
        savings: {
          bytes: uncompressedChunks.reduce((sum, chunk) => sum + (chunk.size * 0.3), 0),
          percentage: 30
        },
        implementation: `
1. Enable Brotli compression on server
2. Ensure proper content-encoding headers
3. Configure compression middleware
4. Test compression effectiveness
        `
      })
    }

    // Check for lazy loading opportunities
    if (!this.config.enableRouteSplitting) {
      recommendations.push({
        type: 'lazy-load',
        priority: 'high',
        description: 'Route-based code splitting is not enabled',
        impact: 'Reduce initial bundle size significantly',
        effort: 'medium',
        savings: {
          bytes: Math.round(initialSize * 0.6),
          percentage: 60
        },
        implementation: `
1. Use Next.js dynamic imports for pages
2. Implement loading boundaries
3. Add proper error boundaries
4. Configure prefetching for likely routes
        `
      })
    }

    return recommendations.sort((a, b) => {
      const priorityOrder = { high: 3, medium: 2, low: 1 }
      return priorityOrder[b.priority] - priorityOrder[a.priority]
    })
  }

  // Calculate bundle optimization score
  private calculateBundleScore(totalSize: number, gzippedSize: number, chunks: BundleChunk[]): number {
    let score = 100

    // Size scoring (40% weight)
    if (totalSize > this.config.maxInitialBundle) {
      score -= Math.min(40, ((totalSize - this.config.maxInitialBundle) / this.config.maxInitialBundle) * 40)
    }

    // Compression scoring (20% weight)
    const compressionRatio = gzippedSize / totalSize
    if (compressionRatio > 0.3) { // Less than 70% compression
      score -= Math.min(20, ((compressionRatio - 0.3) / 0.3) * 20)
    }

    // Chunk distribution scoring (20% weight)
    const largeChunks = chunks.filter(chunk => chunk.size > this.config.maxChunkSize)
    if (largeChunks.length > 0) {
      score -= Math.min(20, (largeChunks.length / chunks.length) * 20)
    }

    // Vendor bundle scoring (20% weight)
    const vendorChunks = chunks.filter(chunk => chunk.type === 'vendor')
    const vendorSize = vendorChunks.reduce((sum, chunk) => sum + chunk.size, 0)
    if (vendorSize > this.config.maxVendorBundle) {
      score -= Math.min(20, ((vendorSize - this.config.maxVendorBundle) / this.config.maxVendorBundle) * 20)
    }

    return Math.max(0, Math.round(score))
  }

  // Check if bundle meets targets
  private checkTargets(totalSize: number, gzippedSize: number, chunks: BundleChunk[]): boolean {
    return (
      totalSize <= this.config.maxInitialBundle &&
      chunks.filter(chunk => chunk.size > this.config.maxChunkSize).length === 0 &&
      chunks.filter(chunk => chunk.type === 'vendor').reduce((sum, chunk) => sum + chunk.size, 0) <= this.config.maxVendorBundle
    )
  }

  // Get optimization recommendations
  public getRecommendations(): BundleRecommendation[] {
    return this.analysis?.recommendations || []
  }

  // Get bundle analysis
  public getAnalysis(): BundleAnalysis | null {
    return this.analysis
  }

  // Apply optimizations (would need build-time integration)
  public async applyOptimizations(): Promise<void> {
    if (!this.analysis) {
      await this.analyzeBundle()
    }

    // This would integrate with build tools
    console.log('Applying bundle optimizations...')
    
    for (const recommendation of this.analysis?.recommendations || []) {
      console.log(`Applying: ${recommendation.description}`)
      // Implementation would depend on build system
    }
  }
}

// React hook for bundle optimization
export function useBundleOptimizer(config?: Partial<BundleConfig>) {
  const [optimizer] = useState(() => new BundleOptimizer(config))
  const [analysis, setAnalysis] = useState<BundleAnalysis | null>(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)

  const analyzeBundle = useCallback(async () => {
    setIsAnalyzing(true)
    try {
      const result = await optimizer.analyzeBundle()
      setAnalysis(result)
      return result
    } catch (error) {
      console.error('Bundle analysis failed:', error)
      return null
    } finally {
      setIsAnalyzing(false)
    }
  }, [optimizer])

  const applyOptimizations = useCallback(async () => {
    try {
      await optimizer.applyOptimizations()
      // Re-analyze after applying optimizations
      return await analyzeBundle()
    } catch (error) {
      console.error('Failed to apply optimizations:', error)
      return null
    }
  }, [optimizer, analyzeBundle])

  useEffect(() => {
    // Auto-analyze on mount
    analyzeBundle()
  }, [analyzeBundle])

  return {
    analysis,
    isAnalyzing,
    analyzeBundle,
    applyOptimizations,
    recommendations: analysis?.recommendations || []
  }
}
