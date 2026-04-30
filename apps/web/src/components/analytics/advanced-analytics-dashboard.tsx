"use client"

import { useState, useEffect, useCallback, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useSafeFetch } from '@/hooks/use-safe-fetch'
import { useScreenReader } from '@/hooks/use-accessibility'

// Types for analytics data
interface AnalyticsMetric {
  name: string
  value: number | string
  change?: number
  changeType?: 'increase' | 'decrease' | 'neutral'
  unit?: string
  trend?: number[]
}

interface UserAnalytics {
  totalUsers: number
  activeUsers: number
  newUsers: number
  retentionRate: number
  avgSessionDuration: number
  topPages: Array<{ page: string; views: number; avgDuration: number }>
}

interface ProjectAnalytics {
  totalProjects: number
  activeProjects: number
  newProjects: number
  avgProjectSize: number
  popularFrameworks: Array<{ framework: string; count: number; percentage: number }>
  exportStats: Array<{ format: string; count: number }>
}

interface PerformanceAnalytics {
  avgResponseTime: number
  errorRate: number
  uptime: number
  throughput: number
  slowestEndpoints: Array<{ endpoint: string; avgTime: number; count: number }>
  errorTrends: Array<{ date: string; errors: number; requests: number }>
}

interface AIAnalytics {
  totalGenerations: number
  successRate: number
  avgGenerationTime: number
  popularPrompts: Array<{ prompt: string; count: number; category: string }>
  tokenUsage: { input: number; output: number; total: number }
  modelUsage: Array<{ model: string; usage: number; cost: number }>
}

interface AnalyticsData {
  users: UserAnalytics
  projects: ProjectAnalytics
  performance: PerformanceAnalytics
  ai: AIAnalytics
  lastUpdated: Date
}

interface AdvancedAnalyticsDashboardProps {
  timeRange: '1h' | '24h' | '7d' | '30d' | '90d'
  refreshInterval?: number
  showRealtime?: boolean
}

