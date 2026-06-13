import DocumentationAndSupport from '@/components/documentation/documentation-and-support'
import { Metadata } from 'next'
import { SkipLink } from '@/components/accessibility/skip-link'
import { Navigation } from '@/components/navigation'
import { Footer } from '@/components/footer'

export const metadata: Metadata = {
  title: 'Documentation & Support | DesignOS',
  description: 'Comprehensive documentation, API references, tutorials, and support resources for DesignOS',
  keywords: ['documentation', 'support', 'help', 'tutorials', 'api', 'guides'],
}

export default function DocumentationPage() {
  return (
    <>
      <SkipLink />
      <Navigation />
      <div className="pt-20 min-h-screen bg-[var(--dark)] text-[var(--text)]">
        <DocumentationAndSupport />
      </div>
      <Footer />
    </>
  )
}

