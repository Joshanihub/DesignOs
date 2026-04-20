import { NextRequest, NextResponse } from 'next/server'
import { generateAuthUrl, generateOAuthState, generatePKCE, validateOAuthConfig } from '@/lib/auth/oauth-utils'

export async function GET(req: NextRequest) {
  try {
    // Validate OAuth configuration
    if (!validateOAuthConfig('github')) {
      return NextResponse.json(
        { error: 'GitHub OAuth is not configured' },
        { status: 500 }
      )
    }

    // Generate secure state and PKCE
    const state = await generateOAuthState()
    const { codeVerifier, codeChallenge } = await generatePKCE()
    
    // Combine state with provider info
    const fullState = `${state}|github|${codeVerifier}`

    // Generate authorization URL with PKCE
    // Pass the full state (including provider and code verifier) to GitHub
    const authUrl = generateAuthUrl('github', fullState, codeChallenge)

    // Create response and set cookies
    const response = NextResponse.json({ url: authUrl })
    
    // Store state and code verifier in cookies
    response.cookies.set('oauth_state', fullState, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 600 // 10 minutes
      // NO DOMAIN - let browser handle automatically
    })

    return response

  } catch (error) {
    console.error('GitHub OAuth error:', error)
    return NextResponse.json(
      { error: 'Failed to initiate GitHub OAuth' },
      { status: 500 }
    )
  }
}
