'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'

interface User {
  id: string
  uuid: string
  email: string
  name: string
  avatar?: string
  plan: string
  emailVerified: boolean
  authProvider: 'local' | 'google' | 'github' | 'apple'
  hasCompletedOnboarding: boolean
  lastLoginAt?: string
  createdAt?: string
  publicMetadata?: {
    emailNotifications?: boolean
    projectUpdates?: boolean
    marketingEmails?: boolean
    darkMode?: boolean
    compactMode?: boolean
    plan?: string
    aiGenerationsUsed?: number
    aiGenerationsLimit?: number
    onboardingCompleted?: boolean
    [key: string]: any
  }
}

interface AuthState {
  user: User | null
  isSignedIn: boolean
  isLoading: boolean
  error: string | null
  authMethod: 'local' | 'oauth' | null
}

export function useUnifiedAuth() {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    isSignedIn: false,
    isLoading: true,
    error: null,
    authMethod: null
  })

  const router = useRouter()

  // Try to refresh token if access token expired
  const refreshToken = async (): Promise<boolean> => {
    try {
      const response = await fetch('/api/auth/refresh', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        }
      })
      
      return response.ok
    } catch (error) {
      return false
    }
  }

  // Unified JWT authentication check with automatic refresh
  const checkAuth = async () => {
    setAuthState(prev => ({ ...prev, isLoading: true }))
    
    try {
      const response = await fetch('/api/auth/me', {
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        }
      })
      
      if (response.ok) {
        const data = await response.json()
        if (data.user) {
          // Normalize user data from snake_case database fields - no hardcoded fallbacks
          const normalizedUser = {
            ...data.user,
            authProvider: data.user.authprovider || 'local',
            hasCompletedOnboarding: data.user.hasCompletedOnboarding,
            emailVerified: data.user.emailverified,
            aiGenerationsUsed: data.user.aigenerationsused,
            aiGenerationsLimit: data.user.aigenerationslimit,
            lastLoginAt: data.user.lastloginat,
            createdAt: data.user.createdat
          }
          
          setAuthState({
            user: normalizedUser,
            isSignedIn: true,
            isLoading: false,
            error: null,
            authMethod: normalizedUser.authProvider === 'local' ? 'local' : 'oauth'
          })
          return
        }
      } else if (response.status === 401) {
        // Access token expired, try refresh
        console.log('Access token expired, attempting refresh...')
        const refreshSuccessful = await refreshToken()
        
        if (refreshSuccessful) {
          // Retry auth check after successful refresh
          const retryResponse = await fetch('/api/auth/me', {
            credentials: 'include',
            headers: {
              'Content-Type': 'application/json',
            }
          })
          
          if (retryResponse.ok) {
            const data = await retryResponse.json()
            if (data.user) {
              // Normalize user data from snake_case database fields - no hardcoded fallbacks
              const normalizedUser = {
                ...data.user,
                authProvider: data.user.authprovider || 'local',
                hasCompletedOnboarding: data.user.hasCompletedOnboarding,
                emailVerified: data.user.emailverified,
                aiGenerationsUsed: data.user.aigenerationsused,
                aiGenerationsLimit: data.user.aigenerationslimit,
                lastLoginAt: data.user.lastloginat,
                createdAt: data.user.createdat
              }
              
              setAuthState({
                user: normalizedUser,
                isSignedIn: true,
                isLoading: false,
                error: null,
                authMethod: normalizedUser.authProvider === 'local' ? 'local' : 'oauth'
              })
              return
            }
          }
        }
      }
    } catch (error) {
      // Authentication check failed
    }
    
    // No authentication found
    setAuthState({
      user: null,
      isSignedIn: false,
      isLoading: false,
      error: null,
      authMethod: null
    })
  }

  useEffect(() => {
    checkAuth()
    
    // Optional: Set up periodic auth check (every 5 minutes) like other apps
    const interval = setInterval(() => {
      // Only check if user is currently authenticated to avoid unnecessary calls
      if (authState.isSignedIn) {
        checkAuth()
      }
    }, 5 * 60 * 1000) // 5 minutes

    return () => clearInterval(interval)
  }, [])

  const signOut = async () => {
    try {
      // Sign out from our auth system
      await fetch('/api/auth/logout', { method: 'POST' })
      
      // Clear local state
      setAuthState({
        user: null,
        isSignedIn: false,
        isLoading: false,
        error: null,
        authMethod: null
      })
      
      // Redirect to sign-in
      router.push('/sign-in')
    } catch (error) {
      // Log sign out error securely in production monitoring
      setAuthState(prev => ({ ...prev, error: 'Failed to sign out' }))
    }
  }

  const refreshUser = async () => {
    await checkAuth()
  }

  return {
    ...authState,
    signOut,
    refreshUser,
    // Convenience methods
    isLocalUser: authState.authMethod === 'local',
    isOAuthUser: authState.authMethod === 'oauth',
    hasProfile: !!authState.user?.name,
    needsOnboarding: authState.user && !authState.user.hasCompletedOnboarding
  }
}
