import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { db } from '@designos/db'
import { z } from 'zod'

import { serializeUserApiKey } from '@/lib/api-key-vault'

export const dynamic = 'force-dynamic'

const updateUserApiKeySchema = z.object({
  isActive: z.boolean().optional(),
  name: z.string().trim().min(1).max(100).optional(),
}).refine(
  (value) => value.isActive !== undefined || value.name !== undefined,
  { message: 'At least one field must be provided' }
)

async function getAuthorizedUserKey(clerkUserId: string, id: string) {
  const user = await db.user.findUnique({
    where: { clerkId: clerkUserId },
  })

  if (!user) {
    return { user: null, key: null }
  }

  const key = await (db as any).userAPIKey.findFirst({
    where: { id, userId: user.id },
  })

  return { user, key }
}

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params

  try {
    const { userId } = await auth()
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
    const { userId } = await auth()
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

    const updatedKey = await db.userAPIKey.update({
      where: { id },
      data: {
        ...(payload.isActive !== undefined && { isActive: payload.isActive }),
        ...(payload.name !== undefined && { name: payload.name }),
        updatedAt: new Date(),
      },
    })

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
    const { userId } = await auth()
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

    await db.userAPIKey.delete({
      where: { id },
    })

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
