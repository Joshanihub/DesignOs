'use client'

import { useMemo, useState, useEffect } from 'react'
import Link from 'next/link'
import { 
  ArrowRight, 
  CheckCircle2, 
  Copy, 
  Shield, 
  Sparkles, 
  Wand2,
  TrendingUp,
  Clock,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Filter,
  Search,
  Download,
  Eye,
  GitBranch,
  Zap,
  Target,
  BarChart3,
  FileText,
  Users,
  Settings,
  Lock,
  Database,
  Globe,
  Code,
  Palette,
  Layers,
  Box
} from 'lucide-react'
import { 
  getBuildSpecContent,
  filterBuildSpec,
  getBuildSpecStats,
  type BuildSpecFeature,
  type BuildSecurityRule,
  type BuildCheckpoint,
  type BuildFlow,
  type BuildMetric
} from '@/lib/build-spec-data'
import { useScreenReader, useReducedMotion, useFocusManagement } from '@/hooks/use-accessibility'
import { Navigation } from '@/components/navigation'
import { SkipLink } from '@/components/accessibility/skip-link'
import {
  SkeletonBuildSpecOverview,
  SkeletonBuildSpecFeatures,
  SkeletonBuildSpecSecurity,
  SkeletonBuildSpecCheckpoints,
  SkeletonBuildSpecFlow,
  SkeletonBuildSpecTabs,
  SkeletonBuildSpecFilters,
  SkeletonBuildSpecPrompt
} from '@/components/loading/skeleton-build-spec'

function statusClasses(status: string) {
  const statusMap = {
    'Exceeded': 'border-emerald-400/30 bg-emerald-400/10 text-emerald-200',
    'Matched': 'border-sky-400/30 bg-sky-400/10 text-sky-200',
    'In Progress': 'border-amber-400/30 bg-amber-400/10 text-amber-200',
    'Planned': 'border-slate-400/30 bg-slate-400/10 text-slate-200',
    'completed': 'border-emerald-400/30 bg-emerald-400/10 text-emerald-200',
    'in-progress': 'border-amber-400/30 bg-amber-400/10 text-amber-200',
    'pending': 'border-slate-400/30 bg-slate-400/10 text-slate-200',
    'implemented': 'border-emerald-400/30 bg-emerald-400/10 text-emerald-200'
  }
  return statusMap[status as keyof typeof statusMap] || 'border-[var(--border)] bg-[var(--dark2)]/50 text-white'
}

function priorityClasses(priority: string) {
  const priorityMap = {
    'high': 'text-red-300 border-red-400/30',
    'medium': 'text-amber-300 border-amber-400/30',
    'low': 'text-slate-300 border-slate-400/30'
  }
  return priorityMap[priority as keyof typeof priorityMap] || 'text-white border-white/30'
}

function severityClasses(severity: string) {
  const severityMap = {
    'critical': 'text-red-300 bg-red-400/10 border-red-400/30',
    'high': 'text-orange-300 bg-orange-400/10 border-orange-400/30',
    'medium': 'text-amber-300 bg-amber-400/10 border-amber-400/30',
    'low': 'text-slate-300 bg-slate-400/10 border-slate-400/30'
  }
  return severityMap[severity as keyof typeof severityMap] || 'text-white bg-[var(--dark2)]/50 border-[var(--border)]'
}

function categoryIcon(category: string) {
  const iconMap = {
    'core': <Box className="h-4 w-4" />,
    'ai': <Sparkles className="h-4 w-4" />,
    'collaboration': <Users className="h-4 w-4" />,
    'export': <Download className="h-4 w-4" />,
    'security': <Lock className="h-4 w-4" />,
    'authentication': <Shield className="h-4 w-4" />,
    'validation': <CheckCircle className="h-4 w-4" />,
    'database': <Database className="h-4 w-4" />,
    'infrastructure': <Globe className="h-4 w-4" />,
    'compliance': <FileText className="h-4 w-4" />
  }
  return iconMap[category as keyof typeof iconMap] || <Settings className="h-4 w-4" />
}

