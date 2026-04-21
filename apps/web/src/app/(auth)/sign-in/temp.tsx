"use client"

import UnifiedSignIn from '@/components/auth/unified-sign-in'
import { SkipLink } from '@/components/accessibility/skip-link'
import { SkeletonForm } from '@/components/loading/skeleton-form'
import { useState, useEffect } from 'react'
import { useUnifiedAuth } from '@/hooks/use-unified-auth'

export default function Page() {
  const { isSignedIn, isLoading } = useUnifiedAuth()

  // If already signed in, redirect to dashboard
  useEffect(() => {
    if (isSignedIn) {
      window.location.href = '/dashboard'
    }
  }, [isSignedIn])

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[var(--dark)] flex items-center justify-center p-4">
        <SkipLink />
        <SkeletonForm />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[var(--dark)] flex items-center justify-center p-4">
      <SkipLink />
      <UnifiedSignIn />
    </div>
  )
}

