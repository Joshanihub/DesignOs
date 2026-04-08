import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { createClient } from '@/utils/supabase/server'
import { cookies } from 'next/headers'
import { withAuth } from '@/lib/api/middleware'
import { z } from 'zod'

// Validation schema
const AnalyticsQuerySchema = z.object({
  timeRange: z.enum(['1h', '24h', '7d', '30d', '90d']).default('24h'),
  realtime: z.boolean().default(false),
  metrics: z.array(z.string()).optional()
})

// Time range helpers
function getTimeRangeFilter(timeRange: string) {
  const now = new Date()
  let startDate: Date
  
  switch (timeRange) {
    case '1h':
      startDate = new Date(now.getTime() - 60 * 60 * 1000)
      break
    case '24h':
      startDate = new Date(now.getTime() - 24 * 60 * 60 * 1000)
      break
    case '7d':
      startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
      break
    case '30d':
      startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
      break
    case '90d':
      startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000)
      break
    default:
      startDate = new Date(now.getTime() - 24 * 60 * 60 * 1000)
  }
  
  return { startDate, endDate: now }
}

// User analytics
async function getUserAnalytics(timeRange: { startDate: Date; endDate: Date }) {
  const { startDate, endDate } = timeRange
  
  // Initialize Supabase client
  const cookieStore = await cookies()
  const supabase = createClient(cookieStore)
  
  // Total users
  const { count: totalUsers } = await supabase
    .from('users')
    .select('*', { count: 'exact', head: true })
    .gte('created_at', startDate.toISOString())
    .lte('created_at', endDate.toISOString())
  
  // Active users (simplified - users with recent activity)
  const { count: activeUsers } = await supabase
    .from('users')
    .select('*', { count: 'exact', head: true })
    .gte('updated_at', startDate.toISOString())
    .lte('updated_at', endDate.toISOString())
  
  // New users
  const { count: newUsers } = await supabase
    .from('users')
    .select('*', { count: 'exact', head: true })
    .gte('created_at', startDate.toISOString())
    .lte('created_at', endDate.toISOString())
  
  // Retention rate (simplified)
  const retentionRate = (totalUsers || 0) > 0 ? ((activeUsers || 0) / (totalUsers || 0)) * 100 : 0
  
  return {
    totalUsers: totalUsers || 0,
    activeUsers: activeUsers || 0,
    newUsers: newUsers || 0,
    retentionRate: Math.round(retentionRate * 100) / 100
  }
}

// Project analytics
async function getProjectAnalytics(timeRange: { startDate: Date; endDate: Date }) {
  const { startDate, endDate } = timeRange
  
  // Initialize Supabase client
  const cookieStore = await cookies()
  const supabase = createClient(cookieStore)
  
  // Total projects
  const { count: totalProjects } = await supabase
    .from('projects')
    .select('*', { count: 'exact', head: true })
    .gte('created_at', startDate.toISOString())
    .lte('created_at', endDate.toISOString())
  
  // Active projects (updated in time range)
  const { count: activeProjects } = await supabase
    .from('projects')
    .select('*', { count: 'exact', head: true })
    .gte('updated_at', startDate.toISOString())
    .lte('updated_at', endDate.toISOString())
  
  // New projects
  const { count: newProjects } = await supabase
    .from('projects')
    .select('*', { count: 'exact', head: true })
    .gte('created_at', startDate.toISOString())
    .lte('created_at', endDate.toISOString())
  
  return {
    totalProjects: totalProjects || 0,
    activeProjects: activeProjects || 0,
    newProjects: newProjects || 0
  }
}

// AI generation analytics
async function getAIAnalytics(timeRange: { startDate: Date; endDate: Date }) {
  const { startDate, endDate } = timeRange
  
  // Initialize Supabase client
  const cookieStore = await cookies()
  const supabase = createClient(cookieStore)
  
  // Total generations
  const { count: totalGenerations } = await supabase
    .from('ai_generations')
    .select('*', { count: 'exact', head: true })
    .gte('created_at', startDate.toISOString())
    .lte('created_at', endDate.toISOString())
  
  // Success rate (simplified - assuming all are successful)
  const successRate = 100
  
  return {
    totalGenerations: totalGenerations || 0,
    successRate
  }
}

// Performance analytics
async function getPerformanceAnalytics(timeRange: { startDate: Date; endDate: Date }) {
  // Mock performance data - would come from monitoring service
  const avgResponseTime = 180 + Math.random() * 40 // 180-220ms
  const errorRate = 0.005 + Math.random() * 0.01 // 0.5-1.5%
  const uptime = 0.995 + Math.random() * 0.004 // 99.5-99.9%
  const throughput = 1200 + Math.random() * 300 // 1200-1500 req/s
  
  const slowestEndpoints = [
    { endpoint: '/api/ai/generate', avgTime: 850, count: 450 },
    { endpoint: '/api/projects/export', avgTime: 620, count: 180 },
    { endpoint: '/api/ai/analyze', avgTime: 450, count: 220 },
    { endpoint: '/api/projects/search', avgTime: 320, count: 680 },
    { endpoint: '/api/users/profile', avgTime: 180, count: 920 }
  ]
  
  // Error trends (mock data)
  const errorTrends = Array.from({ length: 7 }, (_, i) => {
    const date = new Date()
    date.setDate(date.getDate() - (6 - i))
    return {
      date: date.toISOString().split('T')[0],
      errors: Math.floor(Math.random() * 50 + 10),
      requests: Math.floor(Math.random() * 10000 + 5000)
    }
  })
  
  return {
    avgResponseTime,
    errorRate,
    uptime,
    throughput,
    slowestEndpoints,
    errorTrends
  }
}

export async function GET(req: NextRequest) {
  return withAuth(req, async (user, req, context) => {
    try {
      const { searchParams } = new URL(req.url)
      const query = AnalyticsQuerySchema.parse(Object.fromEntries(searchParams))
      
      const timeRange = getTimeRangeFilter(query.timeRange)
      
      // Parallel fetch all analytics data
      const [users, projects, performance, ai] = await Promise.all([
        getUserAnalytics(timeRange),
        getProjectAnalytics(timeRange),
        getPerformanceAnalytics(timeRange),
        getAIAnalytics(timeRange)
      ])
      
      const analyticsData = {
        users,
        projects,
        performance,
        ai,
        lastUpdated: new Date(),
        timeRange: query.timeRange,
        realtime: query.realtime
      }
      
      return NextResponse.json(analyticsData)
      
    } catch (error) {
      console.error('Analytics dashboard error:', error)
      return NextResponse.json(
        { error: 'Failed to fetch analytics data' },
        { status: 500 }
      )
    }
  }, {
    requireAuth: true,
    rateLimitType: 'api'
  })
}
