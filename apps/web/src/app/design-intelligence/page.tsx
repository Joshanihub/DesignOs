import { Metadata } from 'next'
import { Suspense } from 'react'
import { Skeleton } from '@/components/ui/skeleton'
import DesignIntelligenceDashboard from '@/components/ai/design-intelligence-dashboard'
import { SkipLink } from '@/components/accessibility/skip-link'
import { Navigation } from '@/components/navigation'

export const metadata: Metadata = {
  title: 'Design Intelligence | DesignOS',
  description: 'AI-powered design intelligence and personalized recommendations',
  keywords: ['design intelligence', 'AI learning', 'personalized recommendations', 'style DNA'],
  openGraph: {
    title: 'Design Intelligence | DesignOS',
    description: 'AI-powered design intelligence and personalized recommendations',
    type: 'website',
  },
}

export default function DesignIntelligencePage() {
  return (
    <>
      <SkipLink />
      <Navigation />
      <div className="pt-20 min-h-screen bg-[var(--dark)] text-[var(--text)]">
        <div className="container mx-auto py-8">
          <Suspense fallback={<Skeleton className="h-96 w-full" />}>
            <DesignIntelligenceDashboard />
          </Suspense>
        </div>
      </div>
    </>
  )
}

