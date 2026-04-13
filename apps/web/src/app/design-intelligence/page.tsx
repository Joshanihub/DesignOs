import { Metadata } from 'next'
import { Suspense } from 'react'
import { Skeleton } from '@/components/ui/skeleton'
import DesignIntelligenceDashboard from '@/components/ai/design-intelligence-dashboard'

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
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-accent/5">
      <div className="container mx-auto py-8">
        <Suspense fallback={<Skeleton className="h-96 w-full" />}>
          <DesignIntelligenceDashboard />
        </Suspense>
      </div>
    </div>
  )
}
