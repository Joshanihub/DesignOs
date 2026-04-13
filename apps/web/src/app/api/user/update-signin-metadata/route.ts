import { NextRequest, NextResponse } from 'next/server'
// Using Supabase SSR framework
import { createClient } from '@/utils/supabase/server'
import { cookies } from 'next/headers'

let dbConnectionError: Error | null = null

async function getDatabase() {
  // Skip database initialization during build
  const isBuildTime = process.env.NEXT_PHASE === 'phase-production-build' || process.env.NODE_ENV === 'production' && !process.env.DATABASE_URL
  
  if (isBuildTime) return null
  
  try {
    const cookieStore = await cookies()
    return createClient(cookieStore)
  } catch (error) {
    console.error('Failed to initialize Supabase client:', error)
    dbConnectionError = error as Error
    return null
  }
}

export async function POST(request: NextRequest) {
  try {
    // Get userId from custom JWT middleware
    const userId = request.headers.get('x-user-id')
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { signInCount, lastSignInTime, hasVisitedBefore, hasDeletedAccount, deletedAt } = body

    // Mock account metadata update
    console.log('Would update account metadata for user:', userId)

    // Update or create user in database
    try {
      const database = await getDatabase()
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
      
      const { data: existingUser } = await database
      .from('users')
      .select('*')
      .eq('uuid', userId)
      .single()

      if (existingUser) {
        // Update existing user
        await database
          .from('users')
          .update({
            styleprofile: {
              ...((existingUser.styleprofile as any) || {}),
              signInCount,
              lastSignInTime,
              hasVisitedBefore,
              hasDeletedAccount,
              deletedAt
            }
          })
          .eq('uuid', existingUser.uuid)
      } else {
        // Create new user record - fetch user info from auth provider first
        try {
          // Mock user data
          const authUser = {
            emailAddresses: [{ emailAddress: 'mock@example.com' }],
            firstName: 'Mock',
            lastName: 'User',
            username: 'mockuser'
          }
          
          await database
            .from('users')
            .insert({
              uuid: userId as any,
              email: authUser.emailAddresses[0]?.emailAddress || '',
              name: `${authUser.firstName || ''} ${authUser.lastName || ''}`.trim() || authUser.username || 'User',
              styleprofile: {
                signInCount,
                lastSignInTime,
                hasVisitedBefore,
                hasDeletedAccount,
                deletedAt,
                onboardingCompleted: false
              }
            })
        } catch (authProviderError) {
          console.error('Error fetching user from auth provider:', authProviderError)
          // Fallback: create with minimal data if provider fetch fails
          await database
            .from('users')
            .insert({
              uuid: userId as any,
              email: 'unknown@example.com',
              name: 'Unknown User',
              styleprofile: {
                signInCount,
                lastSignInTime,
                hasVisitedBefore,
                hasDeletedAccount,
                deletedAt,
                onboardingCompleted: false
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
