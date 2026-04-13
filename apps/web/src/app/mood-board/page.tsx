import { Metadata } from 'next'
import MoodBoardCreator from '@/components/ai/mood-board'
import { Suspense } from 'react'
import { Skeleton } from '@/components/ui/skeleton'

export const metadata: Metadata = {
  title: 'AI Mood Board Creator | DesignOS',
  description: 'Generate inspiring visual mood boards from keywords to guide your design direction with AI-powered curation and visual storytelling.',
  keywords: ['mood board creator', 'visual direction', 'AI design inspiration', 'color palette generator'],
  openGraph: {
    title: 'AI Mood Board Creator | DesignOS',
    description: 'Generate inspiring visual mood boards from keywords to guide your design direction',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'AI Mood Board Creator | DesignOS',
    description: 'Generate inspiring visual mood boards from keywords to guide your design direction',
  },
}

export default function MoodBoardPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50/50 via-background to-pink-50/50">
      <div className="container mx-auto py-8">
        <Suspense fallback={<Skeleton className="h-96 w-full" />}>
          <MoodBoardCreator />
        </Suspense>
      </div>
    </div>
  )
}
