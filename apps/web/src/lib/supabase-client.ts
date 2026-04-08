// Lazy load Supabase client to avoid server-side initialization issues
let supabaseAdminInstance: any = null

export async function getSupabaseAdmin(): Promise<any> {
  if (supabaseAdminInstance) return supabaseAdminInstance
  
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  // Check if Supabase is properly configured
  const isSupabaseConfigured = supabaseUrl && supabaseServiceKey && supabaseAnonKey && 
    supabaseUrl !== 'undefined' && supabaseServiceKey !== 'undefined' && supabaseAnonKey !== 'undefined'

  if (!isSupabaseConfigured) {
    return null
  }

  try {
    // Dynamic import to avoid server-side issues
    const { createClient } = await import('@supabase/supabase-js')
    supabaseAdminInstance = createClient(supabaseUrl!, supabaseServiceKey!, {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    })
    return supabaseAdminInstance
  } catch (error) {
    console.error('Failed to create Supabase admin client:', error)
    return null
  }
}

// Export a function that returns the actual client
export const supabaseAdmin = async () => {
  return await getSupabaseAdmin()
}

// Create authenticated client with Clerk JWT
export async function createSupabaseClient(clerkToken: string) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  
  const isSupabaseConfigured = supabaseUrl && supabaseAnonKey && 
    supabaseUrl !== 'undefined' && supabaseAnonKey !== 'undefined'
  
  if (!isSupabaseConfigured) {
    console.warn('Supabase not configured, returning null client')
    return null
  }
  
  try {
    const { createClient } = await import('@supabase/supabase-js')
    return createClient(supabaseUrl!, supabaseAnonKey!, {
      global: {
        headers: {
          Authorization: `Bearer ${clerkToken}`
        }
      },
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    })
  } catch (error) {
    console.error('Failed to create Supabase client:', error)
    return null
  }
}

export async function getUserByClerkId(clerkId: string) {
  try {
    const client = await getSupabaseAdmin()
    if (!client) {
      console.error('Supabase admin client not available')
      return null
    }
    
    const { data, error } = await client
      .from('profiles')
      .select('*')
      .eq('clerk_id', clerkId)
      .single()
    
    if (error) {
      console.error('Supabase query error:', error)
      return null
    }
    
    return data
  } catch (error) {
    console.error('Supabase client error:', error)
    return null
  }
}

export async function createUserProfile(clerkId: string, email: string, name?: string) {
  try {
    const client = await getSupabaseAdmin()
    if (!client) {
      console.error('Supabase admin client not available')
      return null
    }
    
    const { data, error } = await client
      .from('profiles')
      .insert({
        clerk_id: clerkId,
        email,
        name,
        plan: 'FREE',
        ai_generations_used: 0,
        ai_generations_limit: 10
      })
      .select()
      .single()
    
    if (error) {
      console.error('Supabase insert error:', error)
      return null
    }
    
    return data
  } catch (error) {
    console.error('Supabase client error:', error)
    return null
  }
}
