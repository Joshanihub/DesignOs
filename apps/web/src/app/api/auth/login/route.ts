import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { db } from '@designos/db'
import { verifyPassword, isValidEmail, checkAuthRateLimit, getClientIP, generateAccessToken, generateRefreshToken, hashToken, generateDeviceFingerprint } from '@/lib/auth/auth-utils'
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

    // Find user by email
    const user = await db?.user.findUnique({
      where: { email: validatedData.email.toLowerCase() },
      select: {
        uuid: true,
        email: true,
        name: true,
        passwordHash: true,
        authProvider: true,
        emailVerified: true,
        plan: true,
        loginAttempts: true,
        lockedUntil: true
      }
    })

    if (!user) {
      return NextResponse.json(
        { error: 'Invalid email or password' },
        { status: 401 }
      )
    }

    // Check if user is locked due to too many failed attempts
    if (user.lockedUntil && user.lockedUntil > new Date()) {
      return NextResponse.json(
        { error: 'Account temporarily locked due to too many failed attempts. Please try again later.' },
        { status: 423 }
      )
    }

    // Check if user uses local authentication
    if (user.authProvider !== 'local' || !user.passwordHash) {
      return NextResponse.json(
        { error: 'This account uses social login. Please sign in with your social provider.' },
        { status: 400 }
      )
    }

    // Verify password
    const isPasswordValid = await verifyPassword(validatedData.password, user.passwordHash)

    if (!isPasswordValid) {
      // Increment login attempts
      await db?.user.update({
        where: { uuid: user.uuid },
        data: {
          loginAttempts: user.loginAttempts + 1,
          lockedUntil: user.loginAttempts + 1 >= 5 ? new Date(Date.now() + 15 * 60 * 1000) : user.lockedUntil
        }
      })

      return NextResponse.json(
        { error: 'Invalid email or password' },
        { status: 401 }
      )
    }

    // Reset login attempts on successful login
    await db?.user.update({
      where: { uuid: user.uuid },
      data: {
        loginAttempts: 0,
        lockedUntil: null,
        lastLoginAt: new Date()
      }
    })

    // Generate JWT tokens
    const accessToken = await generateAccessToken(user.uuid, user.email)
    const refreshToken = await generateRefreshToken(user.uuid)

    // Create session record
    const deviceFingerprint = await generateDeviceFingerprint(req.headers.get('user-agent') || '', clientIP)
    const expiresAt = new Date(Date.now() + (validatedData.rememberMe ? 7 * 24 * 60 * 60 * 1000 : 15 * 60 * 1000)) // 7 days or 15 minutes

    await db?.userSession.create({
      data: {
        userId: user.uuid,
        tokenHash: await hashToken(accessToken),
        refreshTokenHash: await hashToken(refreshToken),
        deviceFingerprint,
        ipAddress: clientIP,
        userAgent: req.headers.get('user-agent') || '',
        expiresAt
      }
    })

    // Set secure HTTP-only cookies
    const response = NextResponse.json({
      user: {
        id: user.uuid,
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
        { error: 'Invalid input data', details: error.errors },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
