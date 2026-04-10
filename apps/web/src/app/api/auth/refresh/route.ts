import { NextRequest, NextResponse } from 'next/server'
import { db } from '@designos/db'
import { validateRefreshToken, generateAccessToken, hashToken, getClientIP, generateDeviceFingerprint } from '@/lib/auth/auth-utils'
import { COOKIE_CONFIG } from '@/lib/auth/auth-utils'

export async function POST(req: NextRequest) {
  try {
    // Get refresh token from cookie
    const refreshToken = req.cookies.get(COOKIE_CONFIG.refreshToken.name)?.value

    if (!refreshToken) {
      return NextResponse.json(
        { error: 'No refresh token provided' },
        { status: 401 }
      )
    }

    // Validate refresh token
    let decoded
    try {
      decoded = validateRefreshToken(refreshToken)
    } catch (error) {
      // Clear invalid refresh token
      const response = NextResponse.json(
        { error: 'Invalid refresh token' },
        { status: 401 }
      )
      response.cookies.delete(COOKIE_CONFIG.refreshToken.name)
      return response
    }

    // Check if session exists and is valid
    const session = await db?.userSession.findFirst({
      where: {
        userId: decoded.userId,
        refreshTokenHash: hashToken(refreshToken),
        expiresAt: {
          gt: new Date()
        }
      }
    })

    if (!session) {
      // Clear invalid refresh token
      const response = NextResponse.json(
        { error: 'Session expired or invalid' },
        { status: 401 }
      )
      response.cookies.delete(COOKIE_CONFIG.accessToken.name)
      response.cookies.delete(COOKIE_CONFIG.refreshToken.name)
      return response
    }

    // Get user information
    const user = await db?.user.findUnique({
      where: { uuid: decoded.userId },
      select: {
        uuid: true,
        email: true,
        name: true,
        plan: true,
        emailVerified: true
      }
    })

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    // Generate new access token
    const newAccessToken = generateAccessToken(user.uuid, user.email)

    // Update session with new access token hash
    const clientIP = getClientIP(req)
    const deviceFingerprint = generateDeviceFingerprint(req.headers.get('user-agent') || '', clientIP)

    await db?.userSession.update({
      where: { id: session.id },
      data: {
        tokenHash: hashToken(newAccessToken),
        lastUsedAt: new Date(),
        deviceFingerprint,
        ipAddress: clientIP,
        userAgent: req.headers.get('user-agent') || ''
      }
    })

    // Set new access token cookie
    const response = NextResponse.json({
      user: {
        id: user.uuid,
        email: user.email,
        name: user.name,
        plan: user.plan,
        emailVerified: user.emailVerified
      },
      message: 'Token refreshed successfully'
    })

    response.cookies.set(COOKIE_CONFIG.accessToken.name, newAccessToken, COOKIE_CONFIG.accessToken.options)

    return response

  } catch (error) {
    console.error('Token refresh error:', error)

    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