export default function BuildSpecPage() {
  const [copied, setCopied] = useState(false)
  const [filters, setFilters] = useState({
    status: '',
    category: '',
    priority: '',
    severity: '',
    search: ''
  })
  const [activeTab, setActiveTab] = useState<'overview' | 'features' | 'security' | 'checkpoints' | 'flow'>('overview')
  const [isLoading, setIsLoading] = useState(true)
  
  const { announce: announceToScreenReader } = useScreenReader()
  const { skipToContent } = useFocusManagement(false)

  // Simulate loading state
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false)
      announceToScreenReader('Build specification page loaded')
    }, 1500)
    return () => clearTimeout(timer)
  }, [announceToScreenReader])

  // Dynamic data
  const features = useMemo(() => {
    const allFeatures = getBuildSpecContent.features()
    return filters.search || filters.status || filters.category || filters.priority 
      ? filterBuildSpec(allFeatures, filters) as BuildSpecFeature[]
      : allFeatures
  }, [filters])

  const security = useMemo(() => {
    const allSecurity = getBuildSpecContent.security()
    return filters.search || filters.severity || filters.category
      ? filterBuildSpec(allSecurity, filters) as BuildSecurityRule[]
      : allSecurity
  }, [filters])

  const checkpoints = useMemo(() => getBuildSpecContent.checkpoints(), [])
  const flow = useMemo(() => getBuildSpecContent.flow(), [])
  const metrics = useMemo(() => getBuildSpecContent.metrics(), [])
  const masterPrompt = useMemo(() => getBuildSpecContent.masterPrompt(), [])
  const stats = useMemo(() => getBuildSpecStats(), [])

  const promptStats = useMemo(
    () => ({
      lines: masterPrompt.split('\n').length,
      chars: masterPrompt.length,
      words: masterPrompt.split(/\s+/).length
    }),
    [masterPrompt]
  )

  const handleCopy = async () => {
    await navigator.clipboard.writeText(masterPrompt)
    setCopied(true)
    announceToScreenReader('Build prompt copied to clipboard')
    window.setTimeout(() => {
      setCopied(false)
    }, 2000)
  }

  const handleFilterChange = (key: string, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }))
    announceToScreenReader(`Filter ${key} changed to ${value}`)
  }

  const handleTabChange = (tab: typeof activeTab) => {
    setActiveTab(tab)
    announceToScreenReader(`Switched to ${tab} tab`)
  }

  const filteredCount = {
    features: features.length,
    security: security.length,
    checkpoints: checkpoints.length,
    flow: flow.length
  }

  // Show loading skeleton
  if (isLoading) {
    return (
      <main className="pt-24 min-h-screen bg-[radial-gradient(circle_at_top,rgba(201,169,110,0.18),transparent_28%),linear-gradient(180deg,#050402_0%,#0b0907_100%)] text-[var(--text)]">
        <SkipLink />
        <Navigation />
        <div className="mx-auto max-w-7xl px-6 py-10 md:px-10 md:py-14">
          <div className="mb-10 flex flex-col gap-6 border-b border-[var(--border)] pb-10">
            <div className="inline-flex w-fit items-center gap-2 rounded-full border border-[var(--gold)]/25 bg-[var(--gold)]/10 px-4 py-2 text-xs uppercase tracking-[0.3em] text-[var(--gold)]">
              <GitBranch className="h-4 w-4" />
              DesignOS Build Specification
            </div>
            <div className="grid gap-6 lg:grid-cols-[1.4fr_0.8fr]">
              <div>
                <div className="h-12 w-96 rounded bg-[var(--dark2)]" />
                <div className="mt-5 h-4 w-80 rounded bg-[var(--dark2)]" />
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
                <div className="h-20 rounded-2xl border border-[var(--border)] bg-[var(--dark2)]/50" />
                <div className="h-20 rounded-2xl border border-[var(--border)] bg-[var(--dark2)]/50" />
              </div>
            </div>
            <SkeletonBuildSpecTabs />
            <SkeletonBuildSpecFilters />
          </div>
          
          {activeTab === 'overview' && <SkeletonBuildSpecOverview />}
          {activeTab === 'features' && <SkeletonBuildSpecFeatures />}
          {activeTab === 'security' && <SkeletonBuildSpecSecurity />}
          {activeTab === 'checkpoints' && <SkeletonBuildSpecCheckpoints />}
          {activeTab === 'flow' && <SkeletonBuildSpecFlow />}
          
          <SkeletonBuildSpecPrompt />
        </div>
      </main>
    )
  }

  return (
    <main className="pt-24 min-h-screen bg-[radial-gradient(circle_at_top,rgba(201,169,110,0.18),transparent_28%),linear-gradient(180deg,#050402_0%,#0b0907_100%)] text-[var(--text)]">
      <SkipLink />
      <Navigation />
      <div className="mx-auto max-w-7xl px-6 py-10 md:px-10 md:py-14">
        <div className="mb-10 flex flex-col gap-6 border-b border-[var(--border)] pb-10">
          <header className="space-y-6">
            <div className="inline-flex w-fit items-center gap-2 rounded-full border border-[var(--gold)]/25 bg-[var(--gold)]/10 px-4 py-2 text-xs uppercase tracking-[0.3em] text-[var(--gold)]">
              <GitBranch className="h-4 w-4" />
              DesignOS Build Specification
            </div>

            <div className="grid gap-6 lg:grid-cols-[1.4fr_0.8fr]">
              <div>
                <h1 className="max-w-4xl font-[var(--font-display)] text-4xl leading-tight md:text-6xl">
                  Complete build specification with real-time progress tracking.
                </h1>
                <p className="mt-5 max-w-3xl text-sm leading-7 text-[var(--text-muted)] md:text-base">
                  Track feature implementation, security compliance, build checkpoints, and access the master build prompt for agent-driven development.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
                <div className="rounded-2xl border border-[var(--border)] bg-[var(--dark2)]/50 p-5">
                  <div className="text-xs uppercase tracking-[0.25em] text-[var(--text-muted)]">Progress</div>
                  <div className="mt-3 text-3xl font-semibold text-white">{stats.overallProgress}%</div>
                  <div className="mt-1 text-sm text-[var(--text-muted)]">overall completion</div>
                </div>
                <div className="rounded-2xl border border-[var(--border)] bg-[var(--dark2)]/50 p-5">
                  <div className="text-xs uppercase tracking-[0.25em] text-[var(--text-muted)]">Features</div>
                  <div className="mt-3 text-3xl font-semibold text-white">{stats.exceededFeatures + stats.matchedFeatures}/{stats.totalFeatures}</div>
                  <div className="mt-1 text-sm text-[var(--text-muted)]">implemented</div>
                </div>
              </div>
            </div>
          </header>

          
          <div className="flex flex-wrap gap-3">
            <Link
              href="/ai-generator"
              className="inline-flex items-center gap-2 rounded-xl bg-[var(--gold)] px-5 py-3 text-sm font-semibold text-[var(--dark)] transition hover:bg-[var(--gold-light)]"
            >
              <Zap className="h-4 w-4" />
              Open AI Studio
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--dark2)]/50 px-5 py-3 text-sm text-white transition hover:bg-[var(--dark2)]"
            >
              <Layers className="h-4 w-4" />
              Open Dashboard
            </Link>
          </div>
        </div>

        {/* Navigation Tabs - Fixed position away from navbar */}
        <div className="mt-8 mb-8">
          <div className="flex flex-wrap gap-2 mb-6" role="tablist" aria-label="Build specification sections">
            {[
              { id: 'overview', label: 'Overview', icon: BarChart3 },
              { id: 'features', label: 'Features', icon: Zap },
              { id: 'security', label: 'Security', icon: Shield },
              { id: 'checkpoints', label: 'Checkpoints', icon: Target },
              { id: 'flow', label: 'Flow', icon: GitBranch }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => handleTabChange(tab.id as any)}
                role="tab"
                aria-selected={activeTab === tab.id}
                aria-controls={`${tab.id}-panel`}
                className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                  activeTab === tab.id
                    ? 'bg-[var(--gold)] text-[var(--dark)]'
                    : 'bg-[var(--dark2)]/50 text-white hover:bg-[var(--dark2)]'
                }`}
              >
                <tab.icon className="h-4 w-4" />
                {tab.label}
                {tab.id !== 'overview' && (
                  <span className="rounded-full bg-[var(--dark2)] px-2 py-0.5 text-xs">
                    {filteredCount[tab.id as keyof typeof filteredCount]}
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* Filters */}
          {activeTab !== 'overview' && (
            <div className="flex flex-wrap gap-3" role="search" aria-label="Filter build specification data">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
                <input
                  type="text"
                  placeholder="Search..."
                  value={filters.search}
                  onChange={(e) => handleFilterChange('search', e.target.value)}
                  className="pl-10 pr-4 py-2 rounded-lg bg-[var(--dark2)]/50 border border-[var(--border)] text-white placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--gold)] focus:ring-1 focus:ring-[var(--gold)]"
                  aria-label="Search build specification"
                />
              </div>
              
              {activeTab === 'features' && (
                <>
                  <select
                    value={filters.status}
                    onChange={(e) => handleFilterChange('status', e.target.value)}
                    className="px-4 py-2 rounded-lg bg-[var(--dark2)]/50 border border-[var(--border)] text-white focus:outline-none focus:border-[var(--gold)]"
                    aria-label="Filter by status"
                  >
                    <option value="">All Status</option>
                    <option value="Exceeded">Exceeded</option>
                    <option value="Matched">Matched</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Planned">Planned</option>
                  </select>
                  <select
                    value={filters.category}
                    onChange={(e) => handleFilterChange('category', e.target.value)}
                    className="px-4 py-2 rounded-lg bg-[var(--dark2)]/50 border border-[var(--border)] text-white focus:outline-none focus:border-[var(--gold)]"
                    aria-label="Filter by category"
                  >
                    <option value="">All Categories</option>
                    <option value="core">Core</option>
                    <option value="ai">AI</option>
                    <option value="collaboration">Collaboration</option>
                    <option value="export">Export</option>
                    <option value="security">Security</option>
                  </select>
                </>
              )}
              
              {activeTab === 'security' && (
                <select
                  value={filters.severity}
                  onChange={(e) => handleFilterChange('severity', e.target.value)}
                  className="px-4 py-2 rounded-lg bg-[var(--dark2)]/50 border border-[var(--border)] text-white focus:outline-none focus:border-[var(--gold)]"
                  aria-label="Filter by severity"
                >
                  <option value="">All Severities</option>
                  <option value="critical">Critical</option>
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
              )}
            </div>
          )}
        </div>

        {/* Tab Content */}
        <div id="main-content" tabIndex={-1}>

          {activeTab === 'overview' && (
            <div id="overview-panel" role="tabpanel" aria-labelledby="overview-tab" className="space-y-10">
              {/* Metrics Dashboard */}
              <section>
                <div className="mb-6 flex items-center gap-3">
                  <BarChart3 className="h-5 w-5 text-[var(--gold)]" />
                  <h2 className="font-[var(--font-display)] text-2xl md:text-3xl">Build Metrics</h2>
                </div>
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {metrics.map((metric) => (
                    <div key={metric.id} className="rounded-2xl border border-[var(--border)] bg-[var(--dark2)]/50 p-6">
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="text-xs uppercase tracking-[0.25em] text-[var(--text-muted)]">{metric.label}</div>
                          <div className="mt-2 text-2xl font-semibold text-white">
                            {metric.value}
                            <span className="ml-1 text-sm font-normal text-[var(--text-muted)]">{metric.unit}</span>
                          </div>
                          {metric.target && (
                            <div className="mt-1 text-xs text-[var(--text-muted)]">
                              Target: {metric.target}{metric.unit}
                            </div>
                          )}
                        </div>
                        <div className={`flex items-center gap-1 text-xs ${
                          metric.trend === 'up' ? 'text-emerald-300' :
                          metric.trend === 'down' ? 'text-red-300' :
                          'text-slate-300'
                        }`}>
                          {metric.trend === 'up' && <TrendingUp className="h-3 w-3" />}
                          {metric.trend === 'down' && <AlertTriangle className="h-3 w-3" />}
                          {metric.trend || 'stable'}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

            {/* Progress Overview */}
            <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
              <section className="rounded-3xl border border-[var(--border)] bg-[var(--dark2)]/50 p-6">
                <div className="mb-4 flex items-center gap-3">
                  <Target className="h-5 w-5 text-[var(--gold)]" />
                  <h2 className="font-[var(--font-display)] text-2xl">Feature Progress</h2>
                </div>
                <div className="space-y-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-[var(--text-muted)]">Exceeded</span>
                    <span className="text-emerald-300">{stats.exceededFeatures} features</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-[var(--text-muted)]">Matched</span>
                    <span className="text-sky-300">{stats.matchedFeatures} features</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-[var(--text-muted)]">In Progress</span>
                    <span className="text-amber-300">{stats.inProgressFeatures} features</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-[var(--text-muted)]">Planned</span>
                    <span className="text-slate-300">{stats.plannedFeatures} features</span>
                  </div>
                  <div className="mt-4 pt-4 border-t border-[var(--border)]">
                    <div className="flex justify-between">
                      <span className="font-medium text-white">Total Progress</span>
                      <span className="font-semibold text-[var(--gold)]">{stats.overallProgress}%</span>
                    </div>
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-[var(--dark2)]">
                      <div 
                        className="h-full bg-gradient-to-r from-[var(--gold)] to-[var(--gold-light)] transition-all duration-500"
                        style={{ width: `${stats.overallProgress}%` }}
                      />
                    </div>
                  </div>
                </div>
              </section>

              <section className="rounded-3xl border border-[var(--border)] bg-[var(--dark2)]/50 p-6">
                <div className="mb-4 flex items-center gap-3">
                  <Shield className="h-5 w-5 text-[var(--gold)]" />
                  <h2 className="font-[var(--font-display)] text-2xl">Security Status</h2>
                </div>
                <div className="space-y-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-[var(--text-muted)]">Implemented Rules</span>
                    <span className="text-emerald-300">{stats.implementedSecurityRules}/{stats.totalSecurityRules}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-[var(--text-muted)]">Critical Rules</span>
                    <span className="text-red-300">{stats.criticalSecurityRules}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-[var(--text-muted)]">Security Score</span>
                    <span className="text-emerald-300">94/100</span>
                  </div>
                  <div className="mt-4 pt-4 border-t border-[var(--border)]">
                    <div className="flex justify-between">
                      <span className="font-medium text-white">Compliance</span>
                      <span className="font-semibold text-emerald-300">100%</span>
                    </div>
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-[var(--dark2)]">
                      <div className="h-full bg-emerald-400 transition-all duration-500" style={{ width: '100%' }} />
                    </div>
                  </div>
                </div>
              </section>
            </div>
          </div>
        )}

        {activeTab === 'features' && (
          <section className="mb-10">
            <div className="mb-6 flex items-center gap-3">
              <Zap className="h-5 w-5 text-[var(--gold)]" />
              <h2 className="font-[var(--font-display)] text-2xl md:text-3xl">Feature Implementation</h2>
            </div>
            <div className="overflow-hidden rounded-3xl border border-[var(--border)] bg-black/20">
              <div className="grid grid-cols-[1fr_1.2fr_auto_auto] gap-4 border-b border-[var(--border)] px-5 py-4 text-xs uppercase tracking-[0.2em] text-[var(--text-muted)]">
                <div>Feature</div>
                <div>Implementation</div>
                <div>Status</div>
                <div>Priority</div>
              </div>
              {features.map((item) => (
                <div
                  key={item.id}
                  className="grid grid-cols-1 gap-3 border-b border-[var(--border)] px-5 py-5 last:border-b-0 md:grid-cols-[1fr_1.2fr_auto_auto]"
                >
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      {categoryIcon(item.category)}
                      <div className="font-medium text-white">{item.feature}</div>
                    </div>
                    <div className="text-xs text-[var(--text-muted)]">{item.category}</div>
                  </div>
                  <div className="text-sm leading-6 text-[var(--text-muted)]">{item.implementation}</div>
                  <div>
                    <span className={`inline-flex rounded-full border px-3 py-1 text-xs font-medium ${statusClasses(item.status)}`}>
                      {item.status}
                    </span>
                  </div>
                  <div>
                    <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-1 text-xs font-medium ${priorityClasses(item.priority)}`}>
                      {item.priority}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {activeTab === 'security' && (
          <section className="mb-10">
            <div className="mb-6 flex items-center gap-3">
              <Shield className="h-5 w-5 text-[var(--gold)]" />
              <h2 className="font-[var(--font-display)] text-2xl md:text-3xl">Security Baseline</h2>
            </div>
            <div className="space-y-3">
              {security.map((rule) => (
                <div key={rule.id} className="rounded-2xl border border-[var(--border)] bg-black/20 p-5">
                  <div className="flex items-start gap-4">
                    <div className={`mt-1 rounded-lg border p-2 ${severityClasses(rule.severity)}`}>
                      {categoryIcon(rule.category)}
                    </div>
                    <div className="flex-1 space-y-3">
                      <div className="flex items-start justify-between gap-4">
                        <p className="text-sm leading-6 text-[var(--text-muted)]">{rule.rule}</p>
                        <div className="flex flex-col items-end gap-2">
                          <span className={`inline-flex rounded-full border px-2 py-1 text-xs font-medium ${severityClasses(rule.severity)}`}>
                            {rule.severity}
                          </span>
                          {rule.implemented ? (
                            <span className="flex items-center gap-1 text-xs text-emerald-300">
                              <CheckCircle className="h-3 w-3" />
                              Implemented
                            </span>
                          ) : (
                            <span className="flex items-center gap-1 text-xs text-slate-300">
                              <XCircle className="h-3 w-3" />
                              Pending
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-4 text-xs text-[var(--text-muted)]">
                        <span>{rule.category}</span>
                        {rule.testRequired && (
                          <span className="flex items-center gap-1">
                            <FileText className="h-3 w-3" />
                            Test Required
                          </span>
                        )}
                        <span>Documentation: {rule.documentation}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {activeTab === 'checkpoints' && (
          <section className="mb-10">
            <div className="mb-6 flex items-center gap-3">
              <Target className="h-5 w-5 text-[var(--gold)]" />
              <h2 className="font-[var(--font-display)] text-2xl md:text-3xl">Build Checkpoints</h2>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              {checkpoints.map((checkpoint) => (
                <div key={checkpoint.id} className="rounded-3xl border border-[var(--border)] bg-[var(--dark2)]/50 p-6">
                  <div className="mb-4 flex items-start justify-between gap-4">
                    <div>
                      <h3 className="font-semibold text-white">{checkpoint.title}</h3>
                      <p className="mt-1 text-sm text-[var(--text-muted)]">{checkpoint.description}</p>
                    </div>
                    <span className={`inline-flex rounded-full border px-3 py-1 text-xs font-medium ${statusClasses(checkpoint.status)}`}>
                      {checkpoint.status}
                    </span>
                  </div>
                  
                  <div className="mb-4">
                    <div className="flex items-center justify-between text-sm mb-2">
                      <span className="text-[var(--text-muted)]">Progress</span>
                      <span className="text-white">{checkpoint.progress}%</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-[var(--dark2)]">
                      <div 
                        className="h-full bg-gradient-to-r from-[var(--gold)] to-[var(--gold-light)] transition-all duration-500"
                        style={{ width: `${checkpoint.progress}%` }}
                      />
                    </div>
                  </div>

                  <div className="space-y-3 text-xs">
                    <div className="flex items-center gap-2">
                      <Clock className="h-3 w-3 text-[var(--text-muted)]" />
                      <span className="text-[var(--text-muted)]">Estimate:</span>
                      <span className="text-white">{checkpoint.estimatedDays} days</span>
                    </div>
                    
                    {checkpoint.deliverables.length > 0 && (
                      <div>
                        <div className="mb-2 text-[var(--text-muted)]">Deliverables:</div>
                        <div className="space-y-1">
                          {checkpoint.deliverables.map((deliverable, index) => (
                            <div key={index} className="flex items-center gap-2">
                              <CheckCircle2 className="h-3 w-3 text-emerald-300" />
                              <span className="text-white">{deliverable}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    
                    {checkpoint.risks.length > 0 && (
                      <div>
                        <div className="mb-2 text-[var(--text-muted)]">Risks:</div>
                        <div className="space-y-1">
                          {checkpoint.risks.map((risk, index) => (
                            <div key={index} className="flex items-center gap-2">
                              <AlertTriangle className="h-3 w-3 text-amber-300" />
                              <span className="text-amber-200">{risk}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {activeTab === 'flow' && (
          <section className="mb-10">
            <div className="mb-6 flex items-center gap-3">
              <GitBranch className="h-5 w-5 text-[var(--gold)]" />
              <h2 className="font-[var(--font-display)] text-2xl md:text-3xl">Product Flow</h2>
            </div>
            <div className="space-y-4">
              {flow.map((step, index) => (
                <div key={step.id} className="rounded-2xl border border-[var(--border)] bg-black/20 p-5">
                  <div className="flex gap-4">
                    <div className="flex h-8 w-8 flex-none items-center justify-center rounded-xl bg-[var(--gold)] text-sm font-semibold text-[var(--dark)]">
                      {index + 1}
                    </div>
                    <div className="flex-1 space-y-3">
                      <div>
                        <p className="text-sm leading-6 text-[var(--text-muted)]">{step.step}</p>
                        <p className="mt-1 text-xs text-[var(--text-muted)]">{step.description}</p>
                      </div>
                      
                      <div className="flex items-center gap-4">
                        <span className={`inline-flex rounded-full border px-3 py-1 text-xs font-medium ${statusClasses(step.status)}`}>
                          {step.status}
                        </span>
                        
                        <div className="flex items-center gap-3 text-xs text-[var(--text-muted)]">
                          <span className="flex items-center gap-1">
                            <Box className="h-3 w-3" />
                            {step.components.length} components
                          </span>
                          <span className="flex items-center gap-1">
                            <Globe className="h-3 w-3" />
                            {step.apis.length} APIs
                          </span>
                          <span className="flex items-center gap-1">
                            <FileText className="h-3 w-3" />
                            {step.tests.length} tests
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        <section className="rounded-3xl border border-[var(--border)] bg-[#090805] shadow-[0_30px_100px_rgba(0,0,0,0.35)]">
          <div className="flex flex-col gap-4 border-b border-[var(--border)] px-6 py-5 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="font-[var(--font-display)] text-2xl">Master Build Prompt</h2>
              <p className="mt-1 text-sm text-[var(--text-muted)]">
                Copy this into your coding agent or use it as the implementation contract.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <div className="text-right text-sm text-[var(--text-muted)]">
                <div>{promptStats.lines} lines</div>
                <div>{promptStats.words} words</div>
              </div>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--gold)]/30 bg-[var(--gold)]/10 px-4 py-2 text-sm font-medium text-[var(--gold)] transition hover:bg-[var(--gold)]/20"
              >
                <Copy className="h-4 w-4" />
                {copied ? 'Copied!' : 'Copy Prompt'}
              </button>
            </div>
          </div>
          <div className="max-h-[42rem] overflow-auto">
            <pre className="px-6 py-6 text-xs leading-6 text-slate-200 md:text-sm">
              <code>{masterPrompt}</code>
            </pre>
          </div>
        </section>
        </div>

        
        {/* Quick Actions */}
        <div className="mt-10 flex flex-wrap gap-3 border-t border-[var(--border)] pt-8">
          <Link
            href="/docs"
            className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--dark2)]/50 px-5 py-3 text-sm text-white transition hover:bg-[var(--dark2)]"
          >
            <FileText className="h-4 w-4" />
            View Documentation
          </Link>
          <Link
            href="/api/build-spec/export"
            className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--dark2)]/50 px-5 py-3 text-sm text-white transition hover:bg-[var(--dark2)]"
          >
            <Download className="h-4 w-4" />
            Export as JSON
          </Link>
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--dark2)]/50 px-5 py-3 text-sm text-white transition hover:bg-[var(--dark2)]"
          >
            <Eye className="h-4 w-4" />
            Print View
          </button>
        </div>
      </div>
    </main>
  )
}

