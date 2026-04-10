import { NextRequest, NextResponse } from 'next/server'
import { db } from '@designos/db'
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

    // Get stored state and code verifier
    const storedState = req.cookies.get('oauth_state')?.value
    const codeVerifier = req.cookies.get('oauth_code_verifier')?.value

    // Verify state to prevent CSRF
    if (!storedState || !verifyOAuthState(state.split('|')[0], storedState)) {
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

    // Find or create user
    let user = await db?.user.findUnique({
      where: { email: normalizedUser.email.toLowerCase() },
      select: {
        uuid: true,
        email: true,
        name: true,
        plan: true,
        emailVerified: true,
        authProvider: true
      }
    })

    if (!user) {
      // Create new user
      user = await db?.user.create({
        data: {
          email: normalizedUser.email.toLowerCase(),
          name: normalizedUser.name || normalizedUser.email.split('@')[0],
          authProvider: 'google',
          emailVerified: true, // Google verifies email
          plan: 'FREE',
          aiGenerationsUsed: 0,
          aiGenerationsLimit: 10
        },
        select: {
          uuid: true,
          email: true,
          name: true,
          plan: true,
          emailVerified: true,
          authProvider: true
        }
      })
    } else if (user.authProvider !== 'google') {
      // User exists with different auth provider
      return NextResponse.redirect(
        new URL('/sign-in?error=account_exists_with_different_provider', req.url)
      )
    }

    // Check if social account already exists
    const existingSocialAccount = await db?.socialAccount.findUnique({
      where: {
        provider_userId: normalizedUser.providerId,
        provider: 'google'
      }
    })

    if (!existingSocialAccount) {
      // Link social account
      await db?.socialAccount.create({
        data: {
          userId: user!.uuid,
          provider: 'google',
          providerUserId: normalizedUser.providerId,
          providerEmail: normalizedUser.providerEmail,
          providerData: normalizedUser.providerData
        }
      })
    }

    // Generate JWT tokens
    const accessToken = generateAccessToken(user.uuid, user.email)
    const refreshToken = generateRefreshToken(user.uuid)

    // Create session record
    const deviceFingerprint = generateDeviceFingerprint(req.headers.get('user-agent') || '', 'unknown')
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days for social login

    await db?.userSession.create({
      data: {
        userId: user.uuid,
        tokenHash: hashToken(accessToken),
        refreshTokenHash: hashToken(refreshToken),
        deviceFingerprint,
        ipAddress: 'unknown',
        userAgent: req.headers.get('user-agent') || '',
        expiresAt
      }
    })

    // Clear OAuth cookies
    const response = NextResponse.redirect(
      new URL('/dashboard', req.url)
    )

    response.cookies.delete('oauth_state')
    response.cookies.delete('oauth_code_verifier')

    // Set auth cookies
    response.cookies.set(COOKIE_CONFIG.accessToken.name, accessToken, COOKIE_CONFIG.accessToken.options)
    response.cookies.set(COOKIE_CONFIG.refreshToken.name, refreshToken, COOKIE_CONFIG.refreshToken.options)

    return response

  } catch (error) {
    console.error('Google OAuth callback error:', error)

    return NextResponse.redirect(
      new URL('/sign-in?error=oauth_callback_failed', req.url)
    )
  }
}
