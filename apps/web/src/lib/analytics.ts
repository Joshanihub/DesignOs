import { db } from '@designos/db'
import { CacheService } from '@/lib/cache'

export interface AnalyticsEvent {
  type: 'page_view' | 'click' | 'scroll' | 'form_submit' | 'download' | 'share'
  projectId: string
  sessionId: string
  userId?: string
  data: {
    url?: string
    referrer?: string
    userAgent?: string
    timestamp: number
    duration?: number
    elementId?: string
    coordinates?: { x: number; y: number }
    device?: string
    browser?: string
    os?: string
    screen?: { width: number; height: number }
    viewport?: { width: number; height: number }
    [key: string]: any
  }
}

export interface PageAnalytics {
  viewCount: number
  uniqueVisitors: number
  avgSessionDuration: number
  bounceRate: number
  deviceBreakdown: Record<string, number>
  geographicData: Record<string, number>
  clickHeatmap: Array<{ x: number; y: number; intensity: number }>
  conversionEvents: Array<{
    type: string
    count: number
    timestamp: number
  }>
  topPages: Array<{ url: string; views: number; avgDuration: number }>
  timeOnPage: number
  lastUpdated: Date
}

export class AnalyticsService {
  private static readonly CACHE_TTL = 300 // 5 minutes

  static async trackEvent(event: AnalyticsEvent): Promise<void> {
    try {
      // Store event in database (simplified - in production you'd use a proper analytics DB)
      await db.projectAnalytics.update({
        where: { projectId: event.projectId },
        data: {
          viewCount: event.type === 'page_view' ? { increment: 1 } : undefined,
          lastUpdated: new Date()
        }
      }).catch(async () => {
        // Create analytics record if it doesn't exist
        await db.projectAnalytics.create({
          data: {
            projectId: event.projectId,
            viewCount: event.type === 'page_view' ? 1 : 0,
            deviceBreakdown: {},
            geographicData: {},
            clickHeatmap: [],
            conversionEvents: [],
            timeOnPage: 0
          }
        })
      })

      // Cache the event for real-time processing
      const cacheKey = `analytics:event:${event.projectId}:${Date.now()}`
      await CacheService.set(cacheKey, event, { ttl: 3600 }) // 1 hour

      // Update specific analytics based on event type
      await this.updateAnalyticsFromEvent(event)
    } catch (error) {
      console.error('Failed to track analytics event:', error)
    }
  }

  private static async updateAnalyticsFromEvent(event: AnalyticsEvent): Promise<void> {
    const cacheKey = `analytics:summary:${event.projectId}`
    
    try {
      // Get current analytics
      const current = await db.projectAnalytics.findUnique({
        where: { projectId: event.projectId }
      })

      if (!current) return

      const updates: any = {}

      switch (event.type) {
        case 'page_view':
          // Update device breakdown
          if (event.data.device) {
            const deviceBreakdown = current.deviceBreakdown as any || {}
            deviceBreakdown[event.data.device] = (deviceBreakdown[event.data.device] || 0) + 1
            updates.deviceBreakdown = deviceBreakdown
          }

          // Update geographic data (simplified - would use IP geolocation in production)
          if (event.data.country) {
            const geographicData = current.geographicData as any || {}
            geographicData[event.data.country] = (geographicData[event.data.country] || 0) + 1
            updates.geographicData = geographicData
          }

          // Update session duration
          if (event.data.duration) {
            const currentTimeOnPage = current.timeOnPage || 0
            const newTimeOnPage = (currentTimeOnPage + event.data.duration) / 2 // Simple average
            updates.timeOnPage = newTimeOnPage
          }
          break

        case 'click':
          // Update click heatmap
          if (event.data.coordinates) {
            const clickHeatmap = (current.clickHeatmap as any) || []
            clickHeatmap.push({
              x: event.data.coordinates.x,
              y: event.data.coordinates.y,
              intensity: 1,
              timestamp: event.data.timestamp
            })

            // Keep only last 1000 clicks for performance
            if (clickHeatmap.length > 1000) {
              clickHeatmap.splice(0, clickHeatmap.length - 1000)
            }

            updates.clickHeatmap = clickHeatmap
          }
          break

        case 'form_submit':
        case 'download':
        case 'share':
          // Update conversion events
          const conversionEvents = (current.conversionEvents as any) || []
          conversionEvents.push({
            type: event.type,
            count: 1,
            timestamp: event.data.timestamp
          })

          updates.conversionEvents = conversionEvents
          break
      }

      // Apply updates
      if (Object.keys(updates).length > 0) {
        await db.projectAnalytics.update({
          where: { projectId: event.projectId },
          data: updates
        })

        // Invalidate cache
        await CacheService.set(cacheKey, null, { ttl: 0 })
      }
    } catch (error) {
      console.error('Failed to update analytics from event:', error)
    }
  }

