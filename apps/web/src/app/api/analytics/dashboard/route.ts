import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { db } from '@designos/db'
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
  
  // Total users
  const totalUsers = await db.user.count({
    where: {
      createdAt: {
        gte: startDate,
        lte: endDate
      }
    }
  })
  
  // Active users (users with activity in the time range)
  const activeUsers = await db.user.count({
    where: {
      OR: [
        {
          projects: {
            some: {
              updatedAt: {
                gte: startDate,
                lte: endDate
              }
            }
          }
        },
        {
          aiGenerations: {
            some: {
              createdAt: {
                gte: startDate,
                lte: endDate
              }
            }
          }
        }
      ]
    }
  })
  
  // New users
  const newUsers = await db.user.count({
    where: {
      createdAt: {
        gte: startDate,
        lte: endDate
      }
    }
  })
  
  // Retention rate (users who were active before and are still active)
  const previousPeriodStart = new Date(startDate.getTime() - (endDate.getTime() - startDate.getTime()))
  const previousPeriodEnd = startDate
  
  const previousUsers = await db.user.findMany({
    where: {
      createdAt: {
        gte: previousPeriodStart,
        lte: previousPeriodEnd
      }
    },
    select: { id: true }
  })
  
  const retainedUsers = await db.user.count({
    where: {
      id: {
        in: previousUsers.map(u => u.id)
      },
      OR: [
        {
          projects: {
            some: {
              updatedAt: {
                gte: startDate,
                lte: endDate
              }
            }
          }
        },
        {
          aiGenerations: {
            some: {
              createdAt: {
                gte: startDate,
                lte: endDate
              }
            }
          }
        }
      ]
    }
  })
  
  const retentionRate = previousUsers.length > 0 ? retainedUsers / previousUsers.length : 0
  
  // Average session duration (mock data - would come from analytics service)
  const avgSessionDuration = 4.5 * 60 * 1000 // 4.5 minutes in ms
  
  // Top pages (mock data - would come from page tracking)
  const topPages = [
    { page: '/dashboard', views: 1250, avgDuration: 180000 },
    { page: '/ai-generator', views: 980, avgDuration: 240000 },
    { page: '/projects', views: 750, avgDuration: 120000 },
    { page: '/editor', views: 620, avgDuration: 300000 },
    { page: '/settings', views: 180, avgDuration: 60000 }
  ]
  
  return {
    totalUsers,
    activeUsers,
    newUsers,
    retentionRate,
    avgSessionDuration,
    topPages
  }
}

// Project analytics
async function getProjectAnalytics(timeRange: { startDate: Date; endDate: Date }) {
  const { startDate, endDate } = timeRange
  
  // Total projects
  const totalProjects = await db.project.count({
    where: {
      createdAt: {
        gte: startDate,
        lte: endDate
      }
    }
  })
  
  // Active projects (updated in time range)
  const activeProjects = await db.project.count({
    where: {
      updatedAt: {
        gte: startDate,
        lte: endDate
      }
    }
  })
  
  // New projects
  const newProjects = await db.project.count({
    where: {
      createdAt: {
        gte: startDate,
        lte: endDate
      }
    }
  })
  
  // Average project size (mock data - would be calculated from actual project data)
  const avgProjectSize = 256 * 1024 // 256KB
  
  // Popular frameworks (mock data)
  const popularFrameworks = [
    { framework: 'React', count: 450, percentage: 45 },
    { framework: 'Next.js', count: 280, percentage: 28 },
    { framework: 'Vue', count: 120, percentage: 12 },
    { framework: 'Angular', count: 80, percentage: 8 },
    { framework: 'HTML', count: 70, percentage: 7 }
  ]
  
  // Export statistics (mock data)
  const exportStats = [
    { format: 'html', count: 320 },
    { format: 'react', count: 280 },
    { format: 'vue', count: 150 },
    { format: 'css', count: 120 },
    { format: 'json', count: 130 }
  ]
  
  return {
    totalProjects,
    activeProjects,
    newProjects,
    avgProjectSize,
    popularFrameworks,
    exportStats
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

// AI analytics
async function getAIAnalytics(timeRange: { startDate: Date; endDate: Date }) {
  const { startDate, endDate } = timeRange
  
  // Total generations
  const totalGenerations = await db.aIGeneration.count({
    where: {
      createdAt: {
        gte: startDate,
        lte: endDate
      }
    }
  })
  
  // Success rate
  const successfulGenerations = await db.aIGeneration.count({
    where: {
      createdAt: {
        gte: startDate,
        lte: endDate
      },
      qualityScore: {
        gte: 80
      }
    }
  })
  
  const successRate = totalGenerations > 0 ? successfulGenerations / totalGenerations : 0
  
  // Average generation time (mock data - would be calculated from actual data)
  const avgGenerationTime = 12.5 * 1000 // 12.5 seconds in ms
  
  // Popular prompts (mock data)
  const popularPrompts = [
    { prompt: 'Create a modern landing page', count: 85, category: 'Landing Page' },
    { prompt: 'Design a dashboard interface', count: 72, category: 'Dashboard' },
    { prompt: 'Build a mobile app UI', count: 68, category: 'Mobile' },
    { prompt: 'Generate a portfolio website', count: 55, category: 'Portfolio' },
    { prompt: 'Create an e-commerce layout', count: 48, category: 'E-commerce' }
  ]
  
  // Token usage (mock data)
  const tokenUsage = {
    input: 1250000,
    output: 850000,
    total: 2100000
  }
  
  // Model usage (mock data)
  const modelUsage = [
    { model: 'claude-3-opus', usage: 450, cost: 12.50 },
    { model: 'claude-3-sonnet', usage: 320, cost: 4.80 },
    { model: 'claude-3-haiku', usage: 180, cost: 1.20 }
  ]
  
  return {
    totalGenerations,
    successRate,
    avgGenerationTime,
    popularPrompts,
    tokenUsage,
    modelUsage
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
