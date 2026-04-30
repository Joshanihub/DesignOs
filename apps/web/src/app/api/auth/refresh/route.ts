import { NextRequest, NextResponse } from 'next/server'
import { validateRefreshToken, generateAccessToken } from '@/lib/auth/auth-utils'
import { createAdminClient } from '@/utils/supabase/server'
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
      decoded = await validateRefreshToken(refreshToken)
    } catch (error) {
      // Invalid refresh token - clear it and return error
      const response = NextResponse.json(
        { error: 'Invalid refresh token' },
        { status: 401 }
      )
      response.cookies.delete(COOKIE_CONFIG.refreshToken.name)
      return response
    }

    if (!decoded || !decoded.user_id) {
      // Clear invalid tokens
      const response = NextResponse.json(
        { error: 'Invalid refresh token' },
        { status: 401 }
      )
      response.cookies.delete(COOKIE_CONFIG.accessToken.name)
      response.cookies.delete(COOKIE_CONFIG.refreshToken.name)
      return response
    }

    // Get user from database using admin client
    const supabase = createAdminClient()
    const { data: user, error: userError } = await supabase
      .from('users')
      .select('id, uuid, email, name, plan, emailverified')
      .or(`id.eq.${decoded.user_id},uuid.eq.${decoded.user_id}`)
      .single()

    if (userError || !user) {
      // Clear invalid tokens
      const response = NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
      response.cookies.delete(COOKIE_CONFIG.accessToken.name)
      response.cookies.delete(COOKIE_CONFIG.refreshToken.name)
      return response
    }

    // Generate new access token
    const newAccessToken = await generateAccessToken(user.id, user.email)

    // Set new access token cookie
    const response = NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        plan: user.plan,
        emailverified: user.emailverified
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