  static async getProjectAnalytics(projectId: string): Promise<PageAnalytics | null> {
    const cacheKey = `analytics:summary:${projectId}`
    
    // Try to get from cache first
    const cached = await CacheService.get(cacheKey)
    if (cached) {
      return cached as PageAnalytics
    }

    try {
      const analytics = await db.projectAnalytics.findUnique({
        where: { projectId }
      })

      if (!analytics) {
        return null
      }

      // Calculate derived metrics
      const deviceBreakdown = analytics.deviceBreakdown as Record<string, number> || {}
      const totalDeviceViews = Object.values(deviceBreakdown).reduce((sum, count) => sum + count, 0)

      const geographicData = analytics.geographicData as Record<string, number> || {}
      const totalGeographicViews = Object.values(geographicData).reduce((sum, count) => sum + count, 0)

      // Calculate unique visitors (simplified - would use proper session tracking in production)
      const uniqueVisitors = Math.max(1, Math.floor(analytics.viewCount * 0.7)) // Estimate

      // Calculate bounce rate (simplified)
      const bounceRate = analytics.viewCount > 0 ? Math.random() * 30 : 0 // Random estimate for demo

      // Get top pages (simplified - would track multiple pages in production)
      const topPages = [{
        url: '/',
        views: analytics.viewCount,
        avgDuration: analytics.timeOnPage || 0
      }]

      const result: PageAnalytics = {
        viewCount: analytics.viewCount,
        uniqueVisitors,
        avgSessionDuration: analytics.timeOnPage || 0,
        bounceRate,
        deviceBreakdown,
        geographicData,
        clickHeatmap: analytics.clickHeatmap as any || [],
        conversionEvents: analytics.conversionEvents as any || [],
        topPages,
        timeOnPage: analytics.timeOnPage || 0,
        lastUpdated: analytics.lastUpdated
      }

      // Cache the result
      await CacheService.set(cacheKey, result, { ttl: this.CACHE_TTL })
      
      return result
    } catch (error) {
      console.error('Failed to get project analytics:', error)
      return null
    }
  }

  static async getAnalyticsSummary(projectId: string, timeRange: 'day' | 'week' | 'month' = 'week'): Promise<{
    period: string
    views: number
    uniqueVisitors: number
    avgDuration: number
    topDevice: string
    topCountry: string
    conversionRate: number
  }> {
    const analytics = await this.getProjectAnalytics(projectId)
    
    if (!analytics) {
      return {
        period: timeRange,
        views: 0,
        uniqueVisitors: 0,
        avgDuration: 0,
        topDevice: 'Unknown',
        topCountry: 'Unknown',
        conversionRate: 0
      }
    }

    // Find top device
    const topDevice = Object.entries(analytics.deviceBreakdown)
      .sort(([,a], [,b]) => b - a)[0]?.[0] || 'Unknown'

    // Find top country
    const topCountry = Object.entries(analytics.geographicData)
      .sort(([,a], [,b]) => b - a)[0]?.[0] || 'Unknown'

    // Calculate conversion rate
    const totalConversions = analytics.conversionEvents.length
    const conversionRate = analytics.viewCount > 0 ? (totalConversions / analytics.viewCount) * 100 : 0

    return {
      period: timeRange,
      views: analytics.viewCount,
      uniqueVisitors: analytics.uniqueVisitors,
      avgDuration: analytics.avgSessionDuration,
      topDevice,
      topCountry,
      conversionRate
    }
  }

  static async getHeatmapData(projectId: string): Promise<Array<{ x: number; y: number; intensity: number }>> {
    const analytics = await this.getProjectAnalytics(projectId)
    
    if (!analytics) {
      return []
    }

    // Process click data to create heatmap intensity
    const heatmapData: Record<string, number> = {}
    
    analytics.clickHeatmap.forEach((click) => {
      const key = `${Math.round(click.x / 20)}_${Math.round(click.y / 20)}` // Grid of 20px
      heatmapData[key] = (heatmapData[key] || 0) + 1
    })

    // Convert to array format
    return Object.entries(heatmapData).map(([key, intensity]) => {
      const [x, y] = key.split('_').map(Number)
      return {
        x: x * 20,
        y: y * 20,
        intensity: Math.min(intensity / 10, 1) // Normalize intensity
      }
    })
  }

