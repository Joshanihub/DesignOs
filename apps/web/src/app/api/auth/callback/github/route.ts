import { NextRequest, NextResponse } from 'next/server'
import crypto from 'crypto'
// Supabase server import removed - using database directly
import { cookies } from 'next/headers'
import { createClient } from '@/utils/supabase/server'
import { exchangeCodeForToken, getUserInfo, normalizeUserData, verifyOAuthState } from '@/lib/auth/oauth-utils'
import { generateAccessToken, generateRefreshToken, hashToken, generateDeviceFingerprint } from '@/lib/auth/auth-utils'
import { COOKIE_CONFIG } from '@/lib/auth/auth-utils'

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const code = searchParams.get('code')
    const state = searchParams.get('state')
    const error = searchParams.get('error')

    // Handle OAuth errors
    if (error) {
      console.error('GitHub OAuth error:', error)
      return NextResponse.redirect(
        new URL(`/sign-in?error=${encodeURIComponent('GitHub authentication failed')}`, req.url)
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
    const [statePart, _provider, codeVerifier] = storedState?.split('|') || []

    // Verify state to prevent CSRF
    if (!storedState || !verifyOAuthState(state.split('|')[0], statePart)) {
      return NextResponse.redirect(
        new URL('/sign-in?error=invalid_oauth_state', req.url)
      )
    }

    // Exchange code for tokens
    const tokenData = await exchangeCodeForToken('github', code, codeVerifier)

    // Get user information
    const userData = await getUserInfo('github', tokenData.access_token)

    if (!userData) {
      return NextResponse.redirect(
        new URL('/sign-in?error=failed_to_get_user_info', req.url)
      )
    }

    // Normalize user data
    const normalizedUser = normalizeUserData('github', userData)

    // Initialize Supabase client
    const cookieStore = await cookies()
    const supabase = createClient(cookieStore)

    // Find or create user
    const { data: existingUser } = await supabase
      .from('users')
      .select('*')
      .eq('email', normalizedUser.email.toLowerCase())
      .single()

    let user
    if (!existingUser) {
      // Create new user
      const { data: newUser, error: createError } = await supabase
        .from('users')
        .insert({
          id: crypto.randomUUID(), // Primary key
          uuid: crypto.randomUUID(),
          email: normalizedUser.email.toLowerCase(),
          name: normalizedUser.name || normalizedUser.email.split('@')[0],
          authprovider: 'github',
          emailverified: true, // GitHub verifies email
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
    } else if (existingUser.authprovider !== 'github') {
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
      .eq('provider', 'github')
      .single()

    if (!existingSocialAccount) {
      // Link social account
      const { error: socialError } = await supabase
        .from('social_accounts')
        .insert({
          user_id: user.id,
          provider: 'github',
          provider_user_id: normalizedUser.providerId,
          provideremail: normalizedUser.provideremail,
          providerdata: normalizedUser.providerdata
        })

      if (socialError) {
        console.error('Error creating social account:', socialError)
      }
    }

    // Generate JWT tokens
    const accessToken = await generateAccessToken(user.uuid, user.email)
    const refreshToken = await generateRefreshToken(user.uuid)

    // Create session record
    const deviceFingerprint = await generateDeviceFingerprint(req.headers.get('user-agent') || '', 'unknown')
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days for social login

    const { error: sessionError } = await supabase
      .from('user_sessions')
      .insert({
        user_id: user.uuid,
        token_hash: await hashToken(accessToken),
        refresh_token_hash: await hashToken(refreshToken),
        device_fingerprint: deviceFingerprint,
        ip_address: req.headers.get('x-forwarded-for') || 'unknown',
        user_agent: req.headers.get('user-agent') || '',
        expires_at: expiresAt.toISOString()
      })

    if (sessionError) {
      console.error('Error creating session:', sessionError)
    }

    // Check if user needs onboarding and redirect appropriately
    const redirectUrl = user.hascompletedonboarding ? '/dashboard' : '/onboarding'
    console.log('=== GitHub OAuth Redirect Logic ===')
    console.log('User hasCompletedOnboarding:', user.hascompletedonboarding)
    console.log('Redirecting to:', redirectUrl)

    // Clear OAuth cookies
    const response = NextResponse.redirect(
      new URL(redirectUrl, req.url)
    )

    response.cookies.delete('oauth_state')

    // Set auth cookies
    response.cookies.set(COOKIE_CONFIG.accessToken.name, accessToken, COOKIE_CONFIG.accessToken.options)
    response.cookies.set(COOKIE_CONFIG.refreshToken.name, refreshToken, COOKIE_CONFIG.refreshToken.options)

    return response

  } catch (error) {
    console.error('GitHub OAuth callback error:', error)

    return NextResponse.redirect(
      new URL('/sign-in?error=oauth_callback_failed', req.url)
    )
  }
}
