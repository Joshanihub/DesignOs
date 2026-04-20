import { NextRequest, NextResponse } from 'next/server'
import { validateAccessToken } from '@/lib/auth/auth-utils'
import { COOKIE_CONFIG } from '@/lib/auth/auth-utils'

async function handleLogout(req: NextRequest) {
  try {
    // Get token from cookie
    const token = req.cookies.get(COOKIE_CONFIG.accessToken.name)?.value

    if (token) {
      try {
        // Validate token (this will throw if invalid)
        await validateAccessToken(token)
        // Token is valid, we don't need to do anything else since JWTs are stateless
      } catch (error) {
        // Token is invalid, but we still want to clear cookies
        // No need to log, just clear cookies
      }
    }

    // Clear cookies and redirect to sign-out page
    const response = NextResponse.redirect(new URL('/sign-out', req.url))
    
    response.cookies.delete(COOKIE_CONFIG.accessToken.name)
    response.cookies.delete(COOKIE_CONFIG.refreshToken.name)

    return response

  } catch (error) {
    // Still clear cookies even if there's an error
    const response = NextResponse.redirect(new URL('/sign-out', req.url))

    response.cookies.delete(COOKIE_CONFIG.accessToken.name)
    response.cookies.delete(COOKIE_CONFIG.refreshToken.name)

    return response
  }
}

export async function POST(req: NextRequest) {
  return handleLogout(req)
}

export async function GET(req: NextRequest) {
  return handleLogout(req)
}
