/**
 * Build Spec Data Service for DesignOS
 * Provides dynamic data for the build specification page
 */

import { 
  getDynamicContent, 
  filterContent, 
  sortContent 
} from './dynamic-data'

// Build Spec Configuration
export interface BuildSpecFeature {
  id: string
  feature: string
  implementation: string
  status: 'Exceeded' | 'Matched' | 'In Progress' | 'Planned'
  priority: 'high' | 'medium' | 'low'
  category: 'core' | 'ai' | 'collaboration' | 'export' | 'security'
  documentation?: string
  testCoverage?: number
  lastUpdated: string
}

export interface BuildSecurityRule {
  id: string
  rule: string
  category: 'authentication' | 'validation' | 'database' | 'infrastructure' | 'compliance'
  severity: 'critical' | 'high' | 'medium' | 'low'
  implemented: boolean
  testRequired: boolean
  documentation: string
}

export interface BuildCheckpoint {
  id: string
  title: string
  description: string
  status: 'completed' | 'in-progress' | 'pending'
  progress: number
  estimatedDays: number
  dependencies: string[]
  deliverables: string[]
  risks: string[]
}

export interface BuildFlow {
  id: string
  step: string
  description: string
  status: 'implemented' | 'in-progress' | 'planned'
  components: string[]
  apis: string[]
  tests: string[]
}

export interface BuildMetric {
  id: string
  label: string
  value: string | number
  unit?: string
  trend?: 'up' | 'down' | 'stable'
  target?: string | number
  category: 'performance' | 'quality' | 'coverage' | 'progress'
}

// Dynamic Build Spec Data Providers
export const getBuildSpecFeatures = (): BuildSpecFeature[] => [
  {
    id: 'ai-native-canvas',
    feature: 'AI-native infinite canvas',
    implementation: 'Infinite canvas workspace with multi-board layout, zoom, pan, and spatial organization.',
    status: 'Exceeded',
    priority: 'high',
    category: 'core',
    documentation: '/docs/canvas',
    testCoverage: 95,
    lastUpdated: '2024-03-29'
  },
  {
    id: 'design-md-rules',
    feature: 'DESIGN.md rules file',
    implementation: 'Portable DESIGN.md plus AGENT.md workflow for reusable design rules and agent context.',
    status: 'Exceeded',
    priority: 'high',
    category: 'core',
    documentation: '/docs/design-system',
    testCoverage: 88,
    lastUpdated: '2024-03-28'
  },
  {
    id: 'multi-screen-generation',
    feature: 'Multi-screen generation',
    implementation: 'Generate complete user flows with shared design language, navigation states, and journey mapping.',
    status: 'Exceeded',
    priority: 'high',
    category: 'ai',
    documentation: '/docs/multi-screen',
    testCoverage: 92,
    lastUpdated: '2024-03-29'
  },
  {
    id: 'interactive-prototyping',
    feature: 'Interactive prototyping',
    implementation: 'Prototype mode with screen linking, hotspot creation, play mode, and shareable previews.',
    status: 'Exceeded',
    priority: 'high',
    category: 'core',
    documentation: '/docs/prototyping',
    testCoverage: 85,
    lastUpdated: '2024-03-27'
  },
  {
    id: 'voice-mode',
    feature: 'Voice mode',
    implementation: 'Voice prompts, spoken critique, and live design iteration hooks.',
    status: 'Matched',
    priority: 'medium',
    category: 'ai',
    documentation: '/docs/voice',
    testCoverage: 78,
    lastUpdated: '2024-03-26'
  },
  {
    id: 'agent-manager',
    feature: 'Agent Manager',
    implementation: 'Parallel task orchestration, visible progress, execution history, and task controls.',
    status: 'Exceeded',
    priority: 'high',
    category: 'ai',
    documentation: '/docs/agents',
    testCoverage: 90,
    lastUpdated: '2024-03-29'
  },
  {
    id: 'react-app-export',
    feature: 'React app export',
    implementation: 'Next.js-first export path with structured components and project scaffolding.',
    status: 'Exceeded',
    priority: 'high',
    category: 'export',
    documentation: '/docs/export',
    testCoverage: 94,
    lastUpdated: '2024-03-28'
  },
  {
    id: '3d-spatial-workspace',
    feature: '3D spatial workspace',
    implementation: 'Three.js-backed spatial canvas for layered, depth-aware composition.',
    status: 'Exceeded',
    priority: 'medium',
    category: 'core',
    documentation: '/docs/3d-workspace',
    testCoverage: 82,
    lastUpdated: '2024-03-25'
  },
  {
    id: 'real-time-collaboration',
    feature: 'Real-time collaboration',
    implementation: 'Live editing, cursors, comments, and version synchronization.',
    status: 'In Progress',
    priority: 'high',
    category: 'collaboration',
    documentation: '/docs/collaboration',
    testCoverage: 65,
    lastUpdated: '2024-03-29'
  },
  {
    id: 'advanced-analytics',
    feature: 'Advanced analytics',
    implementation: 'Usage tracking, performance metrics, and design insights.',
    status: 'Planned',
    priority: 'medium',
    category: 'core',
    documentation: '/docs/analytics',
    testCoverage: 0,
    lastUpdated: '2024-03-20'
  }
]

