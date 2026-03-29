import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { db } from '@designos/db'

// Admin-only middleware helper
async function checkAdminAccess(userId: string): Promise<boolean> {
  const user = await db.user.findUnique({
    where: { clerkId: userId },
    select: { plan: true }
  })

  return user?.plan === 'ENTERPRISE' || 
         userId === 'user_admin_id' // Replace with actual admin check
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ type: string }> }
) {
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

    const { type } = await params

    switch (type) {
      case 'users':
        return await exportUsers()
      case 'revenue':
        return await exportRevenue()
      case 'usage':
        return await exportUsage()
      default:
        return NextResponse.json(
          { error: 'Invalid export type' },
          { status: 400 }
        )
    }
  } catch (error) {
    console.error('Failed to export data:', error)
    return NextResponse.json(
      { error: 'Failed to export data' },
      { status: 500 }
    )
  }
}

async function exportUsers() {
  const users = await db.user.findMany({
    select: {
      id: true,
      clerkId: true,
      email: true,
      name: true,
      plan: true,
      createdAt: true,
      aiGenerationsUsed: true,
      aiGenerationsLimit: true,
      _count: {
        select: {
          projects: true,
          ownedOrganizations: true
        }
      }
    },
    orderBy: {
      createdAt: 'desc'
    }
  })

  const exportData = {
    exportedAt: new Date().toISOString(),
    totalUsers: users.length,
    users: users.map(user => ({
      id: user.id,
      email: user.email,
      name: user.name,
      plan: user.plan,
      createdAt: user.createdAt,
      lastLoginAt: null, // Field not available in schema
      aiGenerationsUsed: user.aiGenerationsUsed,
      aiGenerationsLimit: user.aiGenerationsLimit,
      projectsCount: user._count.projects,
      organizationsCount: user._count.ownedOrganizations
    }))
  }

  return NextResponse.json(exportData)
}

async function exportRevenue() {
  // Get current month start
  const currentMonthStart = new Date()
  currentMonthStart.setDate(1)
  currentMonthStart.setHours(0, 0, 0, 0)

  // Get users by plan
  const usersByPlan = await db.user.groupBy({
    by: ['plan'],
    _count: true
  })

  // Calculate revenue estimates
  const planPricing = {
    FREE: 0,
    PRO: 29,
    TEAM: 49,
    ENTERPRISE: 99
  }

  const revenueByPlan = usersByPlan.reduce((acc, { plan, _count }) => {
    const monthlyRevenue = (_count * planPricing[plan as keyof typeof planPricing])
    acc[plan] = {
      users: _count,
      monthlyRevenue,
      annualRevenue: monthlyRevenue * 12
    }
    return acc
  }, {} as Record<string, { users: number; monthlyRevenue: number; annualRevenue: number }>)

  const totalMonthlyRevenue = Object.values(revenueByPlan).reduce((sum, plan) => sum + plan.monthlyRevenue, 0)
  const totalAnnualRevenue = Object.values(revenueByPlan).reduce((sum, plan) => sum + plan.annualRevenue, 0)

  const exportData = {
    exportedAt: new Date().toISOString(),
    currency: 'USD',
    totalMonthlyRevenue,
    totalAnnualRevenue,
    revenueByPlan,
    planDistribution: usersByPlan,
    projections: {
      nextMonth: totalMonthlyRevenue * 1.1, // 10% growth estimate
      nextQuarter: totalMonthlyRevenue * 3 * 1.15, // 15% growth estimate
      nextYear: totalAnnualRevenue * 1.25 // 25% growth estimate
    }
  }

  return NextResponse.json(exportData)
}

async function exportUsage() {
  // Get current month start
  const currentMonthStart = new Date()
  currentMonthStart.setDate(1)
  currentMonthStart.setHours(0, 0, 0, 0)

  // Get usage statistics
  const [
    totalProjects,
    publishedProjects,
    aiGenerations,
    organizations,
    comments
  ] = await Promise.all([
    db.project.count(),
    db.project.count({ where: { isPublished: true } }),
    db.aIGeneration.count({
      where: {
        createdAt: {
          gte: currentMonthStart
        }
      }
    }),
    db.organization.count(),
    db.comment.count({
      where: {
        createdAt: {
          gte: currentMonthStart
        }
      }
    })
  ])

  // Get AI generation statistics
  const aiGenerationsByModel = await db.aIGeneration.groupBy({
    by: ['model'],
    where: {
      createdAt: {
        gte: currentMonthStart
      }
    },
    _count: true,
    _avg: {
      generationMs: true,
      tokensInput: true,
      tokensOutput: true
    }
  })

  // Get project statistics
  const projectsByFramework = await db.project.groupBy({
    by: ['framework'],
    _count: true
  })

  // Get organization statistics
  const orgStats = await db.organization.findMany({
    select: {
      id: true,
      name: true,
      plan: true,
      createdAt: true,
      _count: {
        select: {
          members: true,
          projects: true
        }
      }
    }
  })

  const exportData = {
    exportedAt: new Date().toISOString(),
    period: {
      start: currentMonthStart.toISOString(),
      end: new Date().toISOString()
    },
    overview: {
      totalProjects,
      publishedProjects,
      aiGenerations,
      organizations,
      comments
    },
    aiGenerations: {
      total: aiGenerations,
      byModel: aiGenerationsByModel,
      avgGenerationTime: aiGenerationsByModel.reduce((sum, model) => sum + (model._avg?.generationMs || 0), 0) / aiGenerationsByModel.length,
      avgTokensUsed: aiGenerationsByModel.reduce((sum, model) => sum + ((model._avg?.tokensInput || 0) + (model._avg?.tokensOutput || 0)) / 2, 0) / aiGenerationsByModel.length
    },
    projects: {
      total: totalProjects,
      published: publishedProjects,
      publishRate: totalProjects > 0 ? (publishedProjects / totalProjects) * 100 : 0,
      byFramework: projectsByFramework
    },
    organizations: {
      total: organizations,
      avgMembersPerOrg: orgStats.reduce((sum, org) => sum + org._count.members, 0) / organizations,
      avgProjectsPerOrg: orgStats.reduce((sum, org) => sum + org._count.projects, 0) / organizations,
      distribution: orgStats.map(org => ({
        id: org.id,
        name: org.name,
        plan: org.plan,
        members: org._count.members,
        projects: org._count.projects,
        createdAt: org.createdAt
      }))
    }
  }

  return NextResponse.json(exportData)
}
