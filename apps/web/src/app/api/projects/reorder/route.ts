import { NextRequest, NextResponse } from 'next/server'
// Using custom JWT authentication
// Supabase server import removed - using database directly
import { z } from 'zod'

import { getClientIp, rateLimit, validateInput } from '@/lib/security'
import { mergeProjectMetadata } from '@/lib/project-metadata'

const reorderSchema = z.object({
  projectIds: z.array(z.string()).min(1),
  folderId: z.string().nullable().optional(),
})

async function getCurrentDbUser(userId: string) {
  // Mock implementation - remove Supabase dependency
  return { id: 'mock-user-id' }
}

export async function POST(req: NextRequest) {
  try {
    // Get userId from custom JWT middleware
    const userId = req.headers.get('x-user-id')
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const user = await getCurrentDbUser(userId)
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    // Rate limiting
    const clientIp = getClientIp(req)
    await rateLimit(`reorder:${user.id}:${clientIp}`, 'PROJECT_REORDER')

    const body = await req.json()
    const validatedData = reorderSchema.parse(body)

    // Mock reorder implementation - remove Supabase dependency
    console.log('Reordering projects:', validatedData.projectIds)
    return NextResponse.json({ message: 'Projects reordered successfully (mock)' })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid reorder data', details: error.flatten() },
        { status: 400 }
      )
    }

    console.error('Failed to reorder projects:', error)
    return NextResponse.json(
      { error: 'Failed to reorder projects' },
      { status: 500 }
    )
  }
}
