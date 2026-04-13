import { NextRequest, NextResponse } from 'next/server'
import { db } from '@designos/db'
import { exchangeCodeForToken, normalizeUserData, verifyOAuthState } from '@/lib/auth/oauth-utils'
import { generateAccessToken, generateRefreshToken, hashToken, generateDeviceFingerprint } from '@/lib/auth/auth-utils'
import { COOKIE_CONFIG } from '@/lib/auth/auth-utils'

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData()
    const code = formData.get('code') as string
    const state = formData.get('state') as string
    const error = formData.get('error') as string
    const user = formData.get('user') as string // Apple sends user info in form post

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
    if (user) {
      try {
        userInfo = JSON.parse(user)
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

    // Find or create user
    let dbUser = await db?.user.findUnique({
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

    if (!dbUser) {
      // Create new user
      dbUser = await db?.user.create({
        data: {
          email: normalizedUser.email.toLowerCase(),
          name: normalizedUser.name || normalizedUser.email.split('@')[0],
          authProvider: 'apple',
          emailVerified: true, // Apple verifies email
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
    } else if (dbUser.authProvider !== 'apple') {
      // User exists with different auth provider
      return NextResponse.redirect(
        new URL('/sign-in?error=account_exists_with_different_provider', req.url)
      )
    }

    // Check if social account already exists
    const existingSocialAccount = await db?.socialAccount.findUnique({
      where: {
        provider_providerUserId: {
          provider: 'apple',
          providerUserId: normalizedUser.providerId
        }
      }
    })

    if (!existingSocialAccount) {
      // Link social account
      await db?.socialAccount.create({
        data: {
          userId: dbUser!.uuid,
          provider: 'apple',
          providerUserId: normalizedUser.providerId,
          providerEmail: normalizedUser.provideremail,
          providerData: normalizedUser.providerdata
        }
      })
    }

    // Generate JWT tokens
    const accessToken = await generateAccessToken(dbUser.uuid, dbUser.email)
    const refreshToken = await generateRefreshToken(dbUser.uuid)

    // Create session record
    const deviceFingerprint = await generateDeviceFingerprint(req.headers.get('user-agent') || '', 'unknown')
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days for social login

    await db?.userSession.create({
      data: {
        userId: dbUser.uuid,
        tokenHash: await hashToken(accessToken),
        refreshTokenHash: await hashToken(refreshToken),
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
