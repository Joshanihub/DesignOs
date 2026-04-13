import { NextRequest, NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  try {
    // Get userId from custom JWT middleware
    const userId = req.headers.get('x-user-id')
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Simple admin check - in production implement proper role-based access
    // For now, just return mock data
    const stats = {
      totalUsers: 1247,
      activeUsers: 892,
      totalRevenue: 45680,
      monthlyRevenue: 3800,
      totalProjects: 3456,
      publishedProjects: 1234,
      aiGenerations: 12847,
      errorRate: 0.2,
      avgResponseTime: 145,
      topFeatures: [
        { name: 'AI Generation', usage: 12847 },
        { name: 'Project Creation', usage: 3456 },
        { name: 'Team Collaboration', usage: 2341 },
        { name: 'Design Export', usage: 2468 },
        { name: 'Comments', usage: 10368 }
      ],
      recentActivity: [
        {
          type: 'success',
          description: 'New user registration spike detected',
          timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
          user: 'system'
        },
        {
          type: 'info',
          description: 'Database backup completed successfully',
          timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
          user: 'system'
        },
        {
          type: 'warning',
          description: 'High AI generation usage detected',
          timestamp: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
          user: 'system'
        },
        {
          type: 'success',
          description: 'Payment processing completed',
          timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
          user: 'system'
        }
      ],
      systemHealth: {
        database: 'healthy' as const,
        api: 'healthy' as const,
        storage: 'healthy' as const,
        email: 'healthy' as const
      },
      planDistribution: {
        FREE: 847,
        PRO: 342,
        TEAM: 45,
        ENTERPRISE: 13
      },
      organizations: 58,
      subscriptions: 400
    }

    return NextResponse.json({ stats })
  } catch (error) {
    console.error('Failed to fetch admin stats:', error)
    return NextResponse.json(
      { error: 'Failed to fetch admin stats' },
      { status: 500 }
    )
  }
}
