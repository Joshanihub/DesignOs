import EnhancedInfiniteCanvas from '@/components/editor/infinite-canvas/enhanced-infinite-canvas'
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
  searchParams: { id?: string }
}) {
  const resolvedParams = searchParams;
  let initialData = null;

  if (resolvedParams.id) {
    try {
      const host = headers().get('host') || 'localhost:3000';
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
        <EnhancedInfiniteCanvas initialData={initialData} />
      </Suspense>
    </div>
  )
}
