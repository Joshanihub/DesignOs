import { NextRequest, NextResponse } from 'next/server'
import { randomUUID } from 'crypto'
// Supabase server import removed - using database directly
import { cookies } from 'next/headers'
import { createAdminClient } from '@/utils/supabase/server'
import { exchangeCodeForToken, getUserInfo, normalizeUserData, verifyOAuthState, oauthProviders } from '@/lib/auth/oauth-utils'
import { generateAccessToken, generateRefreshToken, hashToken, generateDeviceFingerprint } from '@/lib/auth/auth-utils'
import { COOKIE_CONFIG } from '@/lib/auth/auth-utils'

// Helper function to generate UUID
function generateUUID(): string {
  return randomUUID()
}

export async function GET(req: NextRequest) {
  try {
    // Initialize variables for OAuth flow
    let redirectUrlFromState = null
    
    const { searchParams } = new URL(req.url)
    const code = searchParams.get('code')
    const state = searchParams.get('state')
    const error = searchParams.get('error')

    // Handle OAuth errors
    if (error) {
      console.error('Google OAuth error:', error)
      return NextResponse.redirect(
        new URL(`/sign-in?error=${encodeURIComponent('Google authentication failed')}`, req.url)
      )
    }

    if (!code || !state) {
      return NextResponse.redirect(
        new URL('/sign-in?error=missing_oauth_params', req.url)
      )
    }

    // Get stored state
    const storedState = req.cookies.get('oauth_state')?.value


    // Parse stored state to extract code verifier and redirect info
    const [encodedStateData, _provider, codeVerifier] = storedState?.split('|') || []
    
    let stateData = null
    
    if (encodedStateData) {
      try {
        stateData = JSON.parse(atob(encodedStateData))
        redirectUrlFromState = stateData?.redirect_url
      } catch (e) {
        // Failed to parse state data, using fallback
      }
    }


    // Verify state to prevent CSRF
    // Google returns the full state, so we compare with stored state directly
    const isValidState = storedState ? verifyOAuthState(state, storedState) : false

    if (!storedState || !isValidState) {
      return NextResponse.redirect(
        new URL('/sign-in?error=invalid_oauth_state', req.url)
      )
    }

    // Exchange code for tokens
    const tokenData = await exchangeCodeForToken('google', code, codeVerifier)


    // Get user information
    const userData = await getUserInfo('google', tokenData.access_token)


    if (!userData || !userData.email) {
      return NextResponse.redirect(
        new URL('/sign-in?error=failed_to_get_user_info', req.url)
      )
    }

    // Normalize user data
    const normalizedUser = normalizeUserData('google', userData)

    // Initialize Supabase admin client for consistent access
    const supabase = createAdminClient()

    // Find or create user
    
    const { data: existingUser, error: lookupError } = await supabase
      .from('users')
      .select('*')
      .eq('email', normalizedUser.email.toLowerCase())
      .single()

    if (lookupError) {
      // Database lookup error occurred
    }

    let user
    if (!existingUser) {
      const userUUID = generateUUID()

      // Create new user with proper snake_case field names
      const { data: newUser, error: createError } = await supabase
        .from('users')
        .insert({
          id: generateUUID(), // Primary key
          uuid: userUUID,
          email: normalizedUser.email.toLowerCase(),
          name: normalizedUser.name || normalizedUser.email.split('@')[0],
          plan: 'FREE',
          auth_provider: 'google',
          emailverified: true,
          ai_generations_used: 0,
          ai_generations_limit: 10,
          project_limit: 3,
          hascompletedonboarding: false
        })
        .select()
        .single()

      if (createError) {
        return NextResponse.redirect(
          new URL('/sign-in?error=user_creation_failed', req.url)
        )
      }
      user = newUser
    } else {
      user = existingUser
    }

    // Generate JWT tokens for session management
    const callbackAccessToken = await generateAccessToken(user.id, user.email)
    const callbackRefreshToken = await generateRefreshToken(user.id)

    // Check if user needs onboarding and get redirect URL
    let redirectUrl = user.hascompletedonboarding ? '/dashboard' : '/onboarding'
    
    // Check for redirect_url parameter from sign-in page
    const callbackUrl = new URL(req.url)
    const originalRedirectUrl = callbackUrl.searchParams.get('redirect_url')
    
    // Use redirect URL from parsed state data
    let finalRedirectUrl = redirectUrl
    if (redirectUrlFromState) {
      finalRedirectUrl = redirectUrlFromState
    } else if (originalRedirectUrl) {
      finalRedirectUrl = originalRedirectUrl
    }
    
    // If user hasn't completed onboarding, prioritize onboarding over redirect
    if (!user.hascompletedonboarding) {
      finalRedirectUrl = '/onboarding'
    }

    // Create response and set auth cookies
    const response = NextResponse.redirect(
      new URL(finalRedirectUrl, req.url)
    )

    // Clear OAuth cookies
    response.cookies.delete('oauth_state')
    response.cookies.delete('oauth_code_verifier')

    // Set authentication cookies
    response.cookies.set(COOKIE_CONFIG.accessToken.name, callbackAccessToken, COOKIE_CONFIG.accessToken.options)
    response.cookies.set(COOKIE_CONFIG.refreshToken.name, callbackRefreshToken, COOKIE_CONFIG.refreshToken.options)

    return response

  } catch (error) {
    console.error('Google OAuth callback error:', error)

    return NextResponse.redirect(
      new URL('/sign-in?error=oauth_callback_failed', req.url)
    )
  }
}

