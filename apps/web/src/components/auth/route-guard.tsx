'use client'

import { useEffect, useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { useUnifiedAuth } from '@/hooks/use-unified-auth'
import { SkeletonAIGenerator } from '@/components/loading/skeleton-ai-generator'
import { SkipLink } from '@/components/accessibility/skip-link'

interface RouteGuardProps {
  children: React.ReactNode
  requireOnboarding?: boolean
}

/**
 * RouteGuard component to handle centralized authentication and onboarding redirects.
 * Ensures a consistent experience across all protected routes.
 */
export function RouteGuard({ children, requireOnboarding = true }: RouteGuardProps) {
  const { isSignedIn, isLoading, needsOnboarding } = useUnifiedAuth()
  const router = useRouter()
  const pathname = usePathname()
  const [isRedirecting, setIsRedirecting] = useState(false)

  useEffect(() => {
    // Only act when auth lookup is finished
    if (isLoading) return

    // 1. If not signed in, redirect to sign-in
    if (!isSignedIn) {
      console.log(`[RouteGuard] Not signed in, redirecting from ${pathname} to /sign-in`)
      setIsRedirecting(true)
      const signInUrl = new URL('/sign-in', window.location.origin)
      signInUrl.searchParams.set('redirect_url', pathname)
      router.push(signInUrl.pathname + signInUrl.search)
      return
    }

    // 2. If signed in but needs onboarding (and route requires it), redirect to /onboarding
    if (requireOnboarding && needsOnboarding === true) {
      console.log(`[RouteGuard] Onboarding required, redirecting from ${pathname} to /onboarding`)
      setIsRedirecting(true)
      router.push('/onboarding')
      return
    }

    // If we're here, user is allowed to view the content
    setIsRedirecting(false)
  }, [isSignedIn, isLoading, needsOnboarding, requireOnboarding, router, pathname])

  // Show a loading state while auth is being determined or redirect is in progress
  if (isLoading || isRedirecting) {
    return (
      <>
        <SkipLink />
        <div className="pt-24 min-h-screen bg-gradient-to-br from-[var(--dark)] via-[var(--dark2)] to-[var(--dark)] text-[var(--text)] flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[var(--gold)] mx-auto mb-4" />
            <p className="text-[var(--text-muted)] animate-pulse uppercase tracking-widest text-xs font-medium">Verifying sessions...</p>
          </div>
        </div>
      </>
    )
  }

  // If we shouldn't be here (and for safety during the brief paint before useEffect kicks in)
  if (!isSignedIn && !isLoading) {
    return null
  }

  return <>{children}</>
}

