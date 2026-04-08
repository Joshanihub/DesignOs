import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { createClient } from '@/utils/supabase/server'
import { cookies } from 'next/headers'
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

    // Initialize Supabase client
    const cookieStore = await cookies()
    const supabase = createClient(cookieStore)

    const { data: user } = await supabase
      .from('users')
      .select('id')
      .eq('clerk_id', userId)
      .single()

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    const { data: apiKeys } = await supabase
      .from('user_api_keys')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })

    return NextResponse.json({ keys: apiKeys?.map(serializeUserApiKey) || [] })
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

    // Initialize Supabase client
    const cookieStore = await cookies()
    const supabase = createClient(cookieStore)

    const body = createUserApiKeySchema.parse(await request.json())
    const { name, providerType, apiKey, description } = body

    const { data: user } = await supabase
      .from('users')
      .select('id')
      .eq('clerk_id', userId)
      .single()

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    const keyHash = hashApiKey(apiKey)
    const encryptedKey = encryptApiKey(apiKey)

    const { data: existingKey } = await supabase
      .from('user_api_keys')
      .select('*')
      .eq('user_id', user.id)
      .eq('provider_type', providerType)
      .eq('key_hash', keyHash)
      .single()

    if (existingKey) {
      return NextResponse.json(
        { error: 'This API key has already been added for the selected provider' },
        { status: 409 }
      )
    }

    const { data: userKey } = await supabase
      .from('user_api_keys')
      .insert({
        user_id: user.id,
        name,
        provider_id: providerType,
        provider_type: providerType,
        key_hash: keyHash,
        encrypted_key: encryptedKey,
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
      })
      .select()
      .single()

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
