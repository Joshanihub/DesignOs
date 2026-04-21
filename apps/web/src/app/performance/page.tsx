'use client'

import { PerformanceDashboard } from '@/components/performance/performance-dashboard'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { initializePerformanceSystem, PerformanceConfig } from '@/lib/performance'
import { useEffect } from 'react'
import { SkipLink } from '@/components/accessibility/skip-link'
import { Navigation } from '@/components/navigation'

export default function PerformancePage() {
  useEffect(() => {
    // Initialize performance system when page loads
    initializePerformanceSystem()
  }, [])

  return (
    <div className="pt-20 min-h-screen bg-[var(--dark)] text-[var(--text)]">
      <SkipLink />
      <Navigation />
      <div className="container mx-auto py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-[var(--text)] mb-2">Performance Monitoring</h1>
          <p className="text-[var(--text-muted)]">
            Monitor and optimize DesignOS application performance in real-time
          </p>
        </div>

        {/* Performance Configuration Info */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <Card className="bg-[var(--dark2)] border-[var(--border)]">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-[var(--text)]">Cache Configuration</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">Auth Data TTL</span>
                <span className="text-white">{PerformanceConfig.cache.auth / 1000}s</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">User Data TTL</span>
                <span className="text-white">{PerformanceConfig.cache.user / 1000}s</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">Projects TTL</span>
                <span className="text-white">{PerformanceConfig.cache.projects / 1000}s</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">Config TTL</span>
                <span className="text-white">{PerformanceConfig.cache.config / 1000}s</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-[var(--dark2)] border-[var(--border)]">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-white">Performance Thresholds</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">Slow Request</span>
                <span className="text-white">{PerformanceConfig.thresholds.slowRequest}ms</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">High Error Rate</span>
                <span className="text-white">{(PerformanceConfig.thresholds.highErrorRate * 100).toFixed(0)}%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">Memory Usage</span>
                <span className="text-white">{(PerformanceConfig.thresholds.memoryUsage * 100).toFixed(0)}%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">Cache Miss Rate</span>
                <span className="text-white">{(PerformanceConfig.thresholds.cacheMissRate * 100).toFixed(0)}%</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Performance Dashboard */}
      <PerformanceDashboard />
      </div>
    </div>
  )
}

