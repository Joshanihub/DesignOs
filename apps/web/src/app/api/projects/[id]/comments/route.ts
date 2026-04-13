import { NextRequest, NextResponse } from 'next/server'
// Using custom JWT authentication
// Supabase server import removed - using database directly
import { createClient } from '@supabase/supabase-js'
import { cookies } from 'next/headers'
import { z } from 'zod'

// Type declarations for Next.js modules
declare module 'next/server' {
  interface NextRequest extends Request {
    headers: Headers;
  }
}

const CreateCommentSchema = z.object({
  content: z.string().min(1).max(2000),
  elementId: z.string().optional(),
  parentId: z.string().optional(),
})

async function getCurrentDbUser(userId: string) {
  // Mock implementation - remove Supabase dependency
  return { id: 'mock-user-id' }
}

async function getProjectWithAccess(projectId: string, userId: string) {
  // Mock implementation - remove Supabase dependency
  return {
    id: projectId,
    userId,
    name: 'Mock Project',
    createdAt: new Date(),
    updatedAt: new Date()
  }
}

// GET /api/projects/[id]/comments - Get project comments
export async function GET(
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
    const project = await getProjectWithAccess(id, user.id)
    
    if (!project) {
      return NextResponse.json({ error: 'Project not found or access denied' }, { status: 404 })
    }

    // TODO: Implement comments fetching with Supabase
    return NextResponse.json({ comments: [] })
  } catch (error) {
    console.error('Failed to fetch comments:', error)
    return NextResponse.json(
      { error: 'Failed to fetch comments' },
      { status: 500 }
    )
  }
}

// POST /api/projects/[id]/comments - Create comment
export async function POST(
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
    const project = await getProjectWithAccess(id, user.id)
    
    if (!project) {
      return NextResponse.json({ error: 'Project not found or access denied' }, { status: 404 })
    }

    const body = await request.json()
    const validatedData = CreateCommentSchema.parse(body)

    // TODO: Implement comment creation with Supabase
    return NextResponse.json({ message: 'Comment creation functionality not yet implemented' })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid comment data', details: error.flatten() },
        { status: 400 }
      )
    }

    console.error('Failed to create comment:', error)
    return NextResponse.json(
      { error: 'Failed to create comment' },
      { status: 500 }
    )
  }
}