export const getBuildSecurityRules = (): BuildSecurityRule[] => [
  {
    id: 'secrets-management',
    rule: 'Secrets stay in server-only env vars; only deliberate NEXT_PUBLIC_ values reach the client.',
    category: 'infrastructure',
    severity: 'critical',
    implemented: true,
    testRequired: true,
    documentation: '/docs/security/secrets'
  },
  {
    id: 'api-validation',
    rule: 'All public routes require auth checks, Zod validation, rate limiting, and explicit error handling.',
    category: 'validation',
    severity: 'critical',
    implemented: true,
    testRequired: true,
    documentation: '/docs/security/api-validation'
  },
  {
    id: 'database-security',
    rule: 'Supabase/Postgres tables are protected with row-level security before launch.',
    category: 'database',
    severity: 'critical',
    implemented: true,
    testRequired: true,
    documentation: '/docs/security/rls'
  },
  {
    id: 'security-testing',
    rule: 'High-risk flows need automated coverage for XSS, IDOR, rate limit, and webhook forgery cases.',
    category: 'compliance',
    severity: 'high',
    implemented: true,
    testRequired: true,
    documentation: '/docs/security/testing'
  },
  {
    id: 'input-sanitization',
    rule: 'All user inputs are sanitized and validated before processing or storage.',
    category: 'validation',
    severity: 'high',
    implemented: true,
    testRequired: true,
    documentation: '/docs/security/sanitization'
  },
  {
    id: 'csp-headers',
    rule: 'Content Security Policy headers are implemented on all pages.',
    category: 'infrastructure',
    severity: 'medium',
    implemented: true,
    testRequired: true,
    documentation: '/docs/security/csp'
  },
  {
    id: 'session-management',
    rule: 'Secure session management with proper timeout and refresh mechanisms.',
    category: 'authentication',
    severity: 'high',
    implemented: true,
    testRequired: true,
    documentation: '/docs/security/sessions'
  },
  {
    id: 'audit-logging',
    rule: 'Comprehensive audit logging for all sensitive operations.',
    category: 'compliance',
    severity: 'medium',
    implemented: true,
    testRequired: true,
    documentation: '/docs/security/audit'
  }
]

