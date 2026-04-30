'use client'

import React, { createContext, useContext, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { authManager, useAuthManager } from '@/lib/auth/auth-manager'

interface EnhancedAuthContextType {
  user: any | null
  isSignedIn: boolean
  isLoading: boolean
  error: string | null
  signOut: () => Promise<void>
  forceRefresh: () => Promise<boolean>
  requiresReauth: boolean
}

const EnhancedAuthContext = createContext<EnhancedAuthContextType | null>(null)

export function EnhancedAuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const authState = useAuthManager()
  const [requiresReauth, setRequiresReauth] = useState(false)

  // Handle authentication failures
  useEffect(() => {
    if (authState.error && !authState.isLoading && !authState.isSignedIn) {
      console.log('[Enhanced Auth] Authentication failed, showing reauth UI')
      setRequiresReauth(true)
    } else {
      setRequiresReauth(false)
    }
  }, [authState.error, authState.isLoading, authState.isSignedIn])

  // Handle sign out
  const handleSignOut = async () => {
    await authManager.signOut()
    router.push('/sign-in')
  }

  // Handle force refresh
  const handleForceRefresh = async () => {
    const refreshed = await authManager.forceRefresh()
    if (refreshed) {
      setRequiresReauth(false)
    }
    return refreshed
  }

  const contextValue: EnhancedAuthContextType = {
    user: authState.user,
    isSignedIn: authState.isSignedIn,
    isLoading: authState.isLoading,
    error: authState.error,
    signOut: handleSignOut,
    forceRefresh: handleForceRefresh,
    requiresReauth
  }

  return (
    <EnhancedAuthContext.Provider value={contextValue}>
      {children}
      {requiresReauth && (
        <ReauthModal onClose={() => setRequiresReauth(false)} />
      )}
    </EnhancedAuthContext.Provider>
  )
}

export function useEnhancedAuth() {
  const context = useContext(EnhancedAuthContext)
  if (!context) {
    throw new Error('useEnhancedAuth must be used within EnhancedAuthProvider')
  }
  return context
}

// Reauthentication Modal
function ReauthModal({ onClose }: { onClose: () => void }) {
  const router = useRouter()
  const [isSigningIn, setIsSigningIn] = useState(false)

  const handleSignIn = () => {
    setIsSigningIn(true)
    router.push('/sign-in')
  }

  const handleRefresh = async () => {
    setIsSigningIn(true)
    // Try to refresh the session
    const response = await fetch('/api/auth/me', { credentials: 'include' })
    if (response.ok) {
      window.location.reload() // Reload to get fresh state
    } else {
      handleSignIn()
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[9999]">
      <div className="bg-[var(--dark2)] border border-[var(--border)] rounded-xl p-6 max-w-md w-full mx-4">
        <div className="text-center">
          <div className="w-12 h-12 bg-[var(--gold)]/20 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-6 h-6 text-[var(--gold)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>
          
          <h2 className="text-xl font-semibold text-[var(--text)] mb-2">
            Session Expired
          </h2>
          
          <p className="text-[var(--text-muted)] mb-6">
            Your session has expired. Please sign in again to continue.
          </p>
          
          <div className="flex flex-col gap-3">
            <button
              onClick={handleSignIn}
              disabled={isSigningIn}
              className="w-full px-4 py-2 bg-[var(--gold)] text-[var(--dark)] rounded-lg hover:bg-[var(--gold-light)] transition-colors disabled:opacity-50"
            >
              {isSigningIn ? 'Redirecting...' : 'Sign In Again'}
            </button>
            
            <button
              onClick={handleRefresh}
              disabled={isSigningIn}
              className="w-full px-4 py-2 border border-[var(--border)] text-[var(--text)] rounded-lg hover:bg-[var(--dark)] transition-colors disabled:opacity-50"
            >
              Try Refresh Session
            </button>
            
            <button
              onClick={onClose}
              className="w-full px-4 py-2 text-[var(--text-muted)] hover:text-[var(--text)] transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
