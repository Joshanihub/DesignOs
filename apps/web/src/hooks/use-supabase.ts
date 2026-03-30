import { createClient } from '@supabase/supabase-js'
import { useSession, useUser } from '@clerk/nextjs'
import { useMemo, useState, useEffect } from 'react'

/**
 * Hook for creating a Supabase client with Clerk authentication
 * This hook should be used in client components
 */
export function useSupabaseClient() {
  const { session } = useSession()
  const { user } = useUser()
  const [supabaseClient, setSupabaseClient] = useState(() => 
    createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    )
  )

  useEffect(() => {
    const initializeClient = async () => {
      if (session) {
        const token = await session.getToken()
        const client = createClient(
          process.env.NEXT_PUBLIC_SUPABASE_URL!,
          process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
          {
            global: {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            },
          }
        )
        setSupabaseClient(client)
      }
    }

    initializeClient()
  }, [session])

  return { supabaseClient, user }
}

/**
 * Hook for authenticated Supabase operations
 * Returns the client and current user information
 */
export function useAuthenticatedSupabase() {
  const { supabaseClient, user } = useSupabaseClient()
  
  return {
    client: supabaseClient,
    user,
    isAuthenticated: !!user,
    userId: user?.id,
  }
}
