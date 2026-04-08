import { useSession, useUser } from '@clerk/nextjs'
import { useMemo, useState, useEffect } from 'react'
import { createClerkSupabaseClientClient } from '@/lib/supabase/clerk-supabase'

/**
 * Hook for creating a Supabase client with Clerk authentication
 * This hook should be used in client components
 */
export function useSupabaseClient() {
  const { session } = useSession()
  const { user } = useUser()
  const [client, setClient] = useState<any>(null)

  useEffect(() => {
    const createClient = async () => {
      if (!session || !user) {
        setClient(null)
        return
      }

      try {
        const token = session ? await session.getToken() : null
        const newClient = await createClerkSupabaseClientClient(token)
        setClient(newClient)
      } catch (error) {
        console.error('Failed to create Supabase client:', error)
        setClient(null)
      }
    }

    createClient()
  }, [session, user])

  return client
}

/**
 * Hook for authenticated Supabase operations
 * Returns client and current user information
 */
export function useAuthenticatedSupabase() {
  const supabaseClient = useSupabaseClient()
  const { user } = useUser()
  
  return {
    client: supabaseClient,
    user,
    isAuthenticated: !!user,
    userId: user?.id,
  }
}

/**
 * Hook for managing user profile in Supabase
 * Provides CRUD operations for user profiles
 */
export function useUserProfile() {
  const { client, user, isAuthenticated } = useAuthenticatedSupabase()
  const [profile, setProfile] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Fetch user profile
  const fetchProfile = async () => {
    if (!isAuthenticated || !user || !client) {
      setProfile(null)
      return
    }

    setLoading(true)
    setError(null)

    try {
      const { data, error } = await client
        .from('profiles')
        .select('*')
        .eq('clerk_id', user.id)
        .single()

      if (error) {
        // If profile doesn't exist, create it
        if (error.code === 'PGRST116') {
          const profileData = {
            clerk_id: user.id,
            email: user.emailAddresses?.[0]?.emailAddress || '',
            name: user.firstName && user.lastName 
              ? `${user.firstName} ${user.lastName}` 
              : user.firstName || user.username || 'User',
            avatar_url: user.imageUrl,
            plan: 'FREE',
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          }

          const { data: newProfile, error: insertError } = await client
            .from('profiles')
            .insert(profileData)
            .select()
            .single()

          if (insertError) {
            throw insertError
          }

          setProfile(newProfile)
        } else {
          throw error
        }
      } else {
        setProfile(data)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch profile')
    } finally {
      setLoading(false)
    }
  }

  // Update user profile
  const updateProfile = async (updates: Record<string, any>) => {
    if (!isAuthenticated || !user || !client) {
      throw new Error('User not authenticated')
    }

    setLoading(true)
    setError(null)

    try {
      const { data, error } = await client
        .from('profiles')
        .update({
          ...updates,
          updated_at: new Date().toISOString(),
        })
        .eq('clerk_id', user.id)
        .select()
        .single()

      if (error) {
        throw error
      }

      setProfile(data)
      return data
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update profile')
      throw err
    } finally {
      setLoading(false)
    }
  }

  // Auto-fetch profile when user changes
  useEffect(() => {
    fetchProfile()
  }, [user, isAuthenticated])

  return {
    profile,
    loading,
    error,
    refetch: fetchProfile,
    updateProfile,
  }
}
