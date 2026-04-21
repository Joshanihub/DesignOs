import LaunchInfrastructure from '@/components/infrastructure/launch-infrastructure'
import { Metadata } from 'next'
import { SkipLink } from '@/components/accessibility/skip-link'
import { Navigation } from '@/components/navigation'

export const metadata: Metadata = {
  title: 'Launch Infrastructure & Monitoring | DesignOS',
  description: 'Production-ready infrastructure monitoring, health checks, deployment management, and alerting system',
  keywords: ['infrastructure', 'monitoring', 'health checks', 'deployments', 'alerts', 'performance'],
}

export default function LaunchInfrastructurePage() {
  return (
    <>
      <SkipLink />
      <Navigation />
      <div className="pt-20 min-h-screen bg-[var(--dark)] text-[var(--text)]">
        <LaunchInfrastructure />
      </div>
    </>
  )
}

