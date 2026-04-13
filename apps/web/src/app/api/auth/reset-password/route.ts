import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { db } from '@designos/db'
import { hashPassword, isValidPasswordResetToken, checkAuthRateLimit, getClientIP } from '@/lib/auth/auth-utils'
import { sendPasswordResetConfirmationEmail } from '@/lib/email/email-service'

const resetPasswordSchema = z.object({
  token: z.string().min(1, 'Reset token is required'),
  password: z.string().min(8, 'Password must be at least 8 characters long')
})

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const clientIP = getClientIP(req)

    // Rate limiting
    const rateLimitResult = checkAuthRateLimit(`reset-password:${clientIP}`, 5, 15 * 60 * 1000) // 5 attempts per 15 minutes
    if (!rateLimitResult.allowed) {
      return NextResponse.json(
        { error: 'Too many password reset attempts. Please try again later.' },
        { status: 429 }
      )
    }

    // Validate input
    const validatedData = resetPasswordSchema.parse(body)

    // Find user by reset token
    const user = await db?.user.findUnique({
      where: { passwordResetToken: validatedData.token },
      select: {
        uuid: true,
        email: true,
        name: true,
        passwordResetExpires: true,
        authProvider: true
      }
    })

    if (!user) {
      return NextResponse.json(
        { error: 'Invalid or expired reset token' },
        { status: 400 }
      )
    }

    // Check if token is still valid
    if (!user.passwordResetExpires || !isValidPasswordResetToken(validatedData.token, user.passwordResetExpires)) {
      return NextResponse.json(
        { error: 'Invalid or expired reset token' },
        { status: 400 }
      )
    }

    // Check if user uses local authentication
    if (user.authProvider !== 'local') {
      return NextResponse.json(
        { error: 'This account uses social login. Please sign in with your social provider.' },
        { status: 400 }
      )
    }

    // Hash new password
    const newPasswordHash = await hashPassword(validatedData.password)

    // Update user password and clear reset token
    await db?.user.update({
      where: { uuid: user.uuid },
      data: {
        passwordHash: newPasswordHash,
        passwordResetToken: null,
        passwordResetExpires: null,
        loginAttempts: 0,
        lockedUntil: null
      }
    })

    // Send password reset confirmation email
    try {
      await sendPasswordResetConfirmationEmail(user.email)
    } catch (emailError) {
      console.error('Failed to send password reset confirmation email:', emailError)
      // Don't fail the request if email fails
    }

    return NextResponse.json({
      message: 'Password has been reset successfully. You can now sign in with your new password.',
      success: true
    })

  } catch (error) {
    console.error('Reset password error:', error)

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
