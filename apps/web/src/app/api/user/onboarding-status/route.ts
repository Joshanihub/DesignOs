import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { getUserByClerkId, createUserProfile } from '@/lib/supabase-client'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const { userId } = await auth()
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Check if Supabase is configured
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
    
    if (!supabaseUrl || !supabaseServiceKey || supabaseUrl === 'undefined' || supabaseServiceKey === 'undefined') {
      console.warn('Supabase not configured, using Clerk metadata only')
      
      // Fallback to Clerk metadata only
      try {
        const { clerkClient } = await import('@clerk/nextjs/server')
        const client = await clerkClient()
        const clerkUser = await client.users.getUser(userId)
        const hasCompletedOnboarding = clerkUser.publicMetadata?.onboardingCompleted === true
        const userName = clerkUser.firstName && clerkUser.lastName 
          ? `${clerkUser.firstName} ${clerkUser.lastName}` 
          : clerkUser.username || null
        
        return NextResponse.json({
          hasCompletedOnboarding,
          userId,
          userName,
          fallback: 'clerk_metadata_only'
        })
      } catch (clerkError) {
        console.error('Clerk metadata fallback failed:', clerkError)
        return NextResponse.json({
          hasCompletedOnboarding: false,
          userId,
          userName: null,
          fallback: 'failed'
        })
      }
    }

    // Initialize onboarding status
    let hasCompletedOnboarding = false
    let userName: string | null = null
    let fallbackUsed = false

    // Helper function to check Clerk metadata
    const checkClerkMetadata = async (): Promise<{ completed: boolean; name: string | null }> => {
      try {
        const { clerkClient } = await import('@clerk/nextjs/server')
        const client = await clerkClient()
        const clerkUser = await client.users.getUser(userId)
        const completed = clerkUser.publicMetadata?.onboardingCompleted === true
        const name = clerkUser.firstName && clerkUser.lastName 
          ? `${clerkUser.firstName} ${clerkUser.lastName}` 
          : clerkUser.username || null
        
        return { completed, name }
      } catch (error) {
        console.error('Clerk metadata check failed:', error)
        throw error
      }
    }

    // Try to get user from Supabase first
    try {
      const user = await getUserByClerkId(userId)

      if (!user) {
        // User exists in Clerk but not in Supabase yet
        // Check Clerk metadata as fallback
        const clerkData = await checkClerkMetadata()
        hasCompletedOnboarding = clerkData.completed
        userName = clerkData.name
        fallbackUsed = true
        
        // Optionally create user profile in Supabase
        try {
          const { clerkClient } = await import('@clerk/nextjs/server')
          const client = await clerkClient()
          const clerkUser = await client.users.getUser(userId)
          await createUserProfile(userId, clerkUser.emailAddresses[0]?.emailAddress || '', clerkData.name || undefined)
        } catch (createError) {
          console.error('Failed to create user profile:', createError)
        }
        
        return NextResponse.json({
          hasCompletedOnboarding,
          userId,
          userName,
          newUser: true,
          fallback: 'clerk_metadata'
        })
      }

      // User found in Supabase, check onboarding status
      hasCompletedOnboarding = user.onboarding_completed || false
      userName = user.name
      
    } catch (supabaseError) {
      console.error('Supabase connection error:', supabaseError)
      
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
        // If both Supabase and Clerk fail, assume onboarding not completed
        return NextResponse.json({
          hasCompletedOnboarding: false,
          userId,
          userName: null,
          databaseError: true,
          fallback: 'failed'
        })
      }
    }

    return NextResponse.json({
      hasCompletedOnboarding,
      userId,
      userName,
      fallback: fallbackUsed ? 'clerk_metadata' : 'supabase'
    })
    
  } catch (error) {
    console.error('Error checking onboarding status:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
