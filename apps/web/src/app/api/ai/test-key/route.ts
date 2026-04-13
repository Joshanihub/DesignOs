import { NextRequest, NextResponse } from 'next/server'
// Using custom JWT authentication
import { z } from 'zod'

import { getClientIp, rateLimit, validateApiKey } from '@/lib/security'
import { RateLimitError } from '@/lib/errors'

export const dynamic = 'force-dynamic'

const testKeySchema = z.object({
  providerType: z.enum(['anthropic', 'openai', 'google']),
  apiKey: z.string().trim().min(20).max(512),
})

// POST /api/ai/test-key - Test API key validity
export async function POST(request: NextRequest) {
  try {
    // Get userId from custom JWT middleware
  const userId = request.headers.get('x-user-id')
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const clientIp = getClientIp(request)
    await rateLimit(`ai_test_key:${userId}:${clientIp}`, 'AI_TEST_KEY')

    const body = testKeySchema.parse(await request.json())
    const { providerType, apiKey } = body

    if (!validateApiKey(apiKey)) {
      return NextResponse.json(
        { error: 'API key format is invalid' },
        { status: 400 }
      )
    }

    let isValid = false
    let error = null

    try {
      switch (providerType) {
        case 'anthropic':
          isValid = await testAnthropicKey(apiKey)
          break
        case 'openai':
          isValid = await testOpenAIKey(apiKey)
          break
        case 'google':
          isValid = await testGoogleKey(apiKey)
          break
        default:
          error = 'Unsupported provider type'
      }
    } catch (testError) {
      error = testError instanceof Error ? testError.message : 'Unknown error'
    }

    return NextResponse.json({
      valid: isValid,
      provider: providerType,
      error: error,
      timestamp: new Date().toISOString()
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid test-key payload', details: error.flatten() },
        { status: 400 }
      )
    }

    if (error instanceof RateLimitError) {
      return NextResponse.json(
        { error: 'Rate limit exceeded' },
        { status: 429 }
      )
    }

    console.error('Failed to test API key:', error)
    return NextResponse.json(
      { error: 'Failed to test API key' },
      { status: 500 }
    )
  }
}

async function testAnthropicKey(apiKey: string): Promise<boolean> {
  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      cache: 'no-store',
      signal: AbortSignal.timeout(8000),
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-3-haiku-20240307',
        max_tokens: 1,
        messages: [{ role: 'user', content: 'test' }]
      })
    })
    return response.ok
  } catch (error) {
    return false
  }
}

async function testOpenAIKey(apiKey: string): Promise<boolean> {
  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      cache: 'no-store',
      signal: AbortSignal.timeout(8000),
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: 'gpt-3.5-turbo',
        messages: [{ role: 'user', content: 'test' }],
        max_tokens: 1
      })
    })
    return response.ok
  } catch (error) {
    return false
  }
}

async function testGoogleKey(apiKey: string): Promise<boolean> {
  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${apiKey}`, {
      method: 'POST',
      cache: 'no-store',
      signal: AbortSignal.timeout(8000),
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        contents: [{ parts: [{ text: 'test' }] }]
      })
    })
    return response.ok
  } catch (error) {
    return false
  }
}
