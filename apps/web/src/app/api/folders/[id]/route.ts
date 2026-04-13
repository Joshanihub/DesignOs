import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { cookies } from 'next/headers'
import { z } from 'zod'

export const dynamic = 'force-dynamic'

const updateFolderSchema = z.object({
  name: z.string().min(1).max(50).optional(),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
  parentId: z.string().uuid().nullable().optional()
})

async function getCurrentDbUser(userId: string) {
  // Mock implementation - remove Supabase dependency
  return { id: 'mock-user-id' }
}

async function getFolderWithAccess(folderId: string, userId: string) {
  // Mock implementation - remove Supabase dependency
  return {
    id: folderId,
    userId,
    name: 'Mock Folder',
    color: '#3B82F6',
    parentId: null,
    createdAt: new Date(),
    updatedAt: new Date()
  }
}

// GET /api/folders/[id] - Get folder details
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    // Get userId from custom JWT middleware
    const userId = request.headers.get('x-user-id')
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const user = await getCurrentDbUser(userId)
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    const folder = await getFolderWithAccess(id, user.id)
    if (!folder) {
      return NextResponse.json({ error: 'Folder not found or access denied' }, { status: 404 })
    }

    return NextResponse.json({ folder })
  } catch (error) {
    console.error('Failed to get folder:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// PATCH /api/folders/[id] - Update folder
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    // Get userId from custom JWT middleware
    const userId = request.headers.get('x-user-id')
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const user = await getCurrentDbUser(userId)
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    const folder = await getFolderWithAccess(id, user.id)
    if (!folder) {
      return NextResponse.json({ error: 'Folder not found or access denied' }, { status: 404 })
    }

    const body = await request.json()
    const validatedData = updateFolderSchema.parse(body)

    createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )

    // Mock update implementation - remove Supabase dependency
    const updatedFolder = {
      ...folder,
      ...validatedData,
      parentId: validatedData.parentId,
      updatedAt: new Date()
    }

    return NextResponse.json(updatedFolder)
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid folder data', details: error.flatten() },
        { status: 400 }
      )
    }
    
    console.error('Failed to update folder:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export const PUT = PATCH

// DELETE /api/folders/[id] - Delete folder
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    // Get userId from custom JWT middleware
    const userId = request.headers.get('x-user-id')
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const user = await getCurrentDbUser(userId)
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    const folder = await getFolderWithAccess(id, user.id)
    if (!folder) {
      return NextResponse.json({ error: 'Folder not found or access denied' }, { status: 404 })
    }

    // Mock delete implementation - remove Supabase dependency
    // In a real implementation, this would delete from database

    return NextResponse.json({ message: 'Folder deleted successfully' })
  } catch (error) {
    console.error('Failed to delete folder:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
