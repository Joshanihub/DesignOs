import { NextRequest, NextResponse } from 'next/server'
// Using custom JWT authentication
// Supabase server import removed - using database directly
import { cookies } from 'next/headers'
import { z } from 'zod'

import { createClient } from '@supabase/supabase-js'
import { serializeUserApiKey } from '@/lib/api-key-vault'

export const dynamic = 'force-dynamic'

const updateUserApiKeySchema = z.object({
  isActive: z.boolean().optional(),
  name: z.string().trim().min(1).max(100).optional(),
}).refine(
  (value) => value.isActive !== undefined || value.name !== undefined,
  { message: 'At least one field must be provided' }
)

async function getAuthorizedUserKey(userId: string, id: string) {
  // Initialize Supabase client
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )

  const { data: user } = await supabase
    .from('users')
    .select('id')
    .eq('uuid', userId)
    .single()

  if (!user) {
    return { user: null, key: null }
  }

  const { data: key } = await supabase
    .from('user_api_keys')
    .select('*')
    .eq('id', id)
    .eq('user_id', user.id)
    .single()

  return { user, key }
}

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params

  try {
    // Get userId from custom JWT middleware
  const userId = _request.headers.get('x-user-id')
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { user, key } = await getAuthorizedUserKey(userId, id)

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    if (!key) {
      return NextResponse.json({ error: 'Key not found' }, { status: 404 })
    }

    return NextResponse.json({ key: serializeUserApiKey(key) })
  } catch (error) {
    console.error('Failed to fetch user key:', error)
    return NextResponse.json(
      { error: 'Failed to fetch user key' },
      { status: 500 }
    )
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params

  try {
    // Get userId from custom JWT middleware
    const userId = request.headers.get('x-user-id')
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const payload = updateUserApiKeySchema.parse(await request.json())
    const { user, key } = await getAuthorizedUserKey(userId, id)

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    if (!key) {
      return NextResponse.json({ error: 'Key not found' }, { status: 404 })
    }

    // Initialize Supabase client
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )

    const updateData: any = {
      updated_at: new Date().toISOString()
    }

    if (payload.isActive !== undefined) {
      updateData.is_active = payload.isActive
    }
    if (payload.name !== undefined) {
      updateData.name = payload.name
    }

    const { data: updatedKey } = await supabase
      .from('user_api_keys')
      .update(updateData)
      .eq('id', id)
      .select()
      .single()

    return NextResponse.json({
      key: serializeUserApiKey(updatedKey),
      message: 'API key updated successfully',
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid API key update payload', details: error.flatten() },
        { status: 400 }
      )
    }

    console.error('Failed to update user key:', error)
    return NextResponse.json(
      { error: 'Failed to update user key' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params

  try {
    // Get userId from custom JWT middleware
  const userId = _request.headers.get('x-user-id')
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { user, key } = await getAuthorizedUserKey(userId, id)

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    if (!key) {
      return NextResponse.json({ error: 'Key not found' }, { status: 404 })
    }

    // Initialize Supabase client
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )

    await supabase
      .from('user_api_keys')
      .delete()
      .eq('id', id)

    return NextResponse.json({
      message: 'API key deleted successfully',
    })
  } catch (error) {
    console.error('Failed to delete user key:', error)
    return NextResponse.json(
      { error: 'Failed to delete user key' },
      { status: 500 }
    )
  }
}
