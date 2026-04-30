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
  authProvider: 'local' | 'google' | 'Code2' | 'apple'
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
    aiGenerationsLimit?: number | string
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
  const lastFetchedAt = useRef<number>(0)
  const REFETCH_COOLDOWN_MS = 45 * 60 * 1000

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

  const checkAuth = useCallback(async (force = false) => {
    if (isFetchingRef.current) return
    const now = Date.now()
    if (!force && authState.isSignedIn && lastFetchedAt.current > 0 && now - lastFetchedAt.current < REFETCH_COOLDOWN_MS) return

    isFetchingRef.current = true
    setAuthState(prev => ({ ...prev, isLoading: true }))

    // 30s timeout — long enough to survive a slow Supabase cold start
    const loadingTimeout = setTimeout(() => {
      if (isFetchingRef.current) {
        console.warn('Auth check timed out — keeping existing session state')
        // Do NOT sign out on timeout — keep whatever state we had
        setAuthState(prev => ({ ...prev, isLoading: false }))
        isFetchingRef.current = false
      }
    }, 30000)

    try {
      let response = await fetch('/api/auth/me', {
        credentials: 'include',
        cache: 'default',
        headers: { 'Content-Type': 'application/json' },
      })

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

      clearTimeout(loadingTimeout)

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

      // A definitive non-ok response (not a network error) → user is not logged in
      setAuthState({ user: null, isSignedIn: false, isLoading: false, error: null, authMethod: null })

    } catch (error) {
      clearTimeout(loadingTimeout)
      const isNetworkError = error instanceof TypeError && (
        error.message.includes('fetch failed') ||
        error.message.includes('ENOTFOUND') ||
        error.message.includes('network') ||
        error.message.includes('Failed to fetch')
      )

      if (isNetworkError) {
        // Network blip — keep existing session, retry silently in 5s
        console.warn('[Auth] Network error during auth check — retrying in 5s, keeping session')
        setAuthState(prev => ({ ...prev, isLoading: false }))
        setTimeout(() => {
          isFetchingRef.current = false
          checkAuth(true)
        }, 5000)
        return
      }

      // Unexpected non-network error
      console.error('[Auth] Auth check failed:', error)
      setAuthState({ user: null, isSignedIn: false, isLoading: false, error: null, authMethod: null })
    }

    isFetchingRef.current = false
    lastFetchedAt.current = 0
  }, [authState.isSignedIn, REFETCH_COOLDOWN_MS])


  // ── Initial load ────────────────────────────────────────────────────────────
  useEffect(() => {
    checkAuth(true)
  }, [checkAuth])

  useEffect(() => {
    const timer = setInterval(() => { if (authState.isSignedIn) checkAuth(true) }, REFETCH_COOLDOWN_MS)
    return () => clearInterval(timer)
  }, [authState.isSignedIn, checkAuth, REFETCH_COOLDOWN_MS])

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && Date.now() - lastFetchedAt.current > 10 * 60 * 1000) checkAuth(true)
    }
    document.addEventListener('visibilitychange', handleVisibilityChange)
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange)
  }, [checkAuth])

  const signOut = async () => {
    try {
      lastFetchedAt.current = 0
      isFetchingRef.current = false
      setAuthState({ user: null, isSignedIn: false, isLoading: false, error: null, authMethod: null })
      fetch('/api/auth/logout', { method: 'POST', credentials: 'include' }).catch(console.error)
      if (typeof window !== 'undefined') router.push('/')
    } catch (err) {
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

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within <AuthProvider>')
  return ctx
}
