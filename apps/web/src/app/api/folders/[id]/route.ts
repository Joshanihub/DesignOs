import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { createClient } from '@/utils/supabase/server'
import { cookies } from 'next/headers'
import { z } from 'zod'

export const dynamic = 'force-dynamic'

const updateFolderSchema = z.object({
  name: z.string().min(1).max(50).optional(),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
  parentId: z.string().uuid().nullable().optional()
})

async function getCurrentDbUser(clerkUserId: string) {
  const cookieStore = await cookies()
  const supabase = createClient(cookieStore)
  
  const { data } = await supabase
    .from('users')
    .select('id')
    .eq('clerk_id', clerkUserId)
    .single()
  
  return data
}

async function getFolderWithAccess(folderId: string, userId: string) {
  const cookieStore = await cookies()
  const supabase = createClient(cookieStore)
  
  const { data } = await supabase
    .from('folders')
    .select('*')
    .eq('id', folderId)
    .eq('user_id', userId)
    .single()
  
  return data
}

// GET /api/folders/[id] - Get folder details
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const { userId } = await auth()
    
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
export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const { userId } = await auth()
    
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

    const cookieStore = await cookies()
    const supabase = createClient(cookieStore)

    // Update folder in Supabase
    const { data: updatedFolder, error } = await supabase
      .from('folders')
      .update({
        ...validatedData,
        parent_id: validatedData.parentId,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .eq('user_id', user.id)
      .select()
      .single()

    if (error) {
      console.error('Database error:', error)
      return NextResponse.json(
        { error: 'Failed to update folder in database' },
        { status: 500 }
      )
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
export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const { userId } = await auth()
    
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

    const cookieStore = await cookies()
    const supabase = createClient(cookieStore)

    // Delete folder from Supabase (cascade delete should handle child folders and projects)
    const { error } = await supabase
      .from('folders')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id)

    if (error) {
      console.error('Database error:', error)
      return NextResponse.json(
        { error: 'Failed to delete folder from database' },
        { status: 500 }
      )
    }

    return NextResponse.json({ message: 'Folder deleted successfully' })
  } catch (error) {
    console.error('Failed to delete folder:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
