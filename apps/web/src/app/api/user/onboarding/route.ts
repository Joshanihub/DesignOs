import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { z } from 'zod'
import { rateLimit, getClientIp, validateInput } from '@/lib/security'
import { ValidationError } from '@/lib/errors'
import { supabaseAdmin, getUserByClerkId, getSupabaseAdmin } from '@/lib/supabase-client'

const onboardingSchema = z.object({
  firstName: z.string().min(1).max(50),
  lastName: z.string().min(1).max(50),
  company: z.string().max(100).optional(),
  role: z.enum(['designer', 'developer', 'manager', 'other']),
  experience: z.enum(['beginner', 'intermediate', 'advanced', 'expert']),
})

export async function POST(req: NextRequest) {
  try {
    const { userId } = await auth()
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Rate limiting
    const clientIp = getClientIp(req)
    await rateLimit(`onboarding:${userId}:${clientIp}`, 'AUTH')

    const body = await req.json()
    
    // Log the received data for debugging
    console.log('Onboarding data received:', body)
    
    const validatedData = validateInput(onboardingSchema, body)
    console.log('Validated data:', validatedData)

    // Get user from Supabase
    const user = await getUserByClerkId(userId)

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    // Update user with onboarding data
    const client = await getSupabaseAdmin()
    
    if (!client) {
      return NextResponse.json({ error: 'Database not available' }, { status: 500 })
    }
    
    const { data: updatedUser, error } = await client
      .from('profiles')
      .update({
        name: `${validatedData.firstName} ${validatedData.lastName}`,
        style_profile: {
          company: validatedData.company,
          role: validatedData.role,
          experience: validatedData.experience,
          onboardingCompleted: true,
          onboardingCompletedAt: new Date().toISOString(),
        },
        onboarding_completed: true,
      })
      .match({ clerk_id: userId })
      .select()
      .single()

    if (error) {
      console.error('Supabase update error:', error)
      return NextResponse.json(
        { error: 'Failed to update user profile' },
        { status: 500 }
      )
    }

    // Update Clerk metadata to reflect onboarding completion
    try {
      const { clerkClient } = await import('@clerk/nextjs/server')
      const client = await clerkClient()
      await client.users.updateUser(userId, {
        publicMetadata: {
          onboardingCompleted: true,
          onboardingCompletedAt: new Date().toISOString(),
        }
      })
      console.log('Clerk metadata updated successfully')
    } catch (clerkError) {
      console.error('Error updating Clerk metadata:', clerkError)
      // Continue even if Clerk update fails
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
