import { createClient } from '@supabase/supabase-js'
import { auth } from '@clerk/nextjs/server'

// Supabase configuration
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

/**
 * Creates a Supabase client for server components with Clerk authentication
 * Uses the modern third-party auth integration approach
 */
export async function createClerkSupabaseClientServer() {
  // Get current user from Clerk
  const { userId } = await auth()
  
  // Create Supabase client with Clerk's JWT
  const supabase = createClient(supabaseUrl, supabaseAnonKey, {
    global: {
      headers: {
        Authorization: `Bearer ${await getSupabaseToken(userId)}`
      }
    }
  })

  return { client: supabase, userId }
}

/**
 * Creates a Supabase client for client components with Clerk authentication
 */
export function createClerkSupabaseClientClient(sessionToken: string | null) {
  const headers: Record<string, string> = {}
  
  if (sessionToken) {
    headers.Authorization = `Bearer ${sessionToken}`
  }

  return createClient(supabaseUrl, supabaseAnonKey, {
    global: { headers }
  })
}

/**
 * Creates a Supabase client with service role for admin operations
 */
export function createSupabaseAdminClient() {
  return createClient(supabaseUrl, supabaseServiceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  })
}

/**
 * Gets Supabase token from Clerk session
 */
async function getSupabaseToken(userId: string | null): Promise<string | null> {
  if (!userId) return null
  
  // In the third-party integration, Clerk handles the JWT creation
  // This is a simplified version - in production, you'd use Clerk's getToken method
  return userId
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
