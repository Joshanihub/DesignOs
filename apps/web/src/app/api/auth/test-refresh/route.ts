import { NextRequest, NextResponse } from 'next/server'
import { validateAccessToken } from '@/lib/auth/auth-utils'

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

    // Validate token and check expiry
    const decoded = await validateAccessToken(token)
    
    const now = Math.floor(Date.now() / 1000)
    const timeUntilExpiry = decoded.exp - now
    
    return NextResponse.json({
      valid: true,
      token: decoded,
      timeUntilExpiry: timeUntilExpiry,
      expiresAt: new Date(decoded.exp * 1000).toISOString(),
      isExpired: timeUntilExpiry <= 0,
      message: timeUntilExpiry <= 0 ? 'Token has expired' : `Token expires in ${timeUntilExpiry} seconds`
    })

  } catch (error) {
    return NextResponse.json(
      { 
        error: 'Invalid token',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 401 }
    )
  }
}
