import { Metadata } from 'next'
import MoodBoardCreator from '@/components/ai/mood-board'
import { Suspense } from 'react'
import { headers } from 'next/headers'
import { Skeleton } from '@/components/ui/skeleton'
import { SkipLink } from '@/components/accessibility/skip-link'
import { Navigation } from '@/components/navigation'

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

export default async function MoodBoardPage({
  searchParams
}: {
  searchParams: Promise<{ id?: string }>
}) {
  const resolvedParams = await searchParams;
  let initialData = null;

  if (resolvedParams.id) {
    try {
      const headersList = await headers();
      const host = headersList.get('host') || 'localhost:3000';
      const protocol = host.includes('localhost') ? 'http' : 'https';
      const res = await fetch(`${protocol}://${host}/api/ai-docs/load?id=${resolvedParams.id}`, { 
        cache: 'no-store',
        headers: {
          'x-user-id': 'dev-local-user' // Auth stub
        }
      });
      
      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          initialData = data.document;
        }
      }
    } catch (e) {
      console.error("Failed to load mood board Server Side", e);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50/50 via-background to-pink-50/50">
      <div className="container mx-auto py-8">
        <Suspense fallback={<Skeleton className="h-96 w-full" />}>
          <MoodBoardCreator initialData={initialData} />
        </Suspense>
      </div>
    </div>
  )
}

