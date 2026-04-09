import { auth, currentUser } from '@clerk/nextjs/server'
import { cookies } from 'next/headers'
import { type NextRequest } from 'next/server'
import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'

// Supabase configuration
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

// Helper function to check if Supabase is configured
function isSupabaseConfigured(): boolean {
  return !!(supabaseUrl && supabaseAnonKey && supabaseServiceRoleKey &&
    supabaseUrl !== 'https://your-project.supabase.co' &&
    supabaseAnonKey !== 'your-anon-key' &&
    supabaseServiceRoleKey !== 'your-service-role-key')
}

/**
 * Creates a Supabase client for server components with Clerk authentication
 * Uses the modern third-party auth integration approach
 */
export async function createClerkSupabaseClientServer(request?: NextRequest) {
  // Check if Supabase is configured
  if (!isSupabaseConfigured()) {
    console.warn('Supabase not configured, skipping client creation')
    const { userId } = await auth()
    const user = await currentUser()
    return { client: null, userId, user }
  }

  // Get current user from Clerk
  const { userId } = await auth()
  const user = await currentUser()
  
  // Create Supabase client with Clerk's JWT
  const supabase = createClient(supabaseUrl!, supabaseAnonKey!, {
    global: {
      headers: {
        Authorization: `Bearer ${await getSupabaseToken(userId)}`,
        'x-clerk-user-id': userId || '',
        'x-clerk-email': user?.emailAddresses?.[0]?.emailAddress || '',
      }
    }
  })

  return { client: supabase, userId, user }
}

/**
 * Creates a Supabase client using Next.js server components pattern
 */
export async function createSupabaseServerClient() {
  // Check if Supabase is configured
  if (!isSupabaseConfigured()) {
    console.warn('Supabase not configured, skipping client creation')
    return null
  }

  const authData = await auth()
  const user = await currentUser()
  const cookieStore = await cookies()
  
  // Create Supabase client with Clerk JWT token
  const supabase = createServerClient(
    supabaseUrl!,
    supabaseAnonKey!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet: any[]) {
          cookiesToSet.forEach(({ name, value, options }: { name: string; value: string; options?: any }) => {
            cookieStore.set(name, value, options)
          })
        },
      },
      global: {
        headers: {
          // Pass Clerk user information to Supabase
          'x-clerk-user-id': authData?.userId || '',
          'x-clerk-email': user?.emailAddresses?.[0]?.emailAddress || '',
        },
      },
    }
  )

  return supabase
}

/**
 * Creates a Supabase client for client components with Clerk authentication
 */
export async function createClerkSupabaseClientClient(sessionToken: string | null) {
  // Check if Supabase is configured
  if (!isSupabaseConfigured()) {
    console.warn('Supabase not configured, skipping client creation')
    return null
  }

  const headers: Record<string, string> = {}
  
  if (sessionToken) {
    headers.Authorization = `Bearer ${sessionToken}`
  }

  return createClient(supabaseUrl!, supabaseAnonKey!, {
    global: { headers }
  })
}

/**
 * Creates a Supabase client with service role for admin operations
 */
export async function createSupabaseAdminClient() {
  // Check if Supabase is configured
  if (!isSupabaseConfigured()) {
    console.warn('Supabase not configured, skipping client creation')
    return null
  }

  return createClient(supabaseUrl!, supabaseServiceRoleKey!, {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  })
}

/**
 * Ensures a user profile exists in Supabase after Clerk authentication
 */
export async function ensureUserProfile(clerkUser: any): Promise<void> {
  const supabase = await createSupabaseAdminClient()
  
  if (!supabase) {
    console.warn('Supabase not configured, skipping profile creation')
    return
  }
  
  // Check if profile exists
  const { data: existingProfile } = await supabase
    .from('profiles')
    .select('id')
    .eq('clerk_id', clerkUser.id)
    .single()

  // If profile doesn't exist, create it
  if (!existingProfile) {
    const profileData = {
      clerk_id: clerkUser.id,
      email: clerkUser.emailAddresses?.[0]?.emailAddress || '',
      name: clerkUser.firstName && clerkUser.lastName 
        ? `${clerkUser.firstName} ${clerkUser.lastName}` 
        : clerkUser.firstName || clerkUser.username || 'User',
      avatar_url: clerkUser.imageUrl,
      plan: 'FREE',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }

    await supabase.from('profiles').insert(profileData)
  }
}

/**
 * Gets the current authenticated user's profile from Supabase
 */
