import MarketingInfrastructure from '@/components/marketing/marketing-infrastructure'
import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Marketing Infrastructure | DesignOS',
  description: 'Comprehensive marketing tools including SEO optimization, analytics dashboard, campaign management, and social media integration',
  keywords: ['marketing', 'seo', 'analytics', 'campaigns', 'social media', 'marketing automation'],
}

export default function MarketingPage() {
  return <MarketingInfrastructure />
}
