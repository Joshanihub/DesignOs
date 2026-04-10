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

    // Generate OAuth state and PKCE
    const state = generateOAuthState()
    const { codeVerifier, codeChallenge } = generatePKCE()

    // Store state and code verifier in session/cookies temporarily
    // In production, you'd store these in Redis or your database
    const response = NextResponse.redirect(
      generateAuthUrl('google', state + (codeChallenge ? `|${codeChallenge}` : ''))
    )

    // Store state and code verifier in secure HTTP-only cookies
    response.cookies.set('oauth_state', state, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 10 * 60, // 10 minutes
      path: '/'
    })

    if (codeVerifier) {
      response.cookies.set('oauth_code_verifier', codeVerifier, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 10 * 60, // 10 minutes
        path: '/'
      })
    }

    return response

  } catch (error) {
    console.error('Google OAuth error:', error)

    return NextResponse.json(
      { error: 'Failed to initiate Google OAuth' },
      { status: 500 }
    )
  }
}
