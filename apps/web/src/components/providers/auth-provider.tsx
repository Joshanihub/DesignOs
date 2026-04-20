'use client'

import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react'
import { useRouter } from 'next/navigation'

// ─── Types ────────────────────────────────────────────────────────────────────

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

interface AuthContextValue extends AuthState {
  checkAuth: () => Promise<void>
  refreshAuth: () => Promise<void>
  refreshUser: () => Promise<void>
  signOut: () => Promise<void>
  isLocalUser: boolean
  isOAuthUser: boolean
  hasProfile: boolean
  needsOnboarding: boolean | undefined
}

// ─── Context ──────────────────────────────────────────────────────────────────

const AuthContext = createContext<AuthContextValue | null>(null)

// ─── Helper: normalise DB snake_case → camelCase ──────────────────────────────

function normaliseUser(raw: any): User {
  return {
    ...raw,
    authProvider: raw.authProvider || raw.authprovider || 'local',
    hasCompletedOnboarding: raw.hasCompletedOnboarding ?? raw.hascompletedonboarding ?? false,
    emailVerified: raw.emailVerified ?? raw.emailverified ?? false,
    aiGenerationsUsed: raw.aiGenerationsUsed ?? raw.aigenerationsused,
    aiGenerationsLimit: raw.aiGenerationsLimit ?? raw.aigenerationslimit,
    lastLoginAt: raw.lastLoginAt ?? raw.lastloginat,
    createdAt: raw.createdAt ?? raw.createdat,
  }
}

// ─── Provider ─────────────────────────────────────────────────────────────────

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    isSignedIn: false,
    isLoading: true,
    error: null,
    authMethod: null,
  })

  const router = useRouter()
  const isFetchingRef = useRef(false)
  // Track when we last successfully fetched auth so we can skip redundant checks
  const lastFetchedAt = useRef<number>(0)
  // Minimum ms between full re-fetches (45 min). Background refresh timer handles rotation.
  const REFETCH_COOLDOWN_MS = 45 * 60 * 1000

  // ── Silent token refresh ────────────────────────────────────────────────────
  const refreshToken = async (): Promise<boolean> => {
    try {
      const res = await fetch('/api/auth/refresh', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
      })
      return res.ok
    } catch {
      return false
    }
  }

  // ── Core auth check (hits /api/auth/me, runs ONCE then served from context) ─
  const checkAuth = useCallback(async (force = false) => {
    // Prevent concurrent fetches
    if (isFetchingRef.current) return

    // Skip if we already have a valid session and it's not forced and within cooldown
    const now = Date.now()
    if (
      !force &&
      authState.isSignedIn &&
      lastFetchedAt.current > 0 &&
      now - lastFetchedAt.current < REFETCH_COOLDOWN_MS
    ) {
      return
    }

    isFetchingRef.current = true
    setAuthState(prev => ({ ...prev, isLoading: true }))

    try {
      let response = await fetch('/api/auth/me', {
        credentials: 'include',
        // Allow short-lived browser cache to de-duplicate concurrent in-flight requests
        cache: 'default',
        headers: { 'Content-Type': 'application/json' },
      })

      // Access token expired → try silent refresh then retry
      if (response.status === 401) {
        const refreshed = await refreshToken()
        if (refreshed) {
          response = await fetch('/api/auth/me', {
            credentials: 'include',
            cache: 'no-store',
            headers: { 'Content-Type': 'application/json' },
          })
        }
      }

      if (response.ok) {
        const data = await response.json()
        if (data.user) {
          const user = normaliseUser(data.user)
          lastFetchedAt.current = Date.now()
          setAuthState({
            user,
            isSignedIn: true,
            isLoading: false,
            error: null,
            authMethod: user.authProvider === 'local' ? 'local' : 'oauth',
          })
          isFetchingRef.current = false
          return
        }
      }
    } catch {
      // Network error — leave existing state intact if we were already signed in
    }

    // Not authenticated
    setAuthState({
      user: null,
      isSignedIn: false,
      isLoading: false,
      error: null,
      authMethod: null,
    })
    isFetchingRef.current = false
    lastFetchedAt.current = 0
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // ── Initial load ────────────────────────────────────────────────────────────
  useEffect(() => {
    checkAuth(true)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // ── Background token refresh (every 45 min) ─────────────────────────────────
  useEffect(() => {
    const timer = setInterval(() => {
      if (authState.isSignedIn) {
        checkAuth(true)
      }
    }, REFETCH_COOLDOWN_MS)
    return () => clearInterval(timer)
  }, [authState.isSignedIn]) // eslint-disable-line react-hooks/exhaustive-deps

  // ── Re-validate when user comes back to the tab ─────────────────────────────
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        // Only re-check if we've been away for more than 10 minutes
        const tenMin = 10 * 60 * 1000
        if (Date.now() - lastFetchedAt.current > tenMin) {
          checkAuth(true)
        }
      }
    }
    document.addEventListener('visibilitychange', handleVisibilityChange)
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // ── Sign out ────────────────────────────────────────────────────────────────
  const signOut = async () => {
    try {
      // Clear local state before network request for immediate feedback
      lastFetchedAt.current = 0
      isFetchingRef.current = false
      
      setAuthState({
        user: null,
        isSignedIn: false,
        isLoading: false,
        error: null,
        authMethod: null,
      })

      // Attempt network logout but don't wait for it to finish if it's slow
      fetch('/api/auth/logout', { method: 'POST', credentials: 'include' }).catch(console.error)
      
      // Force navigation to home/signin
      if (typeof window !== 'undefined') {
        router.push('/')
      }
    } catch (err) {
      console.error('[AuthProvider] Sign out error:', err)
      // Fallback redirect
      window.location.href = '/'
    }
  }

  const value: AuthContextValue = {
    ...authState,
    checkAuth: () => checkAuth(true),
    refreshAuth: () => checkAuth(true),
    refreshUser: () => checkAuth(true),
    signOut,
    isLocalUser: authState.authMethod === 'local',
    isOAuthUser: authState.authMethod === 'oauth',
    hasProfile: !!authState.user?.name,
    needsOnboarding: authState.user ? !authState.user.hasCompletedOnboarding : undefined,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// ─── Consumer hook (used internally by useUnifiedAuth) ────────────────────────

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used within <AuthProvider>')
  }
  return ctx
}
