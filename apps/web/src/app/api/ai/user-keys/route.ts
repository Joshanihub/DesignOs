import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { db } from '@designos/db'
import { z } from 'zod'

import { ensureUserInDatabase } from '@/lib/user-sync'
import { encryptApiKey, hashApiKey, maskApiKey, serializeUserApiKey } from '@/lib/api-key-vault'

export const dynamic = 'force-dynamic'

const createUserApiKeySchema = z.object({
  name: z.string().trim().min(1).max(100),
  providerType: z.enum(['anthropic', 'openai', 'google']),
  apiKey: z.string().trim().min(10).max(512),
  description: z.string().trim().max(500).optional().default(''),
})

export async function GET() {
  try {
    const { userId } = await auth()
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    await ensureUserInDatabase(userId)

    const user = await db.user.findUniqueOrThrow({
      where: { clerkId: userId },
    })

    const apiKeys = await (db as any).userAPIKey.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json({ keys: apiKeys.map(serializeUserApiKey) })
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
    const { userId } = await auth()
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    await ensureUserInDatabase(userId)

    const body = createUserApiKeySchema.parse(await request.json())
    const { name, providerType, apiKey, description } = body

    const user = await db.user.findUnique({
      where: { clerkId: userId }
    })

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    const keyHash = hashApiKey(apiKey)
    const encryptedKey = encryptApiKey(apiKey)

    const existingKey = await db.userAPIKey.findFirst({
      where: {
        userId: user.id,
        providerType,
        keyHash,
      },
    })

    if (existingKey) {
      return NextResponse.json(
        { error: 'This API key has already been added for the selected provider' },
        { status: 409 }
      )
    }

    const userKey = await db.userAPIKey.create({
      data: {
        userId: user.id,
        name,
        providerId: providerType,
        providerType,
        keyHash,
        encryptedKey,
        permissions: {
          canGenerate: true,
          canUseTools: true,
          maxTokensPerRequest: 10000,
        },
        metadata: {
          description,
          addedAt: new Date().toISOString(),
          keyPreview: maskApiKey(apiKey),
        },
      },
    })

    return NextResponse.json({
      key: serializeUserApiKey(userKey),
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
