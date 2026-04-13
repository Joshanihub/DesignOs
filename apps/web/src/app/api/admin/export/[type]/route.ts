import { NextRequest, NextResponse } from 'next/server'
// Supabase import removed - using custom authentication
import { validateAccessToken } from '@/lib/auth/auth-utils'

// Admin-only middleware helper
async function checkAdminAccess(userId: string): Promise<boolean> {
  // Simple admin check - in production, use database or environment variables
  return userId === 'user_admin_id' ||
         userId === process.env.ADMIN_USER_ID
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ type: string }> }
) {
  try {
    // Get token from Authorization header or cookie
    const authHeader = req.headers.get('authorization')
    const token = authHeader?.replace('Bearer ', '') || 
                  req.cookies.get('auth-token')?.value

    if (!token) {
      return NextResponse.json({ error: 'No authentication token provided' }, { status: 401 })
    }

    // Validate token
    const decoded = await validateAccessToken(token)

    // Check admin access
    const isAdmin = await checkAdminAccess(decoded.user_id)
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
  // Placeholder implementation - replace with actual database queries
  const users = [
    {
      id: 'user_1',
      email: 'admin@example.com',
      name: 'Admin User',
      plan: 'ENTERPRISE',
      createdat: new Date().toISOString(),
      lastLoginAt: new Date().toISOString(),
      aigenerationsused: 150,
      aigenerationslimit: 1000,
      projectsCount: 25,
      organizationsCount: 3
    }
  ]

  const exportData = {
    exportedAt: new Date().toISOString(),
    totalUsers: users.length,
    users
  }

  return NextResponse.json(exportData)
}

async function exportRevenue() {
  // Placeholder revenue data
  const revenueByPlan = {
    FREE: { users: 100, monthlyRevenue: 0, annualRevenue: 0 },
    PRO: { users: 50, monthlyRevenue: 50 * 29, annualRevenue: 50 * 29 * 12 },
    TEAM: { users: 25, monthlyRevenue: 25 * 49, annualRevenue: 25 * 49 * 12 },
    ENTERPRISE: { users: 10, monthlyRevenue: 10 * 99, annualRevenue: 10 * 99 * 12 }
  }

  const totalMonthlyRevenue = Object.values(revenueByPlan).reduce((sum, plan) => sum + plan.monthlyRevenue, 0)
  const totalAnnualRevenue = Object.values(revenueByPlan).reduce((sum, plan) => sum + plan.annualRevenue, 0)

  const exportData = {
    exportedAt: new Date().toISOString(),
    currency: 'USD',
    totalMonthlyRevenue,
    totalAnnualRevenue,
    revenueByPlan,
    planDistribution: revenueByPlan,
    projections: {
      nextMonth: totalMonthlyRevenue * 1.1,
      nextQuarter: totalMonthlyRevenue * 3 * 1.15,
      nextYear: totalAnnualRevenue * 1.25
    }
  }

  return NextResponse.json(exportData)
}

async function exportUsage() {
  // Placeholder usage data
  const exportData = {
    exportedAt: new Date().toISOString(),
    period: {
      startDate: new Date(new Date().getFullYear(), 0, 1).toISOString(),
      endDate: new Date().toISOString()
    },
    aiUsage: {
      totalGenerations: 1250,
      totalTokensUsed: 2500000,
      totalTokensGenerated: 3000000,
      averageTokensPerGeneration: 2000
    },
    projects: {
      totalCreated: 150,
      publishedProjects: 120,
      averagePerMonth: 12
    },
    efficiency: {
      tokensPerDollar: 25000
    }
  }

  return NextResponse.json(exportData)
}
