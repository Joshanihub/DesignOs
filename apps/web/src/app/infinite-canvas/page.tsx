import { MultiScreenCanvas } from '@/components/editor/multi-screen-canvas'
import { Metadata } from 'next'
import { headers } from 'next/headers'
import { Suspense } from 'react'
import { Skeleton } from '@/components/ui/skeleton'

export const metadata: Metadata = {
  title: 'Infinite Canvas | DesignOS',
  description: 'Unlimited design space with zoom, pan, and spatial organization',
  keywords: ['infinite canvas', 'spatial design', 'zoom canvas', 'design workspace'],
}

export default async function InfiniteCanvasPage({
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
      console.error("Failed to load Infinite Canvas Server Side", e);
    }
  }

  return (
    <div className="bg-[var(--dark)] min-h-screen">
      <Suspense fallback={<Skeleton className="h-screen w-full" />}>
        <MultiScreenCanvas projectId={resolvedParams.id} />
      </Suspense>
    </div>
  )
}

