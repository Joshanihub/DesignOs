#!/usr/bin/env node

/**
 * Performance Analysis Script for DesignOS
 * 
 * This script analyzes bundle size, code splitting, image optimization,
 * and provides recommendations for performance improvements.
 */

const fs = require('fs')
const path = require('path')
const { execSync } = require('child_process')

class PerformanceAnalyzer {
  constructor() {
    this.results = {
      bundleAnalysis: {},
      codeSplitting: {},
      imageOptimization: {},
      recommendations: [],
      score: 0
    }
  }

  async runAnalysis() {
    console.log('🚀 Starting DesignOS Performance Analysis...\n')

    await this.analyzeBundleSize()
    await this.analyzeCodeSplitting()
    await this.analyzeImages()
    await this.checkOptimizations()
    await this.generateReport()

    console.log('\n✅ Performance Analysis Complete!')
    console.log(`📊 Overall Performance Score: ${this.results.score}/100`)
  }

  async analyzeBundleSize() {
    console.log('📦 Analyzing Bundle Size...')
    
    try {
      // Run Next.js build with bundle analysis
      execSync('ANALYZE=true npm run build', { 
        stdio: 'pipe',
        cwd: path.join(process.cwd(), 'apps/web')
      })

      // Read .next/analyze output
      const analyzePath = path.join(process.cwd(), 'apps/web/.next/analyze')
      if (fs.existsSync(analyzePath)) {
        const clientFiles = fs.readdirSync(analyzePath)
          .filter(file => file.includes('client'))
        
        this.results.bundleAnalysis = {
          totalChunks: clientFiles.length,
          hasAnalysis: true,
          status: 'completed'
        }
      }

      console.log('✅ Bundle analysis completed')
    } catch (error) {
      console.log('⚠️ Bundle analysis failed')
      this.results.bundleAnalysis = { status: 'failed', error: error.message }
    }
  }

  async analyzeCodeSplitting() {
    console.log('🔀 Analyzing Code Splitting...')

    try {
      const buildPath = path.join(process.cwd(), 'apps/web/.next')
      const staticPath = path.join(buildPath, 'static')
      
      if (fs.existsSync(staticPath)) {
        const chunks = fs.readdirSync(path.join(staticPath, 'chunks'))
        const pages = fs.readdirSync(path.join(staticPath, 'pages'))
        
        this.results.codeSplitting = {
          totalChunks: chunks.length,
          totalPages: pages.length,
          hasLazyLoading: chunks.length > 5, // Good indication of code splitting
          status: 'completed'
        }
      }

      console.log('✅ Code splitting analysis completed')
    } catch (error) {
      console.log('⚠️ Code splitting analysis failed')
      this.results.codeSplitting = { status: 'failed', error: error.message }
    }
  }

  async analyzeImages() {
    console.log('🖼️ Analyzing Image Optimization...')

    try {
      const publicPath = path.join(process.cwd(), 'apps/web/public')
      const images = []
      
      if (fs.existsSync(publicPath)) {
        const findImages = (dir) => {
          const files = fs.readdirSync(dir)
          files.forEach(file => {
            const fullPath = path.join(dir, file)
            const stat = fs.statSync(fullPath)
            
            if (stat.isDirectory()) {
              findImages(fullPath)
            } else if (/\.(jpg|jpeg|png|gif|webp|avif)$/i.test(file)) {
              images.push({
                path: fullPath,
                size: stat.size,
                name: file
              })
            }
          })
        }
        
        findImages(publicPath)
      }

      const totalImageSize = images.reduce((sum, img) => sum + img.size, 0)
      const largeImages = images.filter(img => img.size > 500 * 1024) // > 500KB
      
      this.results.imageOptimization = {
        totalImages: images.length,
        totalSize: totalImageSize,
        largeImages: largeImages.length,
        needsOptimization: largeImages.length > 0,
        status: 'completed'
      }

      console.log(`✅ Found ${images.length} images (${(totalImageSize / 1024 / 1024).toFixed(2)}MB)`)
    } catch (error) {
      console.log('⚠️ Image analysis failed')
      this.results.imageOptimization = { status: 'failed', error: error.message }
    }
  }

