import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { UsageMetering } from '@/lib/usage-metering'
import { createClient } from '@/utils/supabase/server'
import { cookies } from 'next/headers'

export async function GET(req: NextRequest) {
  try {
    const { userId } = await auth()
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(req.url)
    const type = searchParams.get('type') || 'summary'

    switch (type) {
      case 'summary':
        const summary = await UsageMetering.getUsageSummary(userId)
        return NextResponse.json(summary)

      case 'limits':
        const cookieStore = await cookies()
        const supabase = createClient(cookieStore)
        
        const { data: user } = await supabase
          .from('users')
          .select('plan')
          .eq('clerk_id', userId)
          .single()
        
        if (!user) {
          return NextResponse.json({ error: 'User not found' }, { status: 404 })
        }

        const limits = await UsageMetering.getPlanLimits(user.plan)
        return NextResponse.json({ limits })

      case 'usage':
        const usage = await UsageMetering.getUserUsage(userId)
        return NextResponse.json({ usage })

      default:
        return NextResponse.json({ error: 'Invalid type parameter' }, { status: 400 })
    }
  } catch (error) {
    console.error('Failed to fetch usage data:', error)
    return NextResponse.json(
      { error: 'Failed to fetch usage data' },
      { status: 500 }
    )
  }
}

export async function POST(req: NextRequest) {
  try {
    const { userId } = await auth()
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await req.json()
    const { resourceType, amount = 1, metadata } = body

    if (!resourceType) {
      return NextResponse.json(
        { error: 'Resource type is required' },
        { status: 400 }
      )
    }

    // Check if usage is allowed
    const checkResult = await UsageMetering.checkUsageLimit(userId, resourceType, amount)

    if (!checkResult.allowed) {
      return NextResponse.json({
        error: 'Usage limit exceeded',
        reason: checkResult.reason,
        usage: checkResult.usage,
        limits: checkResult.limits
      }, { status: 429 })
    }

    // Record the usage
    await UsageMetering.recordUsage(userId, resourceType, amount, metadata)

    return NextResponse.json({
      message: 'Usage recorded successfully',
      usage: checkResult.usage,
      limits: checkResult.limits
    })
  } catch (error) {
    console.error('Failed to record usage:', error)
    return NextResponse.json(
      { error: 'Failed to record usage' },
      { status: 500 }
    )
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { userId } = await auth()
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Reset monthly usage (admin function or for testing)
    await UsageMetering.resetMonthlyUsage(userId)

    return NextResponse.json({ message: 'Monthly usage reset successfully' })
  } catch (error) {
    console.error('Failed to reset usage:', error)
    return NextResponse.json(
      { error: 'Failed to reset usage' },
      { status: 500 }
    )
  }
}
