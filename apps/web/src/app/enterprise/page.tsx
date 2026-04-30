import EnterpriseFeatures from '@/components/enterprise/enterprise-features'
import { Metadata } from 'next'
import { SkipLink } from '@/components/accessibility/skip-link'
import { Navigation } from '@/components/navigation'

export const metadata: Metadata = {
  title: 'Enterprise Features | DesignOS',
  description: 'Advanced enterprise features including white-labeling, analytics, SSO integration, and compliance tools',
  keywords: ['enterprise', 'white-label', 'analytics', 'sso', 'compliance', 'business'],
}

export default function EnterprisePage() {
  return (
    <>
      <SkipLink />
      <Navigation />
      <div className="pt-20 min-h-screen bg-[var(--dark)] text-[var(--text)]">
        <EnterpriseFeatures />
      </div>
    </>
  )
}

