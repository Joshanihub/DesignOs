import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { createClient } from '@/utils/supabase/server'
import { cookies } from 'next/headers'

// Admin-only middleware helper
async function checkAdminAccess(userId: string, supabase: any): Promise<boolean> {
  const { data: user } = await supabase
    .from('users')
    .select('plan')
    .eq('clerk_id', userId)
    .single()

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

    // Initialize Supabase client
    const cookieStore = await cookies()
    const supabase = createClient(cookieStore)

    // Check admin access
    const isAdmin = await checkAdminAccess(userId, supabase)
    if (!isAdmin) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 })
    }

    const { type } = await params

    switch (type) {
      case 'users':
        return await exportUsers(supabase)
      case 'revenue':
        return await exportRevenue(supabase)
      case 'usage':
        return await exportUsage(supabase)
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

async function exportUsers(supabase: any) {
  const { data: users, error } = await supabase
    .from('users')
    .select(`
      id,
      clerk_id,
      email,
      name,
      plan,
      created_at,
      ai_generations_used,
      ai_generations_limit,
      projects!projects_fkey (count),
      owned_organizations!organizations_owner_fkey (count)
    `)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Failed to export users:', error)
    return NextResponse.json({ error: 'Failed to export users' }, { status: 500 })
  }

  const exportData = {
    exportedAt: new Date().toISOString(),
    totalUsers: users.length,
    users: users.map((user: any) => ({
      id: user.id,
      email: user.email,
      name: user.name,
      plan: user.plan,
      createdAt: user.created_at,
      lastLoginAt: null, // Field not available in schema
      aiGenerationsUsed: user.ai_generations_used,
      aiGenerationsLimit: user.ai_generations_limit,
      projectsCount: user.projects?.length || 0,
      organizationsCount: user.owned_organizations?.length || 0
    }))
  }

  return NextResponse.json(exportData)
}

async function exportRevenue(supabase: any) {
  // Get current month start
  const currentMonthStart = new Date()
  currentMonthStart.setDate(1)
  currentMonthStart.setHours(0, 0, 0, 0)

  // Get users by plan
  const { data: users, error } = await supabase
    .from('users')
    .select('plan')
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Failed to get users for revenue export:', error)
    return NextResponse.json({ error: 'Failed to export revenue' }, { status: 500 })
  }

  // Calculate revenue estimates
  const FREE_count = users?.filter((u: any) => u.plan === 'FREE').length || 0
  const PRO_count = users?.filter((u: any) => u.plan === 'PRO').length || 0
  const TEAM_count = users?.filter((u: any) => u.plan === 'TEAM').length || 0
  const ENTERPRISE_count = users?.filter((u: any) => u.plan === 'ENTERPRISE').length || 0

  const planPricing = {
    FREE: 0,
    PRO: 29,
    TEAM: 49,
    ENTERPRISE: 99
  }

  const revenueByPlan = {
    FREE: { users: FREE_count, monthlyRevenue: 0, annualRevenue: 0 },
    PRO: { users: PRO_count, monthlyRevenue: PRO_count * 29, annualRevenue: PRO_count * 29 * 12 },
    TEAM: { users: TEAM_count, monthlyRevenue: TEAM_count * 49, annualRevenue: TEAM_count * 49 * 12 },
    ENTERPRISE: { users: ENTERPRISE_count, monthlyRevenue: ENTERPRISE_count * 99, annualRevenue: ENTERPRISE_count * 99 * 12 }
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
      nextMonth: totalMonthlyRevenue * 1.1, // 10% growth estimate
      nextQuarter: totalMonthlyRevenue * 3 * 1.15, // 15% growth estimate
      nextYear: totalAnnualRevenue * 1.25 // 25% growth estimate
    }
  }

  return NextResponse.json(exportData)
}

async function exportUsage(supabase: any) {
  // Get current month start
  const currentMonthStart = new Date()
  currentMonthStart.setDate(1)
  currentMonthStart.setHours(0, 0, 0, 0)

  // Get usage statistics
  const { data: aiGenerations, error: genError } = await supabase
    .from('ai_generations')
    .select('tokens_input, tokens_output, created_at')
    .order('created_at', { ascending: false })

  const { data: projects, error: projError } = await supabase
    .from('projects')
    .select('created_at, is_published')
    .order('created_at', { ascending: false })

  if (genError || projError) {
    console.error('Failed to export usage:', genError || projError)
    return NextResponse.json({ error: 'Failed to export usage' }, { status: 500 })
  }

  // Calculate totals
  const totalTokensUsed = aiGenerations?.reduce((sum: number, gen: any) => 
    sum + (gen.tokens_input || 0), 0) || 0

  const totalTokensGenerated = aiGenerations?.reduce((sum: number, gen: any) => 
    sum + (gen.tokens_output || 0), 0) || 0

  const totalProjects = projects?.length || 0
  const publishedProjects = projects?.filter((p: any) => p.is_published).length || 0

  const exportData = {
    exportedAt: new Date().toISOString(),
    period: {
      startDate: new Date(new Date().getFullYear(), 0, 1).toISOString(),
      endDate: new Date().toISOString()
    },
    aiUsage: {
      totalGenerations: aiGenerations?.length || 0,
      totalTokensUsed,
      totalTokensGenerated,
      averageTokensPerGeneration: aiGenerations?.length ? 
        Math.round(totalTokensUsed / aiGenerations.length) : 0
    },
    projects: {
      totalCreated: totalProjects,
      publishedProjects,
      averagePerMonth: Math.round(totalProjects / 12) // Assuming 12 months
    },
    efficiency: {
      tokensPerDollar: totalTokensUsed > 0 ? Math.round(totalTokensUsed / 100) : 0 // Assuming $100 cost
    }
  }

  return NextResponse.json(exportData)
}
