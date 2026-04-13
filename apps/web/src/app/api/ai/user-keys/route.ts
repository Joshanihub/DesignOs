import { NextRequest, NextResponse } from 'next/server'
// Supabase server import removed - using database directly
import { z } from 'zod'
// Using custom JWT authentication
// Supabase server import removed - using database directly
import { db } from '@/lib/user-sync'

import { encryptApiKey, hashApiKey, maskApiKey, serializeUserApiKey } from '@/lib/api-key-vault'

export const dynamic = 'force-dynamic'

const createUserApiKeySchema = z.object({
  name: z.string().trim().min(1).max(100),
  providerType: z.enum(['anthropic', 'openai', 'google']),
  apiKey: z.string().trim().min(10).max(512),
  description: z.string().trim().max(500).optional().default(''),
})

export async function GET(request: NextRequest) {
  try {
    // Get userId from custom JWT middleware
    const userId = request.headers.get('x-user-id')
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Get user's API keys from database
    const apiKeys = await db.userApiKey.findMany({
      where: {
        userId: userId,
        isActive: true
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    return NextResponse.json({ keys: apiKeys?.map((key: any) => serializeUserApiKey(key as any)) || [] })
  } catch (error) {
    console.error('Failed to fetch user keys:', error)
    return NextResponse.json(
      { error: 'Failed to fetch user keys' },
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

    const body = createUserApiKeySchema.parse(await request.json())
    const { name, providerType, apiKey, description } = body

    // Check for existing key for this provider
    const existingKey = await db.userApiKey.findFirst({
      where: {
        userId: userId,
        providerType: providerType,
        isActive: true
      }
    })

    if (existingKey) {
      return NextResponse.json(
        { error: 'This API key has already been added for selected provider' },
        { status: 409 }
      )
    }

    const keyHash = hashApiKey(apiKey)
    const encryptedKey = encryptApiKey(apiKey)

    // Create user key in database
    const userKey = await db.userApiKey.create({
      data: {
        userId: userId,
        name,
        providerType: providerType,
        keyHash: keyHash,
        encryptedKey,
        metadata: {
          description,
          keyPreview: maskApiKey(apiKey),
        },
        isActive: true
      }
    })

    return NextResponse.json({
      key: serializeUserApiKey(userKey as any),
      message: 'API key added successfully',
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid API key payload', details: error.flatten() },
        { status: 400 }
      )
    }

    console.error('Failed to add user key:', error)
    return NextResponse.json(
      { error: 'Failed to add user key' },
      { status: 500 }
    )
  }
}