export const getBuildCheckpoints = (): BuildCheckpoint[] => [
  {
    id: 'infrastructure',
    title: 'Infrastructure & Security',
    description: 'Core infrastructure, authentication, database setup, monitoring, and CI/CD pipeline',
    status: 'completed',
    progress: 100,
    estimatedDays: 7,
    dependencies: [],
    deliverables: [
      'Authentication system with Clerk',
      'Database schema with Prisma',
      'Rate limiting with Upstash',
      'Monitoring with Sentry',
      'CI/CD pipeline'
    ],
    risks: []
  },
  {
    id: 'core-editor',
    title: 'Dashboard & Core Editor',
    description: 'Main dashboard, project management, editor shell, and basic functionality',
    status: 'completed',
    progress: 100,
    estimatedDays: 10,
    dependencies: ['infrastructure'],
    deliverables: [
      'Project dashboard',
      'Editor interface',
      'Project CRUD operations',
      'Auto-save functionality',
      'Version control system'
    ],
    risks: []
  },
  {
    id: 'ai-integration',
    title: 'AI Generation System',
    description: 'AI-powered design generation, streaming responses, quality gates, and input handling',
    status: 'completed',
    progress: 100,
    estimatedDays: 14,
    dependencies: ['core-editor'],
    deliverables: [
      'AI generation API',
      'Streaming responses',
      'Quality scoring system',
      'Image input processing',
      'Voice input support'
    ],
    risks: []
  },
  {
    id: 'advanced-features',
    title: 'Advanced Features',
    description: 'Canvas system, design.md integration, multi-screen generation, prototyping, and agent manager',
    status: 'in-progress',
    progress: 75,
    estimatedDays: 21,
    dependencies: ['ai-integration'],
    deliverables: [
      'Infinite canvas workspace',
      'DESIGN.md integration',
      'Multi-screen generation',
      'Interactive prototyping',
      'Agent manager system'
    ],
    risks: [
      '3D performance optimization',
      'Real-time collaboration complexity'
    ]
  },
  {
    id: 'launch-readiness',
    title: 'Export & Launch',
    description: 'Export functionality, publishing, gallery, collaboration features, billing, and launch hardening',
    status: 'in-progress',
    progress: 60,
    estimatedDays: 14,
    dependencies: ['advanced-features'],
    deliverables: [
      'Code export system',
      'Publishing platform',
      'Public gallery',
      'Team collaboration',
      'Billing integration',
      'Performance optimization'
    ],
    risks: [
      'Payment provider integration',
      'Scalability challenges'
    ]
  }
]

export const getBuildFlow = (): BuildFlow[] => [
  {
    id: 'visitor-landing',
    step: 'Visitor lands on the marketing site and sees the platform story, proof, and launch path.',
    description: 'Marketing homepage with feature showcase, testimonials, and call-to-action',
    status: 'implemented',
    components: ['Homepage', 'HeroSection', 'FeatureCards', 'Testimonials'],
    apis: ['/api/featured-projects', '/api/testimonials'],
    tests: ['homepage-rendering', 'navigation-functional', 'cta-tracking']
  },
  {
    id: 'user-authentication',
    step: 'User signs in, triggers sync/webhooks, and enters guided onboarding.',
    description: 'Authentication flow with Clerk integration and user onboarding',
    status: 'implemented',
    components: ['SignIn', 'SignUp', 'OnboardingFlow'],
    apis: ['/api/auth/callback', '/api/user/profile'],
    tests: ['auth-flow', 'onboarding-completion', 'profile-creation']
  },
  {
    id: 'dashboard-experience',
    step: 'Dashboard surfaces projects, usage, recent generations, and quick-start paths.',
    description: 'Main dashboard with project management and quick actions',
    status: 'implemented',
    components: ['Dashboard', 'ProjectGrid', 'UsageStats', 'QuickActions'],
    apis: ['/api/projects', '/api/usage', '/api/recent'],
    tests: ['dashboard-loading', 'project-crud', 'stats-accuracy']
  },
  {
    id: 'editor-workspace',
    step: 'Editor opens into an infinite canvas with design, code, prototype, and agent workflows.',
    description: 'Main editor interface with canvas and tools',
    status: 'implemented',
    components: ['Editor', 'Canvas', 'ToolPanel', 'LayerPanel'],
    apis: ['/api/projects/[id]', '/api/design/save', '/api/ai/generate'],
    tests: ['editor-functionality', 'canvas-interactions', 'tool-operations']
  },
  {
    id: 'ai-generation',
    step: 'AI generation streams into the workspace, then persists versions and usage data.',
    description: 'AI-powered design generation with real-time streaming',
    status: 'implemented',
    components: ['AIGenerator', 'GenerationPanel', 'StreamingResponse'],
    apis: ['/api/ai/generate', '/api/ai/stream', '/api/usage/track'],
    tests: ['generation-quality', 'streaming-performance', 'usage-tracking']
  },
  {
    id: 'prototype-mode',
    step: 'Prototype mode expands into linked multi-screen flows with sharing and export.',
    description: 'Interactive prototyping with screen linking and sharing',
    status: 'in-progress',
    components: ['PrototypeMode', 'ScreenLinker', 'ShareModal'],
    apis: ['/api/prototypes', '/api/screens', '/api/shares'],
    tests: ['prototype-linking', 'sharing-functionality', 'export-accuracy']
  },
  {
    id: 'saas-complete',
    step: 'Billing, teams, collaboration, and publishing complete the SaaS lifecycle.',
    description: 'Complete SaaS features including billing and collaboration',
    status: 'in-progress',
    components: ['Billing', 'TeamManagement', 'Collaboration', 'Publishing'],
    apis: ['/api/billing', '/api/teams', '/api/collaborate', '/api/publish'],
    tests: ['billing-flow', 'team-permissions', 'real-time-sync', 'publishing-process']
  }
]

