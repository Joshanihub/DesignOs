import MultiScreenManager from '@/components/multi-screen/multi-screen-manager'
import { Metadata } from 'next'
import { SkipLink } from '@/components/accessibility/skip-link'
import { Navigation } from '@/components/navigation'
import { Suspense } from 'react'

export const metadata: Metadata = {
  title: 'Multi-Screen Journey Designer | DesignOS',
  description: 'Generate complete user journeys with multiple interconnected screens using AI',
  keywords: ['multi-screen design', 'user journey', 'flow design', 'prototype'],
}

export default function MultiScreenPage() {
  return (
    <>
      <SkipLink />
      <Navigation />
      <div className="pt-20 min-h-screen bg-[var(--dark)] text-[var(--text)]">
        <Suspense fallback={<div className="p-6 text-sm text-[var(--text-muted)]">Loading multi-screen workspace...</div>}>
          <MultiScreenManager />
        </Suspense>
      </div>
    </>
  )
}

