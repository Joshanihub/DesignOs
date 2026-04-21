"use client"

import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Button } from '@/components/ui/button'
import { 
  usePerformanceMonitor,
  PERFORMANCE_TARGETS
} from '@/lib/performance-monitor'
import { useBundleOptimizer } from '@/lib/bundle-optimizer'
import { useCacheManager } from '@/lib/cache-strategy'
import { useAIOptimizer } from '@/lib/ai-optimizer'
import { useCanvasOptimizer } from '@/lib/canvas-optimizer'
import { useRealtimeOptimizer } from '@/lib/realtime-optimizer'
import { 
  Activity, 
  Zap, 
  Database, 
  Cpu, 
  Monitor, 
  Wifi, 
  TrendingUp, 
  AlertTriangle,
  CheckCircle,
  XCircle,
  RefreshCw
} from 'lucide-react'

interface PerformanceDashboardProps {
  className?: string
}

export function PerformanceDashboard({ className }: PerformanceDashboardProps) {
  const [isExpanded, setIsExpanded] = useState(false)
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date())
  
  // Performance monitoring hooks
  const { metrics: perfMetrics, score: overallScore, targets: perfTargets } = usePerformanceMonitor()
  const { analysis: bundleAnalysis, isAnalyzing, analyzeBundle } = useBundleOptimizer()
  const { stats: cacheStats, clear: clearCache } = useCacheManager()
  const { metrics: aiMetrics, targets: aiTargets, generate: testAIGeneration } = useAIOptimizer()
  const { metrics: canvasMetrics, targets: canvasTargets } = useCanvasOptimizer()
  const { metrics: realtimeMetrics, targets: realtimeTargets } = useRealtimeOptimizer()

  // Update last update time
  useEffect(() => {
    const interval = setInterval(() => {
      setLastUpdate(new Date())
    }, 1000)

    return () => clearInterval(interval)
  }, [])

  // Get overall status
  const getOverallStatus = () => {
    const allTargets = [
      ...perfTargets.passed,
      ...bundleAnalysis?.targetsMet ? ['Bundle Size'] : [],
      ...aiTargets.met,
      ...canvasTargets.met,
      ...realtimeTargets.met
    ]
    
    const allMissed = [
      ...perfTargets.failed,
      ...bundleAnalysis?.targetsMet ? [] : ['Bundle Size'],
      ...aiTargets.missed,
      ...canvasTargets.missed,
      ...realtimeTargets.missed
    ]

    if (allMissed.length === 0) return 'excellent'
    if (allMissed.length <= 2) return 'good'
    if (allMissed.length <= 5) return 'warning'
    return 'critical'
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'excellent': return 'text-green-500'
      case 'good': return 'text-[var(--gold)]'
      case 'warning': return 'text-yellow-500'
      case 'critical': return 'text-red-500'
      default: return 'text-[var(--text-muted)]'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'excellent': return <CheckCircle className="h-4 w-4" />
      case 'good': return <CheckCircle className="h-4 w-4" />
      case 'warning': return <AlertTriangle className="h-4 w-4" />
      case 'critical': return <XCircle className="h-4 w-4" />
      default: return <Activity className="h-4 w-4" />
    }
  }

  const overallStatus = getOverallStatus()

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Header */}
      <Card className="border-[var(--border)] bg-[var(--dark2)]">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <div className="flex items-center space-x-2">
            <Activity className={`h-5 w-5 ${getStatusColor(overallStatus)}`} />
            <CardTitle className="text-lg text-[var(--text)]">Performance Dashboard</CardTitle>
            <Badge variant="outline" className={`${getStatusColor(overallStatus)} border-current`}>
              {overallStatus.toUpperCase()}
            </Badge>
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-xs text-[var(--text-muted)]">
              Last updated: {lastUpdate.toLocaleTimeString()}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsExpanded(!isExpanded)}
              className="border-[var(--border)] text-[var(--text)]"
            >
              {isExpanded ? 'Collapse' : 'Expand'}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Overall Score */}
            <div className="text-center">
              <div className="text-3xl font-bold text-[var(--gold)]">
                {overallScore}
              </div>
              <div className="text-sm text-[var(--text-muted)]">Overall Score</div>
              <Progress value={overallScore} className="mt-2 h-2" />
            </div>
            
            {/* Core Web Vitals Status */}
            <div className="text-center">
              <div className="text-2xl font-bold text-[var(--text)]">
                {perfTargets.passed.length}/{perfTargets.passed.length + perfTargets.failed.length}
              </div>
              <div className="text-sm text-[var(--text-muted)]">Core Web Vitals</div>
              <div className="mt-2 space-y-1">
                {perfTargets.passed.slice(0, 2).map((target, i) => (
                  <div key={i} className="text-xs text-green-500">✓ {target}</div>
                ))}
                {perfTargets.failed.slice(0, 1).map((target, i) => (
                  <div key={i} className="text-xs text-red-500">✗ {target}</div>
                ))}
              </div>
            </div>
            
            {/* Quick Actions */}
            <div className="text-center">
              <Button
                variant="outline"
                size="sm"
                onClick={analyzeBundle}
                disabled={isAnalyzing}
                className="border-[var(--border)] text-[var(--text)]"
              >
                {isAnalyzing ? (
                  <RefreshCw className="h-4 w-4 animate-spin mr-2" />
                ) : (
                  <Zap className="h-4 w-4 mr-2" />
                )}
                Analyze Bundle
              </Button>
              <div className="mt-2 text-xs text-[var(--text-muted)]">
                {bundleAnalysis ? `${(bundleAnalysis.totalSize / 1024).toFixed(0)}KB total` : 'Not analyzed'}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Expanded View */}
      {isExpanded && (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
          {/* Performance Metrics */}
          <Card className="border-[var(--border)] bg-[var(--dark2)]">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2 text-[var(--text)]">
                <Monitor className="h-5 w-5" />
                <span>Performance Metrics</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {perfMetrics && (
                <>
                  <div className="flex justify-between">
                    <span className="text-[var(--text-muted)]">LCP</span>
                    <span className={`font-mono ${
                      perfMetrics.lcp <= PERFORMANCE_TARGETS.marketingPageLCP ? 'text-green-500' : 'text-red-500'
                    }`}>
                      {perfMetrics.lcp.toFixed(0)}ms
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--text-muted)]">CLS</span>
                    <span className={`font-mono ${
                      perfMetrics.cls <= PERFORMANCE_TARGETS.cls ? 'text-green-500' : 'text-red-500'
                    }`}>
                      {perfMetrics.cls.toFixed(3)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--text-muted)]">Bundle Size</span>
                    <span className={`font-mono ${
                      perfMetrics.bundleSize <= PERFORMANCE_TARGETS.initialJSBundle ? 'text-green-500' : 'text-yellow-500'
                    }`}>
                      {(perfMetrics.bundleSize / 1024).toFixed(0)}KB
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--text-muted)]">Canvas FPS</span>
                    <span className={`font-mono ${
                      perfMetrics.canvasFps >= PERFORMANCE_TARGETS.canvasOperations ? 'text-green-500' : 'text-yellow-500'
                    }`}>
                      {perfMetrics.canvasFps}
                    </span>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          {/* Bundle Analysis */}
          <Card className="border-[var(--border)] bg-[var(--dark2)]">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2 text-[var(--text)]">
                <Database className="h-5 w-5" />
                <span>Bundle Analysis</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {bundleAnalysis ? (
                <>
                  <div className="flex justify-between">
                    <span className="text-[var(--text-muted)]">Total Size</span>
                    <span className="font-mono text-[var(--text)]">
                      {(bundleAnalysis.totalSize / 1024).toFixed(0)}KB
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--text-muted)]">Gzipped</span>
                    <span className="font-mono text-[var(--text)]">
                      {(bundleAnalysis.gzippedSize / 1024).toFixed(0)}KB
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--text-muted)]">Chunks</span>
                    <span className="font-mono text-[var(--text)]">
                      {bundleAnalysis.chunks.length}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--text-muted)]">Score</span>
                    <span className={`font-mono ${
                      bundleAnalysis.score >= 90 ? 'text-green-500' : 
                      bundleAnalysis.score >= 70 ? 'text-yellow-500' : 'text-red-500'
                    }`}>
                      {bundleAnalysis.score}
                    </span>
                  </div>
                  {bundleAnalysis.recommendations.slice(0, 2).map((rec: { description: string }, i: number) => (
                    <div key={i} className="text-xs text-[var(--text-muted)]">
                      • {rec.description}
                    </div>
                  ))}
                </>
              ) : (
                <div className="text-center text-[var(--text-muted)] py-4">
                  Click "Analyze Bundle" to see details
                </div>
              )}
            </CardContent>
          </Card>

          {/* Cache Statistics */}
          <Card className="border-[var(--border)] bg-[var(--dark2)]">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2 text-[var(--text)]">
                <Database className="h-5 w-5" />
                <span>Cache Statistics</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">Hit Rate</span>
                <span className={`font-mono ${
                  cacheStats.hitRate >= 50 ? 'text-green-500' : 'text-yellow-500'
                }`}>
                  {cacheStats.hitRate.toFixed(1)}%
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">Entries</span>
                <span className="font-mono text-[var(--text)]">
                  {cacheStats.totalEntries}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">Size</span>
                <span className="font-mono text-[var(--text)]">
                  {(cacheStats.totalSize / 1024).toFixed(1)}KB
                </span>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={clearCache}
                className="w-full border-[var(--border)] text-[var(--text)]"
              >
                Clear Cache
              </Button>
            </CardContent>
          </Card>

          {/* AI Performance */}
          <Card className="border-[var(--border)] bg-[var(--dark2)]">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2 text-[var(--text)]">
                <Cpu className="h-5 w-5" />
                <span>AI Performance</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">First Token</span>
                <span className={`font-mono ${
                  aiMetrics.averageFirstTokenLatency <= PERFORMANCE_TARGETS.aiFirstToken ? 'text-green-500' : 'text-yellow-500'
                }`}>
                  {aiMetrics.averageFirstTokenLatency.toFixed(0)}ms
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">Full Generation</span>
                <span className={`font-mono ${
                  aiMetrics.averageFullGenerationLatency <= PERFORMANCE_TARGETS.aiFullGeneration ? 'text-green-500' : 'text-yellow-500'
                }`}>
                  {aiMetrics.averageFullGenerationLatency.toFixed(0)}ms
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">Cache Hit Rate</span>
                <span className="font-mono text-[var(--text)]">
                  {aiMetrics.cacheHitRate.toFixed(1)}%
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">Quality Score</span>
                <span className={`font-mono ${
                  aiMetrics.qualityScoreAverage >= 80 ? 'text-green-500' : 'text-yellow-500'
                }`}>
                  {aiMetrics.qualityScoreAverage.toFixed(1)}
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Canvas Performance */}
          <Card className="border-[var(--border)] bg-[var(--dark2)]">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2 text-[var(--text)]">
                <Monitor className="h-5 w-5" />
                <span>Canvas Performance</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">Current FPS</span>
                <span className={`font-mono ${
                  canvasMetrics.currentFPS >= PERFORMANCE_TARGETS.canvasOperations ? 'text-green-500' : 'text-yellow-500'
                }`}>
                  {canvasMetrics.currentFPS.toFixed(1)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">Average FPS</span>
                <span className="font-mono text-[var(--text)]">
                  {canvasMetrics.averageFPS.toFixed(1)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">Frame Time</span>
                <span className="font-mono text-[var(--text)]">
                  {canvasMetrics.frameTime.toFixed(2)}ms
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">Objects</span>
                <span className="font-mono text-[var(--text)]">
                  {canvasMetrics.objectCount}
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Real-time Performance */}
          <Card className="border-[var(--border)] bg-[var(--dark2)]">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2 text-[var(--text)]">
                <Wifi className="h-5 w-5" />
                <span>Real-time Performance</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">Latency</span>
                <span className={`font-mono ${
                  realtimeMetrics.averageLatency <= PERFORMANCE_TARGETS.realtimeCollaboration ? 'text-green-500' : 'text-yellow-500'
                }`}>
                  {realtimeMetrics.averageLatency.toFixed(1)}ms
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">Messages/sec</span>
                <span className="font-mono text-[var(--text)]">
                  {realtimeMetrics.messagesPerSecond.toFixed(1)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">Bandwidth</span>
                <span className="font-mono text-[var(--text)]">
                  {(realtimeMetrics.bandwidthUsage / 1024).toFixed(1)}KB/s
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">Connected</span>
                <span className="font-mono text-[var(--text)]">
                  {realtimeMetrics.connectedClients}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}

