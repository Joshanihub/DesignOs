import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { createClient } from '@/utils/supabase/server'
import { cookies } from 'next/headers'
import { z } from 'zod'

const UpdateCommentSchema = z.object({
  content: z.string().min(1).max(2000).optional(),
  isResolved: z.boolean().optional(),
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

async function getCommentWithAccess(commentId: string, dbUserId: string) {
  const cookieStore = await cookies()
  const supabase = createClient(cookieStore)
  
  const { data } = await supabase
    .from('comments')
    .select('*')
    .eq('id', commentId)
    .eq('user_id', dbUserId)
    .single()
  
  return data
}

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { userId } = await auth()
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const user = await getCurrentDbUser(userId)
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    const { id } = await params
    const comment = await getCommentWithAccess(id, user.id)
    
    if (!comment) {
      return NextResponse.json(
        { error: 'Comment not found or access denied' },
        { status: 404 }
      )
    }

    return NextResponse.json({ comment })
  } catch (error) {
    console.error('Failed to fetch comment:', error)
    return NextResponse.json(
      { error: 'Failed to fetch comment' },
      { status: 500 }
    )
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { userId } = await auth()
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const user = await getCurrentDbUser(userId)
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    const { id } = await params
    const body = await req.json()
    const validatedData = UpdateCommentSchema.parse(body)

    const comment = await getCommentWithAccess(id, user.id)
    if (!comment) {
      return NextResponse.json(
        { error: 'Comment not found or access denied' },
        { status: 404 }
      )
    }

    // Initialize Supabase client
    const cookieStore = await cookies()
    const supabase = createClient(cookieStore)

    const updateData: any = {}
    if (validatedData.content !== undefined) {
      updateData.content = validatedData.content
    }
    if (validatedData.isResolved !== undefined) {
      updateData.is_resolved = validatedData.isResolved
    }

    const { data: updatedComment } = await supabase
      .from('comments')
      .update(updateData)
      .eq('id', id)
      .select()
      .single()

    return NextResponse.json({
      comment: updatedComment,
      message: 'Comment updated successfully',
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid comment data', details: error.flatten() },
        { status: 400 }
      )
    }

    console.error('Failed to update comment:', error)
    return NextResponse.json(
      { error: 'Failed to update comment' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { userId } = await auth()
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const user = await getCurrentDbUser(userId)
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    const { id } = await params
    const comment = await getCommentWithAccess(id, user.id)
    
    if (!comment) {
      return NextResponse.json(
        { error: 'Comment not found or access denied' },
        { status: 404 }
      )
    }

    // Initialize Supabase client
    const cookieStore = await cookies()
    const supabase = createClient(cookieStore)

    await supabase
      .from('comments')
      .delete()
      .eq('id', id)

    return NextResponse.json({
      message: 'Comment deleted successfully',
    })
  } catch (error) {
    console.error('Failed to delete comment:', error)
    return NextResponse.json(
      { error: 'Failed to delete comment' },
      { status: 500 }
    )
  }
}
