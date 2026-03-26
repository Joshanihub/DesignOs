import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { PrismaClient } from '@prisma/client'
import { z } from 'zod'
import { rateLimit, getClientIp, validateInput } from '@/lib/security'
import { ValidationError } from '@/lib/errors'

const db = new PrismaClient()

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

    // Test database connection
    try {
      await db.$connect()
      console.log('Database connection successful')
    } catch (dbError) {
      console.error('Database connection failed:', dbError)
      return NextResponse.json(
        { error: 'Database connection failed' },
        { status: 500 }
      )
    }

    // Get user from database
    const user = await db.user.findUnique({
      where: { clerkId: userId },
    })

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    // Update user with onboarding data
    const updatedUser = await db.user.update({
      where: { id: user.id },
      data: {
        name: `${validatedData.firstName} ${validatedData.lastName}`,
        styleProfile: {
          company: validatedData.company,
          role: validatedData.role,
          experience: validatedData.experience,
          onboardingCompleted: true,
          onboardingCompletedAt: new Date().toISOString(),
        },
      },
    })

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
  } finally {
    await db.$disconnect()
  }
}
