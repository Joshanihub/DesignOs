import { NextRequest, NextResponse } from 'next/server'
// Using custom JWT authentication
// Using database directly
/**
 * GET /api/profile - Get current user's profile
 * Uses upstream authentication with direct data access
 */
export async function GET(request: NextRequest) {
  try {
    // Authentication is handled upstream
    // Get userId from custom JWT middleware
    const userId = request.headers.get('x-user-id')
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Mock implementation - remove Supabase dependency
    const profile = {
      id: 'mock-profile-id',
      uuid: userId,
      name: 'Mock User',
      avatar_url: null,
      plan: 'FREE',
      created_at: new Date(),
      updated_at: new Date()
    }

    return NextResponse.json({ profile })
  } catch (error) {
    console.error('Error in GET /api/profile:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

/**
 * PUT /api/profile - Update current user's profile
 * Uses upstream authentication with direct data access
 */
export async function PUT(request: NextRequest) {
  try {
    // Authentication is handled upstream
    // Get userId from custom JWT middleware
    const userId = request.headers.get('x-user-id')
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { name, avatar_url, plan } = body

    // Validate input
    if (name && typeof name !== 'string') {
      return NextResponse.json({ error: 'Invalid name' }, { status: 400 })
    }

    if (plan && !['FREE', 'PRO', 'TEAM', 'ENTERPRISE'].includes(plan)) {
      return NextResponse.json({ error: 'Invalid plan' }, { status: 400 })
    }

    // Mock implementation - remove Supabase dependency
    const updatedProfile = {
      id: 'mock-profile-id',
      uuid: userId,
      name: name || 'Mock User',
      avatar_url: avatar_url || null,
      plan: plan || 'FREE',
      updated_at: new Date()
    }

    return NextResponse.json({ profile: updatedProfile })
  } catch (error) {
    console.error('Error in PUT /api/profile:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
