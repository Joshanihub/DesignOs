import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { rateLimit, getClientIp, validateInput } from '@/lib/security'
import { ValidationError } from '@/lib/errors'
import { validateAccessToken } from '@/lib/auth/auth-utils'
import { createAdminClient } from '@/utils/supabase/server'
import { cookies } from 'next/headers'

const onboardingSchema = z.object({
  firstName: z.string().min(1).max(50),
  lastName: z.string().min(1).max(50),
  company: z.string().max(100).optional(),
  role: z.enum(['designer', 'developer', 'manager', 'other']),
  experience: z.enum(['beginner', 'intermediate', 'advanced', 'expert']),
})

export async function POST(req: NextRequest) {
  try {
    // Get token from Authorization header or cookie
    const authHeader = req.headers.get('authorization')
    const token = authHeader?.replace('Bearer ', '') || 
                  req.cookies.get('auth-token')?.value

    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Validate token
    const decoded = await validateAccessToken(token)

    // Rate limiting
    const clientIp = getClientIp(req)
    await rateLimit(`onboarding:${decoded.user_id}:${clientIp}`, 'AUTH')

    const body = await req.json()
    
    // Log the received data for debugging
    console.log('Onboarding data received:', body)
    
    const validatedData = validateInput(onboardingSchema, body)
    console.log('Validated data:', validatedData)

    // Create Supabase admin client for consistent access
    const supabase = createAdminClient()

    // Update user with onboarding data
    const { data: updatedUser, error } = await supabase
      .from('users')
      .update({
        name: `${validatedData.firstName} ${validatedData.lastName}`,
        hascompletedonboarding: true
      })
      .eq('uuid', decoded.userId)
      .select()
      .single()

    if (error) {
      console.error('Supabase update error:', error)
      return NextResponse.json(
        { error: 'Failed to update user profile' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      user: updatedUser,
    })
  } catch (error) {
    if (error instanceof ValidationError) {
      return NextResponse.json(
        { error: error.message },
        { status: 400 }
      )
    }

    console.error('Onboarding error:', error)
    return NextResponse.json(
      { error: 'Failed to complete onboarding' },
      { status: 500 }
    )
  }
}
