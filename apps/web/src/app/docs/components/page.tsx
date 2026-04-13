import { Metadata } from 'next'
import { Suspense } from 'react'
import { Skeleton } from '@/components/ui/skeleton'
import ComponentDocumentation from '@/components/docs/component-documentation'

export const metadata: Metadata = {
  title: 'Component Documentation | DesignOS',
  description: 'Complete component library documentation for DesignOS UI components',
  keywords: ['components', 'UI library', 'React components', 'DesignOS components'],
  openGraph: {
    title: 'Component Documentation | DesignOS',
    description: 'Complete component library documentation for DesignOS',
    type: 'website',
  },
}

export default function ComponentDocsPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-accent/5">
      <div className="container mx-auto py-8">
        <Suspense fallback={<Skeleton className="h-96 w-full" />}>
          <ComponentDocumentation />
        </Suspense>
      </div>
    </div>
  )
}
