import { Metadata } from 'next'
import BriefGenerator from '@/components/ai/brief-generator'
import { Suspense } from 'react'
import { Skeleton } from '@/components/ui/skeleton'
import { SkipLink } from '@/components/accessibility/skip-link'
import { Navigation } from '@/components/navigation'
import { headers } from 'next/headers'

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

export default async function AIBriefPage({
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
      console.error("Failed to load brief Server Side", e);
    }
  }

  return (
    <>
      <SkipLink />
      <Navigation />
      <div className="pt-20 min-h-screen bg-[var(--dark)] text-[var(--text)]">
        <div className="container mx-auto py-8">
          <Suspense fallback={<Skeleton className="h-96 w-full" />}>
            <BriefGenerator initialData={initialData} />
          </Suspense>
        </div>
      </div>
    </>
  )
}

