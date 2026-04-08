import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { PrismaClient } from '@prisma/client'

// Database connection - skip during build
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

// Skip database initialization during build
const isBuildTime = process.env.NEXT_PHASE === 'phase-production-build' || process.env.NODE_ENV === 'production' && !process.env.DATABASE_URL

const db = isBuildTime ? null as any : (globalForPrisma.prisma ?? new PrismaClient())
if (process.env.NODE_ENV !== 'production' && !isBuildTime) globalForPrisma.prisma = db

export async function POST(request: NextRequest) {
  try {
    const { userId } = await auth()
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Get user from Clerk
    const { clerkClient } = await import('@clerk/nextjs/server')
    const client = await clerkClient()
    const clerkUser = await client.users.getUser(userId)

    if (!clerkUser) {
      return NextResponse.json({ error: 'User not found in Clerk' }, { status: 404 })
    }

    // Check if user exists in our database
    const existingUser = await db.user.findUnique({
      where: { clerkId: userId }
    })

    if (existingUser) {
      // Update user with latest Clerk data
      const updatedUser = await db.user.update({
        where: { clerkId: userId },
        data: {
          email: clerkUser.emailAddresses[0]?.emailAddress || existingUser.email,
          name: `${clerkUser.firstName || ''} ${clerkUser.lastName || ''}`.trim() || existingUser.name,
          avatar: clerkUser.imageUrl || existingUser.avatar,
          updatedAt: new Date(),
        }
      })

      console.log(`✅ Updated existing user: ${updatedUser.email}`)
      
      return NextResponse.json({
        message: 'User synchronized successfully',
        action: 'updated',
        user: {
          id: updatedUser.id,
          clerkId: updatedUser.clerkId,
          email: updatedUser.email,
          name: updatedUser.name,
          plan: updatedUser.plan,
          aiGenerationsUsed: updatedUser.aiGenerationsUsed,
          aiGenerationsLimit: updatedUser.aiGenerationsLimit,
        }
      })
    } else {
      // Create new user in database
      const newUser = await db.user.create({
        data: {
          clerkId: userId,
          email: clerkUser.emailAddresses[0]?.emailAddress || '',
          name: `${clerkUser.firstName || ''} ${clerkUser.lastName || ''}`.trim() || 'User',
          avatar: clerkUser.imageUrl,
          plan: 'FREE',
          aiGenerationsUsed: 0,
          aiGenerationsLimit: 10,
        }
      })

      console.log(`✅ Created new user: ${newUser.email}`)

      return NextResponse.json({
        message: 'User created successfully',
        action: 'created',
        user: {
          id: newUser.id,
          clerkId: newUser.clerkId,
          email: newUser.email,
          name: newUser.name,
          plan: newUser.plan,
          aiGenerationsUsed: newUser.aiGenerationsUsed,
          aiGenerationsLimit: newUser.aiGenerationsLimit,
        }
      })
    }
  } catch (error) {
    console.error('User synchronization error:', error)
    return NextResponse.json(
      { error: 'Failed to synchronize user', details: error },
      { status: 500 }
    )
  }
}
