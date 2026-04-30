import { NextRequest, NextResponse } from 'next/server'
import { validateAccessToken } from '@/lib/auth/auth-utils'

export async function GET(request: NextRequest) {
  try {
    // Get token from Authorization header or cookie
    const authHeader = request.headers.get('authorization')
    const token = authHeader?.replace('Bearer ', '') || 
                  request.cookies.get('auth-token')?.value

    console.log('Test auth - Token found:', !!token)
    console.log('Test auth - Auth header:', authHeader)
    console.log('Test auth - Cookies:', request.cookies.getAll())

    if (!token) {
      return NextResponse.json({ 
        error: 'No authentication token provided',
        cookies: request.cookies.getAll(),
        headers: Object.fromEntries(request.headers.entries())
      }, { status: 401 })
    }

    // Validate token
    const decoded = await validateAccessToken(token)
    console.log('Test auth - Token decoded:', decoded)

    return NextResponse.json({ 
      message: 'Authentication successful',
      user: decoded,
      token: token.substring(0, 20) + '...'
    })

  } catch (error) {
    console.error('Test auth error:', error)
    return NextResponse.json({ 
      error: 'Authentication failed',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 401 })
  }
}
