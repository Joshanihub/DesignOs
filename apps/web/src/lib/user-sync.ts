import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { PrismaClient } from '@prisma/client'

// Database connection - skip during build
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

// Skip database initialization during build
const isBuildTime = process.env.NEXT_PHASE === 'phase-production-build' || process.env.NODE_ENV === 'production' && !process.env.DATABASE_URL

export const db = isBuildTime ? null as any : (globalForPrisma.prisma ?? new PrismaClient())
if (process.env.NODE_ENV !== 'production' && !isBuildTime) globalForPrisma.prisma = db

/**
 * Ensures user exists in database and syncs with Clerk data
 * Call this at the beginning of any API that requires user data
 */
export async function ensureUserInDatabase(userId: string) {
  try {
    // Get user from Clerk
    const { clerkClient } = await import('@clerk/nextjs/server')
    const client = await clerkClient()
    const clerkUser = await client.users.getUser(userId)

    if (!clerkUser) {
      throw new Error('User not found in Clerk')
    }

    // Check if user exists in our database
    let dbUser = await db.user.findUnique({
      where: { clerkId: userId }
    })

    if (!dbUser) {
      // Create new user in database
      dbUser = await db.user.create({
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

      console.log(`✅ Auto-synced new user: ${dbUser.email}`)
    } else {
      // Optionally update user data if it's stale (check last update time)
      const lastUpdate = dbUser.updatedAt
      const now = new Date()
      const hoursSinceUpdate = (now.getTime() - lastUpdate.getTime()) / (1000 * 60 * 60)
      
      if (hoursSinceUpdate > 24) { // Update if older than 24 hours
        dbUser = await db.user.update({
          where: { clerkId: userId },
          data: {
            email: clerkUser.emailAddresses[0]?.emailAddress || dbUser.email,
            name: `${clerkUser.firstName || ''} ${clerkUser.lastName || ''}`.trim() || dbUser.name,
            avatar: clerkUser.imageUrl || dbUser.avatar,
            updatedAt: new Date(),
          }
        })
        console.log(`✅ Updated stale user: ${dbUser.email}`)
      }
    }

    return dbUser
  } catch (error) {
    console.error('User sync error:', error)
    throw new Error('Failed to synchronize user with database')
  }
}
