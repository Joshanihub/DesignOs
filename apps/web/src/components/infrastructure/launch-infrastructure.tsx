'use client'

import React, { useState, useCallback, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useScreenReader } from '@/hooks/use-accessibility'
import { Navigation } from '@/components/navigation'
import { SkipLink } from '@/components/accessibility/skip-link'

interface SystemMetrics {
  cpu: {
    usage: number
    cores: number
    temperature: number
  }
  memory: {
    total: number
    used: number
    free: number
    percentage: number
  }
  disk: {
    total: number
    used: number
    free: number
    percentage: number
  }
  network: {
    inbound: number
    outbound: number
    requestsPerSecond: number
  }
  database: {
    connections: number
    queryTime: number
    cacheHitRate: number
  }
  uptime: number
  lastUpdated: Date
}

interface HealthCheck {
  service: string
  status: 'healthy' | 'warning' | 'critical' | 'unknown'
  responseTime: number
  lastCheck: Date
  error?: string
  details?: Record<string, any>
}

interface DeploymentConfig {
  id: string
  name: string
  environment: 'development' | 'staging' | 'production'
  version: string
  branch: string
  commit: string
  deployedAt: Date
  deployedBy: string
  status: 'pending' | 'deploying' | 'success' | 'failed' | 'rolling_back'
  rollbackVersion?: string
  features: string[]
  metrics: {
    buildTime: number
    deployTime: number
    rollbackTime?: number
  }
}

interface Alert {
  id: string
  type: 'error' | 'warning' | 'info' | 'success'
  severity: 'low' | 'medium' | 'high' | 'critical'
  title: string
  message: string
  service: string
  timestamp: Date
  resolved: boolean
  resolvedAt?: Date
  resolvedBy?: string
  acknowledged: boolean
  acknowledgedBy?: string
  acknowledgedAt?: Date
}

interface MonitoringConfig {
  alerts: {
    enabled: boolean
    thresholds: {
      cpu: number
      memory: number
      disk: number
      responseTime: number
      errorRate: number
    }
    notifications: {
      email: boolean
      slack: boolean
      sms: boolean
      webhook: boolean
    }
  }
  logging: {
    level: 'debug' | 'info' | 'warn' | 'error'
    retention: number // days
    aggregation: boolean
    realTime: boolean
  }
  performance: {
    apm: boolean
    profiling: boolean
    tracing: boolean
    syntheticMonitoring: boolean
  }
}

interface LaunchInfrastructureProps {
  enableMonitoring?: boolean
  enableHealthChecks?: boolean
  enableDeployments?: boolean
  enableAlerts?: boolean
  enablePerformance?: boolean
}

