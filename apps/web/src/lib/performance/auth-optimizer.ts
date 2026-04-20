'use client'

import { useState, useEffect, useCallback } from 'react'
import { apiCache } from './api-cache'
import { requestDeduplicator } from './request-deduplicator'

interface AuthSession {
  accessToken: string
  refreshToken: string
  expiresAt: number
  user: any
}

interface AuthConfig {
  refreshThreshold: number // Refresh token this many ms before expiry
  maxRetries: number
  retryDelay: number
}

class AuthOptimizer {
  private session: AuthSession | null = null
  private refreshPromise: Promise<string> | null = null
  private config: AuthConfig = {
    refreshThreshold: 300000, // 5 minutes before expiry
    maxRetries: 3,
    retryDelay: 1000,
  }

  constructor() {
    this.loadSessionFromStorage()
    this.setupPeriodicRefresh()
  }

  private loadSessionFromStorage(): void {
    // Only access localStorage in browser environment
    if (typeof window === 'undefined') return
    
    try {
      const stored = localStorage.getItem('authSession')
      if (stored) {
        const session = JSON.parse(stored) as AuthSession
        if (session.expiresAt > Date.now()) {
          this.session = session
        } else {
          this.clearSession()
        }
      }
    } catch (error) {
      console.warn('Failed to load session from storage:', error)
      this.clearSession()
    }
  }

  private saveSessionToStorage(): void {
    // Only access localStorage in browser environment
    if (typeof window === 'undefined') return
    
    if (this.session) {
      localStorage.setItem('authSession', JSON.stringify(this.session))
    } else {
      localStorage.removeItem('authSession')
    }
  }

  private clearSession(): void {
    this.session = null
    // Only access localStorage in browser environment
    if (typeof window === 'undefined') return
    
    localStorage.removeItem('authSession')
    localStorage.removeItem('accessToken')
    localStorage.removeItem('refreshToken')
  }

  private setupPeriodicRefresh(): void {
    // Only set up intervals in browser environment
    if (typeof window === 'undefined') return
    
    // Check token refresh every minute
    setInterval(() => {
      if (this.session && this.shouldRefreshToken()) {
        this.refreshToken()
      }
    }, 60000)

    // Check token expiry every 10 seconds
    setInterval(() => {
      if (this.session && this.isTokenExpired()) {
        this.clearSession()
        window.location.href = '/sign-in'
      }
    }, 10000)
  }

  private shouldRefreshToken(): boolean {
    if (!this.session) return false
    return Date.now() >= (this.session.expiresAt - this.config.refreshThreshold)
  }

  private isTokenExpired(): boolean {
    if (!this.session) return true
    return Date.now() >= this.session.expiresAt
  }

  async getAccessToken(): Promise<string> {
    if (!this.session) {
      throw new Error('No active session')
    }

    if (this.shouldRefreshToken()) {
      return this.refreshToken()
    }

    return this.session.accessToken
  }

  private async refreshToken(): Promise<string> {
    // If refresh is already in progress, return the existing promise
    if (this.refreshPromise) {
      return this.refreshPromise
    }

    this.refreshPromise = this.performTokenRefresh()
    
    try {
      const newToken = await this.refreshPromise
      return newToken
    } finally {
      this.refreshPromise = null
    }
  }

