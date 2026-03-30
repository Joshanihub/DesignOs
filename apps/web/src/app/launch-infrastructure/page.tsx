import LaunchInfrastructure from '@/components/infrastructure/launch-infrastructure'
import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Launch Infrastructure & Monitoring | DesignOS',
  description: 'Production-ready infrastructure monitoring, health checks, deployment management, and alerting system',
  keywords: ['infrastructure', 'monitoring', 'health checks', 'deployments', 'alerts', 'performance'],
}

export default function LaunchInfrastructurePage() {
  return <LaunchInfrastructure />
}