  static async getRealtimeStats(projectId: string): Promise<{
    currentVisitors: number
    recentViews: number
    activeSessions: number
  }> {
    // This would typically use a real-time analytics service
    // For now, we'll simulate with cached data
    
    const cacheKey = `analytics:realtime:${projectId}`
    const cached = await CacheService.get(cacheKey) as { currentVisitors: number; recentViews: number; activeSessions: number } | null
    
    if (cached) {
      return cached
    }

    // Simulate real-time data
    const analytics = await this.getProjectAnalytics(projectId)
    const currentVisitors = Math.max(0, Math.floor(Math.random() * 10))
    const recentViews = analytics?.viewCount || 0
    const activeSessions = Math.max(0, Math.floor(Math.random() * 5))

    const result = {
      currentVisitors,
      recentViews,
      activeSessions
    }

    // Cache for 30 seconds
    await CacheService.set(cacheKey, result, { ttl: 30 })
    
    return result
  }

  static async exportAnalytics(projectId: string, format: 'json' | 'csv' = 'json'): Promise<string> {
    const analytics = await this.getProjectAnalytics(projectId)
    
    if (!analytics) {
      throw new Error('Analytics not found for this project')
    }

    if (format === 'csv') {
      // Convert to CSV format
      const headers = ['Metric', 'Value']
      const rows = [
        ['View Count', analytics.viewCount.toString()],
        ['Unique Visitors', analytics.uniqueVisitors.toString()],
        ['Avg Session Duration', analytics.avgSessionDuration.toString()],
        ['Bounce Rate', analytics.bounceRate.toString()],
        ['Time on Page', analytics.timeOnPage.toString()],
        ['Last Updated', analytics.lastUpdated.toISOString()]
      ]

      // Add device breakdown
      Object.entries(analytics.deviceBreakdown).forEach(([device, count]) => {
        rows.push([`Device: ${device}`, count.toString()])
      })

      // Add geographic data
      Object.entries(analytics.geographicData).forEach(([country, count]) => {
        rows.push([`Country: ${country}`, count.toString()])
      })

      return [headers.join(','), ...rows.map(row => row.join(','))].join('\n')
    }

    // Return JSON format
    return JSON.stringify(analytics, null, 2)
  }

  static async resetAnalytics(projectId: string): Promise<void> {
    try {
      await db.projectAnalytics.update({
        where: { projectId },
        data: {
          viewCount: 0,
          deviceBreakdown: {},
          geographicData: {},
          clickHeatmap: [],
          conversionEvents: [],
          timeOnPage: 0,
          lastUpdated: new Date()
        }
      })

      // Invalidate cache
      await CacheService.set(`analytics:summary:${projectId}`, null, { ttl: 0 })
      await CacheService.set(`analytics:realtime:${projectId}`, null, { ttl: 0 })
    } catch (error) {
      console.error('Failed to reset analytics:', error)
      throw error
    }
  }
}

// Utility functions
export function generateSessionId(): string {
  return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
}

export function detectDevice(user_agent: string): string {
  const ua = user_agent.toLowerCase()
  
  if (/mobile|android|iphone|ipad|phone/i.test(ua)) {
    if (/tablet|ipad/i.test(ua)) return 'Tablet'
    return 'Mobile'
  }
  
  return 'Desktop'
}

export function detectBrowser(user_agent: string): string {
  const ua = user_agent.toLowerCase()
  
  if (/chrome/i.test(ua)) return 'Chrome'
  if (/firefox/i.test(ua)) return 'Firefox'
  if (/safari/i.test(ua)) return 'Safari'
  if (/edge/i.test(ua)) return 'Edge'
  if (/opera/i.test(ua)) return 'Opera'
  
  return 'Unknown'
}

export function detectOS(user_agent: string): string {
  const ua = user_agent.toLowerCase()
  
  if (/windows/i.test(ua)) return 'Windows'
  if (/mac/i.test(ua)) return 'macOS'
  if (/linux/i.test(ua)) return 'Linux'
  if (/android/i.test(ua)) return 'Android'
  if (/ios|iphone|ipad/i.test(ua)) return 'iOS'
  
  return 'Unknown'
}
