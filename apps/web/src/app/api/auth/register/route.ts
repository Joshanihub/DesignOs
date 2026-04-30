import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createAdminClient } from '@/utils/supabase/server'
import { hashPassword, isValidEmail, validatePasswordStrength, checkAuthRateLimit, getClientIP, generateAccessToken, generateRefreshToken, hashToken, generateDeviceFingerprint } from '@/lib/auth/auth-utils'
import { COOKIE_CONFIG } from '@/lib/auth/auth-utils'

const registerSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters long'),
  name: z.string().min(1, 'Name is required').max(100, 'Name must be less than 100 characters'),
  agreeToTerms: z.boolean().refine(val => val === true, 'You must agree to the terms of service')
})

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const clientIP = getClientIP(req)

    // Rate limiting
    const rateLimitResult = checkAuthRateLimit(`register:${clientIP}`, 3, 15 * 60 * 1000) // 3 attempts per 15 minutes
    if (!rateLimitResult.allowed) {
      return NextResponse.json(
        { error: 'Too many registration attempts. Please try again later.' },
        { status: 429 }
      )
    }

    // Validate input
    const validatedData = registerSchema.parse(body)

    // Validate email format
    if (!isValidEmail(validatedData.email)) {
      return NextResponse.json(
        { error: 'Invalid email address' },
        { status: 400 }
      )
    }

    // Validate password strength
    const passwordValidation = validatePasswordStrength(validatedData.password)
    if (!passwordValidation.isValid) {
      return NextResponse.json(
        { error: 'Password does not meet security requirements', details: passwordValidation.errors },
        { status: 400 }
      )
    }

    // Initialize Supabase admin client
    const supabase = createAdminClient()

    // Check if user already exists
    const { data: existingUser } = await supabase
      .from('users')
      .select('id')
      .eq('email', validatedData.email.toLowerCase())
      .single()

    if (existingUser) {
      return NextResponse.json(
        { error: 'An account with this email already exists' },
        { status: 409 }
      )
    }

    // Hash password
    const passwordHash = await hashPassword(validatedData.password)

    // Create user
    const { data: user, error: createError } = await supabase
      .from('users')
      .insert({
        id: crypto.randomUUID(),
        uuid: crypto.randomUUID(),
        email: validatedData.email.toLowerCase(),
        name: validatedData.name,
        password_hash: passwordHash,
        authprovider: 'local',
        emailverified: false, // Will require email verification
        plan: 'FREE',
        ai_generations_used: 0,
        ai_generations_limit: 10,
        project_limit: 3,
        hascompletedonboarding: false
      })
      .select()
      .single()

    if (createError || !user) {
      console.error('Error creating user:', createError)
      return NextResponse.json(
        { error: 'Failed to create user account' },
        { status: 500 }
      )
    }

    // Generate JWT tokens
    const accessToken = await generateAccessToken(user.id, user.email)
    const refreshToken = await generateRefreshToken(user.id)

    // Create session record
    await supabase
      .from('user_sessions')
      .insert({
        user_id: user.id,
        token_hash: await hashToken(accessToken),
        refresh_token_hash: await hashToken(refreshToken),
        device_fingerprint: await generateDeviceFingerprint(req.headers.get('user-agent') || '', clientIP),
        ip_address: clientIP,
        user_agent: req.headers.get('user-agent') || '',
        expires_at: new Date(Date.now() + 15 * 60 * 1000) // 15 minutes
      })

    // TODO: Send email verification
    // await sendEmailVerification(user.email)

    // Set secure HTTP-only cookies
    const response = NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        plan: user.plan,
        emailVerified: user.emailVerified
      },
      message: 'Account created successfully. Please check your email for verification.'
    })

    // Set access token cookie
    response.cookies.set(COOKIE_CONFIG.accessToken.name, accessToken, COOKIE_CONFIG.accessToken.options)
    
    // Set refresh token cookie
    response.cookies.set(COOKIE_CONFIG.refreshToken.name, refreshToken, COOKIE_CONFIG.refreshToken.options)

    return response

  } catch (error) {
    console.error('Registration error:', error)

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
