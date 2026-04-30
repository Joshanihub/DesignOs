import { Metadata } from 'next'
import EmailTemplateDesigner from '@/components/email/template-designer'
import VisualBuilder from '@/components/email/visual-builder'
import { headers } from 'next/headers'
import { SkipLink } from '@/components/accessibility/skip-link'
import { Navigation } from '@/components/navigation'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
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

export default async function EmailDesignerPage({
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
      const res = await fetch(`${protocol}://${host}/api/projects/load?id=${resolvedParams.id}`, { 
        cache: 'no-store',
        headers: {
          'x-user-id': 'dev-local-user'
        }
      });
      
      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          initialData = data.project;
        }
      }
    } catch (e) {
      console.error("Failed to load Email Template Server Side", e);
    }
  }

  return (
    <div className="pt-20 min-h-screen bg-[var(--dark)] text-[var(--text)]">
      <SkipLink />
      <Navigation />
      <div className="container mx-auto py-8 space-y-6">
        <Tabs defaultValue="visual" className="w-full">
          <div className="flex justify-center mb-8">
            <TabsList className="grid grid-cols-2 w-[400px]">
              <TabsTrigger value="visual">Visual Builder</TabsTrigger>
              <TabsTrigger value="ai">AI Generator</TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="visual">
            <Suspense fallback={<Skeleton className="h-[800px] w-full rounded-xl" />}>
              <VisualBuilder initialData={initialData} />
            </Suspense>
          </TabsContent>

          <TabsContent value="ai">
            <Suspense fallback={<Skeleton className="h-96 w-full rounded-xl" />}>
              <EmailTemplateDesigner />
            </Suspense>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}

