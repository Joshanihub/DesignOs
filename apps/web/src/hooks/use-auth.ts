'use client'

import { useState, useEffect, useCallback } from 'react'

interface User {
  id: string
  email: string
  name: string
  avatar?: string
  plan: string
  emailVerified: boolean
  authProvider: string
  socialAccounts?: Array<{
    provider: string
    providerUserId: string
    createdAt: string
  }>
  activeSessions?: number
}

interface UseAuthReturn {
  user: User | null
  isSignedIn: boolean
  isLoading: boolean
  error: string | null
  refreshUser: () => Promise<void>
  signOut: () => Promise<void>
}

export function useAuth(): UseAuthReturn {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchUser = useCallback(async () => {
    try {
      setIsLoading(true)
      setError(null)

      const response = await fetch('/api/auth/me')
      
      if (response.status === 401) {
        // User not authenticated
        setUser(null)
        return
      }

      if (!response.ok) {
        throw new Error('Failed to fetch user data')
      }

      const data = await response.json()
      setUser(data.user)
    } catch (err) {
      console.error('Error fetching user:', err)
      setError(err instanceof Error ? err.message : 'Failed to fetch user')
      setUser(null)
    } finally {
      setIsLoading(false)
    }
  }, [])

  const signOut = useCallback(async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' })
      setUser(null)
      setError(null)
      // Redirect to sign-in page
      window.location.href = '/sign-in'
    } catch (err) {
      console.error('Error signing out:', err)
      setError(err instanceof Error ? err.message : 'Failed to sign out')
    }
  }, [])

  useEffect(() => {
    fetchUser()
  }, [fetchUser])

  return {
    user,
    isSignedIn: !!user,
    isLoading,
    error,
    refreshUser: fetchUser,
    signOut
  }
}
