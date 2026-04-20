import { NextRequest, NextResponse } from 'next/server'
import { validateAccessToken } from '@/lib/auth/auth-utils'
import { createAdminClient } from '@/utils/supabase/server'

export async function PUT(req: NextRequest) {
  try {
    // Get token from Authorization header or cookie
    const authHeader = req.headers.get('authorization')
    const token = authHeader?.replace('Bearer ', '') || 
                  req.cookies.get('auth-token')?.value

    if (!token) {
      return NextResponse.json(
        { error: 'No authentication token provided' },
        { status: 401 }
      )
    }

    // Validate token
    const decoded = await validateAccessToken(token)

    // Get request body
    const body = await req.json()
    const { name } = body

    if (!name || typeof name !== 'string' || name.trim().length === 0) {
      return NextResponse.json(
        { error: 'Name is required and must be a non-empty string' },
        { status: 400 }
      )
    }

    // Create Supabase admin client
    const supabase = createAdminClient()

    // Update user profile using correct field names
    const { data: user, error: updateError } = await supabase
      .from('users')
      .update({ 
        name: name.trim(),
        updatedat: new Date().toISOString()
      })
      .eq('uuid', decoded.user_id)
      .select()
      .single()

    if (updateError) {
      console.error('Database update error:', updateError)
      return NextResponse.json(
        { error: 'Failed to update profile', details: updateError.message },
        { status: 500 }
      )
    }

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      message: 'Profile updated successfully',
      user: {
        id: user.id,
        uuid: user.uuid,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        plan: user.plan,
        emailVerified: user.emailverified,
        authProvider: user.authprovider,
        hasCompletedOnboarding: user.hascompletedonboarding,
        aiGenerationsUsed: user.aigenerationsused,
        aiGenerationsLimit: user.aigenerationslimit,
        projectLimit: user.projectlimit,
        createdAt: user.createdat,
        updatedAt: user.updatedat
      }
    })

  } catch (error) {
    console.error('Update profile error:', error)

    if (error instanceof Error && error.message === 'Invalid access token') {
      return NextResponse.json(
        { error: 'Invalid authentication token' },
        { status: 401 }
      )
    }

    return NextResponse.json(
      { error: 'Internal server error', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}
