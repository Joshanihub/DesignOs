import { NextRequest, NextResponse } from 'next/server'
import { withAuth } from '@/lib/api/middleware'
import { 
  getBuildSpecContent,
  getBuildSpecStats,
  type BuildSpecFeature,
  type BuildSecurityRule,
  type BuildCheckpoint,
  type BuildFlow
} from '@/lib/build-spec-data'

export async function GET(req: NextRequest) {
  return withAuth(req, async (user, req, context) => {
    try {
      // Get all build spec data
      const features = getBuildSpecContent.features()
      const security = getBuildSpecContent.security()
      const checkpoints = getBuildSpecContent.checkpoints()
      const flow = getBuildSpecContent.flow()
      const metrics = getBuildSpecContent.metrics()
      const masterPrompt = getBuildSpecContent.masterPrompt()
      const stats = getBuildSpecStats()

      // Create export data structure
      const exportData = {
        metadata: {
          exportedAt: new Date().toISOString(),
          version: '1.0.0',
          platform: 'DesignOS',
          environment: process.env.NODE_ENV || 'development',
          exportedBy: user?.name || user?.email || 'Unknown'
        },
        overview: {
          stats,
          metrics
        },
        features: {
          total: features.length,
          items: features.map((feature: BuildSpecFeature) => ({
            id: feature.id,
            feature: feature.feature,
            implementation: feature.implementation,
            status: feature.status,
            priority: feature.priority,
            category: feature.category,
            testCoverage: feature.testCoverage,
            lastUpdated: feature.lastUpdated,
            documentation: feature.documentation
          }))
        },
        security: {
          total: security.length,
          implemented: security.filter((rule: BuildSecurityRule) => rule.implemented).length,
          critical: security.filter((rule: BuildSecurityRule) => rule.severity === 'critical').length,
          items: security.map((rule: BuildSecurityRule) => ({
            id: rule.id,
            rule: rule.rule,
            category: rule.category,
            severity: rule.severity,
            implemented: rule.implemented,
            testRequired: rule.testRequired,
            documentation: rule.documentation
          }))
        },
        checkpoints: {
          total: checkpoints.length,
          completed: checkpoints.filter((cp: BuildCheckpoint) => cp.status === 'completed').length,
          inProgress: checkpoints.filter((cp: BuildCheckpoint) => cp.status === 'in-progress').length,
          pending: checkpoints.filter((cp: BuildCheckpoint) => cp.status === 'pending').length,
          items: checkpoints.map((checkpoint: BuildCheckpoint) => ({
            id: checkpoint.id,
            title: checkpoint.title,
            description: checkpoint.description,
            status: checkpoint.status,
            progress: checkpoint.progress,
            estimatedDays: checkpoint.estimatedDays,
            dependencies: checkpoint.dependencies,
            deliverables: checkpoint.deliverables,
            risks: checkpoint.risks
          }))
        },
        flow: {
          total: flow.length,
          implemented: flow.filter((step: BuildFlow) => step.status === 'implemented').length,
          inProgress: flow.filter((step: BuildFlow) => step.status === 'in-progress').length,
          planned: flow.filter((step: BuildFlow) => step.status === 'planned').length,
          items: flow.map((step: BuildFlow) => ({
            id: step.id,
            step: step.step,
            description: step.description,
            status: step.status,
            components: step.components,
            apis: step.apis,
            tests: step.tests
          }))
        },
        masterPrompt: {
          lines: masterPrompt.split('\n').length,
          words: masterPrompt.split(/\s+/).length,
          characters: masterPrompt.length,
          content: masterPrompt
        }
      }

      // Create response with appropriate headers
      const response = new NextResponse(JSON.stringify(exportData, null, 2), {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
          'Content-Disposition': `attachment; filename="designos-build-spec-${new Date().toISOString().split('T')[0]}.json"`,
          'Cache-Control': 'no-cache, no-store, must-revalidate',
          'Pragma': 'no-cache',
          'Expires': '0'
        }
      })

      return response
    } catch (error) {
      console.error('Export build spec error:', error)
      return NextResponse.json(
        { error: 'Failed to export build specification' },
        { status: 500 }
      )
    }
  }, {
    requireAuth: true,
    rateLimitType: 'api',
    validationSchema: undefined,
    requiredPlan: ['FREE', 'PRO', 'ENTERPRISE']
  })
}
