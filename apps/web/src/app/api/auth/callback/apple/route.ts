import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { createAdminClient } from '@/utils/supabase/server'
import { exchangeCodeForToken, normalizeUserData, verifyOAuthState } from '@/lib/auth/oauth-utils'
import { generateAccessToken, generateRefreshToken, hashToken, generateDeviceFingerprint } from '@/lib/auth/auth-utils'
import { COOKIE_CONFIG } from '@/lib/auth/auth-utils'

// Helper function to generate UUID
function generateUUID(): string {
  return crypto.randomUUID()
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData()
    const code = formData.get('code') as string
    const state = formData.get('state') as string
    const error = formData.get('error') as string
    const appleUser = formData.get('user') as string // Apple sends user info in form post

    // Handle OAuth errors
    if (error) {
      console.error('Apple OAuth error:', error)
      return NextResponse.redirect(
        new URL(`/sign-in?error=${encodeURIComponent('Apple authentication failed')}`, req.url)
      )
    }

    if (!code || !state) {
      return NextResponse.redirect(
        new URL('/sign-in?error=missing_oauth_params', req.url)
      )
    }

    // Get stored state
    const storedState = req.cookies.get('oauth_state')?.value

    // Parse stored state to extract provider
    const [statePart, _provider] = storedState?.split('|') || []

    // Verify state to prevent CSRF
    if (!storedState || !verifyOAuthState(state.split('|')[0], statePart)) {
      return NextResponse.redirect(
        new URL('/sign-in?error=invalid_oauth_state', req.url)
      )
    }

    // Exchange code for tokens
    const tokenData = await exchangeCodeForToken('apple', code)

    // Parse user info if provided
    let userInfo = null
    if (appleUser) {
      try {
        userInfo = JSON.parse(appleUser)
      } catch (e) {
        console.error('Failed to parse Apple user info:', e)
      }
    }

    // Normalize user data (Apple provides user info in token response)
    const normalizedUser = normalizeUserData('apple', tokenData, { user: userInfo })

    if (!normalizedUser.email) {
      return NextResponse.redirect(
        new URL('/sign-in?error=failed_to_get_user_info', req.url)
      )
    }

    // Initialize Supabase admin client for consistent access
    const supabase = createAdminClient()

    // Find or create user
    const { data: existingUser } = await supabase
      .from('users')
      .select('*')
      .eq('email', normalizedUser.email.toLowerCase())
      .single()

    let user: any
    if (!existingUser) {
      // Create new user with proper snake_case field names
      const { data: newUser, error: createError } = await supabase
        .from('users')
        .insert({
          id: generateUUID(), // Primary key
          uuid: generateUUID(),
          email: normalizedUser.email.toLowerCase(),
          name: normalizedUser.name || normalizedUser.email.split('@')[0],
          authprovider: 'apple',
          emailverified: true, // Apple verifies email
          plan: 'FREE',
          aigenerationsused: 0,
          aigenerationslimit: 10
        })
        .select()
        .single()

      if (createError) {
        console.error('Error creating user:', createError)
        return NextResponse.redirect(
          new URL('/sign-in?error=user_creation_failed', req.url)
        )
      }
      user = newUser
    } else if (existingUser.authprovider !== 'apple') {
      // User exists with different auth provider
      return NextResponse.redirect(
        new URL('/sign-in?error=account_exists_with_different_provider', req.url)
      )
    } else {
      user = existingUser
    }

    // Check if social account already exists
    const { data: existingSocialAccount } = await supabase
      .from('social_accounts')
      .select('*')
      .eq('provider_user_id', normalizedUser.providerId)
      .eq('provider', 'apple')
      .single()

    if (!existingSocialAccount) {
      // Link social account
      const { error: socialError } = await supabase
        .from('social_accounts')
        .insert({
          user_id: user.id,
          provider: 'apple',
          provider_user_id: normalizedUser.providerId,
          provider_email: normalizedUser.provideremail,
          provider_data: normalizedUser.providerdata
        })

      if (socialError) {
        console.error('Error creating social account:', socialError)
      }
    }

    // Generate JWT tokens
    const accessToken = await generateAccessToken(user.uuid, user.email)
    const refreshToken = await generateRefreshToken(user.uuid)

    // Clear OAuth cookies
    const response = NextResponse.redirect(
      new URL('/dashboard', req.url)
    )

    response.cookies.delete('oauth_state')

    // Set auth cookies
    response.cookies.set(COOKIE_CONFIG.accessToken.name, accessToken, COOKIE_CONFIG.accessToken.options)
    response.cookies.set(COOKIE_CONFIG.refreshToken.name, refreshToken, COOKIE_CONFIG.refreshToken.options)

    return response

  } catch (error) {
    console.error('Apple OAuth callback error:', error)

    return NextResponse.redirect(
      new URL('/sign-in?error=oauth_callback_failed', req.url)
    )
  }
}
