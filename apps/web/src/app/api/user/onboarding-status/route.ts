import { NextRequest, NextResponse } from 'next/server'
import { validateAccessToken } from '@/lib/auth/auth-utils'
import { createAdminClient } from '@/utils/supabase/server'

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  try {
    // Get token from Authorization header or cookie
    const authHeader = req.headers.get('authorization')
    const token = authHeader?.replace('Bearer ', '') || 
                  req.cookies.get('auth-token')?.value

    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Validate token
    const decoded = await validateAccessToken(token)

    // Use Supabase framework admin client
    const supabase = createAdminClient()

    // Get user from Supabase using framework
    const { data: user, error } = await supabase
      .from('users')
      .select('name, hascompletedonboarding')
      .eq('uuid', decoded.user_id)
      .single()

    if (error || !user) {
      console.error('Database error fetching user for onboarding status:', error)
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    // Use real database value - no hardcoded fallbacks
    const hasCompletedOnboarding = user.hascompletedonboarding
    const userName = user.name || null

    return NextResponse.json({
      hasCompletedOnboarding,
      user_id: decoded.user_id,
      userName,
    })
    
  } catch (error) {
    console.error('Error checking onboarding status:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