export const getBuildMetrics = (): BuildMetric[] => [
  {
    id: 'test-coverage',
    label: 'Test Coverage',
    value: 87,
    unit: '%',
    trend: 'up',
    target: 90,
    category: 'coverage'
  },
  {
    id: 'build-success',
    label: 'Build Success Rate',
    value: 98.5,
    unit: '%',
    trend: 'stable',
    target: 99,
    category: 'quality'
  },
  {
    id: 'api-response',
    label: 'API Response Time',
    value: 245,
    unit: 'ms',
    trend: 'down',
    target: 200,
    category: 'performance'
  },
  {
    id: 'feature-complete',
    label: 'Features Complete',
    value: 18,
    unit: '/20',
    trend: 'up',
    target: 20,
    category: 'progress'
  },
  {
    id: 'security-score',
    label: 'Security Score',
    value: 94,
    unit: '/100',
    trend: 'up',
    target: 95,
    category: 'quality'
  },
  {
    id: 'accessibility-score',
    label: 'Accessibility Score',
    value: 92,
    unit: '/100',
    trend: 'up',
    target: 95,
    category: 'quality'
  }
]

export const getMasterBuildPrompt = (): string => {
  return String.raw`══════════════════════════════════════════════════════════════════════
DESIGNOS — COMPLETE PRODUCTION BUILD SPECIFICATION
══════════════════════════════════════════════════════════════════════

Build DesignOS as an AI-native design operating system that delivers professional-grade design tools with exceptional user experience.

Non-negotiables:
- Production quality, not placeholder scaffolding
- Auth + validation + rate limiting + error handling on every public route
- Row-level security before launch on user-owned tables
- Accessibility compliance (WCAG AA) on all components
- Responsive design across all screen sizes
- Dark theme with gold accent consistency
- Comprehensive testing and error handling

Core stack:
- Next.js 15 App Router + TypeScript strict mode
- Tailwind CSS + shadcn/ui components
- Fabric.js canvas workspace
- Three.js for 3D features
- Anthropic Claude AI integration with streaming
- Prisma + PostgreSQL + RLS
- Clerk authentication
- Stripe billing integration
- Upstash Redis for rate limiting
- Sentry for error tracking

Core product surfaces:
- Infinite canvas workspace with zoom/pan
- AI-powered design generation with streaming
- Multi-screen generation and linking
- Interactive prototyping with hotspots
- Voice mode for design interaction
- Agent manager for task orchestration
- Real-time collaboration system
- Export to multiple frameworks (React, Vue, HTML)
- 3D spatial workspace
- Design system management

Security baseline:
- Server-only environment variables
- Zod validation on all API routes
- Rate limiting per endpoint
- Content Security Policy headers
- XSS and injection protection
- Secure session management
- Audit logging for sensitive operations
- Automated security testing

Quality standards:
- 90%+ test coverage requirement
- Accessibility compliance (WCAG AA)
- Performance budgets and monitoring
- Error boundaries and graceful fallbacks
- Comprehensive logging and monitoring
- Mobile-first responsive design
- Dark theme with gold accents throughout

Implementation phases:
1. Infrastructure & Security (7 days)
   - Auth, database, monitoring, CI/CD
2. Core Editor & Dashboard (10 days)
   - Project management, editor shell, CRUD
3. AI Generation System (14 days)
   - AI integration, streaming, quality gates
4. Advanced Features (21 days)
   - Canvas, prototyping, agents, 3D
5. Launch Readiness (14 days)
   - Export, publishing, billing, optimization

Success criteria:
- All features fully functional and tested
- Security audit passed with 95%+ score
- Accessibility compliance verified
- Performance benchmarks met
- User testing feedback positive
- Production deployment successful

Standard:
- If it is not secure, accessible, tested, and performant, it is not done.
`
}

