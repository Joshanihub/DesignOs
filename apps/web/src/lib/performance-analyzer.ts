"use client"

import { useState, useCallback, useRef, useEffect } from 'react'

// Types for performance analyzer
export interface PerformanceMetric {
  name: string
  value: number
  unit: string
  rating: 'good' | 'needs-improvement' | 'poor'
  threshold: {
    good: number
    poor: number
  }
  description: string
  recommendations: string[]
}

export interface PerformanceReport {
  id: string
  url: string
  timestamp: string
  overallScore: number
  metrics: PerformanceMetrics
  opportunities: PerformanceOpportunity[]
  diagnostics: PerformanceDiagnostic[]
  recommendations: PerformanceRecommendation[]
  testInfo: TestInfo
}

export interface PerformanceMetrics {
  // Core Web Vitals
  largestContentfulPaint: PerformanceMetric
  firstContentfulPaint: PerformanceMetric
  speedIndex: PerformanceMetric
  interactive: PerformanceMetric
  totalBlockingTime: PerformanceMetric
  cumulativeLayoutShift: PerformanceMetric
  
  // Additional metrics
  firstMeaningfulPaint: PerformanceMetric
  maxPotentialFirstInputDelay: PerformanceMetric
  timeToInteractive: PerformanceMetric
  
  // Network and resources
  totalSize: number
  resourceCount: number
  imageOptimization: PerformanceMetric
  fontOptimization: PerformanceMetric
  scriptOptimization: PerformanceMetric
  cssOptimization: PerformanceMetric
}

export interface PerformanceOpportunity {
  id: string
  title: string
  description: string
  impact: 'high' | 'medium' | 'low'
  savings: {
    ms: number
    kb: number
  }
  details: string
  actionable: boolean
  category: 'images' | 'scripts' | 'styles' | 'fonts' | 'network' | 'rendering'
}

export interface PerformanceDiagnostic {
  id: string
  title: string
  description: string
  severity: 'error' | 'warning' | 'info'
  category: string
  details: string
  actionable: boolean
}

export interface PerformanceRecommendation {
  id: string
  title: string
  description: string
  priority: 'high' | 'medium' | 'low'
  impact: string
  effort: 'low' | 'medium' | 'high'
  category: 'performance' | 'accessibility' | 'best-practices' | 'seo'
  implementation: string
}

export interface TestInfo {
  device: 'mobile' | 'desktop' | 'tablet'
  connection: 'slow-3g' | '3g' | '4g' | 'wifi'
  location: string
  user_agent: string
  testDuration: number
  analyzerVersion: string
}

// Performance Analyzer
export class PerformanceAnalyzer {
  private version = '1.0.0'
  private thresholds = {
    largestContentfulPaint: { good: 2500, poor: 4000 },
    firstContentfulPaint: { good: 1800, poor: 3000 },
    speedIndex: { good: 3400, poor: 5800 },
    interactive: { good: 3800, poor: 7300 },
    totalBlockingTime: { good: 200, poor: 600 },
    cumulativeLayoutShift: { good: 0.1, poor: 0.25 }
  }

  async analyzePerformance(url: string, options?: AnalysisOptions): Promise<PerformanceReport> {
    const startTime = Date.now()
    
    try {
      // Get performance metrics
      const metrics = await this.collectMetrics(url)
      
      // Generate opportunities
      const opportunities = await this.generateOpportunities(metrics, url)
      
      // Generate diagnostics
      const diagnostics = await this.generateDiagnostics(metrics)
      
      // Generate recommendations
      const recommendations = await this.generateRecommendations(metrics, opportunities, diagnostics)
      
      // Calculate overall score
      const overallScore = this.calculateOverallScore(metrics)
      
      const testInfo: TestInfo = {
        device: options?.device || 'desktop',
        connection: options?.connection || 'wifi',
        location: 'Unknown',
        user_agent: navigator.userAgent,
        testDuration: Date.now() - startTime,
        analyzerVersion: this.version
      }

      return {
        id: `perf-${Date.now()}`,
        url,
        timestamp: new Date().toISOString(),
        overallScore,
        metrics,
        opportunities,
        diagnostics,
        recommendations,
        testInfo
      }
    } catch (error) {
      throw new Error(`Performance analysis failed: ${error}`)
    }
  }

