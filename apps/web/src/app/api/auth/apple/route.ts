import { NextRequest, NextResponse } from 'next/server'
import { generateAuthUrl, generateOAuthState, validateOAuthConfig } from '@/lib/auth/oauth-utils'

export async function GET(req: NextRequest) {
  try {
    // Validate OAuth configuration
    if (!validateOAuthConfig('apple')) {
      return NextResponse.json(
        { error: 'Apple Sign In is not configured' },
        { status: 500 }
      )
    }

    // Generate secure state
    const state = await generateOAuthState()
    
    // Combine state with provider info
    const fullState = `${state}|apple`

    // Generate authorization URL
    const authUrl = generateAuthUrl('apple', state)

    // Create response and set cookies
    const response = NextResponse.json({ url: authUrl })
    
    // Store state in cookies
    response.cookies.set('oauth_state', fullState, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 600 // 10 minutes
    })

    return response

  } catch (error) {
    console.error('Apple OAuth error:', error)
    return NextResponse.json(
      { error: 'Failed to initiate Apple Sign In' },
      { status: 500 }
    )
  }
}
