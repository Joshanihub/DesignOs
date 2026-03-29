import { NextResponse } from 'next/server'
import { db } from '@designos/db'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    if (process.env.NODE_ENV === 'production' || process.env.ENABLE_DEBUG_ROUTES !== 'true') {
      return NextResponse.json({ error: 'Not found' }, { status: 404 })
    }

    // Create the user manually for testing
    const clerkId = 'user_3BPGPrQfZaiqvxY5ibV1sfPWkId'
    
    // Check if user already exists
    const existingUser = await db.user.findUnique({
      where: { clerkId }
    })

    if (existingUser) {
      return NextResponse.json({ 
        message: 'User already exists',
        user: existingUser
      })
    }

    // Create user in database
    const newUser = await db.user.create({
      data: {
        clerkId: clerkId,
        email: 'christine.shaw@example.com',
        name: 'Christine Shaw',
        plan: 'FREE',
        aiGenerationsUsed: 0,
        aiGenerationsLimit: 10,
      }
    })

    return NextResponse.json({ 
      message: 'User created successfully',
      user: newUser
    })
  } catch (error) {
    console.error('User creation error:', error)
    return NextResponse.json(
      { error: 'Failed to create user', details: error },
      { status: 500 }
    )
  }
}