// Handle POST requests from OAuth provider (Google sends POST)
export async function POST(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const code = searchParams.get('code')
    const state = searchParams.get('state')
    const error = searchParams.get('error')

    // Handle OAuth errors
    if (error) {
      console.error('Google OAuth error:', error)
      return NextResponse.redirect(
        new URL(`/sign-in?error=${encodeURIComponent('Google authentication failed')}`, req.url)
      )
    }

    if (!code || !state) {
      return NextResponse.redirect(
        new URL('/sign-in?error=missing_oauth_params', req.url)
      )
    }

    // Get stored state
    const storedState = req.cookies.get('oauth_state')?.value

    // Parse stored state to extract code verifier and redirect info
    const [encodedStateData, _provider, codeVerifier] = storedState?.split('|') || []
    
    let redirectUrlFromState = null
    
    if (encodedStateData) {
      try {
        const stateData = JSON.parse(atob(encodedStateData))
        redirectUrlFromState = stateData?.redirect_url
      } catch (e) {
        // Failed to parse state data, using fallback
      }
    }

    // Verify state to prevent CSRF
    const isValidState = storedState ? verifyOAuthState(state, storedState) : false

    if (!storedState || !isValidState) {
      return NextResponse.redirect(
        new URL('/sign-in?error=invalid_state', req.url)
      )
    }

    // Exchange code for tokens
    const tokenData = await exchangeCodeForToken('google', code, codeVerifier || '')
    const postAccessToken = tokenData.access_token

    // Get user info from Google
    const userData = await getUserInfo('google', postAccessToken)

    if (!userData || !userData.email) {
      return NextResponse.redirect(
        new URL('/sign-in?error=failed_to_get_user_info', req.url)
      )
    }

    // Normalize user data
    const normalizedUser = normalizeUserData('google', userData)


    // Initialize Supabase admin client for consistent access
    const supabase = createAdminClient()

    // Check if user already exists
    const { data: existingUser } = await supabase
      .from('users')
      .select('*')
      .eq('email', normalizedUser.email.toLowerCase())
      .single()

    let user
    if (!existingUser) {
      // Creating new user with normalized data

      // Create new user with proper snake_case field names
      const { data: newUser, error: createError } = await supabase
        .from('users')
        .insert({
          id: generateUUID(), // Primary key
          uuid: generateUUID(),
          email: normalizedUser.email.toLowerCase(),
          name: normalizedUser.name || normalizedUser.email.split('@')[0],
          plan: 'FREE',
          auth_provider: 'google',
          emailverified: true,
          ai_generations_used: 0,
          ai_generations_limit: 10,
          project_limit: 3,
          hascompletedonboarding: false
        })
        .select()
        .single()

      if (createError) {
        return NextResponse.redirect(
          new URL('/sign-in?error=user_creation_failed', req.url)
        )
      }
      user = newUser
    } else {
      user = existingUser
    }

    // Generate JWT tokens for session management
    const callbackAccessToken = await generateAccessToken(user.id, user.email)
    const callbackRefreshToken = await generateRefreshToken(user.id)

    // Check if user needs onboarding and get redirect URL
    let redirectUrl = user.hascompletedonboarding ? '/dashboard' : '/onboarding'
    
    // Check for redirect_url parameter from sign-in page
    const callbackUrl = new URL(req.url)
    const originalRedirectUrl = callbackUrl.searchParams.get('redirect_url')
    const stateParam = callbackUrl.searchParams.get('state')
    
    // Use redirect URL from parsed state data
    let finalRedirectUrl = redirectUrl
    if (redirectUrlFromState) {
      finalRedirectUrl = redirectUrlFromState
    } else if (originalRedirectUrl) {
      finalRedirectUrl = originalRedirectUrl
    }
    
    // If user hasn't completed onboarding, prioritize onboarding over redirect
    if (!user.hascompletedonboarding) {
      finalRedirectUrl = '/onboarding'
    }
    

    // Create response and set auth cookies
    const response = NextResponse.redirect(
      new URL(finalRedirectUrl, req.url)
    )

    // Clear OAuth cookies
    response.cookies.delete('oauth_state')
    response.cookies.delete('oauth_code_verifier')

    // Set authentication cookies
    response.cookies.set(COOKIE_CONFIG.accessToken.name, callbackAccessToken, COOKIE_CONFIG.accessToken.options)
    response.cookies.set(COOKIE_CONFIG.refreshToken.name, callbackRefreshToken, COOKIE_CONFIG.refreshToken.options)

    return response

  } catch (error) {
    return NextResponse.redirect(
      new URL('/sign-in?error=oauth_callback_failed', req.url)
    )
  }
}
