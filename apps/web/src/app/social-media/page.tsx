import { Metadata } from 'next'
import SocialMediaDesigner from '@/components/social-media/designer'
import { Suspense } from 'react'
import { Skeleton } from '@/components/ui/skeleton'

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

export default function SocialMediaPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50/50 via-background to-purple-50/50">
      <div className="container mx-auto py-8">
        <Suspense fallback={<Skeleton className="h-96 w-full" />}>
          <SocialMediaDesigner />
        </Suspense>
      </div>
    </div>
  )
}
