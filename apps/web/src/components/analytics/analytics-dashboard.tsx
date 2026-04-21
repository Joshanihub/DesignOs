"use client"

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useUnifiedAuth } from '@/hooks/use-unified-auth'
import { 
  Eye, 
  Users, 
  Clock, 
  MousePointer, 
  Download, 
  TrendingUp,
  Globe,
  Monitor,
  Smartphone,
  Tablet,
  BarChart3,
  Activity,
  Calendar
} from 'lucide-react'
import { AnalyticsService, PageAnalytics } from '@/lib/analytics'

interface AnalyticsDashboardProps {
  projectId: string
  projectSlug?: string
}

export function AnalyticsDashboard({ projectId, projectSlug }: AnalyticsDashboardProps) {
  const router = useRouter()
  const { isSignedIn, isLoading } = useUnifiedAuth()
  const [analytics, setAnalytics] = useState<PageAnalytics | null>(null)
  const [realtimeStats, setRealtimeStats] = useState<{
    currentVisitors: number
    recentViews: number
    activeSessions: number
  } | null>(null)
  const [loading, setLoading] = useState(true)
  const [timeRange, setTimeRange] = useState<'day' | 'week' | 'month'>('week')
  const [heatmapData, setHeatmapData] = useState<Array<{ x: number; y: number; intensity: number }>>([])

  // Redirect if not authenticated
  useEffect(() => {
    if (!isLoading && !isSignedIn) {
      router.push('/sign-in')
    }
  }, [isLoading, isSignedIn, router])

  // Show loading while checking authentication
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[var(--gold)] mx-auto mb-4"></div>
          <p>Loading analytics...</p>
        </div>
      </div>
    )
  }

  // Show authentication required if not signed in
  if (!isSignedIn) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-[var(--gold)] mb-4">Authentication Required</h1>
          <p className="mb-4">Please sign in to access analytics.</p>
          <button 
            onClick={() => router.push('/sign-in')}
            className="px-4 py-2 bg-[var(--gold)] text-[var(--dark)] rounded hover:bg-[var(--gold-light)]"
          >
            Go to Sign-in
          </button>
        </div>
      </div>
    )
  }

  useEffect(() => {
    if (projectId) {
      fetchAnalytics()
      fetchRealtimeStats()
      fetchHeatmapData()
      
      // Set up real-time updates
      const interval = setInterval(() => {
        fetchRealtimeStats()
      }, 30000) // Update every 30 seconds

      return () => clearInterval(interval)
    }
  }, [projectId, timeRange])

  const fetchAnalytics = async () => {
    try {
      setLoading(true)
      const data = await AnalyticsService.getProjectAnalytics(projectId)
      setAnalytics(data)
    } catch (error) {
      console.error('Failed to fetch analytics:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchRealtimeStats = async () => {
    try {
      const stats = await AnalyticsService.getRealtimeStats(projectId)
      setRealtimeStats(stats)
    } catch (error) {
      console.error('Failed to fetch realtime stats:', error)
    }
  }

  const fetchHeatmapData = async () => {
    try {
      const data = await AnalyticsService.getHeatmapData(projectId)
      setHeatmapData(data)
    } catch (error) {
      console.error('Failed to fetch heatmap data:', error)
    }
  }

  const exportAnalytics = async (format: 'json' | 'csv') => {
    try {
      const data = await AnalyticsService.exportAnalytics(projectId, format)
      
      // Create download
      const blob = new Blob([data], { 
        type: format === 'csv' ? 'text/csv' : 'application/json' 
      })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `analytics-${projectSlug || projectId}.${format}`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    } catch (error) {
      console.error('Failed to export analytics:', error)
    }
  }

  const resetAnalytics = async () => {
    if (!confirm('Are you sure you want to reset all analytics data for this project? This action cannot be undone.')) {
      return
    }

    try {
      await AnalyticsService.resetAnalytics(projectId)
      await fetchAnalytics()
      await fetchRealtimeStats()
      setHeatmapData([])
    } catch (error) {
      console.error('Failed to reset analytics:', error)
    }
  }

  const formatDuration = (seconds: number): string => {
    if (seconds < 60) return `${Math.round(seconds)}s`
    if (seconds < 3600) return `${Math.round(seconds / 60)}m`
    return `${Math.round(seconds / 3600)}h`
  }

  const formatNumber = (num: number): string => {
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`
    return num.toString()
  }

  const getDeviceIcon = (device: string) => {
    switch (device.toLowerCase()) {
      case 'mobile': return <Smartphone className="w-4 h-4" />
      case 'tablet': return <Tablet className="w-4 h-4" />
      case 'desktop': return <Monitor className="w-4 h-4" />
      default: return <Monitor className="w-4 h-4" />
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-[var(--mid)] rounded-lg mb-4" />
                <div className="w-20 h-4 bg-[var(--mid)] rounded mb-2" />
                <div className="w-16 h-3 bg-[var(--mid)] rounded" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  if (!analytics) {
    return (
      <Card>
        <CardContent className="p-12 text-center">
          <BarChart3 className="w-16 h-16 text-[var(--text-muted)] mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-[var(--text)] mb-2">
            No analytics data yet
          </h3>
          <p className="text-[var(--text-muted)]">
            Analytics will appear once your published page starts receiving visitors.
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-[var(--text)]">Analytics Dashboard</h2>
          <p className="text-[var(--text-muted)]">
            Track your published page performance and user behavior
          </p>
        </div>
        
        <div className="flex items-center space-x-2">
          <div className="flex items-center space-x-1 bg-[var(--mid)] rounded-lg p-1">
            {(['day', 'week', 'month'] as const).map((range) => (
              <Button
                key={range}
                variant={timeRange === range ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setTimeRange(range)}
                className={timeRange === range ? 'bg-[var(--gold)] text-[var(--dark)]' : 'text-[var(--text)]'}
              >
                {range.charAt(0).toUpperCase() + range.slice(1)}
              </Button>
            ))}
          </div>
          
          <Button
            variant="outline"
            size="sm"
            onClick={() => exportAnalytics('csv')}
          >
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
          
           <Button
             variant="outline"
             size="sm"
             onClick={resetAnalytics}
             className="text-rose-400 border-rose-400/50 hover:bg-rose-500/20"
           >
             Reset
           </Button>
        </div>
      </div>

      {/* Real-time Stats */}
       {realtimeStats && (
         <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
           <Card className="border-emerald-500/50 bg-emerald-500/10">
             <CardContent className="p-6">
               <div className="flex items-center justify-between">
                 <div>
                   <p className="text-sm text-emerald-400 font-medium">Current Visitors</p>
                   <p className="text-2xl font-bold text-[var(--text)]">
                     {realtimeStats.currentVisitors}
                   </p>
                 </div>
                 <Activity className="w-8 h-8 text-emerald-400" />
               </div>
             </CardContent>
           </Card>
 
           <Card className="border-sky-500/50 bg-sky-500/10">
             <CardContent className="p-6">
               <div className="flex items-center justify-between">
                 <div>
                   <p className="text-sm text-sky-400 font-medium">Active Sessions</p>
                   <p className="text-2xl font-bold text-[var(--text)]">
                     {realtimeStats.activeSessions}
                   </p>
                 </div>
                 <Users className="w-8 h-8 text-sky-400" />
               </div>
             </CardContent>
           </Card>
 
           <Card className="border-[var(--gold)]/50 bg-[var(--gold)]/10">
             <CardContent className="p-6">
               <div className="flex items-center justify-between">
                 <div>
                   <p className="text-sm text-[var(--gold)] font-medium">Recent Views</p>
                   <p className="text-2xl font-bold text-[var(--text)]">
                     {formatNumber(realtimeStats.recentViews)}
                   </p>
                 </div>
                 <Eye className="w-8 h-8 text-[var(--gold)]" />
               </div>
             </CardContent>
           </Card>
         </div>
       )}

      {/* Main Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[var(--text-muted)]">Total Views</p>
                <p className="text-2xl font-bold text-[var(--text)]">
                  {formatNumber(analytics.viewCount)}
                </p>
                <p className="text-xs text-[var(--text-muted)]">
                  All time
                </p>
              </div>
              <Eye className="w-8 h-8 text-[var(--gold)]" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[var(--text-muted)]">Unique Visitors</p>
                <p className="text-2xl font-bold text-[var(--text)]">
                  {formatNumber(analytics.uniqueVisitors)}
                </p>
                <p className="text-xs text-[var(--text-muted)]">
                  Estimated
                </p>
              </div>
              <Users className="w-8 h-8 text-blue-400" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[var(--text-muted)]">Avg Duration</p>
                <p className="text-2xl font-bold text-[var(--text)]">
                  {formatDuration(analytics.avgSessionDuration)}
                </p>
                <p className="text-xs text-[var(--text-muted)]">
                  Per session
                </p>
              </div>
              <Clock className="w-8 h-8 text-green-400" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[var(--text-muted)]">Bounce Rate</p>
                <p className="text-2xl font-bold text-[var(--text)]">
                  {analytics.bounceRate.toFixed(1)}%
                </p>
                <p className="text-xs text-[var(--text-muted)]">
                  Single page visits
                </p>
              </div>
              <TrendingUp className="w-8 h-8 text-orange-400" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Device and Geographic Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Monitor className="w-5 h-5 mr-2 text-[var(--gold)]" />
              Device Breakdown
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {Object.entries(analytics.deviceBreakdown)
                .sort(([,a], [,b]) => b - a)
                .slice(0, 5)
                .map(([device, count]) => {
                  const percentage = analytics.viewCount > 0 ? (count / analytics.viewCount) * 100 : 0
                  return (
                    <div key={device} className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        {getDeviceIcon(device)}
                        <span className="text-[var(--text)] capitalize">{device}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <div className="w-24 bg-[var(--mid)] rounded-full h-2">
                          <div
                            className="bg-[var(--gold)] h-2 rounded-full"
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                        <span className="text-sm text-[var(--text-muted)] w-12 text-right">
                          {percentage.toFixed(1)}%
                        </span>
                      </div>
                    </div>
                  )
                })}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Globe className="w-5 h-5 mr-2 text-[var(--gold)]" />
              Top Countries
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {Object.entries(analytics.geographicData)
                .sort(([,a], [,b]) => b - a)
                .slice(0, 5)
                .map(([country, count]) => {
                  const percentage = analytics.viewCount > 0 ? (count / analytics.viewCount) * 100 : 0
                  return (
                    <div key={country} className="flex items-center justify-between">
                      <span className="text-[var(--text)]">{country}</span>
                      <div className="flex items-center space-x-2">
                        <div className="w-24 bg-[var(--mid)] rounded-full h-2">
                          <div
                            className="bg-blue-400 h-2 rounded-full"
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                        <span className="text-sm text-[var(--text-muted)] w-12 text-right">
                          {percentage.toFixed(1)}%
                        </span>
                      </div>
                    </div>
                  )
                })}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Click Heatmap */}
      {heatmapData.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <MousePointer className="w-5 h-5 mr-2 text-[var(--gold)]" />
              Click Heatmap
            </CardTitle>
            <CardDescription>
              Visual representation of where users click on your page
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="relative w-full h-96 bg-[var(--mid)] rounded-lg overflow-hidden">
              <div className="absolute inset-0">
                {heatmapData.map((point, index) => (
                  <div
                    key={index}
                    className="absolute rounded-full bg-red-500 opacity-60"
                    style={{
                      left: `${point.x}px`,
                      top: `${point.y}px`,
                      width: `${20 * point.intensity}px`,
                      height: `${20 * point.intensity}px`,
                      transform: 'translate(-50%, -50%)',
                      opacity: point.intensity * 0.8
                    }}
                  />
                ))}
              </div>
              <div className="absolute bottom-2 right-2 bg-[var(--dark)]/80 px-2 py-1 rounded text-xs text-[var(--text)]">
                {heatmapData.length} clicks tracked
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Conversion Events */}
      {analytics.conversionEvents.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <TrendingUp className="w-5 h-5 mr-2 text-[var(--gold)]" />
              Conversion Events
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {analytics.conversionEvents
                .reduce((acc: any[], event) => {
                  const existing = acc.find(e => e.type === event.type)
                  if (existing) {
                    existing.count += event.count
                  } else {
                    acc.push({ type: event.type, count: event.count })
                  }
                  return acc
                }, [])
                .map((event) => (
                  <div key={event.type} className="flex items-center justify-between p-3 bg-[var(--mid)] rounded-lg">
                    <div className="flex items-center space-x-2">
                      <Badge className="bg-[var(--gold)] text-[var(--dark)]">
                        {event.type.replace('_', ' ').toUpperCase()}
                      </Badge>
                    </div>
                    <span className="text-[var(--text)] font-medium">
                      {event.count} events
                    </span>
                  </div>
                ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

