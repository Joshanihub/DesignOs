import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { getAuthenticatedSupabaseClient } from '@/lib/supabase/clerk-supabase'

/**
 * GET /api/profile - Get current user's profile
 * Uses Clerk for authentication, Supabase for data
 */
export async function GET() {
  try {
    // Clerk handles authentication
    const { userId } = await auth()
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Supabase handles data
    const { supabase } = await getAuthenticatedSupabaseClient()
    
    const { data: profile, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('clerk_id', userId)
      .single()

    if (error) {
      console.error('Error fetching profile:', error)
      return NextResponse.json({ error: 'Profile not found' }, { status: 404 })
    }

    return NextResponse.json({ profile })
  } catch (error) {
    console.error('Error in GET /api/profile:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

/**
 * PUT /api/profile - Update current user's profile
 * Uses Clerk for authentication, Supabase for data
 */
export async function PUT(request: NextRequest) {
  try {
    // Clerk handles authentication
    const { userId } = await auth()
    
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

    // Supabase handles data
    const { supabase } = await getAuthenticatedSupabaseClient()
    
    const { data: profile, error } = await supabase
      .from('profiles')
      .update({
        ...(name && { name }),
        ...(avatar_url && { avatar_url }),
        ...(plan && { plan }),
        updated_at: new Date().toISOString(),
      })
      .eq('clerk_id', userId)
      .select()
      .single()

    if (error) {
      console.error('Error updating profile:', error)
      return NextResponse.json({ error: 'Failed to update profile' }, { status: 500 })
    }

    return NextResponse.json({ profile })
  } catch (error) {
    console.error('Error in PUT /api/profile:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
