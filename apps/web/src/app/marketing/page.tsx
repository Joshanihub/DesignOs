import MarketingInfrastructure from '@/components/marketing/marketing-infrastructure'
import { Metadata } from 'next'
import { SkipLink } from '@/components/accessibility/skip-link'
import { Navigation } from '@/components/navigation'

export const metadata: Metadata = {
  title: 'Marketing Infrastructure | DesignOS',
  description: 'Comprehensive marketing tools including SEO optimization, analytics dashboard, campaign management, and social media integration',
  keywords: ['marketing', 'seo', 'analytics', 'campaigns', 'social media', 'marketing automation'],
}

export default function MarketingPage() {
  return (
    <>
      <SkipLink />
      <Navigation />
      <div className="pt-20 min-h-screen bg-[var(--dark)] text-[var(--text)]">
        <MarketingInfrastructure />
      </div>
    </>
  )
}

