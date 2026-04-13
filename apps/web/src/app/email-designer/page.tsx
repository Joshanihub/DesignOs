import { Metadata } from 'next'
import EmailTemplateDesigner from '@/components/email/template-designer'
import { Suspense } from 'react'
import { Skeleton } from '@/components/ui/skeleton'

export const metadata: Metadata = {
  title: 'Email Template Designer | DesignOS',
  description: 'Create professional, cross-client compatible email templates with AI-powered design for newsletters, marketing, and transactional emails.',
  keywords: ['email template designer', 'newsletter design', 'email marketing', 'HTML email templates', 'AI email design'],
  openGraph: {
    title: 'Email Template Designer | DesignOS',
    description: 'Create professional, cross-client compatible email templates with AI-powered design',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Email Template Designer | DesignOS',
    description: 'Create professional, cross-client compatible email templates with AI-powered design',
  },
}

export default function EmailDesignerPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50/50 via-background to-green-50/50">
      <div className="container mx-auto py-8">
        <Suspense fallback={<Skeleton className="h-96 w-full" />}>
          <EmailTemplateDesigner />
        </Suspense>
      </div>
    </div>
  )
}
