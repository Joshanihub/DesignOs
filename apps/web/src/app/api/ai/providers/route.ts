import { NextRequest, NextResponse } from 'next/server'
// Using custom JWT authentication
import { prisma as db } from '@/lib/prisma'

// GET /api/ai/providers - List all providers
export async function GET() {
  try {
    const providers = await db.aIProvider.findMany({
      where: { isActive: true },
      orderBy: { priority: 'asc' },
      include: {
        keys: {
          where: { isActive: true },
          orderBy: { tier: 'asc' }
        }
      }
    })

    return NextResponse.json({ providers })
  } catch (error) {
    console.error('Failed to fetch providers:', error)
    return NextResponse.json(
      { error: 'Failed to fetch providers' },
      { status: 500 }
    )
  }
}

// POST /api/ai/providers - Add new provider
export async function POST(request: NextRequest) {
  try {
    // Get userId from custom JWT middleware
  const userId = request.headers.get('x-user-id')
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { name, type, config, models } = body

    const provider = await db.aIProvider.create({
      data: {
        name,
        type,
        config: config || {},
        models: models || {},
        priority: body.priority || 999,
        healthStatus: {
          status: 'healthy',
          consecutiveFailures: 0,
          averageResponseTime: 0,
          errorRate: 0
        }
      }
    })

    return NextResponse.json({ provider })
  } catch (error) {
    console.error('Failed to create provider:', error)
    return NextResponse.json(
      { error: 'Failed to create provider' },
      { status: 500 }
    )
  }
}