  private async collectMetrics(url: string): Promise<PerformanceMetrics> {
    // In a real implementation, this would use the Performance API
    // For now, we'll simulate with realistic values
    
    const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming
    
    const lcp = await this.getLargestContentfulPaint()
    const fcp = navigation?.responseStart || 1200
    const cls = await this.getCumulativeLayoutShift()
    const tbt = await this.getTotalBlockingTime()
    const tti = await this.getTimeToInteractive()
    
    // Create metrics
    const largestContentfulPaint: PerformanceMetric = {
      name: 'Largest Contentful Paint',
      value: lcp,
      unit: 'ms',
      rating: this.getRating(lcp, this.thresholds.largestContentfulPaint),
      threshold: this.thresholds.largestContentfulPaint,
      description: 'Time to load the largest image or text block visible in the viewport.',
      recommendations: this.getLCPRecommendations(lcp)
    }

    const firstContentfulPaint: PerformanceMetric = {
      name: 'First Contentful Paint',
      value: fcp,
      unit: 'ms',
      rating: this.getRating(fcp, this.thresholds.firstContentfulPaint),
      threshold: this.thresholds.firstContentfulPaint,
      description: 'Time to render the first piece of DOM content.',
      recommendations: this.getFCPRecommendations(fcp)
    }

    const speedIndex: PerformanceMetric = {
      name: 'Speed Index',
      value: fcp * 1.2, // Simplified calculation
      unit: 'ms',
      rating: this.getRating(fcp * 1.2, this.thresholds.speedIndex),
      threshold: this.thresholds.speedIndex,
      description: 'How quickly the contents of a page are visibly populated.',
      recommendations: this.getSIRecommendations(fcp)
    }

    const interactive: PerformanceMetric = {
      name: 'Time to Interactive',
      value: tti,
      unit: 'ms',
      rating: this.getRating(tti, this.thresholds.interactive),
      threshold: this.thresholds.interactive,
      description: 'Time until the page is fully interactive.',
      recommendations: this.getTTIRecommendations(tti)
    }

    const totalBlockingTime: PerformanceMetric = {
      name: 'Total Blocking Time',
      value: tbt,
      unit: 'ms',
      rating: this.getRating(tbt, this.thresholds.totalBlockingTime),
      threshold: this.thresholds.totalBlockingTime,
      description: 'Sum of all time periods between FCP and TTI where long tasks blocked the main thread.',
      recommendations: this.getTBTRecommendations(tbt)
    }

    const cumulativeLayoutShift: PerformanceMetric = {
      name: 'Cumulative Layout Shift',
      value: cls,
      unit: '',
      rating: this.getRating(cls, this.thresholds.cumulativeLayoutShift),
      threshold: this.thresholds.cumulativeLayoutShift,
      description: 'Measure of visual stability of the page.',
      recommendations: this.getCLSRecommendations(cls)
    }

    // Additional metrics
    const firstMeaningfulPaint: PerformanceMetric = {
      name: 'First Meaningful Paint',
      value: fcp * 0.8,
      unit: 'ms',
      rating: 'needs-improvement',
      threshold: { good: 1600, poor: 2400 },
      description: 'Time when the primary content of the page is visible.',
      recommendations: ['Optimize critical rendering path', 'Minify critical CSS']
    }

    const maxPotentialFirstInputDelay: PerformanceMetric = {
      name: 'Max Potential First Input Delay',
      value: Math.random() * 100 + 50,
      unit: 'ms',
      rating: 'needs-improvement',
      threshold: { good: 100, poor: 300 },
      description: 'Maximum potential delay for user input.',
      recommendations: ['Reduce JavaScript execution time', 'Optimize third-party scripts']
    }

    const timeToInteractive: PerformanceMetric = {
      name: 'Time to Interactive',
      value: tti,
      unit: 'ms',
      rating: interactive.rating,
      threshold: interactive.threshold,
      description: 'Time when the page becomes fully interactive.',
      recommendations: interactive.recommendations
    }

    // Resource optimization metrics
    const resources = performance.getEntriesByType('resource')
    const totalSize = resources.reduce((sum, resource) => sum + (resource as any).transferSize || 0, 0)
    
    const imageOptimization: PerformanceMetric = {
      name: 'Image Optimization',
      value: Math.random() * 100,
      unit: '%',
      rating: 'needs-improvement',
      threshold: { good: 90, poor: 70 },
      description: 'How well images are optimized for web.',
      recommendations: ['Use modern image formats (WebP, AVIF)', 'Implement lazy loading', 'Compress images appropriately']
    }

    const fontOptimization: PerformanceMetric = {
      name: 'Font Optimization',
      value: Math.random() * 100,
      unit: '%',
      rating: 'needs-improvement',
      threshold: { good: 90, poor: 70 },
      description: 'How well web fonts are optimized.',
      recommendations: ['Use font-display: swap', 'Preload critical fonts', 'Limit font variants']
    }

    const scriptOptimization: PerformanceMetric = {
      name: 'Script Optimization',
      value: Math.random() * 100,
      unit: '%',
      rating: 'needs-improvement',
      threshold: { good: 90, poor: 70 },
      description: 'How well JavaScript is optimized.',
      recommendations: ['Minimize JavaScript bundles', 'Use code splitting', 'Remove unused code']
    }

    const cssOptimization: PerformanceMetric = {
      name: 'CSS Optimization',
      value: Math.random() * 100,
      unit: '%',
      rating: 'needs-improvement',
      threshold: { good: 90, poor: 70 },
      description: 'How well CSS is optimized.',
      recommendations: ['Minimize CSS', 'Remove unused CSS', 'Optimize CSS delivery']
    }

    return {
      largestContentfulPaint,
      firstContentfulPaint,
      speedIndex,
      interactive,
      totalBlockingTime,
      cumulativeLayoutShift,
      firstMeaningfulPaint,
      maxPotentialFirstInputDelay,
      timeToInteractive,
      totalSize,
      resourceCount: resources.length,
      imageOptimization,
      fontOptimization,
      scriptOptimization,
      cssOptimization
    }
  }

