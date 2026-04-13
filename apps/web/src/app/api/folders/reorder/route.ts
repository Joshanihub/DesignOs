import { NextRequest, NextResponse } from 'next/server'
// Using custom JWT authentication
// Supabase server import removed - using database directly
import { z } from 'zod'

import { getClientIp, rateLimit } from '@/lib/security'

export const dynamic = 'force-dynamic'

const reorderSchema = z.object({
  folderIds: z.array(z.string()).min(1),
  parentId: z.string().nullable().optional()
})

async function getCurrentDbUser(userId: string) {
  // Mock implementation - remove Supabase dependency
  return { id: 'mock-user-id' }
}

export async function POST(request: NextRequest) {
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

    // Rate limiting
    const clientIp = getClientIp(request)
    await rateLimit(`reorder:${user.id}:${clientIp}`, 'PROJECT_REORDER')

    const body = await request.json()
    const validatedData = reorderSchema.parse(body)

    // Mock reorder implementation - remove Supabase dependency
    // In a real implementation, this would update sort orders in database
    console.log('Reordering folders:', validatedData.folderIds)

    return NextResponse.json({ message: 'Folders reordered successfully (mock)' })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid reorder data', details: error.flatten() },
        { status: 400 }
      )
    }

    console.error('Failed to reorder folders:', error)
    return NextResponse.json(
      { error: 'Failed to reorder folders' },
      { status: 500 }
    )
  }
}
