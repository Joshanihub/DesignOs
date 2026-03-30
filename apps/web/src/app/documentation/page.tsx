import DocumentationAndSupport from '@/components/documentation/documentation-and-support'
import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Documentation & Support | DesignOS',
  description: 'Comprehensive documentation, API references, tutorials, and support resources for DesignOS',
  keywords: ['documentation', 'support', 'help', 'tutorials', 'api', 'guides'],
}

export default function DocumentationPage() {
  return <DocumentationAndSupport />
}