  async checkOptimizations() {
    console.log('🔧 Checking Performance Optimizations...')

    const optimizations = [
      {
        name: 'Next.js Image Optimization',
        check: () => fs.existsSync(path.join(process.cwd(), 'apps/web/next.config.js')),
        recommendation: 'Use next/image for all images'
      },
      {
        name: 'Code Splitting',
        check: () => this.results.codeSplitting.hasLazyLoading,
        recommendation: 'Implement dynamic imports for heavy components'
      },
      {
        name: 'Bundle Analysis',
        check: () => this.results.bundleAnalysis.hasAnalysis,
        recommendation: 'Set up webpack-bundle-analyzer'
      },
      {
        name: 'Compression',
        check: () => this.checkCompression(),
        recommendation: 'Enable gzip/brotli compression'
      },
      {
        name: 'Caching Strategy',
        check: () => this.checkCaching(),
        recommendation: 'Implement proper caching headers'
      }
    ]

    optimizations.forEach(opt => {
      const passed = opt.check()
      if (!passed) {
        this.results.recommendations.push(opt.recommendation)
      }
    })

    console.log('✅ Optimization check completed')
  }

  checkCompression() {
    // Check if compression is configured in next.config.js
    const configPath = path.join(process.cwd(), 'apps/web/next.config.js')
    if (fs.existsSync(configPath)) {
      const config = fs.readFileSync(configPath, 'utf8')
      return config.includes('compress: true')
    }
    return false
  }

  checkCaching() {
    // Check if caching headers are configured
    const configPath = path.join(process.cwd(), 'apps/web/next.config.js')
    if (fs.existsSync(configPath)) {
      const config = fs.readFileSync(configPath, 'utf8')
      return config.includes('Cache-Control')
    }
    return false
  }

  calculateScore() {
    let score = 0
    const maxScore = 100

    // Bundle size (30 points)
    if (this.results.bundleAnalysis.status === 'completed') score += 15
    if (this.results.bundleAnalysis.hasAnalysis) score += 15

    // Code splitting (25 points)
    if (this.results.codeSplitting.hasLazyLoading) score += 25

    // Image optimization (20 points)
    if (this.results.imageOptimization.totalImages > 0) score += 10
    if (!this.results.imageOptimization.needsOptimization) score += 10

    // Optimizations (25 points)
    const optimizationCount = 5 - this.results.recommendations.length
    score += (optimizationCount / 5) * 25

    this.results.score = Math.round(score)
  }

  async generateReport() {
    this.calculateScore()

    const report = {
      timestamp: new Date().toISOString(),
      score: this.results.score,
      analysis: this.results,
      recommendations: this.results.recommendations,
      nextSteps: this.getNextSteps()
    }

    // Save report
    const reportPath = path.join(process.cwd(), 'performance-report.json')
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2))

    // Display summary
    console.log('\n📊 Performance Analysis Report:')
    console.log('=====================================')
    console.log(`Overall Score: ${this.results.score}/100`)
    console.log(`Bundle Analysis: ${this.results.bundleAnalysis.status}`)
    console.log(`Code Splitting: ${this.results.codeSplitting.status}`)
    console.log(`Image Optimization: ${this.results.imageOptimization.status}`)
    
    if (this.results.recommendations.length > 0) {
      console.log('\n🔧 Recommendations:')
      this.results.recommendations.forEach((rec, i) => {
        console.log(`${i + 1}. ${rec}`)
      })
    }

    console.log(`\n📄 Full report saved to: ${reportPath}`)
  }

  getNextSteps() {
    const steps = []
    
    if (this.results.score < 50) {
      steps.push('Priority: Implement basic optimizations immediately')
    } else if (this.results.score < 80) {
      steps.push('Focus on advanced optimizations for better performance')
    } else {
      steps.push('Excellent! Focus on monitoring and maintenance')
    }

    if (this.results.imageOptimization.needsOptimization) {
      steps.push('Optimize large images (>500KB)')
    }

    if (!this.results.codeSplitting.hasLazyLoading) {
      steps.push('Implement code splitting for heavy components')
    }

    return steps
  }
}

// Run the analysis
if (require.main === module) {
  const analyzer = new PerformanceAnalyzer()
  analyzer.runAnalysis().catch(console.error)
}

module.exports = PerformanceAnalyzer
