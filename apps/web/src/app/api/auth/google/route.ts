import { NextRequest, NextResponse } from 'next/server'
import { generateAuthUrl, generateOAuthState, generatePKCE, validateOAuthConfig } from '@/lib/auth/oauth-utils'

export async function GET(req: NextRequest) {
  try {
    // Check if Google OAuth is configured
    if (!validateOAuthConfig('google')) {
      return NextResponse.json(
        { error: 'Google OAuth not configured' },
        { status: 500 }
      )
    }

    // Get redirect_url from request
    const { searchParams } = new URL(req.url)
    const redirectUrl = searchParams.get('redirect_url')
    
    // Generate secure state and PKCE
    const state = await generateOAuthState()
    const { codeVerifier, codeChallenge } = await generatePKCE()
    
    // Create state data with redirect info
    const stateData = {
      state,
      redirect_url: redirectUrl || '/dashboard'
    }
    
    // Encode state data and combine with provider info
    const encodedStateData = btoa(JSON.stringify(stateData))
    const fullState = `${encodedStateData}|google|${codeVerifier}`

    // Generate authorization URL with PKCE
    // Pass the full state (including provider and code verifier) to Google
    const authUrl = generateAuthUrl('google', fullState, codeChallenge)

    // Create response and set cookies
    const response = NextResponse.json({ url: authUrl })
    
    // Store state and code verifier in cookies
    response.cookies.set('oauth_state', fullState, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 600, // 10 minutes
      path: '/', // Explicit path for development
      // NO DOMAIN - let browser handle automatically
    })

    return response

  } catch (error) {
    console.error('Google OAuth error:', error)

    return NextResponse.json(
      { error: 'Failed to initiate Google OAuth' },
      { status: 500 }
    )
  }
}
