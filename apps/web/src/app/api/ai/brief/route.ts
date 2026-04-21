import { NextRequest, NextResponse } from 'next/server'
import { briefIntelligence } from '@/lib/ai/brief-intelligence'
import { requireAuth } from '@/lib/auth/server-auth'
import { rateLimit, getClientIp } from '@/lib/security'

export async function POST(req: NextRequest) {
  try {
    const session = await requireAuth(req)
    const body = await req.json()
    
    // Rate limit check
    const clientIp = getClientIp(req)
    await rateLimit(`brief_generation:${session.userId}:${clientIp}`, 'AI_BRIEF')

    if (!body.prompt) {
      return NextResponse.json({ error: 'Prompt is required' }, { status: 400 })
    }

    const brief = await briefIntelligence.generateBrief({
      prompt: body.prompt,
      context: body.context,
      provider: body.provider,
      model: body.model
    })

    // Log AI usage
    // (Actual logging logic here)

    return NextResponse.json(brief)
  } catch (error: any) {
    console.error('Brief Generation API Error:', error)
    return NextResponse.json(
      { error: 'Failed to generate brief', message: error.message },
      { status: 500 }
    )
  }
}
