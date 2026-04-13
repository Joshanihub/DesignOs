import { NextRequest, NextResponse } from 'next/server'
// Using custom JWT authentication
// Supabase server import removed - using database directly
import { z } from 'zod'

const CreateOrganizationSchema = z.object({
  name: z.string().min(1).max(100),
  slug: z.string().min(1).max(50).regex(/^[a-z0-9-]+$/),
  plan: z.enum(['FREE', 'PRO', 'TEAM', 'ENTERPRISE']).default('FREE'),
})

async function getCurrentDbUser(userId: string) {
  // Mock implementation - remove Supabase dependency
  return { id: userId }
}

// GET /api/organizations - Get user organizations
export async function GET(request: NextRequest) {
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

    // TODO: Implement organizations fetching with Supabase
    return NextResponse.json({ organizations: [] })
  } catch (error) {
    console.error('Failed to fetch organizations:', error)
    return NextResponse.json(
      { error: 'Failed to fetch organizations' },
      { status: 500 }
    )
  }
}

// POST /api/organizations - Create organization
export async function POST(request: NextRequest) {
  try {
    // Get userId from custom JWT middleware
    const userId = request.headers.get('x-user-id')
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const validatedData = CreateOrganizationSchema.parse(body)

    // TODO: Implement organization creation with Supabase
    return NextResponse.json({ message: 'Organization creation functionality not yet implemented' })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid organization data', details: error.flatten() },
        { status: 400 }
      )
    }

    console.error('Failed to create organization:', error)
    return NextResponse.json(
      { error: 'Failed to create organization' },
      { status: 500 }
    )
  }
}
