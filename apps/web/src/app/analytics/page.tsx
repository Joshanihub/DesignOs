import { Metadata } from 'next'
import { Suspense } from 'react'
import { Skeleton } from '@/components/ui/skeleton'
import { AnalyticsDashboard } from '@/components/analytics/analytics-dashboard'
import { SkipLink } from '@/components/accessibility/skip-link'
import { Navigation } from '@/components/navigation'

export const metadata: Metadata = {
  title: 'Analytics Dashboard | DesignOS',
  description: 'Comprehensive analytics and A/B testing dashboard for DesignOS',
  keywords: ['analytics', 'A/B testing', 'conversion tracking', 'performance metrics'],
  openGraph: {
    title: 'Analytics Dashboard | DesignOS',
    description: 'Comprehensive analytics and A/B testing dashboard',
    type: 'website',
  },
}

export default function AnalyticsPage() {
  return (
    <>
      <SkipLink />
      <Navigation />
      <div className="pt-20 min-h-screen bg-[var(--dark)] text-[var(--text)]">
        <div className="container mx-auto py-8">
          <Suspense fallback={<Skeleton className="h-96 w-full" />}>
            <AnalyticsDashboard projectId="analytics-dashboard" />
          </Suspense>
        </div>
      </div>
    </>
  )
}

