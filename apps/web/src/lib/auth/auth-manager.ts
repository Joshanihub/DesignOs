/**
 * Permanent Authentication Manager
 * Handles automatic token refresh and session management
 * Prevents expired token issues permanently
 */

interface AuthState {
  user: any | null
  isSignedIn: boolean
  isLoading: boolean
  error: string | null
  lastTokenRefresh: number
}

class AuthManager {
  private static instance: AuthManager
  private state: AuthState
  private refreshTimer: NodeJS.Timeout | null = null
  private readonly TOKEN_REFRESH_INTERVAL = 50 * 60 * 1000 // 50 minutes (tokens expire in 1 hour)
  private readonly TOKEN_EXPIRY_BUFFER = 5 * 60 * 1000 // 5 minutes buffer

  private constructor() {
    this.state = {
      user: null,
      isSignedIn: false,
      isLoading: true,
      error: null,
      lastTokenRefresh: 0
    }
    this.initialize()
  }

  static getInstance(): AuthManager {
    if (!AuthManager.instance) {
      AuthManager.instance = new AuthManager()
    }
    return AuthManager.instance
  }

  private async initialize() {
    // Check authentication status on load
    await this.checkAuthStatus()
    
    // Set up automatic token refresh
    this.setupAutoRefresh()
    
    // Listen for visibility changes to refresh when tab becomes active
    document.addEventListener('visibilitychange', this.handleVisibilityChange.bind(this))
    
    // Listen for storage events (cross-tab sync)
    window.addEventListener('storage', this.handleStorageChange.bind(this))
  }

  private async checkAuthStatus(): Promise<void> {
    try {
      this.state.isLoading = true
      
      const response = await fetch('/api/auth/me', {
        credentials: 'include',
        cache: 'no-store'
      })

      if (response.ok) {
        const data = await response.json()
        this.state.user = data.user
        this.state.isSignedIn = true
        this.state.error = null
        this.state.lastTokenRefresh = Date.now()
        
        console.log('[Auth Manager] Authentication successful:', data.user?.email)
      } else {
        // Try to refresh the token
        const refreshed = await this.refreshToken()
        if (refreshed) {
          await this.checkAuthStatus() // Retry with new token
        } else {
          this.handleAuthFailure()
        }
      }
    } catch (error) {
      console.error('[Auth Manager] Auth check failed:', error)
      this.handleAuthFailure()
    } finally {
      this.state.isLoading = false
    }
  }

  private async refreshToken(): Promise<boolean> {
    try {
      console.log('[Auth Manager] Attempting token refresh')
      
      const response = await fetch('/api/auth/refresh', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json'
        }
      })

      if (response.ok) {
        console.log('[Auth Manager] Token refresh successful')
        this.state.lastTokenRefresh = Date.now()
        return true
      } else {
        console.log('[Auth Manager] Token refresh failed:', response.status)
        return false
      }
    } catch (error) {
      console.error('[Auth Manager] Token refresh error:', error)
      return false
    }
  }

  private handleAuthFailure(): void {
    this.state.user = null
    this.state.isSignedIn = false
    this.state.error = 'Session expired. Please sign in again.'
    
    // Clear any existing refresh timer
    if (this.refreshTimer) {
      clearInterval(this.refreshTimer)
      this.refreshTimer = null
    }
    
    // Don't immediately redirect - let the user component handle it
    console.log('[Auth Manager] Authentication failure detected')
  }

  private setupAutoRefresh(): void {
    if (this.refreshTimer) {
      clearInterval(this.refreshTimer)
    }

    this.refreshTimer = setInterval(async () => {
      if (this.state.isSignedIn) {
        const timeSinceRefresh = Date.now() - this.state.lastTokenRefresh
        const shouldRefresh = timeSinceRefresh > this.TOKEN_REFRESH_INTERVAL

        if (shouldRefresh) {
          console.log('[Auth Manager] Auto-refreshing token')
          const refreshed = await this.refreshToken()
          if (!refreshed) {
            this.handleAuthFailure()
          }
        }
      }
    }, this.TOKEN_REFRESH_INTERVAL)
  }

  private handleVisibilityChange(): void {
    if (!document.hidden && this.state.isSignedIn) {
      // Refresh token when tab becomes active after being inactive
      const timeSinceRefresh = Date.now() - this.state.lastTokenRefresh
      if (timeSinceRefresh > this.TOKEN_EXPIRY_BUFFER) {
        console.log('[Auth Manager] Tab became active, checking token')
        this.checkAuthStatus()
      }
    }
  }

  private handleStorageChange(event: StorageEvent): void {
    if (event.key === 'auth-token') {
      // Token was updated in another tab
      console.log('[Auth Manager] Token updated in another tab')
      this.checkAuthStatus()
    }
  }

  // Public API
  public getState(): AuthState {
    return { ...this.state }
  }

  public async signOut(): Promise<void> {
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include'
      })
    } catch (error) {
      console.error('[Auth Manager] Sign out error:', error)
    } finally {
      this.handleAuthFailure()
      
      // Clear refresh timer
      if (this.refreshTimer) {
        clearInterval(this.refreshTimer)
        this.refreshTimer = null
      }
    }
  }

  public async forceRefresh(): Promise<boolean> {
    console.log('[Auth Manager] Force refreshing authentication')
    return await this.refreshToken()
  }

  public cleanup(): void {
    if (this.refreshTimer) {
      clearInterval(this.refreshTimer)
      this.refreshTimer = null
    }
    
    document.removeEventListener('visibilitychange', this.handleVisibilityChange.bind(this))
    window.removeEventListener('storage', this.handleStorageChange.bind(this))
  }
}

// Export singleton instance
export const authManager = AuthManager.getInstance()

// Export hook for React components
export function useAuthManager() {
  const [state, setState] = React.useState<AuthState>(authManager.getState())

  React.useEffect(() => {
    // Subscribe to auth state changes
    const interval = setInterval(() => {
      const newState = authManager.getState()
      setState(newState)
    }, 1000)

    return () => {
      clearInterval(interval)
      authManager.cleanup()
    }
  }, [])

  return {
    ...state,
    signOut: () => authManager.signOut(),
    forceRefresh: () => authManager.forceRefresh()
  }
}
