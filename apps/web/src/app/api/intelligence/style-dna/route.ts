import { NextRequest, NextResponse } from 'next/server'
import { designIntelligence } from '@/lib/ai/design-intelligence'
import { requireAuth } from '@/lib/auth/server-auth'

export async function GET(req: NextRequest) {
  try {
    const session = await requireAuth(req)
    
    // Analyze user style on-demand to ensure freshness
    const profile = await designIntelligence.analyzeUserStyle(session.userId)
    
    return NextResponse.json(profile)
  } catch (error: any) {
    console.error('Style DNA API Error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch Style DNA', message: error.message },
      { status: 500 }
    )
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireAuth(req)
    const body = await req.json()
    
    // Manual trigger for re-analysis or settings update
    if (body.action === 'reanalyze') {
      const profile = await designIntelligence.analyzeUserStyle(session.userId)
      return NextResponse.json(profile)
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
  } catch (error: any) {
    return NextResponse.json(
      { error: 'Action failed', message: error.message },
      { status: 500 }
    )
  }
}
