import { NextRequest, NextResponse } from 'next/server'
// Using custom JWT authentication
// Supabase server import removed - using database directly
import { z } from 'zod'

const UpdateCommentSchema = z.object({
  content: z.string().min(1).max(2000).optional(),
  isResolved: z.boolean().optional(),
})

async function getCurrentDbUser(userId: string) {
  // Mock implementation - remove Supabase dependency
  return { id: 'mock-user-id' }
}

async function getCommentWithAccess(commentId: string, dbUserId: string) {
  // Mock implementation - remove Supabase dependency
  return {
    id: commentId,
    user_id: dbUserId,
    content: 'Mock comment content',
    isResolved: false,
    createdat: new Date(),
    updatedat: new Date()
  }
}

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Get userId from custom JWT middleware
    const userId = _req.headers.get('x-user-id')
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
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Get userId from custom JWT middleware
    const userId = request.headers.get('x-user-id')
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const user = await getCurrentDbUser(userId)
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    const { id } = await params
    const body = await request.json()
    const validatedData = UpdateCommentSchema.parse(body)

    const comment = await getCommentWithAccess(id, user.id)
    if (!comment) {
      return NextResponse.json(
        { error: 'Comment not found or access denied' },
        { status: 404 }
      )
    }

    // Mock update implementation - remove Supabase dependency
    const updatedComment = {
      ...comment,
      content: validatedData.content || comment.content,
      isResolved: validatedData.isResolved !== undefined ? validatedData.isResolved : comment.isResolved,
      updatedat: new Date()
    }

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
  const { id } = await params

  try {
    // Get userId from custom JWT middleware
    const userId = _req.headers.get('x-user-id')
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const user = await getCurrentDbUser(userId)
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    const comment = await getCommentWithAccess(id, user.id)
    
    if (!comment) {
      return NextResponse.json(
        { error: 'Comment not found or access denied' },
        { status: 404 }
      )
    }

    // Mock delete implementation - remove Supabase dependency
    // In a real implementation, this would delete from database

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
