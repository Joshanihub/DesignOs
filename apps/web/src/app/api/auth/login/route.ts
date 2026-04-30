import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createAdminClient } from '@/utils/supabase/server'
import { TOTP } from 'otplib'

const totp = new TOTP()
import { verifyPassword, isValidEmail, checkAuthRateLimit, getClientIP, generateAccessToken, generateRefreshToken, hashToken, generateDeviceFingerprint, decrypt } from '@/lib/auth/auth-utils'
import { COOKIE_CONFIG } from '@/lib/auth/auth-utils'

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
  rememberMe: z.boolean().optional().default(false)
})

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const clientIP = getClientIP(req)

    // Rate limiting
    const rateLimitResult = checkAuthRateLimit(`login:${clientIP}`, 5, 15 * 60 * 1000) // 5 attempts per 15 minutes
    if (!rateLimitResult.allowed) {
      return NextResponse.json(
        { error: 'Too many login attempts. Please try again later.' },
        { status: 429 }
      )
    }

    // Validate input
    const validatedData = loginSchema.parse(body)

    // Validate email format
    if (!isValidEmail(validatedData.email)) {
      return NextResponse.json(
        { error: 'Invalid email address' },
        { status: 400 }
      )
    }

    // Initialize Supabase admin client
    const supabase = createAdminClient()

    // Find user by email
    const { data: user } = await supabase
      .from('users')
      .select('*')
      .eq('email', validatedData.email.toLowerCase())
      .single()

    if (!user) {
      return NextResponse.json(
        { error: 'Invalid email or password' },
        { status: 401 }
      )
    }

    // Check if user is locked due to too many failed attempts
    if (user.locked_until && user.locked_until > new Date()) {
      return NextResponse.json(
        { error: 'Account temporarily locked due to too many failed attempts. Please try again later.' },
        { status: 423 }
      )
    }

    // Check if user uses local authentication
    if (user.auth_provider !== 'local' || !user.password_hash) {
      return NextResponse.json(
        { error: 'This account uses social login. Please sign in with your social provider.' },
        { status: 400 }
      )
    }

    // Verify password
    const isPasswordValid = await verifyPassword(validatedData.password, user.password_hash)

    if (!isPasswordValid) {
      // Increment login attempts
      await supabase
        .from('users')
        .update({
          login_attempts: user.login_attempts + 1,
          locked_until: user.login_attempts + 1 >= 5 ? new Date(Date.now() + 15 * 60 * 1000) : user.locked_until
        })
        .eq('id', user.id)

      return NextResponse.json(
        { error: 'Invalid email or password' },
        { status: 401 }
      )
    }

    // Reset login attempts on successful login
    await supabase
      .from('users')
      .update({
        login_attempts: 0,
        locked_until: null,
        last_login_at: new Date()
      })
      .eq('id', user.id)

    // Check for 2FA
    const { data: twoFactor } = await supabase
      .from('two_factor_secrets')
      .select('is_enabled, secret')
      .eq('user_id', user.id)
      .single()

    if (twoFactor?.is_enabled) {
      const code = body.code
      if (!code) {
        return NextResponse.json({ 
          require2FA: true, 
          message: 'Two-factor authentication required' 
        }, { status: 200 })
      }

      const secret = await decrypt(twoFactor.secret)
      const result = await totp.verify(String(code), { secret })
      if (!result.valid) {
        return NextResponse.json({ error: 'Invalid 2FA code' }, { status: 401 })
      }
    }

    // Generate JWT tokens
    const accessToken = await generateAccessToken(user.id, user.email)
    const refreshToken = await generateRefreshToken(user.id)

    // Create session record
    const deviceFingerprint = await generateDeviceFingerprint(req.headers.get('user-agent') || '', clientIP)
    const expiresAt = new Date(Date.now() + (validatedData.rememberMe ? 7 * 24 * 60 * 60 * 1000 : 15 * 60 * 1000)) // 7 days or 15 minutes

    await supabase
      .from('user_sessions')
      .insert({
        user_id: user.id,
        token_hash: await hashToken(accessToken),
        refresh_token_hash: await hashToken(refreshToken),
        device_fingerprint: deviceFingerprint,
        ip_address: clientIP,
        user_agent: req.headers.get('user-agent') || '',
        expires_at: expiresAt
      })

    // Log security event
    await supabase.from('audit_logs').insert({
      user_id: user.id,
      action: 'LOGIN_SUCCESS',
      resource_type: 'AUTH',
      ip_address: clientIP,
      details: { method: 'PASSWORD', mfa: !!twoFactor?.is_enabled },
    })

    // Set secure HTTP-only cookies
    const response = NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        plan: user.plan,
        emailVerified: user.emailVerified
      },
      message: 'Login successful'
    })

    // Set access token cookie
    const accessTokenOptions = { ...COOKIE_CONFIG.accessToken.options }
    if (validatedData.rememberMe) {
      accessTokenOptions.maxAge = 7 * 24 * 60 * 60 // 7 days
    }
    response.cookies.set(COOKIE_CONFIG.accessToken.name, accessToken, accessTokenOptions)
    
    // Set refresh token cookie
    const refreshTokenOptions = { ...COOKIE_CONFIG.refreshToken.options }
    if (validatedData.rememberMe) {
      refreshTokenOptions.maxAge = 7 * 24 * 60 * 60 // 7 days
    }
    response.cookies.set(COOKIE_CONFIG.refreshToken.name, refreshToken, refreshTokenOptions)

    return response

  } catch (error) {
    console.error('Login error:', error)

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid input data', details: error.issues },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
