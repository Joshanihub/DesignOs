import EnterpriseFeatures from '@/components/enterprise/enterprise-features'
import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Enterprise Features | DesignOS',
  description: 'Advanced enterprise features including white-labeling, analytics, SSO integration, and compliance tools',
  keywords: ['enterprise', 'white-label', 'analytics', 'sso', 'compliance', 'business'],
}

export default function EnterprisePage() {
  return <EnterpriseFeatures />
}
