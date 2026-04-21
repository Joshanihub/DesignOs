import { Metadata } from 'next'
import SocialMediaDesigner from '@/components/social-media/designer'
import { Suspense } from 'react'
import { Skeleton } from '@/components/ui/skeleton'
import { SkipLink } from '@/components/accessibility/skip-link'
import { Navigation } from '@/components/navigation'
import { headers } from 'next/headers'

export const metadata: Metadata = {
  title: 'Social Media Designer | DesignOS',
  description: 'Create platform-optimized social media designs with AI-powered recommendations for Instagram, Twitter, LinkedIn, Facebook, TikTok, and Pinterest.',
  keywords: ['social media designer', 'Instagram design', 'Twitter design', 'LinkedIn design', 'AI social media'],
  openGraph: {
    title: 'Social Media Designer | DesignOS',
    description: 'Create platform-optimized social media designs with AI-powered recommendations',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Social Media Designer | DesignOS',
    description: 'Create platform-optimized social media designs with AI-powered recommendations',
  },
}

export default async function SocialMediaPage({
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
      console.error("Failed to load social design Server Side", e);
    }
  }

  return (
    <div className="pt-20 min-h-screen bg-[var(--dark)] text-[var(--text)]">
      <SkipLink />
      <Navigation />
      <div className="container mx-auto py-8">
        <Suspense fallback={<Skeleton className="h-96 w-full" />}>
          <SocialMediaDesigner initialData={initialData} />
        </Suspense>
      </div>
    </div>
  )
}

