'use client'

import React, { useState, useEffect } from 'react'
import { usePerformanceMonitor } from '@/lib/performance'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'

export function PerformanceDashboard() {
  const { report, isMonitoring, exportMetrics, clear, toggleMonitoring } = usePerformanceMonitor()
  const [showDetails, setShowDetails] = useState(false)

  if (!report) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[var(--gold)] mx-auto mb-4"></div>
          <p className="text-[var(--text-muted)]">Loading performance data...</p>
        </div>
      </div>
    )
  }

  const { summary, alerts, slowRequests, memory } = report

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'bg-red-500'
      case 'high': return 'bg-orange-500'
      case 'medium': return 'bg-yellow-500'
      case 'low': return 'bg-blue-500'
      default: return 'bg-gray-500'
    }
  }

  const formatDuration = (ms: number) => {
    if (ms < 1000) return `${ms}ms`
    return `${(ms / 1000).toFixed(2)}s`
  }

  const formatBytes = (bytes: number) => {
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)}KB`
    return `${(bytes / (1024 * 1024)).toFixed(1)}MB`
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">Performance Dashboard</h2>
          <p className="text-[var(--text-muted)]">Real-time performance monitoring and optimization</p>
        </div>
        <div className="flex gap-2">
          <Button
            variant={isMonitoring ? "destructive" : "default"}
            onClick={toggleMonitoring}
            className="bg-gold-600 hover:bg-gold-700"
          >
            {isMonitoring ? 'Stop Monitoring' : 'Start Monitoring'}
          </Button>
          <Button
            variant="outline"
            onClick={() => setShowDetails(!showDetails)}
            className="border-gold-600 text-gold-600 hover:bg-gold-600 hover:text-white"
          >
            {showDetails ? 'Hide Details' : 'Show Details'}
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-gray-900 border-gray-800">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-[var(--text-muted)]">Total Requests</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">{summary.totalRequests}</div>
            <p className="text-xs text-[var(--text-muted)] mt-1">Last 5 minutes</p>
          </CardContent>
        </Card>

        <Card className="bg-gray-900 border-gray-800">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-[var(--text-muted)]">Avg Response Time</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">
              {formatDuration(summary.averageResponseTime)}
            </div>
            <p className="text-xs text-[var(--text-muted)] mt-1">Per request</p>
          </CardContent>
        </Card>

        <Card className="bg-gray-900 border-gray-800">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-[var(--text-muted)]">Error Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">
              {(summary.errorRate * 100).toFixed(1)}%
            </div>
            <p className="text-xs text-[var(--text-muted)] mt-1">Of total requests</p>
          </CardContent>
        </Card>

        <Card className="bg-gray-900 border-gray-800">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-[var(--text-muted)]">Cache Hit Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">
              {summary.cacheStats.cacheHitRate.toFixed(1)}%
            </div>
            <p className="text-xs text-[var(--text-muted)] mt-1">Cache efficiency</p>
          </CardContent>
        </Card>
      </div>

      {/* Memory Usage */}
      {memory && (
        <Card className="bg-gray-900 border-gray-800">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-white">Memory Usage</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-[var(--text-muted)]">Used Memory</span>
                <span className="text-white">{formatBytes(memory.used)}</span>
              </div>
              <Progress 
                value={(memory.used / memory.limit) * 100} 
                className="h-2"
              />
            </div>
            <div className="grid grid-cols-3 gap-4 text-sm">
              <div>
                <p className="text-[var(--text-muted)]">Used</p>
                <p className="text-white font-medium">{formatBytes(memory.used)}</p>
              </div>
              <div>
                <p className="text-[var(--text-muted)]">Total</p>
                <p className="text-white font-medium">{formatBytes(memory.total)}</p>
              </div>
              <div>
                <p className="text-[var(--text-muted)]">Limit</p>
                <p className="text-white font-medium">{formatBytes(memory.limit)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Alerts */}
      {alerts.length > 0 && (
        <Card className="bg-gray-900 border-gray-800">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-white">Performance Alerts</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {alerts.map((alert, index) => (
                <div 
                  key={index}
                  className="flex items-center justify-between p-3 rounded-lg bg-[var(--dark2)] border border-gray-700"
                >
                  <div className="flex items-center gap-3">
                    <Badge className={`${getSeverityColor(alert.severity)} text-white`}>
                      {alert.severity.toUpperCase()}
                    </Badge>
                    <div>
                      <p className="text-white font-medium">{alert.message}</p>
                      <p className="text-[var(--text-muted)] text-sm">
                        {new Date(alert.timestamp).toLocaleTimeString()}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Slow Requests */}
      {slowRequests.length > 0 && showDetails && (
        <Card className="bg-gray-900 border-gray-800">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-white">Slow Requests</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {slowRequests.map((request, index) => (
                <div 
                  key={index}
                  className="flex items-center justify-between p-3 rounded-lg bg-[var(--dark2)] border border-gray-700"
                >
                  <div>
                    <p className="text-white font-medium">{request.name}</p>
                    <p className="text-[var(--text-muted)] text-sm">{request.type}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[var(--gold)] font-medium">
                      {formatDuration(request.duration)}
                    </p>
                    <Badge 
                      variant={request.success ? "default" : "destructive"}
                      className="ml-2"
                    >
                      {request.success ? 'Success' : 'Failed'}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Actions */}
      <Card className="bg-gray-900 border-gray-800">
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-white">Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-3">
            <Button
              onClick={exportMetrics}
              className="bg-gold-600 hover:bg-gold-700"
            >
              Export Metrics
            </Button>
            <Button
              variant="outline"
              onClick={clear}
              className="border-gold-600 text-gold-600 hover:bg-gold-600 hover:text-white"
            >
              Clear Data
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