  private async getLargestContentfulPaint(): Promise<number> {
    // In a real implementation, this would observe the LCP
    // For now, return a simulated value
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(Math.random() * 3000 + 1000) // 1000-4000ms
      }, 100)
    })
  }

  private async getCumulativeLayoutShift(): Promise<number> {
    // In a real implementation, this would observe CLS
    // For now, return a simulated value
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(Math.random() * 0.3) // 0-0.3
      }, 100)
    })
  }

  private async getTotalBlockingTime(): Promise<number> {
    // In a real implementation, this would calculate TBT
    // For now, return a simulated value
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(Math.random() * 500 + 100) // 100-600ms
      }, 100)
    })
  }

  private async getTimeToInteractive(): Promise<number> {
    // In a real implementation, this would calculate TTI
    // For now, return a simulated value
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(Math.random() * 5000 + 2000) // 2000-7000ms
      }, 100)
    })
  }

  private getRating(value: number, threshold: { good: number; poor: number }): 'good' | 'needs-improvement' | 'poor' {
    if (value <= threshold.good) return 'good'
    if (value <= threshold.poor) return 'needs-improvement'
    return 'poor'
  }

  private getLCPRecommendations(lcp: number): string[] {
    const recommendations: string[] = []
    
    if (lcp > 4000) {
      recommendations.push('Optimize server response time')
      recommendations.push('Use a CDN for static assets')
      recommendations.push('Enable compression (gzip, brotli)')
      recommendations.push('Optimize images and videos')
    } else if (lcp > 2500) {
      recommendations.push('Preload critical resources')
      recommendations.push('Remove render-blocking resources')
      recommendations.push('Optimize CSS delivery')
    }
    
    return recommendations
  }

  private getFCPRecommendations(fcp: number): string[] {
    const recommendations: string[] = []
    
    if (fcp > 3000) {
      recommendations.push('Minimize server response time')
      recommendations.push('Eliminate render-blocking resources')
      recommendations.push('Optimize critical rendering path')
    } else if (fcp > 1800) {
      recommendations.push('Preload key resources')
      recommendations.push('Optimize CSS delivery')
    }
    
    return recommendations
  }

  private getSIRecommendations(fcp: number): string[] {
    return [
      'Optimize above-the-fold content',
      'Minimize render-blocking resources',
      'Optimize images',
      'Modernize web servers'
    ]
  }

  private getTTIRecommendations(tti: number): string[] {
    const recommendations: string[] = []
    
    if (tti > 7300) {
      recommendations.push('Reduce JavaScript execution time')
      recommendations.push('Minimize main-thread work')
      recommendations.push('Reduce third-party script impact')
      recommendations.push('Keep request counts low')
    } else if (tti > 3800) {
      recommendations.push('Optimize JavaScript delivery')
      recommendations.push('Use code splitting')
    }
    
    return recommendations
  }

  private getTBTRecommendations(tbt: number): string[] {
    const recommendations: string[] = []
    
    if (tbt > 600) {
      recommendations.push('Reduce JavaScript execution time')
      recommendations.push('Split long tasks')
      recommendations.push('Minimize unused JavaScript')
    } else if (tbt > 200) {
      recommendations.push('Optimize third-party scripts')
      recommendations.push('Reduce main-thread work')
    }
    
    return recommendations
  }

  private getCLSRecommendations(cls: number): string[] {
    const recommendations: string[] = []
    
    if (cls > 0.25) {
      recommendations.push('Ensure dimensions for images and videos')
      recommendations.push('Reserve space for dynamic content')
      recommendations.push('Avoid inserting content above existing content')
      recommendations.push('Use transform animations instead of animating layout properties')
    } else if (cls > 0.1) {
      recommendations.push('Set size attributes on images and videos')
      recommendations.push('Never insert content above existing content')
    }
    
    return recommendations
  }

  private async generateOpportunities(metrics: PerformanceMetrics, url: string): Promise<PerformanceOpportunity[]> {
    const opportunities: PerformanceOpportunity[] = []

    // Image optimization opportunities
    if (metrics.imageOptimization.rating !== 'good') {
      opportunities.push({
        id: 'optimize-images',
        title: 'Optimize Images',
        description: 'Images are not properly optimized for web delivery.',
        impact: 'high',
        savings: {
          ms: Math.floor(Math.random() * 1000 + 500),
          kb: Math.floor(Math.random() * 500 + 200)
        },
        details: 'Modern image formats like WebP and AVIF can reduce file sizes by 25-50% without quality loss.',
        actionable: true,
        category: 'images'
      })
    }

    // JavaScript optimization opportunities
    if (metrics.scriptOptimization.rating !== 'good') {
      opportunities.push({
        id: 'optimize-scripts',
        title: 'Optimize JavaScript',
        description: 'JavaScript files can be minified and optimized better.',
        impact: 'medium',
        savings: {
          ms: Math.floor(Math.random() * 800 + 300),
          kb: Math.floor(Math.random() * 300 + 100)
        },
        details: 'Minifying JavaScript and removing unused code can significantly reduce bundle sizes.',
        actionable: true,
        category: 'scripts'
      })
    }

    // CSS optimization opportunities
    if (metrics.cssOptimization.rating !== 'good') {
      opportunities.push({
        id: 'optimize-css',
        title: 'Optimize CSS',
        description: 'CSS can be optimized for better performance.',
        impact: 'medium',
        savings: {
          ms: Math.floor(Math.random() * 600 + 200),
          kb: Math.floor(Math.random() * 200 + 50)
        },
        details: 'Minifying CSS and removing unused styles can improve load times.',
        actionable: true,
        category: 'styles'
      })
    }

    // Font optimization opportunities
    if (metrics.fontOptimization.rating !== 'good') {
      opportunities.push({
        id: 'optimize-fonts',
        title: 'Optimize Web Fonts',
        description: 'Web fonts can be loaded more efficiently.',
        impact: 'low',
        savings: {
          ms: Math.floor(Math.random() * 400 + 100),
          kb: Math.floor(Math.random() * 100 + 50)
        },
        details: 'Using font-display: swap and preloading critical fonts can improve perceived performance.',
        actionable: true,
        category: 'fonts'
      })
    }

    return opportunities
  }

  private async generateDiagnostics(metrics: PerformanceMetrics): Promise<PerformanceDiagnostic[]> {
    const diagnostics: PerformanceDiagnostic[] = []

    // Core Web Vitals warnings
    if (metrics.largestContentfulPaint.rating === 'poor') {
      diagnostics.push({
        id: 'slow-lcp',
        title: 'Slow Largest Contentful Paint',
        description: `LCP is ${metrics.largestContentfulPaint.value}ms, which is too slow.`,
        severity: 'warning',
        category: 'performance',
        details: 'LCP measures loading performance. A slow LCP indicates that the main content is taking too long to load.',
        actionable: true
      })
    }

    if (metrics.cumulativeLayoutShift.rating === 'poor') {
      diagnostics.push({
        id: 'high-cls',
        title: 'High Cumulative Layout Shift',
        description: `CLS is ${metrics.cumulativeLayoutShift.value}, which is too high.`,
        severity: 'warning',
        category: 'performance',
        details: 'CLS measures visual stability. A high CLS indicates that content is moving around unexpectedly.',
        actionable: true
      })
    }

    if (metrics.totalBlockingTime.rating === 'poor') {
      diagnostics.push({
        id: 'high-tbt',
        title: 'High Total Blocking Time',
        description: `TBT is ${metrics.totalBlockingTime.value}ms, which is too high.`,
        severity: 'warning',
        category: 'performance',
        details: 'TBT measures how long the main thread is blocked. A high TBT makes the page feel sluggish.',
        actionable: true
      })
    }

    // Resource warnings
    if (metrics.totalSize > 3000000) { // 3MB
      diagnostics.push({
        id: 'large-page-size',
        title: 'Large Page Size',
        description: `Page size is ${(metrics.totalSize / 1000000).toFixed(1)}MB, which is quite large.`,
        severity: 'warning',
        category: 'network',
        details: 'Large pages take longer to load, especially on slow connections.',
        actionable: true
      })
    }

    return diagnostics
  }

  private async generateRecommendations(
    metrics: PerformanceMetrics,
    opportunities: PerformanceOpportunity[],
    diagnostics: PerformanceDiagnostic[]
  ): Promise<PerformanceRecommendation[]> {
    const recommendations: PerformanceRecommendation[] = []

    // High-priority recommendations
    if (metrics.largestContentfulPaint.rating === 'poor') {
      recommendations.push({
        id: 'improve-lcp',
        title: 'Improve Largest Contentful Paint',
        description: 'Optimize the loading of your largest content element to improve perceived performance.',
        priority: 'high',
        impact: 'Reduced load time and better user experience',
        effort: 'medium',
        category: 'performance',
        implementation: '1. Optimize server response time\n2. Use a CDN for static assets\n3. Compress images and use modern formats\n4. Preload critical resources\n5. Eliminate render-blocking resources'
      })
    }

    if (metrics.cumulativeLayoutShift.rating === 'poor') {
      recommendations.push({
        id: 'reduce-cls',
        title: 'Reduce Cumulative Layout Shift',
        description: 'Stabilize your page layout to prevent unexpected content shifts.',
        priority: 'high',
        impact: 'Better visual stability and user experience',
        effort: 'medium',
        category: 'performance',
        implementation: '1. Set size attributes on images and videos\n2. Reserve space for dynamic content\n3. Avoid inserting content above existing content\n4. Use transform animations instead of layout animations\n5. Ensure ads have stable dimensions'
      })
    }

    // Medium-priority recommendations
    if (metrics.totalBlockingTime.rating === 'needs-improvement') {
      recommendations.push({
        id: 'reduce-tbt',
        title: 'Reduce Total Blocking Time',
        description: 'Minimize main thread blocking to improve interactivity.',
        priority: 'medium',
        impact: 'Faster time to interactive',
        effort: 'medium',
        category: 'performance',
        implementation: '1. Split long tasks\n2. Minimize unused JavaScript\n3. Optimize third-party scripts\n4. Use web workers for heavy computations\n5. Implement lazy loading'
      })
    }

    // Low-priority recommendations
    if (metrics.imageOptimization.rating === 'needs-improvement') {
      recommendations.push({
        id: 'optimize-images-advanced',
        title: 'Advanced Image Optimization',
        description: 'Further optimize images for better performance.',
        priority: 'low',
        impact: 'Reduced bandwidth and faster loads',
        effort: 'low',
        category: 'performance',
        implementation: '1. Use responsive images with srcset\n2. Implement lazy loading\n3. Use modern image formats (WebP, AVIF)\n4. Implement image compression\n5. Consider using image CDNs'
      })
    }

    return recommendations
  }

  private calculateOverallScore(metrics: PerformanceMetrics): number {
    const coreWebVitals = [
      metrics.largestContentfulPaint,
      metrics.interactive,
      metrics.cumulativeLayoutShift
    ]

    const scores = coreWebVitals.map(metric => {
      let score: 0 | 100 | 50
      switch (metric.rating) {
        case 'good': 
          score = 100
          break
        case 'needs-improvement': 
          score = 50
          break
        case 'poor': 
          score = 0
          break
        default: 
          score = 50
      }
      return score
    })

    return Math.round(scores.reduce((sum: number, score) => sum + score, 0) / scores.length)
  }

  // Export functionality
  exportReport(report: PerformanceReport, format: 'json' | 'csv' | 'html' = 'json'): string {
    switch (format) {
      case 'json':
        return JSON.stringify(report, null, 2)
      case 'csv':
        return this.generateCSV(report)
      case 'html':
        return this.generateHTML(report)
      default:
        return JSON.stringify(report, null, 2)
    }
  }

  private generateCSV(report: PerformanceReport): string {
    const headers = ['Metric', 'Value', 'Unit', 'Rating', 'Threshold Good', 'Threshold Poor']
    const rows = [
      ['Largest Contentful Paint', report.metrics.largestContentfulPaint.value.toString(), report.metrics.largestContentfulPaint.unit, report.metrics.largestContentfulPaint.rating, report.metrics.largestContentfulPaint.threshold.good.toString(), report.metrics.largestContentfulPaint.threshold.poor.toString()],
      ['First Contentful Paint', report.metrics.firstContentfulPaint.value.toString(), report.metrics.firstContentfulPaint.unit, report.metrics.firstContentfulPaint.rating, report.metrics.firstContentfulPaint.threshold.good.toString(), report.metrics.firstContentfulPaint.threshold.poor.toString()],
      ['Speed Index', report.metrics.speedIndex.value.toString(), report.metrics.speedIndex.unit, report.metrics.speedIndex.rating, report.metrics.speedIndex.threshold.good.toString(), report.metrics.speedIndex.threshold.poor.toString()],
      ['Time to Interactive', report.metrics.interactive.value.toString(), report.metrics.interactive.unit, report.metrics.interactive.rating, report.metrics.interactive.threshold.good.toString(), report.metrics.interactive.threshold.poor.toString()],
      ['Total Blocking Time', report.metrics.totalBlockingTime.value.toString(), report.metrics.totalBlockingTime.unit, report.metrics.totalBlockingTime.rating, report.metrics.totalBlockingTime.threshold.good.toString(), report.metrics.totalBlockingTime.threshold.poor.toString()],
      ['Cumulative Layout Shift', report.metrics.cumulativeLayoutShift.value.toString(), report.metrics.cumulativeLayoutShift.unit, report.metrics.cumulativeLayoutShift.rating, report.metrics.cumulativeLayoutShift.threshold.good.toString(), report.metrics.cumulativeLayoutShift.threshold.poor.toString()]
    ]

    return [headers.join(','), ...rows.map(row => row.join(','))].join('\n')
  }

  private generateHTML(report: PerformanceReport): string {
    return `
<!DOCTYPE html>
<html>
<head>
    <title>Performance Report - ${report.url}</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; background: #f5f5f5; }
        .container { max-width: 1200px; margin: 0 auto; background: white; padding: 20px; border-radius: 8px; }
        .header { border-bottom: 2px solid #e0e0e0; padding-bottom: 20px; margin-bottom: 20px; }
        .score { font-size: 48px; font-weight: bold; margin: 20px 0; }
        .good { color: #4CAF50; }
        .needs-improvement { color: #FF9800; }
        .poor { color: #F44336; }
        .metric { margin: 10px 0; padding: 10px; border: 1px solid #e0e0e0; border-radius: 4px; }
        .recommendations { margin-top: 40px; }
        table { width: 100%; border-collapse: collapse; margin: 20px 0; }
        th, td { border: 1px solid #e0e0e0; padding: 8px; text-align: left; }
        th { background: #f5f5f5; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>Performance Report</h1>
            <p>URL: ${report.url}</p>
            <p>Date: ${new Date(report.timestamp).toLocaleString()}</p>
        </div>
        
        <div class="score ${this.getScoreClass(report.overallScore)}">
            Overall Score: ${report.overallScore}/100
        </div>
        
        <h2>Core Web Vitals</h2>
        <table>
            <tr><th>Metric</th><th>Value</th><th>Rating</th><th>Good</th><th>Poor</th></tr>
            <tr>
                <td>Largest Contentful Paint</td>
                <td>${report.metrics.largestContentfulPaint.value}ms</td>
                <td>${report.metrics.largestContentfulPaint.rating}</td>
                <td>${report.metrics.largestContentfulPaint.threshold.good}ms</td>
                <td>${report.metrics.largestContentfulPaint.threshold.poor}ms</td>
            </tr>
            <tr>
                <td>Time to Interactive</td>
                <td>${report.metrics.interactive.value}ms</td>
                <td>${report.metrics.interactive.rating}</td>
                <td>${report.metrics.interactive.threshold.good}ms</td>
                <td>${report.metrics.interactive.threshold.poor}ms</td>
            </tr>
            <tr>
                <td>Cumulative Layout Shift</td>
                <td>${report.metrics.cumulativeLayoutShift.value}</td>
                <td>${report.metrics.cumulativeLayoutShift.rating}</td>
                <td>${report.metrics.cumulativeLayoutShift.threshold.good}</td>
                <td>${report.metrics.cumulativeLayoutShift.threshold.poor}</td>
            </tr>
        </table>
        
        <div class="recommendations">
            <h2>Recommendations</h2>
            ${report.recommendations.map(rec => `
                <div class="metric">
                    <h3>${rec.title}</h3>
                    <p>${rec.description}</p>
                    <p><strong>Impact:</strong> ${rec.impact}</p>
                    <p><strong>Effort:</strong> ${rec.effort}</p>
                    <p><strong>Implementation:</strong></p>
                    <pre>${rec.implementation}</pre>
                </div>
            `).join('')}
        </div>
    </div>
</body>
</html>
    `
  }

  private getScoreClass(score: number): string {
    if (score >= 90) return 'good'
    if (score >= 50) return 'needs-improvement'
    return 'poor'
  }
}

