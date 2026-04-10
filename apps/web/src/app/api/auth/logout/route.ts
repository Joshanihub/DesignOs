import { NextRequest, NextResponse } from 'next/server'
import { db } from '@designos/db'
import { validateAccessToken, hashToken } from '@/lib/auth/auth-utils'
import { COOKIE_CONFIG } from '@/lib/auth/auth-utils'

export async function POST(req: NextRequest) {
  try {
    // Get token from cookie
    const token = req.cookies.get(COOKIE_CONFIG.accessToken.name)?.value

    if (token) {
      try {
        // Validate token and get user ID
        const decoded = validateAccessToken(token)
        
        // Remove session from database
        await db?.userSession.deleteMany({
          where: {
            userId: decoded.userId,
            tokenHash: hashToken(token)
          }
        })
      } catch (error) {
        // Token is invalid, but we still want to clear cookies
        console.log('Invalid token during logout:', error)
      }
    }

    // Clear cookies
    const response = NextResponse.json({
      message: 'Logout successful'
    })

    response.cookies.delete(COOKIE_CONFIG.accessToken.name)
    response.cookies.delete(COOKIE_CONFIG.refreshToken.name)

    return response

  } catch (error) {
    console.error('Logout error:', error)

    // Still clear cookies even if there's an error
    const response = NextResponse.json({
      message: 'Logout successful'
    })

    response.cookies.delete(COOKIE_CONFIG.accessToken.name)
    response.cookies.delete(COOKIE_CONFIG.refreshToken.name)

    return response
  }
}