export default function LaunchInfrastructure({
  enableMonitoring = true,
  enableHealthChecks = true,
  enableDeployments = true,
  enableAlerts = true,
  enablePerformance = true
}: LaunchInfrastructureProps) {
  const [activeTab, setActiveTab] = useState<'overview' | 'monitoring' | 'health' | 'deployments' | 'alerts' | 'performance'>('overview')
  const [autoRefresh, setAutoRefresh] = useState(true)
  const [refreshInterval, setRefreshInterval] = useState(5000)
  
  const { announce } = useScreenReader()

  const [systemMetrics, setSystemMetrics] = useState<SystemMetrics>({
    cpu: {
      usage: 45.2,
      cores: 8,
      temperature: 62.5
    },
    memory: {
      total: 16384,
      used: 8192,
      free: 8192,
      percentage: 50.0
    },
    disk: {
      total: 500000,
      used: 250000,
      free: 250000,
      percentage: 50.0
    },
    network: {
      inbound: 1024,
      outbound: 2048,
      requestsPerSecond: 156
    },
    database: {
      connections: 45,
      queryTime: 12.5,
      cacheHitRate: 94.2
    },
    uptime: 86400,
    lastUpdated: new Date()
  })

  const [healthChecks, setHealthChecks] = useState<HealthCheck[]>([
    {
      service: 'Web Server',
      status: 'healthy',
      responseTime: 45,
      lastCheck: new Date(),
      details: { version: '1.0.0', port: 3000 }
    },
    {
      service: 'Database',
      status: 'healthy',
      responseTime: 12,
      lastCheck: new Date(),
      details: { connections: 45, type: 'PostgreSQL' }
    },
    {
      service: 'Redis Cache',
      status: 'healthy',
      responseTime: 2,
      lastCheck: new Date(),
      details: { memory: '2GB', hitRate: '94.2%' }
    },
    {
      service: 'API Gateway',
      status: 'warning',
      responseTime: 234,
      lastCheck: new Date(),
      error: 'High response time detected',
      details: { requests: 1234, errors: 12 }
    },
    {
      service: 'Email Service',
      status: 'healthy',
      responseTime: 89,
      lastCheck: new Date(),
      details: { provider: 'SendGrid', queue: 23 }
    },
    {
      service: 'CDN',
      status: 'healthy',
      responseTime: 15,
      lastCheck: new Date(),
      details: { provider: 'Vercel', cacheHitRate: '89.5%' }
    }
  ])

  const [deployments, setDeployments] = useState<DeploymentConfig[]>([
    {
      id: 'deploy-1',
      name: 'Production Release v2.1.0',
      environment: 'production',
      version: '2.1.0',
      branch: 'main',
      commit: 'abc123def456',
      deployedAt: new Date('2024-06-01T10:30:00'),
      deployedBy: 'John Doe',
      status: 'success',
      features: ['AI Generator Enhancement', 'Performance Improvements', 'Bug Fixes'],
      metrics: {
        buildTime: 180,
        deployTime: 45
      }
    },
    {
      id: 'deploy-2',
      name: 'Staging Release v2.2.0-beta',
      environment: 'staging',
      version: '2.2.0-beta',
      branch: 'develop',
      commit: 'def456ghi789',
      deployedAt: new Date('2024-06-02T14:15:00'),
      deployedBy: 'Jane Smith',
      status: 'deploying',
      features: ['New Animation Features', '3D Workspace Updates', 'UI Improvements'],
      metrics: {
        buildTime: 165,
        deployTime: 30
      }
    }
  ])

  const [alerts, setAlerts] = useState<Alert[]>([
    {
      id: 'alert-1',
      type: 'warning',
      severity: 'medium',
      title: 'High CPU Usage on API Gateway',
      message: 'CPU usage exceeded 80% threshold on API Gateway service',
      service: 'API Gateway',
      timestamp: new Date('2024-06-02T15:30:00'),
      resolved: false,
      acknowledged: true,
      acknowledgedBy: 'Ops Team',
      acknowledgedAt: new Date('2024-06-02T15:35:00')
    },
    {
      id: 'alert-2',
      type: 'error',
      severity: 'high',
      title: 'Database Connection Pool Exhausted',
      message: 'Database connection pool reached maximum capacity',
      service: 'Database',
      timestamp: new Date('2024-06-02T16:45:00'),
      resolved: false,
      acknowledged: false
    },
    {
      id: 'alert-3',
      type: 'info',
      severity: 'low',
      title: 'Scheduled Maintenance Reminder',
      message: 'Scheduled maintenance in 2 hours for database optimization',
      service: 'System',
      timestamp: new Date('2024-06-02T17:00:00'),
      resolved: false,
      acknowledged: true,
      acknowledgedBy: 'System',
      acknowledgedAt: new Date('2024-06-02T17:00:00')
    }
  ])

  const [monitoringConfig, setMonitoringConfig] = useState<MonitoringConfig>({
    alerts: {
      enabled: true,
      thresholds: {
        cpu: 80,
        memory: 85,
        disk: 90,
        responseTime: 500,
        errorRate: 5
      },
      notifications: {
        email: true,
        slack: true,
        sms: false,
        webhook: true
      }
    },
    logging: {
      level: 'info',
      retention: 30,
      aggregation: true,
      realTime: true
    },
    performance: {
      apm: true,
      profiling: true,
      tracing: true,
      syntheticMonitoring: true
    }
  })

  // Auto-refresh metrics
  useEffect(() => {
    if (!autoRefresh) return

    const interval = setInterval(() => {
      // Simulate real-time metrics update
      setSystemMetrics(prev => ({
        ...prev,
        cpu: {
          ...prev.cpu,
          usage: Math.max(10, Math.min(90, prev.cpu.usage + (Math.random() - 0.5) * 10)),
          temperature: Math.max(40, Math.min(80, prev.cpu.temperature + (Math.random() - 0.5) * 5))
        },
        memory: {
          ...prev.memory,
          used: Math.max(1000, Math.min(15000, prev.memory.used + (Math.random() - 0.5) * 500)),
          percentage: Math.max(10, Math.min(90, prev.memory.percentage + (Math.random() - 0.5) * 5))
        },
        network: {
          ...prev.network,
          requestsPerSecond: Math.max(50, Math.min(500, prev.network.requestsPerSecond + (Math.random() - 0.5) * 20))
        },
        database: {
          ...prev.database,
          queryTime: Math.max(5, Math.min(50, prev.database.queryTime + (Math.random() - 0.5) * 5))
        },
        lastUpdated: new Date()
      }))
    }, refreshInterval)

    return () => clearInterval(interval)
  }, [autoRefresh, refreshInterval])

  // Format bytes
  const formatBytes = useCallback((bytes: number) => {
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB']
    if (bytes === 0) return '0 Bytes'
    const i = Math.floor(Math.log(bytes) / Math.log(1024))
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i]
  }, [])

  // Format uptime
  const formatUptime = useCallback((seconds: number) => {
    const days = Math.floor(seconds / 86400)
    const hours = Math.floor((seconds % 86400) / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    return `${days}d ${hours}h ${minutes}m`
  }, [])

  // Get status color
  const getStatusColor = useCallback((status: string) => {
    switch (status) {
      case 'healthy':
      case 'success':
        return 'text-green-600 dark:text-green-400'
      case 'warning':
        return 'text-yellow-600 dark:text-yellow-400'
      case 'critical':
      case 'error':
      case 'failed':
        return 'text-red-600 dark:text-red-400'
      case 'deploying':
      case 'pending':
        return 'text-blue-600 dark:text-blue-400'
      default:
        return 'text-gray-600 dark:text-gray-400'
    }
  }, [])

  // Acknowledge alert
  const acknowledgeAlert = useCallback((alertId: string) => {
    setAlerts(prev => prev.map(alert => 
      alert.id === alertId 
        ? { 
            ...alert, 
            acknowledged: true, 
            acknowledgedBy: 'Current User',
            acknowledgedAt: new Date() 
          }
        : alert
    ))
    announce('Alert acknowledged')
  }, [announce])

  // Resolve alert
  const resolveAlert = useCallback((alertId: string) => {
    setAlerts(prev => prev.map(alert => 
      alert.id === alertId 
        ? { 
            ...alert, 
            resolved: true, 
            resolvedAt: new Date(),
            resolvedBy: 'Current User'
          }
        : alert
    ))
    announce('Alert resolved')
  }, [announce])

  // Trigger deployment
  const triggerDeployment = useCallback(() => {
    const newDeployment: DeploymentConfig = {
      id: `deploy-${Date.now()}`,
      name: 'Manual Deployment',
      environment: 'staging',
      version: '2.2.1',
      branch: 'main',
      commit: 'xyz789abc012',
      deployedAt: new Date(),
      deployedBy: 'Current User',
      status: 'pending',
      features: ['Manual Deployment Test'],
      metrics: {
        buildTime: 0,
        deployTime: 0
      }
    }

    setDeployments(prev => [newDeployment, ...prev])
    announce('Deployment triggered')
  }, [announce])

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <SkipLink />
      <Navigation />
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div>
              <h1 className="text-xl font-semibold text-gray-900 dark:text-white">
                Launch Infrastructure & Monitoring
              </h1>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                System monitoring, health checks, deployments, and alerting
              </p>
            </div>

            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={autoRefresh}
                    onChange={(e) => setAutoRefresh(e.target.checked)}
                    className="rounded text-gold focus:ring-gold"
                  />
                  <span className="text-sm text-gray-700 dark:text-gray-300">Auto Refresh</span>
                </label>
                
                <select
                  value={refreshInterval}
                  onChange={(e) => setRefreshInterval(parseInt(e.target.value))}
                  className="px-2 py-1 border border-gray-300 dark:border-gray-600 rounded text-sm dark:bg-gray-700 dark:text-white"
                  disabled={!autoRefresh}
                >
                  <option value={1000}>1s</option>
                  <option value={5000}>5s</option>
                  <option value={10000}>10s</option>
                  <option value={30000}>30s</option>
                </select>
              </div>

              <button
                onClick={triggerDeployment}
                className="px-4 py-2 bg-gold text-black rounded-md hover:bg-gold/90 font-medium"
              >
                Deploy
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex space-x-8" aria-label="Monitoring Tabs">
            {[
              { id: 'overview', name: 'Overview', icon: '📊' },
              { id: 'monitoring', name: 'Monitoring', icon: '📈' },
              { id: 'health', name: 'Health Checks', icon: '💚' },
              { id: 'deployments', name: 'Deployments', icon: '🚀' },
              { id: 'alerts', name: 'Alerts', icon: '🚨' },
              { id: 'performance', name: 'Performance', icon: '⚡' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === tab.id
                    ? 'border-gold text-gold'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'
                }`}
                aria-current={activeTab === tab.id ? 'page' : undefined}
              >
                <span className="mr-2">{tab.icon}</span>
                {tab.name}
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Tab Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.2 }}
          >
            {activeTab === 'overview' && (
              <div className="space-y-6">
                {/* System Overview */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">System Uptime</h3>
                      <span className="text-2xl">⏱️</span>
                    </div>
                    <div className="text-2xl font-bold text-gray-900 dark:text-white">
                      {formatUptime(systemMetrics.uptime)}
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      Last updated: {systemMetrics.lastUpdated.toLocaleTimeString()}
                    </div>
                  </div>

                  <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">CPU Usage</h3>
                      <span className="text-2xl">🖥️</span>
                    </div>
                    <div className="text-2xl font-bold text-gray-900 dark:text-white">
                      {systemMetrics.cpu.usage.toFixed(1)}%
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      {systemMetrics.cpu.cores} cores • {systemMetrics.cpu.temperature.toFixed(1)}°C
                    </div>
                  </div>

                  <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Memory Usage</h3>
                      <span className="text-2xl">💾</span>
                    </div>
                    <div className="text-2xl font-bold text-gray-900 dark:text-white">
                      {systemMetrics.memory.percentage.toFixed(1)}%
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      {formatBytes(systemMetrics.memory.used)} / {formatBytes(systemMetrics.memory.total)}
                    </div>
                  </div>

                  <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Requests/sec</h3>
                      <span className="text-2xl">📡</span>
                    </div>
                    <div className="text-2xl font-bold text-gray-900 dark:text-white">
                      {systemMetrics.network.requestsPerSecond}
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      In: {formatBytes(systemMetrics.network.inbound)}/s • Out: {formatBytes(systemMetrics.network.outbound)}/s
                    </div>
                  </div>
                </div>

                {/* Active Alerts */}
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                      Active Alerts
                    </h2>
                    <span className="px-2 py-1 bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200 rounded text-sm">
                      {alerts.filter(a => !a.resolved).length}
                    </span>
                  </div>

                  <div className="space-y-3">
                    {alerts.filter(a => !a.resolved).slice(0, 5).map(alert => (
                      <div key={alert.id} className="flex items-center justify-between p-3 border border-gray-200 dark:border-gray-700 rounded">
                        <div className="flex items-center space-x-3">
                          <span className={`text-lg ${getStatusColor(alert.type)}`}>
                            {alert.type === 'error' ? '🚨' : alert.type === 'warning' ? '⚠️' : 'ℹ️'}
                          </span>
                          <div>
                            <div className="text-sm font-medium text-gray-900 dark:text-white">
                              {alert.title}
                            </div>
                            <div className="text-xs text-gray-500 dark:text-gray-400">
                              {alert.service} • {alert.timestamp.toLocaleString()}
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          {!alert.acknowledged && (
                            <button
                              onClick={() => acknowledgeAlert(alert.id)}
                              className="px-2 py-1 bg-blue-600 text-white rounded text-xs hover:bg-blue-700"
                            >
                              Acknowledge
                            </button>
                          )}
                          <button
                            onClick={() => resolveAlert(alert.id)}
                            className="px-2 py-1 bg-green-600 text-white rounded text-xs hover:bg-green-700"
                          >
                            Resolve
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Recent Deployments */}
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                      Recent Deployments
                    </h2>
                  </div>

                  <div className="space-y-3">
                    {deployments.slice(0, 3).map(deployment => (
                      <div key={deployment.id} className="flex items-center justify-between p-3 border border-gray-200 dark:border-gray-700 rounded">
                        <div>
                          <div className="text-sm font-medium text-gray-900 dark:text-white">
                            {deployment.name}
                          </div>
                          <div className="text-xs text-gray-500 dark:text-gray-400">
                            {deployment.environment} • {deployment.deployedBy} • {deployment.deployedAt.toLocaleString()}
                          </div>
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          <span className={`px-2 py-1 text-xs rounded ${getStatusColor(deployment.status)}`}>
                            {deployment.status}
                          </span>
                          <span className="text-xs text-gray-500 dark:text-gray-400">
                            {deployment.version}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'monitoring' && enableMonitoring && (
              <div className="space-y-6">
                {/* System Metrics */}
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                  <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">
                    System Metrics
                  </h2>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h3 className="text-md font-medium text-gray-900 dark:text-white mb-4">CPU & Memory</h3>
                      
                      <div className="space-y-4">
                        <div>
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-sm text-gray-600 dark:text-gray-400">CPU Usage</span>
                            <span className="text-sm font-medium text-gray-900 dark:text-white">
                              {systemMetrics.cpu.usage.toFixed(1)}%
                            </span>
                          </div>
                          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                            <div
                              className={`h-2 rounded-full ${
                                systemMetrics.cpu.usage > 80 ? 'bg-red-600' :
                                systemMetrics.cpu.usage > 60 ? 'bg-yellow-600' :
                                'bg-green-600'
                              }`}
                              style={{ width: `${systemMetrics.cpu.usage}%` }}
                            />
                          </div>
                        </div>

                        <div>
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-sm text-gray-600 dark:text-gray-400">Memory Usage</span>
                            <span className="text-sm font-medium text-gray-900 dark:text-white">
                              {systemMetrics.memory.percentage.toFixed(1)}%
                            </span>
                          </div>
                          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                            <div
                              className={`h-2 rounded-full ${
                                systemMetrics.memory.percentage > 85 ? 'bg-red-600' :
                                systemMetrics.memory.percentage > 70 ? 'bg-yellow-600' :
                                'bg-green-600'
                              }`}
                              style={{ width: `${systemMetrics.memory.percentage}%` }}
                            />
                          </div>
                        </div>

                        <div>
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-sm text-gray-600 dark:text-gray-400">Disk Usage</span>
                            <span className="text-sm font-medium text-gray-900 dark:text-white">
                              {systemMetrics.disk.percentage.toFixed(1)}%
                            </span>
                          </div>
                          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                            <div
                              className={`h-2 rounded-full ${
                                systemMetrics.disk.percentage > 90 ? 'bg-red-600' :
                                systemMetrics.disk.percentage > 75 ? 'bg-yellow-600' :
                                'bg-green-600'
                              }`}
                              style={{ width: `${systemMetrics.disk.percentage}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    <div>
                      <h3 className="text-md font-medium text-gray-900 dark:text-white mb-4">Network & Database</h3>
                      
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-600 dark:text-gray-400">Requests/sec</span>
                          <span className="text-sm font-medium text-gray-900 dark:text-white">
                            {systemMetrics.network.requestsPerSecond}
                          </span>
                        </div>

                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-600 dark:text-gray-400">Inbound Traffic</span>
                          <span className="text-sm font-medium text-gray-900 dark:text-white">
                            {formatBytes(systemMetrics.network.inbound)}/s
                          </span>
                        </div>

                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-600 dark:text-gray-400">Outbound Traffic</span>
                          <span className="text-sm font-medium text-gray-900 dark:text-white">
                            {formatBytes(systemMetrics.network.outbound)}/s
                          </span>
                        </div>

                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-600 dark:text-gray-400">DB Connections</span>
                          <span className="text-sm font-medium text-gray-900 dark:text-white">
                            {systemMetrics.database.connections}
                          </span>
                        </div>

                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-600 dark:text-gray-400">Avg Query Time</span>
                          <span className="text-sm font-medium text-gray-900 dark:text-white">
                            {systemMetrics.database.queryTime.toFixed(1)}ms
                          </span>
                        </div>

                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-600 dark:text-gray-400">Cache Hit Rate</span>
                          <span className="text-sm font-medium text-gray-900 dark:text-white">
                            {systemMetrics.database.cacheHitRate.toFixed(1)}%
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'health' && enableHealthChecks && (
              <div className="space-y-6">
                {/* Health Checks */}
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                  <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">
                    Service Health Checks
                  </h2>

                  <div className="space-y-4">
                    {healthChecks.map(check => (
                      <div key={check.service} className="flex items-center justify-between p-4 border border-gray-200 dark:border-gray-700 rounded">
                        <div className="flex items-center space-x-4">
                          <div className={`w-3 h-3 rounded-full ${
                            check.status === 'healthy' ? 'bg-green-500' :
                            check.status === 'warning' ? 'bg-yellow-500' :
                            check.status === 'critical' ? 'bg-red-500' :
                            'bg-gray-500'
                          }`} />
                          
                          <div>
                            <div className="text-sm font-medium text-gray-900 dark:text-white">
                              {check.service}
                            </div>
                            <div className="text-xs text-gray-500 dark:text-gray-400">
                              Response time: {check.responseTime}ms • Last check: {check.lastCheck.toLocaleTimeString()}
                            </div>
                            {check.error && (
                              <div className="text-xs text-red-600 dark:text-red-400 mt-1">
                                Error: {check.error}
                              </div>
                            )}
                          </div>
                        </div>
                        
                        <div className="text-right">
                          <span className={`px-2 py-1 text-xs rounded ${getStatusColor(check.status)}`}>
                            {check.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'deployments' && enableDeployments && (
              <div className="space-y-6">
                {/* Deployment Management */}
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                      Deployment Management
                    </h2>
                    
                    <button
                      onClick={triggerDeployment}
                      className="px-4 py-2 bg-gold text-black rounded-md hover:bg-gold/90 font-medium"
                    >
                      New Deployment
                    </button>
                  </div>

                  <div className="space-y-4">
                    {deployments.map(deployment => (
                      <div key={deployment.id} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                        <div className="flex items-center justify-between mb-4">
                          <div>
                            <h3 className="text-md font-medium text-gray-900 dark:text-white">
                              {deployment.name}
                            </h3>
                            <div className="flex items-center space-x-4 text-sm text-gray-500 dark:text-gray-400">
                              <span className="capitalize">{deployment.environment}</span>
                              <span>{deployment.version}</span>
                              <span>{deployment.deployedBy}</span>
                              <span>{deployment.deployedAt.toLocaleString()}</span>
                            </div>
                          </div>
                          
                          <div className="flex items-center space-x-2">
                            <span className={`px-2 py-1 text-xs rounded ${getStatusColor(deployment.status)}`}>
                              {deployment.status}
                            </span>
                            
                            {deployment.status === 'failed' && (
                              <button className="px-2 py-1 bg-red-600 text-white rounded text-xs hover:bg-red-700">
                                Rollback
                              </button>
                            )}
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                          <div>
                            <span className="font-medium text-gray-900 dark:text-white">Branch:</span>
                            <span className="text-gray-600 dark:text-gray-400 ml-2">{deployment.branch}</span>
                          </div>
                          <div>
                            <span className="font-medium text-gray-900 dark:text-white">Commit:</span>
                            <span className="text-gray-600 dark:text-gray-400 ml-2">{deployment.commit}</span>
                          </div>
                          <div>
                            <span className="font-medium text-gray-900 dark:text-white">Build Time:</span>
                            <span className="text-gray-600 dark:text-gray-400 ml-2">{deployment.metrics.buildTime}s</span>
                          </div>
                          <div>
                            <span className="font-medium text-gray-900 dark:text-white">Deploy Time:</span>
                            <span className="text-gray-600 dark:text-gray-400 ml-2">{deployment.metrics.deployTime}s</span>
                          </div>
                        </div>

                        {deployment.features.length > 0 && (
                          <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                            <div className="text-sm font-medium text-gray-900 dark:text-white mb-2">Features:</div>
                            <div className="flex flex-wrap gap-2">
                              {deployment.features.map((feature, index) => (
                                <span key={index} className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-xs text-gray-600 dark:text-gray-400 rounded">
                                  {feature}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'alerts' && enableAlerts && (
              <div className="space-y-6">
                {/* Alert Management */}
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                      Alert Management
                    </h2>
                    
                    <div className="flex items-center space-x-2">
                      <span className="px-2 py-1 bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200 rounded text-sm">
                        {alerts.filter(a => !a.resolved).length} Active
                      </span>
                      <span className="px-2 py-1 bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200 rounded text-sm">
                        {alerts.filter(a => a.resolved).length} Resolved
                      </span>
                    </div>
                  </div>

                  <div className="space-y-4">
                    {alerts.map(alert => (
                      <div key={alert.id} className={`border ${alert.resolved ? 'border-gray-200 dark:border-gray-700 opacity-60' : 'border-gray-300 dark:border-gray-600'} rounded-lg p-4`}>
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center space-x-3">
                            <span className={`text-lg ${getStatusColor(alert.type)}`}>
                              {alert.type === 'error' ? '🚨' : alert.type === 'warning' ? '⚠️' : alert.type === 'info' ? 'ℹ️' : '✅'}
                            </span>
                            <div>
                              <h3 className="text-md font-medium text-gray-900 dark:text-white">
                                {alert.title}
                              </h3>
                              <div className="text-sm text-gray-500 dark:text-gray-400">
                                {alert.service} • {alert.timestamp.toLocaleString()}
                              </div>
                            </div>
                          </div>
                          
                          <div className="flex items-center space-x-2">
                            {alert.acknowledged && (
                              <span className="px-2 py-1 bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200 rounded text-xs">
                                Acknowledged
                              </span>
                            )}
                            {alert.resolved && (
                              <span className="px-2 py-1 bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 rounded text-xs">
                                Resolved
                              </span>
                            )}
                          </div>
                        </div>

                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                          {alert.message}
                        </p>

                        <div className="flex items-center justify-between">
                          <div className="text-xs text-gray-500 dark:text-gray-400">
                            Severity: <span className="capitalize">{alert.severity}</span>
                            {alert.acknowledged && ` • Acknowledged by ${alert.acknowledgedBy}`}
                            {alert.resolved && ` • Resolved by ${alert.resolvedBy}`}
                          </div>
                          
                          <div className="flex items-center space-x-2">
                            {!alert.acknowledged && !alert.resolved && (
                              <button
                                onClick={() => acknowledgeAlert(alert.id)}
                                className="px-2 py-1 bg-blue-600 text-white rounded text-xs hover:bg-blue-700"
                              >
                                Acknowledge
                              </button>
                            )}
                            {!alert.resolved && (
                              <button
                                onClick={() => resolveAlert(alert.id)}
                                className="px-2 py-1 bg-green-600 text-white rounded text-xs hover:bg-green-700"
                              >
                                Resolve
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'performance' && enablePerformance && (
              <div className="space-y-6">
                {/* Performance Monitoring */}
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                  <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">
                    Performance Monitoring
                  </h2>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h3 className="text-md font-medium text-gray-900 dark:text-white mb-4">Application Performance</h3>
                      
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-600 dark:text-gray-400">APM Status</span>
                          <span className="px-2 py-1 bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 rounded text-xs">
                            Active
                          </span>
                        </div>

                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-600 dark:text-gray-400">Profiling</span>
                          <span className="px-2 py-1 bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 rounded text-xs">
                            Enabled
                          </span>
                        </div>

                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-600 dark:text-gray-400">Distributed Tracing</span>
                          <span className="px-2 py-1 bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 rounded text-xs">
                            Active
                          </span>
                        </div>

                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-600 dark:text-gray-400">Synthetic Monitoring</span>
                          <span className="px-2 py-1 bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 rounded text-xs">
                            Running
                          </span>
                        </div>
                      </div>
                    </div>

                    <div>
                      <h3 className="text-md font-medium text-gray-900 dark:text-white mb-4">Performance Metrics</h3>
                      
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-600 dark:text-gray-400">Avg Response Time</span>
                          <span className="text-sm font-medium text-gray-900 dark:text-white">
                            125ms
                          </span>
                        </div>

                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-600 dark:text-gray-400">95th Percentile</span>
                          <span className="text-sm font-medium text-gray-900 dark:text-white">
                            450ms
                          </span>
                        </div>

                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-600 dark:text-gray-400">Error Rate</span>
                          <span className="text-sm font-medium text-green-600 dark:text-green-400">
                            0.12%
                          </span>
                        </div>

                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-600 dark:text-gray-400">Throughput</span>
                          <span className="text-sm font-medium text-gray-900 dark:text-white">
                            1,234 req/s
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Accessibility Announcements */}
      <div className="sr-only" role="status" aria-live="polite">
        {activeTab === 'overview' && 'System overview loaded'}
        {activeTab === 'monitoring' && 'System monitoring loaded'}
        {activeTab === 'health' && 'Health checks loaded'}
        {activeTab === 'deployments' && 'Deployment management loaded'}
        {activeTab === 'alerts' && 'Alert management loaded'}
        {activeTab === 'performance' && 'Performance monitoring loaded'}
      </div>
    </div>
  )
}
