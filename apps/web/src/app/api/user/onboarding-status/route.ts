import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { PrismaClient } from '@prisma/client'

let db: PrismaClient
let dbConnectionError: Error | null = null

function getDatabase() {
  if (!db && !dbConnectionError) {
    try {
      db = new PrismaClient()
      // Test the connection
      db.$connect().catch((error) => {
        console.error('Database connection failed:', error)
        dbConnectionError = error
        db = null as any
      })
    } catch (error) {
      console.error('Failed to initialize Prisma client:', error)
      dbConnectionError = error as Error
    }
  }
  return db
}

export async function GET() {
  try {
    const { userId } = await auth()
    
    if (!userId) {
      console.log('Onboarding status check: No userId found')
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    console.log('Checking onboarding status for user:', userId)

    // Initialize onboarding status
    let hasCompletedOnboarding = false
    let userName: string | null = null
    let fallbackUsed = false

    // Helper function to check Clerk metadata
    const checkClerkMetadata = async (): Promise<{ completed: boolean; name: string | null }> => {
      try {
        console.log('Checking Clerk metadata for user:', userId)
        const { clerkClient } = await import('@clerk/nextjs/server')
        const client = await clerkClient()
        const clerkUser = await client.users.getUser(userId)
        const completed = clerkUser.publicMetadata?.onboardingCompleted === true
        const name = clerkUser.firstName && clerkUser.lastName 
          ? `${clerkUser.firstName} ${clerkUser.lastName}` 
          : clerkUser.username || null
        
        console.log('Clerk metadata result:', { completed, name, metadata: clerkUser.publicMetadata })
        return { completed, name }
      } catch (error) {
        console.error('Clerk metadata check failed:', error)
        throw error
      }
    }

    // Try to get user from database first
    try {
      const database = getDatabase()
      if (!database || dbConnectionError) {
        console.error('Database not available:', dbConnectionError?.message)
        throw new Error('Database unavailable')
      }
      
      const user = await database.user.findUnique({
        where: { clerkId: userId },
        select: {
          id: true,
          name: true,
          styleProfile: true,
        }
      })

      if (!user) {
        // User exists in Clerk but not in our database yet
        // Check Clerk metadata as fallback
        const clerkData = await checkClerkMetadata()
        hasCompletedOnboarding = clerkData.completed
        userName = clerkData.name
        fallbackUsed = true
        
        return NextResponse.json({
          hasCompletedOnboarding,
          userId,
          userName,
          newUser: true,
          fallback: 'clerk_metadata'
        })
      }

      // User found in database, check onboarding status
      const styleProfile = user.styleProfile as any
      hasCompletedOnboarding = styleProfile?.onboardingCompleted || false
      userName = user.name
      
    } catch (dbError) {
      console.error('Database connection error:', dbError)
      dbConnectionError = dbError as Error
      
      // Fallback to Clerk metadata
      try {
        const clerkData = await checkClerkMetadata()
        hasCompletedOnboarding = clerkData.completed
        userName = clerkData.name
        fallbackUsed = true
        
        return NextResponse.json({
          hasCompletedOnboarding,
          userId,
          userName,
          databaseError: true,
          fallback: 'clerk_metadata'
        })
      } catch (clerkError) {
        console.error('Clerk metadata fallback failed:', clerkError)
        // If both database and Clerk fail, assume onboarding not completed
        return NextResponse.json({
          hasCompletedOnboarding: false,
          userId,
          userName: null,
          databaseError: true,
          fallback: 'failed'
        })
      }
    }

    console.log('Final onboarding status result:', { hasCompletedOnboarding, userName, fallback: fallbackUsed ? 'clerk_metadata' : 'database' })

    return NextResponse.json({
      hasCompletedOnboarding,
      userId,
      userName,
      fallback: fallbackUsed ? 'clerk_metadata' : 'database'
    })
    
  } catch (error) {
    console.error('Error checking onboarding status:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
