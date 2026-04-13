import { Metadata } from 'next'
import BriefGenerator from '@/components/ai/brief-generator'
import { Suspense } from 'react'
import { Skeleton } from '@/components/ui/skeleton'

export const metadata: Metadata = {
  title: 'AI Design Brief Generator | DesignOS',
  description: 'Transform your ideas into comprehensive, actionable project briefs with AI-powered analysis and industry best practices.',
  keywords: ['AI brief generator', 'design brief', 'project specification', 'AI-powered design'],
  openGraph: {
    title: 'AI Design Brief Generator | DesignOS',
    description: 'Transform your ideas into comprehensive, actionable project briefs with AI',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'AI Design Brief Generator | DesignOS',
    description: 'Transform your ideas into comprehensive, actionable project briefs with AI',
  },
}

export default function AIBriefPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-accent/5">
      <div className="container mx-auto py-8">
        <Suspense fallback={<Skeleton className="h-96 w-full" />}>
          <BriefGenerator />
        </Suspense>
      </div>
    </div>
  )
}
