import { NextRequest, NextResponse } from 'next/server'
import { auth, clerkClient } from '@clerk/nextjs/server'
import { PrismaClient } from '@prisma/client'

let db: PrismaClient
let dbConnectionError: Error | null = null

function getDatabase() {
  // Skip database initialization during build
  const isBuildTime = process.env.NEXT_PHASE === 'phase-production-build' || process.env.NODE_ENV === 'production' && !process.env.DATABASE_URL
  
  if (!db && !dbConnectionError && !isBuildTime) {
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

export async function POST(request: NextRequest) {
  try {
    const { userId } = await auth()
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { signInCount, lastSignInTime, hasVisitedBefore, hasDeletedAccount, deletedAt } = body

    // Update user metadata in Clerk
    try {
      const clerkUser = await auth()
      if (clerkUser && clerkUser.userId) {
        // Use Clerk's updateUser method through the client
        // Note: This would require Clerk client initialization in a real implementation
        // For now, we'll skip direct Clerk metadata updates and rely on database
        console.log('Would update Clerk metadata for user:', clerkUser.userId)
      }
    } catch (clerkError) {
      console.error('Error updating Clerk metadata:', clerkError)
      // Continue with database update even if Clerk fails
    }

    // Update or create user in database
    try {
      const database = getDatabase()
      if (!database || dbConnectionError) {
        console.error('Database not available for user update:', dbConnectionError?.message)
        // Return success but note database issue
        return NextResponse.json({ 
          success: true,
          signInCount,
          lastSignInTime,
          hasVisitedBefore,
          databaseError: true,
          error: 'Database connection unavailable - metadata not saved'
        })
      }
      
      const existingUser = await database.user.findUnique({
        where: { clerkId: userId }
      })

      if (existingUser) {
        // Update existing user
        await database.user.update({
          where: { clerkId: userId },
          data: {
            styleProfile: {
              ...((existingUser.styleProfile as any) || {}),
              signInCount,
              lastSignInTime,
              hasVisitedBefore,
              hasDeletedAccount,
              deletedAt
            }
          }
        })
      } else {
        // Create new user record - fetch user info from Clerk first
        try {
          const client = await clerkClient()
          const clerkUser = await client.users.getUser(userId)
          
          await database.user.create({
            data: {
              clerkId: userId,
              email: clerkUser.emailAddresses[0]?.emailAddress || '',
              name: `${clerkUser.firstName || ''} ${clerkUser.lastName || ''}`.trim() || clerkUser.username || 'User',
              styleProfile: {
                signInCount,
                lastSignInTime,
                hasVisitedBefore,
                hasDeletedAccount,
                deletedAt,
                onboardingCompleted: false
              }
            }
          })
        } catch (clerkError) {
          console.error('Error fetching user from Clerk:', clerkError)
          // Fallback: create with minimal data if Clerk fetch fails
          await database.user.create({
            data: {
              clerkId: userId,
              email: 'unknown@example.com',
              name: 'Unknown User',
              styleProfile: {
                signInCount,
                lastSignInTime,
                hasVisitedBefore,
                hasDeletedAccount,
                deletedAt,
                onboardingCompleted: false
              }
            }
          })
        }
      }
    } catch (dbError) {
      console.error('Database error:', dbError)
      dbConnectionError = dbError as Error
      // Don't fail the request if database has issues, but return success with warning
      return NextResponse.json({ 
        success: true,
        signInCount,
        lastSignInTime,
        hasVisitedBefore,
        databaseError: true,
        error: 'Database operation failed - metadata not saved'
      })
    }

    return NextResponse.json({ 
      success: true,
      signInCount,
      lastSignInTime,
      hasVisitedBefore
    })

  } catch (error) {
    console.error('Error updating sign-in metadata:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
