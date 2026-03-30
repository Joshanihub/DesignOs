import MultiScreenManager from '@/components/multi-screen/multi-screen-manager'
import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Multi-Screen Journey Designer | DesignOS',
  description: 'Generate complete user journeys with multiple interconnected screens using AI',
  keywords: ['multi-screen design', 'user journey', 'flow design', 'prototype'],
}

export default function MultiScreenPage() {
  return <MultiScreenManager />
}
