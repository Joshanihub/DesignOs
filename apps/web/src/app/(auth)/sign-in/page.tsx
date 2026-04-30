"use client"

import UnifiedSignIn from '@/components/auth/unified-sign-in'
import { SkipLink } from '@/components/accessibility/skip-link'
import { SkeletonForm } from '@/components/loading/skeleton-form'
import { useUnifiedAuth } from '@/hooks/use-unified-auth'

export default function Page() {
  const { isLoading } = useUnifiedAuth()

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[var(--dark)] pt-20 flex items-center justify-center p-4">
        <SkipLink />
        <SkeletonForm />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[var(--dark)] pt-20 flex items-center justify-center p-4">
      <SkipLink />
      <UnifiedSignIn />
    </div>
  )
}

