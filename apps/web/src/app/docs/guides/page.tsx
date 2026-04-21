import { Metadata } from 'next'
import { Suspense } from 'react'
import { Skeleton } from '@/components/ui/skeleton'
import UserGuides from '@/components/documentation/user-guides'

export const metadata: Metadata = {
  title: 'User Guides | DesignOS',
  description: 'Comprehensive user guides and tutorials for DesignOS AI-powered design platform',
  keywords: ['user guides', 'tutorials', 'how to', 'DesignOS help', 'AI design help'],
  openGraph: {
    title: 'User Guides | DesignOS',
    description: 'Comprehensive user guides and tutorials for DesignOS',
    type: 'website',
  },
}

export default function UserGuidesPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-accent/5">
      <div className="container mx-auto py-8">
        <Suspense fallback={<Skeleton className="h-96 w-full" />}>
          <UserGuides />
        </Suspense>
      </div>
    </div>
  )
}

