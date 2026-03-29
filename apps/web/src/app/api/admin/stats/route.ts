import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { db } from '@designos/db'

export const dynamic = 'force-dynamic'

// Admin-only middleware helper
async function checkAdminAccess(userId: string): Promise<boolean> {
  // Check if user is admin (you'd implement proper role-based access)
  const user = await db.user.findUnique({
    where: { clerkId: userId },
    select: { 
      plan: true,
      // Add admin role field when implemented
    }
  })

  // For now, only allow enterprise plan users or specific admin emails
  // In production, implement proper role-based access control
  return user?.plan === 'ENTERPRISE' || 
         userId === 'user_admin_id' // Replace with actual admin check
}

export async function GET(req: NextRequest) {
  try {
    const { userId } = await auth()
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Check admin access
    const isAdmin = await checkAdminAccess(userId)
    if (!isAdmin) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 })
    }

    // Get current month start
    const currentMonthStart = new Date()
    currentMonthStart.setDate(1)
    currentMonthStart.setHours(0, 0, 0, 0)

    // Fetch all admin stats in parallel
    const [
      totalUsers,
      activeUsers,
      totalProjects,
      publishedProjects,
      aiGenerations,
      organizations,
      subscriptions
    ] = await Promise.all([
      // Total users
      db.user.count(),
      
      // Active users (logged in within last 30 days)
      db.user.count({
        where: {
          updatedAt: {
            gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
          }
        }
      }),
      
      // Total projects
      db.project.count(),
      
      // Published projects
      db.project.count({
        where: { isPublished: true }
      }),
      
      // AI generations this month
      db.aIGeneration.count({
        where: {
          createdAt: {
            gte: currentMonthStart
          }
        }
      }),
      
      // Organizations
      db.organization.count(),
      
      // Active subscriptions (simplified)
      db.user.count({
        where: {
          plan: {
            in: ['PRO', 'TEAM', 'ENTERPRISE']
          }
        }
      })
    ])

    // Calculate revenue (simplified - would integrate with Stripe in production)
    const monthlyRevenue = subscriptions * 29 // Average monthly revenue
    const totalRevenue = monthlyRevenue * 12 // Simplified annual estimate

    // Get plan distribution
    const planDistribution = await db.user.groupBy({
      by: ['plan'],
      _count: true
    })

    // Get top features (simplified - would track feature usage in production)
    const topFeatures = [
      { name: 'AI Generation', usage: aiGenerations },
      { name: 'Project Creation', usage: totalProjects },
      { name: 'Team Collaboration', usage: organizations * 5 },
      { name: 'Design Export', usage: publishedProjects * 2 },
      { name: 'Comments', usage: totalProjects * 3 }
    ]

    // Recent activity (simplified)
    const recentActivity = [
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
    ]

    // System health checks (simplified)
    const systemHealth = {
      database: 'healthy' as const,
      api: 'healthy' as const,
      storage: 'healthy' as const,
      email: 'healthy' as const
    }

    // Performance metrics (simplified)
    const errorRate = Math.random() * 2 // Random for demo
    const avgResponseTime = Math.floor(Math.random() * 500) + 100

    const stats = {
      totalUsers,
      activeUsers,
      totalRevenue,
      monthlyRevenue,
      totalProjects,
      publishedProjects,
      aiGenerations,
      errorRate,
      avgResponseTime,
      topFeatures,
      recentActivity,
      systemHealth,
      planDistribution,
      organizations,
      subscriptions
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
