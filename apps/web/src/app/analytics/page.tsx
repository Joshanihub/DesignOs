import { Metadata } from 'next'
import { Suspense } from 'react'
import { Skeleton } from '@/components/ui/skeleton'
import { AnalyticsDashboard } from '@/components/analytics/analytics-dashboard'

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
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-accent/5">
      <div className="container mx-auto py-8">
        <Suspense fallback={<Skeleton className="h-96 w-full" />}>
          <AnalyticsDashboard projectId="analytics-dashboard" />
        </Suspense>
      </div>
    </div>
  )
}