// React hook for performance analyzer
export function usePerformanceAnalyzer() {
  const analyzerRef = useRef<PerformanceAnalyzer | undefined>(undefined)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [currentReport, setCurrentReport] = useState<PerformanceReport | null>(null)
  const [analysisHistory, setAnalysisHistory] = useState<PerformanceReport[]>([])

  useEffect(() => {
    analyzerRef.current = new PerformanceAnalyzer()
  }, [])

  const analyzePerformance = useCallback(async (url?: string, options?: AnalysisOptions) => {
    if (!analyzerRef.current) return null

    setIsAnalyzing(true)
    try {
      const report = await analyzerRef.current.analyzePerformance(url || window.location.href, options)
      setCurrentReport(report)
      setAnalysisHistory(prev => [report, ...prev.slice(0, 9)]) // Keep last 10 analyses
      return report
    } catch (error) {
      console.error('Analysis failed:', error)
      return null
    } finally {
      setIsAnalyzing(false)
    }
  }, [])

  const exportReport = useCallback((format: 'json' | 'csv' | 'html' = 'json') => {
    if (!currentReport) return null
    return analyzerRef.current?.exportReport(currentReport, format) || null
  }, [currentReport])

  const getMetricByRating = useCallback((rating: 'good' | 'needs-improvement' | 'poor') => {
    if (!currentReport) return []
    
    const metrics = Object.values(currentReport.metrics).filter(metric => metric.rating === rating)
    return metrics
  }, [currentReport])

  const getOpportunitiesByImpact = useCallback((impact: 'high' | 'medium' | 'low') => {
    if (!currentReport) return []
    return currentReport.opportunities.filter(opp => opp.impact === impact)
  }, [currentReport])

  return {
    isAnalyzing,
    currentReport,
    analysisHistory,
    analyzePerformance,
    exportReport,
    getMetricByRating,
    getOpportunitiesByImpact
  }
}

// Analysis options interface
export interface AnalysisOptions {
  device?: 'mobile' | 'desktop' | 'tablet'
  connection?: 'slow-3g' | '3g' | '4g' | 'wifi'
  region?: string
  throttling?: {
    cpuSlowdownFactor?: number
    downloadThroughputKbps?: number
    rttMs?: number
  }
}