  private async performTokenRefresh(): Promise<string> {
    if (!this.session?.refreshToken) {
      throw new Error('No refresh token available')
    }

    try {
      const response = await requestDeduplicator.execute(
        '/api/auth/refresh',
        async () => {
          const res = await fetch('/api/auth/refresh', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              refreshToken: this.session!.refreshToken,
            }),
          })

          if (!res.ok) {
            throw new Error(`Token refresh failed: ${res.status}`)
          }

          return res.json()
        },
        {
          method: 'POST',
          body: JSON.stringify({
            refreshToken: this.session!.refreshToken,
          }),
        }
      )

      // Update session with new tokens
      this.session = {
        accessToken: response.accessToken,
        refreshToken: response.refreshToken || this.session.refreshToken,
        expiresAt: Date.now() + (response.expiresIn || 3600) * 1000,
        user: response.user || this.session.user,
      }

      this.saveSessionToStorage()

      // Invalidate cached auth data
      apiCache.invalidate('/api/auth/me')

      return this.session.accessToken
    } catch (error) {
      console.error('Token refresh failed:', error)
      this.clearSession()
      throw error
    }
  }

  setSession(session: AuthSession): void {
    this.session = session
    this.saveSessionToStorage()
    
    // Prefetch user data after setting session
    setTimeout(() => {
      apiCache.get('/api/auth/me')
    }, 100)
  }

  getSession(): AuthSession | null {
    return this.session
  }

  isAuthenticated(): boolean {
    return this.session !== null && !this.isTokenExpired()
  }

  async signOut(): Promise<void> {
    try {
      if (this.session) {
        // Call signout API
        await fetch('/api/auth/signout', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${this.session.accessToken}`,
          },
        })
      }
    } catch (error) {
      console.warn('Signout API call failed:', error)
    } finally {
      this.clearSession()
      apiCache.clear()
      requestDeduplicator.cancelAll()
      // Only redirect in browser environment
      if (typeof window !== 'undefined') {
        window.location.href = '/sign-in'
      }
    }
  }

  // Optimized auth check with caching
  async checkAuth(): Promise<{ authenticated: boolean; user: any }> {
    if (!this.isAuthenticated()) {
      return { authenticated: false, user: null }
    }

    try {
      // Use cached user data if available
      const user = await apiCache.get('/api/auth/me', undefined, {
        ttl: 30000, // 30 seconds
        revalidateOnFocus: true,
      })

      return { authenticated: true, user }
    } catch (error) {
      console.warn('Auth check failed:', error)
      return { authenticated: false, user: null }
    }
  }

  // Preload critical data after authentication
  async preloadAuthData(): Promise<void> {
    if (!this.isAuthenticated()) return

    const criticalEndpoints = [
      '/api/auth/me',
      '/api/projects',
      '/api/folders',
      '/api/notifications?filter=unread',
    ]

    // Preload in parallel
    await Promise.allSettled(
      criticalEndpoints.map(endpoint => 
        apiCache.get(endpoint).catch(() => null)
      )
    )
  }

  // Get auth statistics
  getStats() {
    return {
      hasSession: !!this.session,
      sessionExpiresAt: this.session?.expiresAt,
      isRefreshing: !!this.refreshPromise,
      shouldRefresh: this.shouldRefreshToken(),
      isExpired: this.isTokenExpired(),
    }
  }
}

// Global auth optimizer instance
export const authOptimizer = new AuthOptimizer()

// Hook for React components
export function useAuthOptimizer() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const checkAuthStatus = async () => {
      setLoading(true)
      
      try {
        const authStatus = await authOptimizer.checkAuth()
        setIsAuthenticated(authStatus.authenticated)
        setUser(authStatus.user)
        
        if (authStatus.authenticated) {
          await authOptimizer.preloadAuthData()
        }
      } catch (error) {
        console.error('Auth check failed:', error)
        setIsAuthenticated(false)
        setUser(null)
      } finally {
        setLoading(false)
      }
    }

    checkAuthStatus()

    // Set up periodic auth checks
    const interval = setInterval(checkAuthStatus, 30000) // 30 seconds

    return () => clearInterval(interval)
  }, [])

  const signIn = async (credentials: any) => {
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(credentials),
      })

      if (!response.ok) {
        throw new Error(`Login failed: ${response.status}`)
      }

      const authData = await response.json()
      
      authOptimizer.setSession({
        accessToken: authData.accessToken,
        refreshToken: authData.refreshToken,
        expiresAt: Date.now() + authData.expiresIn * 1000,
        user: authData.user,
      })

      setIsAuthenticated(true)
      setUser(authData.user)
    } catch (error) {
      throw error
    }
  }

  const signOut = async () => {
    await authOptimizer.signOut()
    setIsAuthenticated(false)
    setUser(null)
  }

  return {
    isAuthenticated,
    user,
    loading,
    signIn,
    signOut,
    getAccessToken: () => authOptimizer.getAccessToken(),
    getStats: () => authOptimizer.getStats(),
  }
}

// Enhanced fetch with automatic token management
export async function authenticatedFetch(
  url: string,
  options?: RequestInit
): Promise<Response> {
  const token = await authOptimizer.getAccessToken()
  
  return fetch(url, {
    ...options,
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  })
}

// Hook for authenticated API calls
export function useAuthenticatedAPI() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  const call = useCallback(async <T>(
    url: string,
    options?: RequestInit
  ): Promise<T> => {
    setLoading(true)
    setError(null)

    try {
      const response = await authenticatedFetch(url, options)
      
      if (!response.ok) {
        throw new Error(`API call failed: ${response.status}`)
      }

      return await response.json()
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error')
      setError(error)
      throw error
    } finally {
      setLoading(false)
    }
  }, [])

  return {
    call,
    loading,
    error,
  }
}