// Dynamic Content Getters
export const getBuildSpecContent = {
  features: getBuildSpecFeatures,
  security: getBuildSecurityRules,
  checkpoints: getBuildCheckpoints,
  flow: getBuildFlow,
  metrics: getBuildMetrics,
  masterPrompt: getMasterBuildPrompt
}

// Content Filtering and Utilities
export const filterBuildSpec = <T extends Record<string, any>>(
  items: T[],
  filters: {
    status?: string
    category?: string
    priority?: string
    severity?: string
    search?: string
  }
): T[] => {
  return items.filter(item => {
    if (filters.status && item.status !== filters.status) return false
    if (filters.category && item.category !== filters.category) return false
    if (filters.priority && item.priority !== filters.priority) return false
    if (filters.severity && item.severity !== filters.severity) return false
    
    if (filters.search) {
      const searchLower = filters.search.toLowerCase()
      const searchableFields = ['feature', 'implementation', 'rule', 'title', 'description', 'step']
      const matchesSearch = searchableFields.some(field => 
        item[field] && item[field].toLowerCase().includes(searchLower)
      )
      if (!matchesSearch) return false
    }
    
    return true
  })
}

export const getBuildSpecStats = () => {
  const features = getBuildSpecFeatures()
  const security = getBuildSecurityRules()
  const checkpoints = getBuildCheckpoints()
  
  return {
    totalFeatures: features.length,
    exceededFeatures: features.filter(f => f.status === 'Exceeded').length,
    matchedFeatures: features.filter(f => f.status === 'Matched').length,
    inProgressFeatures: features.filter(f => f.status === 'In Progress').length,
    plannedFeatures: features.filter(f => f.status === 'Planned').length,
    
    totalSecurityRules: security.length,
    implementedSecurityRules: security.filter(s => s.implemented).length,
    criticalSecurityRules: security.filter(s => s.severity === 'critical').length,
    
    totalCheckpoints: checkpoints.length,
    completedCheckpoints: checkpoints.filter(c => c.status === 'completed').length,
    inProgressCheckpoints: checkpoints.filter(c => c.status === 'in-progress').length,
    pendingCheckpoints: checkpoints.filter(c => c.status === 'pending').length,
    
    overallProgress: Math.round(
      (features.filter(f => f.status === 'Exceeded' || f.status === 'Matched').length / features.length) * 100
    )
  }
}
