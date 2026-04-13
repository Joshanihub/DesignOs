import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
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
 * Ensures user exists in Supabase database
 * Call this at the beginning of any API that requires user data
 */
export async function ensureUserInDatabase(user_id: string, email: string, name?: string) {
  try {
    // Create Supabase client
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )

    // Check if user exists in our database
    const { data: existingUser } = await supabase
      .from('users')
      .select('*')
      .eq('uuid', user_id)
      .single()

    if (!existingUser) {
      // Create new user in database with unlimited access
      const { data: newUser, error } = await supabase
        .from('users')
        .insert({
          uuid: user_id,
          email: email,
          name: name || 'User',
          plan: 'UNLIMITED',
          ai_generations_used: 0,
          ai_generations_limit: -1, // -1 indicates unlimited
          auth_provider: 'local',
          email_verified: true,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .select()
        .single()

      if (error) {
        throw error
      }

      console.log(`Created new user: ${newUser.email}`)
      return newUser
    }

    return existingUser
  } catch (error) {
    console.error('Error ensuring user in database:', error)
    throw error
  }
}
