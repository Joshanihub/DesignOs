import { NextRequest, NextResponse } from 'next/server'
import { validateAccessToken } from '@/lib/auth/auth-utils'
import { createAdminClient } from '@/utils/supabase/server'

// Allow short-lived private caching so the browser de-duplicates
// concurrent in-flight requests during hydration (e.g. 5 seconds).
// The token is httpOnly-cookie-bound so this is safe.
export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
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

    // Initialize Supabase admin client for consistent access
    const supabase = createAdminClient()

    // Get user from Supabase
    const { data: user, error: userError } = await supabase
      .from('users')
      .select(`
        id,
        uuid,
        email,
        name,
        avatar,
        plan,
        emailverified,
        authprovider,
        hascompletedonboarding,
        aigenerationsused,
        aigenerationslimit,
        createdat,
        updatedat,
        lastloginat
      `)
      .eq('uuid', decoded.user_id)
      .single()

    if (userError || !user) {
      console.error('Database error fetching user:', userError)
      
      // If user not found in database, create minimal user profile
      if (userError?.code === 'PGRST116') {
        const { data: newUser, error: createError } = await supabase
          .from('users')
          .insert({
            uuid: decoded.user_id,
            email: decoded.email || '',
            name: decoded.name || 'User',
            authprovider: 'local',
            plan: 'FREE',
            emailverified: true,
            hascompletedonboarding: false  // Only for new users, not a fallback
          })
          .select()
          .single()
        
        if (createError) {
          console.error('Failed to create user profile:', createError)
          return NextResponse.json(
            { error: 'Failed to create user profile' },
            { status: 500 }
          )
        }

        return NextResponse.json({
          user: {
            id: newUser.id,
            uuid: newUser.uuid,
            email: newUser.email,
            name: newUser.name,
            avatar: newUser.avatar,
            plan: newUser.plan,
            emailVerified: newUser.emailverified,
            authProvider: newUser.authprovider,
            createdAt: newUser.createdat,
            lastLoginAt: newUser.lastloginat,
            aiGenerationsUsed: newUser.aigenerationsused,
            aiGenerationsLimit: newUser.aigenerationslimit,
            hasCompletedOnboarding: newUser.hascompletedonboarding
          },
          message: 'User profile created successfully'
        }, {
          headers: {
            'Cache-Control': 'private, max-age=10, stale-while-revalidate=20'
          }
        })
      }
      
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    // Return user data with real database values (no hardcoded fallbacks)
    console.log('API /auth/me: Raw user data from database:', user)
    console.log('API /auth/me: hascompletedonboarding field:', user.hascompletedonboarding)
    
    // Ensure hasCompletedOnboarding is always returned, even if null/undefined
    const hasCompletedOnboarding = user.hascompletedonboarding === true ? true : false
    
    return NextResponse.json({
      user: {
        id: user.id,
        uuid: user.uuid,
        email: user.email,
        name: user.name,
        avatar: user.avatar,
        plan: user.plan,
        emailVerified: user.emailverified,
        authProvider: user.authprovider,
        createdAt: user.createdat,
        lastLoginAt: user.lastloginat,
        aiGenerationsUsed: user.aigenerationsused,
        aiGenerationsLimit: user.aigenerationslimit,
        hasCompletedOnboarding: hasCompletedOnboarding
      }
    }, {
      headers: {
        'Cache-Control': 'private, max-age=10, stale-while-revalidate=20'
      }
    })

  } catch (error) {
    console.error('Authentication error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Invalid authentication token' },
      { status: 401 }
    )
  }
}