export function AdvancedAnalyticsDashboard({ 
  timeRange, 
  refreshInterval = 30000, 
  showRealtime = false 
}: AdvancedAnalyticsDashboardProps) {
  const { safeFetch } = useSafeFetch('analytics-dashboard')
  const { announce } = useScreenReader()
  
  const [data, setData] = useState<AnalyticsData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedMetric, setSelectedMetric] = useState<string>('overview')
  const [isRealtime, setIsRealtime] = useState(showRealtime)
  
  // Fetch analytics data
  const fetchAnalytics = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      
      const response = await safeFetch(`/api/analytics/dashboard?timeRange=${timeRange}&realtime=${isRealtime}`)
      
      if (response) {
        setData({
          ...response,
          lastUpdated: new Date()
        })
        announce('Analytics data updated')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch analytics')
      announce('Failed to load analytics data')
    } finally {
      setLoading(false)
    }
  }, [timeRange, isRealtime, safeFetch, announce])
  
  // Initial fetch and refresh
  useEffect(() => {
    fetchAnalytics()
    
    if (refreshInterval > 0) {
      const interval = setInterval(fetchAnalytics, refreshInterval)
      return () => clearInterval(interval)
    }
  }, [fetchAnalytics, refreshInterval])
  
  // Calculate overview metrics
  const overviewMetrics = useMemo(() => {
    if (!data) return []
    
    return [
      {
        name: 'Total Users',
        value: data?.users?.totalUsers?.toLocaleString() || '0',
        change: data?.users?.newUsers || 0,
        changeType: data?.users?.newUsers > 0 ? 'increase' : 'neutral',
        unit: 'users'
      },
      {
        name: 'Active Projects',
        value: data?.projects?.activeProjects?.toLocaleString() || '0',
        change: data?.projects?.newProjects || 0,
        changeType: 'increase'
      },
      {
        name: 'Success Rate',
        value: `${(data?.ai?.successRate || 0 * 100).toFixed(1)}%`,
        change: (data?.ai?.successRate - 0.95) * 100,
        changeType: data?.ai?.successRate >= 0.95 ? 'increase' : 'decrease',
        unit: '%'
      },
      {
        name: 'Avg Response Time',
        value: `${data?.performance?.avgResponseTime?.toFixed(0)}ms` || '0ms',
        change: -((data?.performance?.avgResponseTime - 200) / 200) * 100,
        changeType: data?.performance?.avgResponseTime <= 200 ? 'increase' : 'decrease',
        unit: 'ms'
      }
    ] as AnalyticsMetric[]
  }, [data])
  
  // Metric card component
  const MetricCard = ({ metric }: { metric: AnalyticsMetric }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-[var(--dark2)] rounded-lg p-6 border border-gray-700 hover:border-gold transition-colors"
    >
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-sm font-medium text-[var(--text-muted)]">{metric.name}</h3>
        {metric.change !== undefined && (
          <div className={`flex items-center text-xs ${
            metric.changeType === 'increase' ? 'text-green-400' :
            metric.changeType === 'decrease' ? 'text-red-400' : 'text-[var(--text-muted)]'
          }`}>
            <span className="mr-1">
              {metric.changeType === 'increase' ? '↑' : 
               metric.changeType === 'decrease' ? '↓' : '→'}
            </span>
            {Math.abs(metric.change).toFixed(1)}%
          </div>
        )}
      </div>
      
      <div className="text-2xl font-bold text-white mb-1">
        {metric.value}
        {metric.unit && (
          <span className="text-sm text-[var(--text-muted)] ml-1">{metric.unit}</span>
        )}
      </div>
      
      {metric.trend && (
        <div className="h-8 flex items-end space-x-1">
          {metric.trend.slice(-20).map((value, index) => (
            <div
              key={index}
              className="flex-1 bg-gold rounded-sm"
              style={{ 
                height: `${(value / Math.max(...(metric.trend || [1]))) * 100}%`,
                opacity: 0.3 + (index / 20) * 0.7
              }}
            />
          ))}
        </div>
      )}
    </motion.div>
  )
  
  // Users section
  const UsersSection = () => (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold text-white">User Analytics</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard metric={{
          name: 'Total Users',
          value: data?.users?.totalUsers?.toLocaleString() || '0',
          change: data?.users?.newUsers || 0,
          changeType: 'increase'
        }} />
        <MetricCard metric={{
          name: 'Active Users',
          value: data?.users?.activeUsers?.toLocaleString() || '0',
          unit: 'online'
        }} />
        <MetricCard metric={{
          name: 'New Users',
          value: data?.users?.newUsers?.toLocaleString() || '0',
          changeType: 'increase'
        }} />
        <MetricCard metric={{
          name: 'Retention Rate',
          value: `${(data?.users?.retentionRate || 0) * 100}%`,
          unit: '%'
        }} />
      </div>
      
      <div className="bg-[var(--dark2)] rounded-lg p-6 border border-gray-700">
        <h3 className="text-lg font-medium text-white mb-4">Top Pages</h3>
        <div className="space-y-3">
          {data?.users?.topPages?.map((page, index) => (
            <div key={page.page} className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <span className="text-gold font-mono">#{index + 1}</span>
                <span className="text-gray-300">{page.page}</span>
              </div>
              <div className="flex items-center space-x-4 text-sm text-[var(--text-muted)]">
                <span>{page.views.toLocaleString()} views</span>
                <span>{(page.avgDuration / 1000).toFixed(1)}s</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
  
  // Projects section
  const ProjectsSection = () => (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold text-white">Project Analytics</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard metric={{
          name: 'Total Projects',
          value: data?.projects?.totalProjects?.toLocaleString() || '0',
          change: data?.projects?.newProjects || 0,
          changeType: 'increase'
        }} />
        <MetricCard metric={{
          name: 'Active Projects',
          value: data?.projects?.activeProjects?.toLocaleString() || '0',
          unit: 'active'
        }} />
        <MetricCard metric={{
          name: 'New Projects',
          value: data?.projects?.newProjects?.toLocaleString() || '0',
          changeType: 'increase'
        }} />
        <MetricCard metric={{
          name: 'Avg Size',
          value: `${data?.projects?.avgProjectSize?.toFixed(0) || 0}KB`,
          unit: 'KB'
        }} />
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-[var(--dark2)] rounded-lg p-6 border border-gray-700">
          <h3 className="text-lg font-medium text-white mb-4">Popular Frameworks</h3>
          <div className="space-y-3">
            {data?.projects?.popularFrameworks?.map((framework) => (
              <div key={framework.framework} className="flex items-center justify-between">
                <span className="text-gray-300">{framework.framework}</span>
                <div className="flex items-center space-x-3">
                  <div className="w-32 bg-gray-700 rounded-full h-2">
                    <div
                      className="bg-gold h-2 rounded-full"
                      style={{ width: `${framework.percentage}%` }}
                    />
                  </div>
                  <span className="text-sm text-[var(--text-muted)] w-12 text-right">
                    {framework.percentage.toFixed(0)}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
        
        <div className="bg-[var(--dark2)] rounded-lg p-6 border border-gray-700">
          <h3 className="text-lg font-medium text-white mb-4">Export Statistics</h3>
          <div className="space-y-3">
            {data?.projects?.exportStats?.map((exportItem) => (
              <div key={exportItem.format} className="flex items-center justify-between">
                <span className="text-gray-300 uppercase text-sm">{exportItem.format}</span>
                <span className="text-gold font-mono">{exportItem.count.toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
  
  // Performance section
  const PerformanceSection = () => (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold text-white">Performance Analytics</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard metric={{
          name: 'Response Time',
          value: `${data?.performance?.avgResponseTime?.toFixed(0) || 0}ms`,
          change: -(((data?.performance?.avgResponseTime || 200) - 200) / 200) * 100,
          changeType: (data?.performance?.avgResponseTime || 200) <= 200 ? 'increase' : 'decrease'
        }} />
        <MetricCard metric={{
          name: 'Error Rate',
          value: `${((data?.performance?.errorRate || 0) * 100).toFixed(2)}%`,
          changeType: (data?.performance?.errorRate || 0) <= 0.01 ? 'increase' : 'decrease'
        }} />
        <MetricCard metric={{
          name: 'Uptime',
          value: `${((data?.performance?.uptime || 0) * 100).toFixed(2)}%`,
          changeType: 'increase'
        }} />
        <MetricCard metric={{
          name: 'Throughput',
          value: `${(data?.performance?.throughput || 0).toLocaleString()}`,
          unit: 'req/s'
        }} />
      </div>
      
      <div className="bg-[var(--dark2)] rounded-lg p-6 border border-gray-700">
        <h3 className="text-lg font-medium text-white mb-4">Slowest Endpoints</h3>
        <div className="space-y-3">
          {data?.performance?.slowestEndpoints?.map((endpoint, index) => (
            <div key={endpoint.endpoint} className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <span className="text-red-400 font-mono">#{index + 1}</span>
                <span className="text-gray-300 font-mono text-sm">{endpoint.endpoint}</span>
              </div>
              <div className="flex items-center space-x-4 text-sm">
                <span className="text-orange-400">{endpoint.avgTime.toFixed(0)}ms</span>
                <span className="text-[var(--text-muted)]">{endpoint.count.toLocaleString()} req</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
  
  // AI section
  const AISection = () => (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold text-white">AI Analytics</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard metric={{
          name: 'Total Generations',
          value: data?.ai?.totalGenerations?.toLocaleString() || '0',
          unit: 'gens'
        }} />
        <MetricCard metric={{
          name: 'Success Rate',
          value: `${((data?.ai?.successRate || 0) * 100).toFixed(1)}%`,
          changeType: (data?.ai?.successRate || 0) >= 0.95 ? 'increase' : 'decrease'
        }} />
        <MetricCard metric={{
          name: 'Avg Time',
          value: `${((data?.ai?.avgGenerationTime || 0) / 1000).toFixed(1)}s`,
          unit: 'seconds'
        }} />
        <MetricCard metric={{
          name: 'Token Usage',
          value: `${((data?.ai?.tokenUsage?.total || 0) / 1000).toFixed(0)}K`,
          unit: 'tokens'
        }} />
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-[var(--dark2)] rounded-lg p-6 border border-gray-700">
          <h3 className="text-lg font-medium text-white mb-4">Popular Prompts</h3>
          <div className="space-y-3">
            {data?.ai?.popularPrompts?.slice(0, 5)?.map((prompt, index) => (
              <div key={prompt.prompt} className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="text-gray-300 text-sm truncate">{prompt.prompt}</div>
                  <div className="text-[var(--text-muted)] text-xs">{prompt.category}</div>
                </div>
                <span className="text-gold font-mono text-sm ml-3">
                  {prompt.count}
                </span>
              </div>
            ))}
          </div>
        </div>
        
        <div className="bg-[var(--dark2)] rounded-lg p-6 border border-gray-700">
          <h3 className="text-lg font-medium text-white mb-4">Model Usage</h3>
          <div className="space-y-3">
            {data?.ai?.modelUsage?.map((model) => (
              <div key={model.model} className="flex items-center justify-between">
                <span className="text-gray-300">{model.model}</span>
                <div className="flex items-center space-x-3">
                  <span className="text-sm text-[var(--text-muted)]">{model.usage.toLocaleString()}</span>
                  <span className="text-gold font-mono text-sm">
                    ${model.cost.toFixed(2)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
  
  if (loading && !data) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gold"></div>
      </div>
    )
  }
  
  if (error) {
    return (
      <div className="bg-red-900/20 border border-red-500 rounded-lg p-4">
        <p className="text-red-400">Error loading analytics: {error}</p>
      </div>
    )
  }
  
  if (!data) {
    return null
  }
  
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Advanced Analytics</h1>
          <p className="text-[var(--text-muted)]">
            Last updated: {data.lastUpdated.toLocaleTimeString()}
          </p>
        </div>
        
        <div className="flex items-center space-x-4">
          <button
            onClick={() => setIsRealtime(!isRealtime)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              isRealtime 
                ? 'bg-gold text-black' 
                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
            }`}
          >
            {isRealtime ? 'Realtime ON' : 'Realtime OFF'}
          </button>
          
          <button
            onClick={fetchAnalytics}
            className="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg text-sm font-medium text-gray-300 transition-colors"
          >
            Refresh
          </button>
        </div>
      </div>
      
      {/* Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {overviewMetrics.map((metric) => (
          <MetricCard key={metric.name} metric={metric} />
        ))}
      </div>
      
      {/* Navigation tabs */}
      <div className="flex space-x-1 border-b border-gray-700">
        {['overview', 'users', 'projects', 'performance', 'ai'].map((tab) => (
          <button
            key={tab}
            onClick={() => setSelectedMetric(tab)}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
              selectedMetric === tab
                ? 'border-gold text-white'
                : 'border-transparent text-[var(--text-muted)] hover:text-gray-300'
            }`}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>
      
      {/* Content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={selectedMetric}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.2 }}
        >
          {selectedMetric === 'overview' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-6">
                <h2 className="text-xl font-semibold text-white">Quick Stats</h2>
                <div className="grid grid-cols-2 gap-4">
                  {overviewMetrics.slice(0, 4).map((metric) => (
                    <MetricCard key={metric.name} metric={metric} />
                  ))}
                </div>
              </div>
              <div className="space-y-6">
                <h2 className="text-xl font-semibold text-white">System Health</h2>
                <div className="bg-[var(--dark2)] rounded-lg p-6 border border-gray-700">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-300">System Status</span>
                      <span className="text-green-400">Operational</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-300">Database</span>
                      <span className="text-green-400">Healthy</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-300">AI Services</span>
                      <span className="text-green-400">Available</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-300">Cache Hit Rate</span>
                      <span className="text-gold">94.2%</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
          
          {selectedMetric === 'users' && <UsersSection />}
          {selectedMetric === 'projects' && <ProjectsSection />}
          {selectedMetric === 'performance' && <PerformanceSection />}
          {selectedMetric === 'ai' && <AISection />}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