export async function getCurrentUserProfile() {
  const authData = await auth()
  const user = await currentUser()
  
  if (!authData?.userId || !user) {
    return null
  }

  const supabase = await createSupabaseServerClient()
  
  if (!supabase) {
    console.warn('Supabase not configured, cannot fetch user profile')
    return null
  }
  
  const { data: profile, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('clerk_id', authData.userId)
    .single()

  if (error) {
    console.error('Error fetching user profile:', error)
    return null
  }

  return profile
}

/**
 * Updates a user profile in Supabase
 */
export async function updateUserProfile(clerkUserId: string, updates: Record<string, any>) {
  const supabase = await createSupabaseAdminClient()
  
  if (!supabase) {
    throw new Error('Supabase not configured, cannot update profile')
  }
  
  const { data, error } = await supabase
    .from('profiles')
    .update({
      ...updates,
      updated_at: new Date().toISOString(),
    })
    .eq('clerk_id', clerkUserId)
    .select()
    .single()

  if (error) {
    throw new Error(`Failed to update profile: ${error.message}`)
  }

  return data
}

/**
 * Deletes a user profile from Supabase (when user is deleted from Clerk)
 */
export async function deleteUserProfile(clerkUserId: string) {
  const supabase = await createSupabaseAdminClient()
  
  if (!supabase) {
    throw new Error('Supabase not configured, cannot delete profile')
  }
  
  // Delete all user-related data first (handle foreign key constraints)
  await supabase.from('projects').delete().eq('clerk_id', clerkUserId)
  await supabase.from('ai_generations').delete().eq('clerk_id', clerkUserId)
  await supabase.from('comments').delete().eq('clerk_id', clerkUserId)
  
  // Finally delete the profile
  const { error } = await supabase
    .from('profiles')
    .delete()
    .eq('clerk_id', clerkUserId)

  if (error) {
    throw new Error(`Failed to delete profile: ${error.message}`)
  }
}

/**
 * Server-side hook for API routes to get authenticated Supabase client
 */
export async function getAuthenticatedSupabaseClient() {
  const authData = await auth()
  
  if (!authData?.userId) {
    throw new Error('Unauthorized: No valid session found')
  }

  const supabase = await createSupabaseAdminClient()
  
  if (!supabase) {
    throw new Error('Supabase not configured, cannot create authenticated client')
  }
  
  // Set auth context for Row Level Security
  await supabase.auth.setSession({
    access_token: 'service_role', // Using service role for server-side
    refresh_token: 'service_role',
  })

  return { supabase, userId: authData.userId }
}

/**
 * Gets Supabase token from Clerk session
 */
async function getSupabaseToken(userId: string | null): Promise<string | null> {
  if (!userId) return null
  
  // For now, use userId as fallback
  // In production, this should be replaced with proper JWT token retrieval
  // TODO: Implement proper Clerk JWT token retrieval for Supabase RLS
  if (process.env.NODE_ENV === 'development') {
    return userId
  }
  
  return null
}

/**
 * Row Level Security helper functions
 */

/**
 * Returns the current user's Clerk ID for RLS policies
 */
export function getCurrentUserIdForRLS() {
  // This will be used in Supabase RLS policies
  return `auth.jwt()->>'sub'`
}

/**
 * Creates a policy that restricts access to the current user's data
 */
export function createUserPolicy(tableName: string, operation: 'select' | 'insert' | 'update' | 'delete') {
  const userIdCheck = `((select auth.jwt()->>'sub') = (user_id)::text)`
  
  return `
    CREATE POLICY "Users can ${operation} their own ${tableName}"
    ON "public"."${tableName}"
    FOR ${operation}
    TO authenticated
    USING (${operation === 'select' || operation === 'update' ? userIdCheck : 'true'})
    WITH CHECK (${operation === 'insert' || operation === 'update' ? userIdCheck : 'true'});
  `
}

/**
 * Generates SQL for enabling RLS on a table
 */
export function enableRLSOnTable(tableName: string) {
  return `
    ALTER TABLE "public"."${tableName}" ENABLE ROW LEVEL SECURITY;
  `
}

/**
 * Generates SQL for adding user_id column to existing tables
 */
export function addUserIdColumn(tableName: string) {
  return `
    ALTER TABLE "public"."${tableName}" 
    ADD COLUMN IF NOT EXISTS user_id TEXT NOT NULL DEFAULT auth.jwt()->>'sub';
    
    CREATE INDEX IF NOT EXISTS idx_${tableName}_user_id ON "public"."${tableName}"(user_id);
  `
}

/**
 * Complete RLS setup for a table
 */
export function setupRLSForTable(tableName: string) {
  return `
    -- Add user_id column if it doesn't exist
    ${addUserIdColumn(tableName)}
    
    -- Enable RLS
    ${enableRLSOnTable(tableName)}
    
    -- Create policies
    ${createUserPolicy(tableName, 'select')}
    ${createUserPolicy(tableName, 'insert')}
    ${createUserPolicy(tableName, 'update')}
    ${createUserPolicy(tableName, 'delete')}
  `
}
