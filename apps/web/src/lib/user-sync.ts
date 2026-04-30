import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/utils/supabase/server'

/**
 * Ensures user exists in Supabase database
 * Call this at the beginning of any API that requires user data
 */
export async function ensureUserInDatabase(user_id: string, email: string, name?: string) {
  try {
    // Create Supabase client
    const supabase = createAdminClient()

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
