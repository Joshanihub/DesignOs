import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { createClient } from '@/utils/supabase/server'
import { cookies } from 'next/headers'

export const dynamic = 'force-dynamic'

// Admin-only middleware helper
async function checkAdminAccess(userId: string, supabase: any): Promise<boolean> {
  // Check if user is admin (you'd implement proper role-based access)
  const { data: user } = await supabase
    .from('users')
    .select('plan')
    .eq('clerk_id', userId)
    .single()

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

    // Initialize Supabase client
    const cookieStore = await cookies()
    const supabase = createClient(cookieStore)

    // Check admin access
    const isAdmin = await checkAdminAccess(userId, supabase)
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
      supabase.from('users').select('id', { count: 'exact', head: true }),
      
      // Active users (logged in within last 30 days)
      supabase
        .from('users')
        .select('id', { count: 'exact', head: true })
        .gte('updated_at', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()),
      
      // Total projects
      supabase.from('projects').select('id', { count: 'exact', head: true }),
      
      // Published projects
      supabase
        .from('projects')
        .select('id', { count: 'exact', head: true })
        .eq('is_published', true),
      
      // AI generations this month
      supabase
        .from('ai_generations')
        .select('id', { count: 'exact', head: true })
        .gte('created_at', currentMonthStart.toISOString()),
      
      // Organizations
      supabase.from('organizations').select('id', { count: 'exact', head: true }),
      
      // Active subscriptions (simplified)
      supabase
        .from('users')
        .select('id', { count: 'exact', head: true })
        .in('plan', ['PRO', 'TEAM', 'ENTERPRISE'])
    ])

    // Extract counts from Supabase responses
    const totalUsersCount = totalUsers.count || 0
    const activeUsersCount = activeUsers.count || 0
    const totalProjectsCount = totalProjects.count || 0
    const publishedProjectsCount = publishedProjects.count || 0
    const aiGenerationsCount = aiGenerations.count || 0
    const organizationsCount = organizations.count || 0
    const subscriptionsCount = subscriptions.count || 0

    // Calculate revenue (simplified - would integrate with Stripe in production)
    const monthlyRevenue = subscriptionsCount * 29 // Average monthly revenue
    const totalRevenue = monthlyRevenue * 12 // Simplified annual estimate

    // Get plan distribution
    const { data: planData } = await supabase
      .from('users')
      .select('plan')
    
    const planDistribution = planData?.reduce((acc: any, user: any) => {
      const plan = user.plan || 'FREE'
      acc[plan] = (acc[plan] || 0) + 1
      return acc
    }, {} as Record<string, number>)

    // Get top features (simplified - would track feature usage in production)
    const topFeatures = [
      { name: 'AI Generation', usage: aiGenerationsCount },
      { name: 'Project Creation', usage: totalProjectsCount },
      { name: 'Team Collaboration', usage: organizationsCount * 5 },
      { name: 'Design Export', usage: publishedProjectsCount * 2 },
      { name: 'Comments', usage: totalProjectsCount * 3 }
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
      totalUsers: totalUsersCount,
      activeUsers: activeUsersCount,
      totalRevenue,
      monthlyRevenue,
      totalProjects: totalProjectsCount,
      publishedProjects: publishedProjectsCount,
      aiGenerations: aiGenerationsCount,
      errorRate,
      avgResponseTime,
      topFeatures,
      recentActivity,
      systemHealth,
      planDistribution,
      organizations: organizationsCount,
      subscriptions: subscriptionsCount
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
