import { NextRequest, NextResponse } from 'next/server'
import { validateAccessToken } from '@/lib/auth/auth-utils'
import { createClient } from '@supabase/supabase-js'

export async function DELETE(req: NextRequest) {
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

    // Create Supabase client
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )

    // Delete user's sessions first
    await supabase
      .from('user_sessions')
      .delete()
      .eq('user_id', decoded.user_id)

    // Delete user's API keys
    await supabase
      .from('user_api_keys')
      .delete()
      .eq('user_id', decoded.user_id)

    // Delete user's projects
    await supabase
      .from('projects')
      .delete()
      .eq('user_id', decoded.user_id)

    // Delete user's AI generations
    await supabase
      .from('ai_generations')
      .delete()
      .eq('user_id', decoded.user_id)

    // Delete user's comments
    await supabase
      .from('comments')
      .delete()
      .eq('user_id', decoded.user_id)

    // Delete user's data requests
    await supabase
      .from('data_requests')
      .delete()
      .eq('user_id', decoded.user_id)

    // Delete user's user consent records
    await supabase
      .from('user_consent')
      .delete()
      .eq('user_id', decoded.user_id)

    // Finally delete the user
    const { error: deleteError } = await supabase
      .from('users')
      .delete()
      .eq('uuid', decoded.user_id)

    if (deleteError) {
      return NextResponse.json(
        { error: 'Failed to delete account' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      message: 'Account deleted successfully'
    })

  } catch (error) {
    console.error('Delete account error:', error)

    if (error instanceof Error && error.message === 'Invalid access token') {
      return NextResponse.json(
        { error: 'Invalid authentication token' },
        { status: 401 }
      )
    }

    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
