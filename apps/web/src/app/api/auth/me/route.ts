import { NextRequest, NextResponse } from 'next/server'
import { validateAccessToken } from '@/lib/auth/auth-utils'
import { db } from '@designos/db'

export async function GET(req: NextRequest) {
  try {
    // Get token from Authorization header or cookie
    const authHeader = req.headers.get('authorization')
    const token = authHeader?.replace('Bearer ', '') || 
                  req.cookies.get('auth-token')?.value

    if (!token) {
      return NextResponse.json(
        { error: 'No authentication token provided' },
        { status: 401 }
      )
    }

    // Validate token
    const decoded = validateAccessToken(token)

    // Get user from database
    const user = await db?.user.findUnique({
      where: { uuid: decoded.userId },
      select: {
        uuid: true,
        email: true,
        name: true,
        avatar: true,
        plan: true,
        emailVerified: true,
        authProvider: true,
        createdAt: true,
        lastLoginAt: true,
        aiGenerationsUsed: true,
        aiGenerationsLimit: true,
        socialAccounts: {
          select: {
            provider: true,
            providerUserId: true,
            createdAt: true
          }
        }
      }
    })

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    // Get active sessions count
    const activeSessions = await db?.userSession.count({
      where: {
        userId: user.uuid,
        expiresAt: {
          gt: new Date()
        }
      }
    })

    return NextResponse.json({
      user: {
        id: user.uuid,
        email: user.email,
        name: user.name,
        avatar: user.avatar,
        plan: user.plan,
        emailVerified: user.emailVerified,
        authProvider: user.authProvider,
        createdAt: user.createdAt,
        lastLoginAt: user.lastLoginAt,
        aiGenerationsUsed: user.aiGenerationsUsed,
        aiGenerationsLimit: user.aiGenerationsLimit,
        socialAccounts: user.socialAccounts,
        activeSessions: activeSessions || 0
      }
    })

  } catch (error) {
    console.error('Get current user error:', error)

    if (error instanceof Error && error.message === 'Invalid access token') {
      return NextResponse.json(
        { error: 'Invalid authentication token' },
        { status: 401 }
      )
    }

    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
