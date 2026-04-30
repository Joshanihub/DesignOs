'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useUnifiedAuth } from '@/hooks/use-unified-auth'
import { GlobalLoadingIndicator } from '@/components/loading'

interface ProtectedRouteProps {
  children: React.ReactNode
  fallback?: React.ReactNode
  requireAuth?: boolean
  requireOnboarding?: boolean
}

export function ProtectedRoute({ 
  children, 
  fallback = <GlobalLoadingIndicator />, 
  requireAuth = true,
  requireOnboarding = false 
}: ProtectedRouteProps) {
  const { user, isLoading, isSignedIn } = useUnifiedAuth()
  const router = useRouter()

  useEffect(() => {
    // Don't do anything while loading
    if (isLoading) return

    // If authentication is required and user is not signed in
    if (requireAuth && !isSignedIn) {
      const returnUrl = encodeURIComponent(window.location.pathname)
      router.push(`/sign-in?redirect_url=${returnUrl}`)
      return
    }

    // If onboarding is required and user hasn't completed it
    if (requireOnboarding && user && !user.hasCompletedOnboarding) {
      router.push('/onboarding')
      return
    }

    // If user is authenticated but shouldn't be on auth pages, redirect to dashboard
    if (isSignedIn && user) {
      const currentPath = window.location.pathname
      
      // Redirect from auth pages to dashboard if user is authenticated
      if (currentPath.startsWith('/sign-in') || currentPath.startsWith('/sign-up')) {
        router.push('/dashboard')
        return
      }
    }
  }, [isLoading, isSignedIn, user, router, requireAuth, requireOnboarding])

  // Show loading state while checking authentication
  if (isLoading) {
    return fallback
  }

  // If authentication is required and not satisfied, don't render children
  if (requireAuth && !isSignedIn) {
    return fallback
  }

  // If onboarding is required and not satisfied, don't render children
  if (requireOnboarding && (!user || !user.hasCompletedOnboarding)) {
    return fallback
  }

  // Render children if all checks pass
  return <>{children}</>
}
