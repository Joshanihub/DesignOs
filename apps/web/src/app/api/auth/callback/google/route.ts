import { NextRequest, NextResponse } from 'next/server'
import crypto from 'crypto'
// Supabase server import removed - using database directly
import { cookies } from 'next/headers'
import { createAdminClient } from '@/utils/supabase/server'
import { exchangeCodeForToken, getUserInfo, normalizeUserData, verifyOAuthState, oauthProviders } from '@/lib/auth/oauth-utils'
import { generateAccessToken, generateRefreshToken, hashToken, generateDeviceFingerprint } from '@/lib/auth/auth-utils'
import { COOKIE_CONFIG } from '@/lib/auth/auth-utils'

// Helper function to generate UUID
function generateUUID(): string {
  return crypto.randomUUID()
}

export async function GET(req: NextRequest) {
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

    console.log('=== COOKIE DEBUG ===')
    console.log('All cookies received:')
    req.cookies.getAll().forEach(cookie => {
      console.log(`- ${cookie.name}: ${cookie.value?.substring(0, 20)}...`)
    })
    console.log('OAuth state cookie specifically:', req.cookies.get('oauth_state'))
    console.log('OAuth state cookie value:', req.cookies.get('oauth_state')?.value)
    console.log('Stored state from cookie:', storedState)
    console.log('Received state from URL:', state)
    console.log('Cookie count:', req.cookies.getAll().length)
    console.log('Request URL:', req.url)
    console.log('Request headers:', Object.fromEntries(req.headers.entries()))

    // Parse stored state to extract code verifier
    const [statePart, _provider, codeVerifier] = storedState?.split('|') || []

    console.log('Parsed state parts:')
    console.log('- statePart:', statePart)
    console.log('- provider:', _provider)
    console.log('- codeVerifier:', codeVerifier)

    // Verify state to prevent CSRF
    // Google returns the full state, so we compare with stored state directly
    const isValidState = storedState ? verifyOAuthState(state, storedState) : false
    
    console.log('State validation:')
    console.log('- received state:', state)
    console.log('- stored state:', storedState)
    console.log('- is valid:', isValidState)

    if (!storedState || !isValidState) {
      console.error('OAuth state verification failed!')
      console.error('- Missing stored state:', !storedState)
      console.error('- State mismatch:', state !== storedState)
      return NextResponse.redirect(
        new URL('/sign-in?error=invalid_oauth_state', req.url)
      )
    }

    // Exchange code for tokens
    const tokenData = await exchangeCodeForToken('google', code, codeVerifier)

    console.log('=== Token Exchange Debug ===')
    console.log('Token data received:', tokenData)

    // Get user information
    const userData = await getUserInfo('google', tokenData.access_token)

    console.log('=== Google User Data Debug ===')
    console.log('Raw user data from Google:', userData)

    if (!userData || !userData.email) {
      console.error('Failed to get user info or missing email')
      console.error('- userData is null:', !userData)
      console.error('- email is missing:', !userData?.email)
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
      console.error('Database lookup error:', lookupError)
    } else {
      console.log('=== OAuth User Lookup ===')
      console.log('Existing user found:', existingUser)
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
          authprovider: 'google',
          emailverified: true,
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
      console.log('=== OAuth User Creation ===')
      console.log('New user created:', newUser)
      console.log('User UUID for JWT:', userUUID)
      user = newUser
    } else {
      user = existingUser
    }

    // Generate JWT tokens for session management
    const callbackAccessToken = await generateAccessToken(user.uuid, user.email)
    const callbackRefreshToken = await generateRefreshToken(user.uuid)

    // Check if user needs onboarding and redirect appropriately
    const redirectUrl = user.hascompletedonboarding ? '/dashboard' : '/onboarding'
    console.log('=== OAuth Redirect Logic (GET) ===')
    console.log('User hasCompletedOnboarding:', user.hascompletedonboarding)
    console.log('Redirecting to:', redirectUrl)

    // Create response and set auth cookies
    const response = NextResponse.redirect(
      new URL(redirectUrl, req.url)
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

    console.log('=== OAuth POST Callback Debug ===')
    console.log('Received state from URL:', state)
    console.log('Stored state from cookie:', storedState)

    // Verify state to prevent CSRF
    const [statePart, _provider, codeVerifier] = storedState?.split('|') || []
    const isValidState = storedState ? verifyOAuthState(state, storedState) : false

    console.log('State validation:')
    console.log('- received state:', state)
    console.log('- stored state:', storedState)
    console.log('- is valid:', isValidState)

    if (!storedState || !isValidState) {
      console.error('OAuth state verification failed!')
      console.error('- Missing stored state:', !storedState)
      console.error('- State mismatch:', state !== storedState)
      return NextResponse.redirect(
        new URL('/sign-in?error=invalid_state', req.url)
      )
    }

    // Exchange code for tokens
    const { postAccessToken, postRefreshToken } = await exchangeCodeForToken('google', code, codeVerifier || '')

    // Get user info from Google
    const userData = await getUserInfo('google', postAccessToken)

    if (!userData || !userData.email) {
      console.error('Failed to get user info or missing email')
      return NextResponse.redirect(
        new URL('/sign-in?error=failed_to_get_user_info', req.url)
      )
    }

    // Normalize user data
    const normalizedUser = normalizeUserData('google', userData)

    console.log('=== Normalized User Data ===')
    console.log('Normalized user data:', normalizedUser)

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
      console.log('Creating new user with data:', {
        id: generateUUID(),
        uuid: generateUUID(),
        email: normalizedUser.email.toLowerCase(),
        name: normalizedUser.name || normalizedUser.email.split('@')[0],
        plan: 'FREE'
      })

      // Create new user with proper snake_case field names
      const { data: newUser, error: createError } = await supabase
        .from('users')
        .insert({
          id: generateUUID(), // Primary key
          uuid: generateUUID(),
          email: normalizedUser.email.toLowerCase(),
          name: normalizedUser.name || normalizedUser.email.split('@')[0],
          plan: 'FREE',
          authprovider: 'google',
          emailverified: true,
          aigenerationsused: 0,
          aigenerationslimit: 10
        })
        .select()
        .single()

      if (createError) {
        console.error('Error creating new user:', {
          message: createError.message,
          details: createError.details,
          hint: createError.hint,
          code: createError.code
        })
        return NextResponse.redirect(
          new URL('/sign-in?error=user_creation_failed', req.url)
        )
      }
      user = newUser
    } else {
      user = existingUser
    }

    // Generate JWT tokens for session management
    const callbackAccessToken = await generateAccessToken(user.uuid, user.email)
    const callbackRefreshToken = await generateRefreshToken(user.uuid)

    // Check if user needs onboarding and redirect appropriately
    const redirectUrl = user.hascompletedonboarding ? '/dashboard' : '/onboarding'
    console.log('=== OAuth Redirect Logic (POST) ===')
    console.log('User hasCompletedOnboarding:', user.hascompletedonboarding)
    console.log('Redirecting to:', redirectUrl)

    // Create response and set auth cookies
    const response = NextResponse.redirect(
      new URL(redirectUrl, req.url)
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
