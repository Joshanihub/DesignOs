import { NextRequest, NextResponse } from 'next/server'
// Using custom JWT authentication
import { UsageMetering } from '@/lib/usage-metering'
// Supabase server import removed - using database directly

export async function GET(request: NextRequest) {
  try {
    // Get userId from custom JWT middleware
    const userId = request.headers.get('x-user-id')
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const type = searchParams.get('type') || 'summary'

    switch (type) {
      case 'summary':
        // UNLIMITED USAGE - Return unlimited summary
        return NextResponse.json({
          totalGenerations: -1, // -1 indicates unlimited
          hasUnlimitedGenerations: true,
          plan: 'UNLIMITED',
          message: 'Unlimited AI generations available'
        })

      case 'limits':
        // UNLIMITED USAGE - No limits
        return NextResponse.json({
          aiGenerations: -1, // -1 indicates unlimited
          hasUnlimitedGenerations: true,
          plan: 'UNLIMITED',
          limits: {
            daily: -1,
            monthly: -1,
            total: -1
          }
        })

      case 'usage':
        // UNLIMITED USAGE - Track usage but no limits
        return NextResponse.json({
          aiGenerationsUsed: 0, // Could track actual usage if needed
          aiGenerationsLimit: -1,
          hasUnlimitedGenerations: true,
          plan: 'UNLIMITED'
        })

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

export async function POST(request: NextRequest) {
  try {
    // Get userId from custom JWT middleware
    const userId = request.headers.get('x-user-id')
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { resourceType, amount = 1, metadata } = body

    if (!resourceType) {
      return NextResponse.json(
        { error: 'Resource type is required' },
        { status: 400 }
      )
    }

    // UNLIMITED USAGE - Always allow usage, no limits to check
    return NextResponse.json({
      message: 'Usage recorded successfully',
      allowed: true,
      hasUnlimitedGenerations: true,
      usage: {
        [resourceType]: {
          used: amount,
          limit: -1, // -1 indicates unlimited
          remaining: -1
        }
      }
    })
  } catch (error) {
    console.error('Failed to record usage:', error)
    return NextResponse.json(
      { error: 'Failed to record usage' },
      { status: 500 }
    )
  }
}

export async function DELETE(request: NextRequest) {
  try {
    // Get userId from custom JWT middleware
    const userId = request.headers.get('x-user-id')
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // UNLIMITED USAGE - No need to reset usage since there are no limits
    return NextResponse.json({ 
      message: 'Usage reset not needed - unlimited generations available',
      hasUnlimitedGenerations: true
    })
  } catch (error) {
    console.error('Failed to reset usage:', error)
    return NextResponse.json(
      { error: 'Failed to reset usage' },
      { status: 500 }
    )
  }
}
