import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createAdminClient } from '@/utils/supabase/server'
import { generatePasswordResetToken, generatePasswordResetExpires, isValidEmail, checkAuthRateLimit, getClientIP, hashToken } from '@/lib/auth/auth-utils'
import { sendPasswordResetEmail } from '@/lib/email/email-service'

const forgotPasswordSchema = z.object({
  email: z.string().email('Invalid email address')
})

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const clientIP = getClientIP(req)

    // Rate limiting
    const rateLimitResult = checkAuthRateLimit(`forgot-password:${clientIP}`, 3, 15 * 60 * 1000) // 3 attempts per 15 minutes
    if (!rateLimitResult.allowed) {
      return NextResponse.json(
        { error: 'Too many password reset attempts. Please try again later.' },
        { status: 429 }
      )
    }

    // Validate input
    const validatedData = forgotPasswordSchema.parse(body)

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

    // Always return success to prevent email enumeration attacks
    if (!user || user.authProvider !== 'local' || !user.passwordHash) {
      return NextResponse.json({
        message: 'If an account with that email exists, a password reset link has been sent.',
        success: true
      })
    }

    // Generate reset token and expiration
    const resetToken = await generatePasswordResetToken()
    const resetExpires = generatePasswordResetExpires()

    // Create password reset token
    const { error: tokenError } = await supabase
      .from('password_reset_tokens')
      .insert({
        user_id: user.id,
        token_hash: await hashToken(resetToken),
        expires_at: resetExpires
      })

    if (tokenError) {
      console.error('Error creating password reset token:', tokenError)
      // Continue anyway to prevent email enumeration
    }

    // Send password reset email
    try {
      await sendPasswordResetEmail(user.email, resetToken)
    } catch (emailError) {
      console.error('Failed to send password reset email:', emailError)
      // Don't expose email errors to the user
      // Still return success to prevent email enumeration
    }

    return NextResponse.json({
      message: 'If an account with that email exists, a password reset link has been sent.',
      success: true
    })

  } catch (error) {
    console.error('Forgot password error:', error)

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
