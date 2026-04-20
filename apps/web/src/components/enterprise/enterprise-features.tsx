'use client'

import React, { useState, useCallback, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useScreenReader } from '@/hooks/use-accessibility'
import { Navigation } from '@/components/navigation'
import { SkipLink } from '@/components/accessibility/skip-link'

interface WhiteLabelConfig {
  id: string
  name: string
  domain: string
  logo: string
  primaryColor: string
  secondaryColor: string
  accentColor: string
  backgroundColor: string
  textColor: string
  fontFamily: string
  customCSS: string
  favicon: string
  companyName: string
  supportEmail: string
  documentationUrl: string
  privacyPolicyUrl: string
  termsOfServiceUrl: string
  enabled: boolean
  createdat: Date
  updatedat: Date
}

interface AnalyticsData {
  totalUsers: number
  activeUsers: number
  totalProjects: number
  totalDesigns: number
  totalRevenue: number
  averageSessionDuration: number
  bounceRate: number
  conversionRate: number
  topFeatures: Array<{
    name: string
    usage: number
    growth: number
  }>
  userGrowth: Array<{
    date: string
    users: number
    newUsers: number
  }>
  revenueGrowth: Array<{
    date: string
    revenue: number
    subscriptions: number
  }>
  featureUsage: Array<{
    feature: string
    usage: number
    uniqueUsers: number
  }>
}

interface EnterpriseSettings {
  id: string
  companyName: string
  plan: 'free' | 'pro' | 'enterprise'
  maxUsers: number
  maxProjects: number
  maxStorage: number
  apiRateLimit: number
  customDomains: boolean
  whiteLabeling: boolean
  advancedAnalytics: boolean
  prioritySupport: boolean
  ssoIntegration: boolean
  customIntegrations: boolean
  auditLogs: boolean
  complianceReports: boolean
  dataExport: boolean
  backupFrequency: 'daily' | 'weekly' | 'monthly'
  retentionPeriod: number
  createdat: Date
  updatedat: Date
}

interface EnterpriseFeaturesProps {
  settings?: EnterpriseSettings
  onSettingsUpdate?: (settings: EnterpriseSettings) => void
  enableWhiteLabel?: boolean
  enableAnalytics?: boolean
  enableSSO?: boolean
}

export default function EnterpriseFeatures({
  settings,
  onSettingsUpdate,
  enableWhiteLabel = true,
  enableAnalytics = true,
  enableSSO = true
}: EnterpriseFeaturesProps) {
  const [currentSettings, setCurrentSettings] = useState<EnterpriseSettings>(
    settings || {
      id: 'enterprise-1',
      companyName: 'DesignOS Enterprise',
      plan: 'enterprise',
      maxUsers: 1000,
      maxProjects: 10000,
      maxStorage: 1000, // GB
      apiRateLimit: 10000, // requests per hour
      customDomains: true,
      whiteLabeling: true,
      advancedAnalytics: true,
      prioritySupport: true,
      ssoIntegration: true,
      customIntegrations: true,
      auditLogs: true,
      complianceReports: true,
      dataExport: true,
      backupFrequency: 'daily',
      retentionPeriod: 365, // days
      createdat: new Date(),
      updatedat: new Date()
    }
  )

  const [whiteLabelConfig, setWhiteLabelConfig] = useState<WhiteLabelConfig>({
    id: 'whitelabel-1',
    name: 'Custom Brand',
    domain: 'custom.designos.com',
    logo: '',
    primaryColor: '#3b82f6',
    secondaryColor: '#1e40af',
    accentColor: '#fbbf24',
    backgroundColor: '#1f2937',
    textColor: '#f9fafb',
    fontFamily: 'Inter',
    customCSS: '',
    favicon: '',
    companyName: 'Custom Company',
    supportEmail: 'support@custom.com',
    documentationUrl: 'https://docs.custom.com',
    privacyPolicyUrl: 'https://custom.com/privacy',
    termsOfServiceUrl: 'https://custom.com/terms',
    enabled: false,
    createdat: new Date(),
    updatedat: new Date()
  })

  const [analyticsData, setAnalyticsData] = useState<AnalyticsData>({
    totalUsers: 2547,
    activeUsers: 892,
    totalProjects: 12456,
    totalDesigns: 45678,
    totalRevenue: 124500,
    averageSessionDuration: 1247, // seconds
    bounceRate: 23.4,
    conversionRate: 12.8,
    topFeatures: [
      { name: 'AI Generator', usage: 8947, growth: 23.4 },
      { name: 'Animation Studio', usage: 6234, growth: 45.6 },
      { name: '3D Workspace', usage: 4521, growth: 67.8 },
      { name: 'Multi-Screen', usage: 3892, growth: 34.2 },
      { name: 'Voice Commands', usage: 3456, growth: 56.7 }
    ],
    userGrowth: [
      { date: '2024-01', users: 1200, newUsers: 120 },
      { date: '2024-02', users: 1450, newUsers: 250 },
      { date: '2024-03', users: 1780, newUsers: 330 },
      { date: '2024-04', users: 2140, newUsers: 360 },
      { date: '2024-05', users: 2547, newUsers: 407 }
    ],
    revenueGrowth: [
      { date: '2024-01', revenue: 8500, subscriptions: 85 },
      { date: '2024-02', revenue: 12300, subscriptions: 123 },
      { date: '2024-03', revenue: 18700, subscriptions: 187 },
      { date: '2024-04', revenue: 28900, subscriptions: 289 },
      { date: '2024-05', revenue: 42500, subscriptions: 425 }
    ],
    featureUsage: [
      { feature: 'AI Generation', usage: 15234, uniqueUsers: 892 },
      { feature: 'Animation', usage: 8456, uniqueUsers: 456 },
      { feature: '3D Design', usage: 6234, uniqueUsers: 234 },
      { feature: 'Collaboration', usage: 4567, uniqueUsers: 189 },
      { feature: 'Export', usage: 3456, uniqueUsers: 567 }
    ]
  })

  const [activeTab, setActiveTab] = useState<'overview' | 'whitelabel' | 'analytics' | 'settings' | 'sso'>('overview')
  const [showPreview, setShowPreview] = useState(false)
  const [dateRange, setDateRange] = useState<'7d' | '30d' | '90d' | '1y'>('30d')
  
  const { announce } = useScreenReader()

  // Update settings
  const updateSettings = useCallback((updates: Partial<EnterpriseSettings>) => {
    const updatedSettings = { ...currentSettings, ...updates, updatedat: new Date() }
    setCurrentSettings(updatedSettings)
    onSettingsUpdate?.(updatedSettings)
    announce('Enterprise settings updated')
  }, [currentSettings, onSettingsUpdate, announce])

  // Update white label config
  const updateWhiteLabelConfig = useCallback((updates: Partial<WhiteLabelConfig>) => {
    const updatedConfig = { ...whiteLabelConfig, ...updates, updatedat: new Date() }
    setWhiteLabelConfig(updatedConfig)
    announce('White label configuration updated')
  }, [whiteLabelConfig, announce])

  // Export analytics data
  const exportAnalytics = useCallback(() => {
    const exportData = {
      analytics: analyticsData,
      settings: currentSettings,
      whiteLabel: whiteLabelConfig,
      exportTime: new Date(),
      dateRange
    }

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `enterprise-analytics-${Date.now()}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)

    announce('Analytics data exported')
  }, [analyticsData, currentSettings, whiteLabelConfig, dateRange, announce])

  // Generate compliance report
  const generateComplianceReport = useCallback(() => {
    const report = {
      compliance: {
        gdpr: true,
        ccpa: true,
        hipaa: false,
        sox: true,
        iso27001: true
      },
      dataProtection: {
        encryption: 'AES-256',
        backupFrequency: currentSettings.backupFrequency,
        retentionPeriod: currentSettings.retentionPeriod,
        dataLocation: 'US-East',
        accessControls: 'RBAC'
      },
      auditLogs: {
        enabled: currentSettings.auditLogs,
        retentionPeriod: 90,
        logTypes: ['user', 'system', 'security', 'api'],
        realTimeMonitoring: true
      },
      generatedAt: new Date()
    }

    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `compliance-report-${Date.now()}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)

    announce('Compliance report generated')
  }, [currentSettings, announce])

  // Format currency
  const formatCurrency = useCallback((amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount)
  }, [])

  // Format number
  const formatNumber = useCallback((num: number) => {
    return new Intl.NumberFormat('en-US').format(num)
  }, [])

  return (
    <div className="min-h-screen bg-[var(--dark)] text-[var(--text)]">
      <SkipLink />
      <Navigation />
      
      {/* Header */}
      <div className="bg-[var(--dark-lighter)] border-b border-white/5 pt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-24">
            <div>
              <h1 className="text-3xl font-bold text-[var(--gold)]">
                Enterprise Studio
              </h1>
              <p className="text-sm text-[var(--text-muted)] mt-1">
                Advanced governance, analytics, and brand orchestration.
              </p>
            </div>

            <div className="flex items-center space-x-6">
              <div className="flex flex-col items-end">
                <span className="text-xs text-[var(--text-muted)] uppercase tracking-widest">Active Plan</span>
                <span className="text-lg font-bold text-[var(--gold)] drop-shadow-sm">{currentSettings.plan.toUpperCase()}</span>
              </div>
              
              <button
                onClick={exportAnalytics}
                className="px-6 py-2.5 bg-[var(--gold)] text-[var(--dark)] rounded-lg hover:bg-[var(--gold-light)] font-bold transition-all transform hover:scale-105 active:scale-95 shadow-lg shadow-gold/20"
              >
                Snapshot Export
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="bg-[var(--dark-lighter)] border-b border-white/5 sticky top-20 z-40 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex space-x-12" aria-label="Enterprise Tabs">
            {[
              { id: 'overview', name: 'Dashboard', icon: '📊' },
              { id: 'whitelabel', name: 'Orchestrator', icon: '🎨' },
              { id: 'analytics', name: 'Intelligence', icon: '📈' },
              { id: 'settings', name: 'Governance', icon: '⚙️' },
              { id: 'sso', name: 'Security', icon: '🔐' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`py-5 px-1 border-b-2 font-bold text-sm transition-all relative ${
                  activeTab === tab.id
                    ? 'border-[var(--gold)] text-[var(--gold)]'
                    : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text)]'
                }`}
                aria-current={activeTab === tab.id ? 'page' : undefined}
              >
                {activeTab === tab.id && (
                  <motion.div 
                    layoutId="activeTab"
                    className="absolute inset-0 bg-[var(--gold)]/5 rounded-t-lg -z-10"
                  />
                )}
                <span className="mr-2 text-lg">{tab.icon}</span>
                {tab.name}
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Tab Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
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
                {/* Key Metrics */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                  <div className="bg-[var(--dark-lighter)] border border-white/5 rounded-2xl shadow-2xl p-8 transform transition-all hover:scale-[1.02]">
                    <div className="flex items-center">
                      <div className="p-4 bg-[var(--gold)]/10 rounded-2xl">
                        <span className="text-3xl">👥</span>
                      </div>
                      <div className="ml-6">
                        <h3 className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider">Active Users</h3>
                        <p className="text-3xl font-bold text-[var(--text)] mt-1">{formatNumber(analyticsData.totalUsers)}</p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-[var(--dark-lighter)] border border-white/5 rounded-2xl shadow-2xl p-8 transform transition-all hover:scale-[1.02]">
                    <div className="flex items-center">
                      <div className="p-4 bg-[var(--gold)]/10 rounded-2xl">
                        <span className="text-3xl">📁</span>
                      </div>
                      <div className="ml-6">
                        <h3 className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider">Cloud Projects</h3>
                        <p className="text-3xl font-bold text-[var(--text)] mt-1">{formatNumber(analyticsData.totalProjects)}</p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-[var(--dark-lighter)] border border-white/5 rounded-2xl shadow-2xl p-8 transform transition-all hover:scale-[1.02]">
                    <div className="flex items-center">
                      <div className="p-4 bg-[var(--gold)]/10 rounded-2xl">
                        <span className="text-3xl">💰</span>
                      </div>
                      <div className="ml-6">
                        <h3 className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider">Revenue</h3>
                        <p className="text-3xl font-bold text-[var(--gold)] mt-1">{formatCurrency(analyticsData.totalRevenue)}</p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-[var(--dark-lighter)] border border-white/5 rounded-2xl shadow-2xl p-8 transform transition-all hover:scale-[1.02]">
                    <div className="flex items-center">
                      <div className="p-4 bg-[var(--gold)]/10 rounded-2xl">
                        <span className="text-3xl">⏱️</span>
                      </div>
                      <div className="ml-6">
                        <h3 className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider">Avg Session</h3>
                        <p className="text-3xl font-bold text-[var(--text)] mt-1">{Math.round(analyticsData.averageSessionDuration / 60)}m</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Plan Features */}
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                  <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                    Current Plan Features
                  </h2>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {[
                      { feature: 'Custom Domains', enabled: currentSettings.customDomains },
                      { feature: 'White Labeling', enabled: currentSettings.whiteLabeling },
                      { feature: 'Advanced Analytics', enabled: currentSettings.advancedAnalytics },
                      { feature: 'Priority Support', enabled: currentSettings.prioritySupport },
                      { feature: 'SSO Integration', enabled: currentSettings.ssoIntegration },
                      { feature: 'Custom Integrations', enabled: currentSettings.customIntegrations },
                      { feature: 'Audit Logs', enabled: currentSettings.auditLogs },
                      { feature: 'Compliance Reports', enabled: currentSettings.complianceReports },
                      { feature: 'Data Export', enabled: currentSettings.dataExport }
                    ].map(item => (
                      <div key={item.feature} className="flex items-center space-x-3 p-3 border border-gray-200 dark:border-gray-700 rounded-lg">
                        <span className={`text-lg ${item.enabled ? 'text-green-500' : 'text-gray-400'}`}>
                          {item.enabled ? '✅' : '❌'}
                        </span>
                        <span className="text-sm text-gray-700 dark:text-gray-300">{item.feature}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Usage Limits */}
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                  <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                    Usage Limits
                  </h2>
                  
                  <div className="space-y-4">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-gray-600 dark:text-gray-400">Users</span>
                        <span className="text-sm text-gray-900 dark:text-white">
                          {analyticsData.totalUsers} / {formatNumber(currentSettings.maxUsers)}
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                        <div
                          className="bg-blue-600 h-2 rounded-full"
                          style={{ width: `${(analyticsData.totalUsers / currentSettings.maxUsers) * 100}%` }}
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-gray-600 dark:text-gray-400">Projects</span>
                        <span className="text-sm text-gray-900 dark:text-white">
                          {analyticsData.totalProjects} / {formatNumber(currentSettings.maxProjects)}
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                        <div
                          className="bg-green-600 h-2 rounded-full"
                          style={{ width: `${(analyticsData.totalProjects / currentSettings.maxProjects) * 100}%` }}
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-gray-600 dark:text-gray-400">Storage</span>
                        <span className="text-sm text-gray-900 dark:text-white">
                          {Math.round(analyticsData.totalDesigns * 0.1)}GB / {currentSettings.maxStorage}GB
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                        <div
                          className="bg-yellow-600 h-2 rounded-full"
                          style={{ width: `${((analyticsData.totalDesigns * 0.1) / currentSettings.maxStorage) * 100}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'whitelabel' && enableWhiteLabel && (
              <div className="space-y-6">
                {/* White Label Configuration */}
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                      White Label Configuration
                    </h2>
                    
                    <div className="flex items-center space-x-4">
                      <label className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          checked={whiteLabelConfig.enabled}
                          onChange={(e) => updateWhiteLabelConfig({ enabled: e.target.checked })}
                          className="rounded text-gold focus:ring-gold"
                        />
                        <span className="text-sm text-gray-700 dark:text-gray-300">Enable White Label</span>
                      </label>
                      
                      <button
                        onClick={() => setShowPreview(!showPreview)}
                        className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 font-medium"
                      >
                        {showPreview ? 'Hide' : 'Show'} Preview
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h3 className="text-md font-medium text-gray-900 dark:text-white mb-4">Brand Identity</h3>
                      
                      <div className="space-y-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Company Name
                          </label>
                          <input
                            type="text"
                            value={whiteLabelConfig.companyName}
                            onChange={(e) => updateWhiteLabelConfig({ companyName: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-gold dark:bg-gray-700 dark:text-white"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Domain
                          </label>
                          <input
                            type="text"
                            value={whiteLabelConfig.domain}
                            onChange={(e) => updateWhiteLabelConfig({ domain: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-gold dark:bg-gray-700 dark:text-white"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Support Email
                          </label>
                          <input
                            type="email"
                            value={whiteLabelConfig.supportEmail}
                            onChange={(e) => updateWhiteLabelConfig({ supportEmail: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-gold dark:bg-gray-700 dark:text-white"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Font Family
                          </label>
                          <select
                            value={whiteLabelConfig.fontFamily}
                            onChange={(e) => updateWhiteLabelConfig({ fontFamily: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-gold dark:bg-gray-700 dark:text-white"
                          >
                            <option value="Inter">Inter</option>
                            <option value="Roboto">Roboto</option>
                            <option value="Open Sans">Open Sans</option>
                            <option value="Lato">Lato</option>
                            <option value="Montserrat">Montserrat</option>
                          </select>
                        </div>
                      </div>
                    </div>

                    <div>
                      <h3 className="text-md font-medium text-gray-900 dark:text-white mb-4">Color Scheme</h3>
                      
                      <div className="space-y-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Primary Color
                          </label>
                          <div className="flex items-center space-x-2">
                            <input
                              type="color"
                              value={whiteLabelConfig.primaryColor}
                              onChange={(e) => updateWhiteLabelConfig({ primaryColor: e.target.value })}
                              className="h-10 w-20 border border-gray-300 dark:border-gray-600 rounded"
                            />
                            <input
                              type="text"
                              value={whiteLabelConfig.primaryColor}
                              onChange={(e) => updateWhiteLabelConfig({ primaryColor: e.target.value })}
                              className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-gold dark:bg-gray-700 dark:text-white"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Secondary Color
                          </label>
                          <div className="flex items-center space-x-2">
                            <input
                              type="color"
                              value={whiteLabelConfig.secondaryColor}
                              onChange={(e) => updateWhiteLabelConfig({ secondaryColor: e.target.value })}
                              className="h-10 w-20 border border-gray-300 dark:border-gray-600 rounded"
                            />
                            <input
                              type="text"
                              value={whiteLabelConfig.secondaryColor}
                              onChange={(e) => updateWhiteLabelConfig({ secondaryColor: e.target.value })}
                              className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-gold dark:bg-gray-700 dark:text-white"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Accent Color
                          </label>
                          <div className="flex items-center space-x-2">
                            <input
                              type="color"
                              value={whiteLabelConfig.accentColor}
                              onChange={(e) => updateWhiteLabelConfig({ accentColor: e.target.value })}
                              className="h-10 w-20 border border-gray-300 dark:border-gray-600 rounded"
                            />
                            <input
                              type="text"
                              value={whiteLabelConfig.accentColor}
                              onChange={(e) => updateWhiteLabelConfig({ accentColor: e.target.value })}
                              className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-gold dark:bg-gray-700 dark:text-white"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Background Color
                          </label>
                          <div className="flex items-center space-x-2">
                            <input
                              type="color"
                              value={whiteLabelConfig.backgroundColor}
                              onChange={(e) => updateWhiteLabelConfig({ backgroundColor: e.target.value })}
                              className="h-10 w-20 border border-gray-300 dark:border-gray-600 rounded"
                            />
                            <input
                              type="text"
                              value={whiteLabelConfig.backgroundColor}
                              onChange={(e) => updateWhiteLabelConfig({ backgroundColor: e.target.value })}
                              className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-gold dark:bg-gray-700 dark:text-white"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Text Color
                          </label>
                          <div className="flex items-center space-x-2">
                            <input
                              type="color"
                              value={whiteLabelConfig.textColor}
                              onChange={(e) => updateWhiteLabelConfig({ textColor: e.target.value })}
                              className="h-10 w-20 border border-gray-300 dark:border-gray-600 rounded"
                            />
                            <input
                              type="text"
                              value={whiteLabelConfig.textColor}
                              onChange={(e) => updateWhiteLabelConfig({ textColor: e.target.value })}
                              className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-gold dark:bg-gray-700 dark:text-white"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Custom CSS */}
                  <div className="mt-6">
                    <h3 className="text-md font-medium text-gray-900 dark:text-white mb-4">Custom CSS</h3>
                    <textarea
                      value={whiteLabelConfig.customCSS}
                      onChange={(e) => updateWhiteLabelConfig({ customCSS: e.target.value })}
                      rows={6}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-gold dark:bg-gray-700 dark:text-white font-mono text-sm"
                      placeholder="/* Add custom CSS here */"
                    />
                  </div>
                </div>

                {/* Preview */}
                <AnimatePresence>
                  {showPreview && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="bg-white dark:bg-gray-800 rounded-lg shadow p-6"
                    >
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                        Preview
                      </h3>
                      
                      <div
                        className="border-2 border-gray-300 dark:border-gray-600 rounded-lg p-6"
                        style={{
                          backgroundColor: whiteLabelConfig.backgroundColor,
                          color: whiteLabelConfig.textColor,
                          fontFamily: whiteLabelConfig.fontFamily
                        }}
                      >
                        <div className="flex items-center justify-between mb-4">
                          <h1 style={{ color: whiteLabelConfig.primaryColor }}>
                            {whiteLabelConfig.companyName}
                          </h1>
                          <nav>
                            <a href="#" style={{ color: whiteLabelConfig.secondaryColor }} className="mr-4">
                              Home
                            </a>
                            <a href="#" style={{ color: whiteLabelConfig.secondaryColor }} className="mr-4">
                              Features
                            </a>
                            <a href="#" style={{ color: whiteLabelConfig.accentColor }}>
                              Contact
                            </a>
                          </nav>
                        </div>
                        
                        <div className="space-y-4">
                          <p>Welcome to your white-labeled DesignOS instance!</p>
                          <button
                            style={{
                              backgroundColor: whiteLabelConfig.primaryColor,
                              color: 'white'
                            }}
                            className="px-4 py-2 rounded"
                          >
                            Get Started
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}

            {activeTab === 'analytics' && enableAnalytics && (
              <div className="space-y-6">
                {/* Date Range Selector */}
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                      Analytics Dashboard
                    </h2>
                    
                    <select
                      value={dateRange}
                      onChange={(e) => setDateRange(e.target.value as any)}
                      className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-gold dark:bg-gray-700 dark:text-white"
                    >
                      <option value="7d">Last 7 days</option>
                      <option value="30d">Last 30 days</option>
                      <option value="90d">Last 90 days</option>
                      <option value="1y">Last year</option>
                    </select>
                  </div>
                </div>

                {/* User Growth Chart */}
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                    User Growth
                  </h3>
                  
                  <div className="space-y-4">
                    {analyticsData.userGrowth.map((data, index) => (
                      <div key={index} className="flex items-center justify-between">
                        <span className="text-sm text-gray-600 dark:text-gray-400">{data.date}</span>
                        <div className="flex items-center space-x-4">
                          <div className="flex-1 mx-4">
                            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                              <div
                                className="bg-blue-600 h-2 rounded-full"
                                style={{ width: `${(data.users / analyticsData.totalUsers) * 100}%` }}
                              />
                            </div>
                          </div>
                          <span className="text-sm text-gray-900 dark:text-white w-20 text-right">
                            {formatNumber(data.users)}
                          </span>
                          <span className="text-sm text-green-600 dark:text-green-400 w-20 text-right">
                            +{data.newUsers}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Revenue Growth */}
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                    Revenue Growth
                  </h3>
                  
                  <div className="space-y-4">
                    {analyticsData.revenueGrowth.map((data, index) => (
                      <div key={index} className="flex items-center justify-between">
                        <span className="text-sm text-gray-600 dark:text-gray-400">{data.date}</span>
                        <div className="flex items-center space-x-4">
                          <div className="flex-1 mx-4">
                            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                              <div
                                className="bg-green-600 h-2 rounded-full"
                                style={{ width: `${(data.revenue / analyticsData.totalRevenue) * 100}%` }}
                              />
                            </div>
                          </div>
                          <span className="text-sm text-gray-900 dark:text-white w-24 text-right">
                            {formatCurrency(data.revenue)}
                          </span>
                          <span className="text-sm text-blue-600 dark:text-blue-400 w-16 text-right">
                            {data.subscriptions}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Top Features */}
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                    Top Features
                  </h3>
                  
                  <div className="space-y-4">
                    {analyticsData.topFeatures.map((feature, index) => (
                      <div key={index} className="flex items-center justify-between">
                        <span className="text-sm text-gray-900 dark:text-white">{feature.name}</span>
                        <div className="flex items-center space-x-4">
                          <div className="flex-1 mx-4">
                            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                              <div
                                className="bg-purple-600 h-2 rounded-full"
                                style={{ width: `${(feature.usage / analyticsData.topFeatures[0].usage) * 100}%` }}
                              />
                            </div>
                          </div>
                          <span className="text-sm text-gray-900 dark:text-white w-20 text-right">
                            {formatNumber(feature.usage)}
                          </span>
                          <span className={`text-sm w-16 text-right ${
                            feature.growth > 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
                          }`}>
                            {feature.growth > 0 ? '+' : ''}{feature.growth}%
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Feature Usage */}
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                    Feature Usage Details
                  </h3>
                  
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                      <thead className="bg-gray-50 dark:bg-gray-900">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                            Feature
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                            Total Usage
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                            Unique Users
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                            Avg per User
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                        {analyticsData.featureUsage.map((feature, index) => (
                          <tr key={index}>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                              {feature.feature}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                              {formatNumber(feature.usage)}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                              {formatNumber(feature.uniqueUsers)}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                              {Math.round(feature.usage / feature.uniqueUsers)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'settings' && (
              <div className="space-y-6">
                {/* Enterprise Settings */}
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                  <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">
                    Enterprise Settings
                  </h2>
                  
                  <div className="space-y-6">
                    {/* Plan Information */}
                    <div>
                      <h3 className="text-md font-medium text-gray-900 dark:text-white mb-4">Plan Information</h3>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Company Name
                          </label>
                          <input
                            type="text"
                            value={currentSettings.companyName}
                            onChange={(e) => updateSettings({ companyName: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-gold dark:bg-gray-700 dark:text-white"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Plan Type
                          </label>
                          <select
                            value={currentSettings.plan}
                            onChange={(e) => updateSettings({ plan: e.target.value as any })}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-gold dark:bg-gray-700 dark:text-white"
                          >
                            <option value="free">Free</option>
                            <option value="pro">Pro</option>
                            <option value="enterprise">Enterprise</option>
                          </select>
                        </div>
                      </div>
                    </div>

                    {/* Usage Limits */}
                    <div>
                      <h3 className="text-md font-medium text-gray-900 dark:text-white mb-4">Usage Limits</h3>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Max Users
                          </label>
                          <input
                            type="number"
                            value={currentSettings.maxUsers}
                            onChange={(e) => updateSettings({ maxUsers: parseInt(e.target.value) })}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-gold dark:bg-gray-700 dark:text-white"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Max Projects
                          </label>
                          <input
                            type="number"
                            value={currentSettings.maxProjects}
                            onChange={(e) => updateSettings({ maxProjects: parseInt(e.target.value) })}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-gold dark:bg-gray-700 dark:text-white"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Max Storage (GB)
                          </label>
                          <input
                            type="number"
                            value={currentSettings.maxStorage}
                            onChange={(e) => updateSettings({ maxStorage: parseInt(e.target.value) })}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-gold dark:bg-gray-700 dark:text-white"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            API Rate Limit (/hour)
                          </label>
                          <input
                            type="number"
                            value={currentSettings.apiRateLimit}
                            onChange={(e) => updateSettings({ apiRateLimit: parseInt(e.target.value) })}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-gold dark:bg-gray-700 dark:text-white"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Features */}
                    <div>
                      <h3 className="text-md font-medium text-gray-900 dark:text-white mb-4">Features</h3>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {[
                          { key: 'customDomains', label: 'Custom Domains' },
                          { key: 'whiteLabeling', label: 'White Labeling' },
                          { key: 'advancedAnalytics', label: 'Advanced Analytics' },
                          { key: 'prioritySupport', label: 'Priority Support' },
                          { key: 'ssoIntegration', label: 'SSO Integration' },
                          { key: 'customIntegrations', label: 'Custom Integrations' },
                          { key: 'auditLogs', label: 'Audit Logs' },
                          { key: 'complianceReports', label: 'Compliance Reports' },
                          { key: 'dataExport', label: 'Data Export' }
                        ].map(feature => (
                          <label key={feature.key} className="flex items-center space-x-2">
                            <input
                              type="checkbox"
                              checked={currentSettings[feature.key as keyof EnterpriseSettings] as boolean}
                              onChange={(e) => updateSettings({ [feature.key]: e.target.checked })}
                              className="rounded text-gold focus:ring-gold"
                            />
                            <span className="text-sm text-gray-700 dark:text-gray-300">{feature.label}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    {/* Data Management */}
                    <div>
                      <h3 className="text-md font-medium text-gray-900 dark:text-white mb-4">Data Management</h3>
                      
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Backup Frequency
                          </label>
                          <select
                            value={currentSettings.backupFrequency}
                            onChange={(e) => updateSettings({ backupFrequency: e.target.value as any })}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-gold dark:bg-gray-700 dark:text-white"
                          >
                            <option value="daily">Daily</option>
                            <option value="weekly">Weekly</option>
                            <option value="monthly">Monthly</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Retention Period (days)
                          </label>
                          <input
                            type="number"
                            value={currentSettings.retentionPeriod}
                            onChange={(e) => updateSettings({ retentionPeriod: parseInt(e.target.value) })}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-gold dark:bg-gray-700 dark:text-white"
                          />
                        </div>

                        <div className="flex items-end">
                          <button
                            onClick={generateComplianceReport}
                            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 font-medium"
                          >
                            Generate Compliance Report
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'sso' && enableSSO && (
              <div className="space-y-6">
                {/* SSO Configuration */}
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                  <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">
                    Single Sign-On (SSO) Configuration
                  </h2>
                  
                  <div className="space-y-6">
                    {/* SSO Providers */}
                    <div>
                      <h3 className="text-md font-medium text-gray-900 dark:text-white mb-4">SSO Providers</h3>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="border border-gray-300 dark:border-gray-600 rounded-lg p-4">
                          <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center space-x-3">
                              <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center">
                                <span className="text-white font-bold">G</span>
                              </div>
                              <span className="font-medium">Google Workspace</span>
                            </div>
                            <label className="flex items-center space-x-2">
                              <input type="checkbox" className="rounded text-gold focus:ring-gold" />
                              <span className="text-sm">Enable</span>
                            </label>
                          </div>
                          <div className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                            <div>
                              <label className="block text-xs mb-1">Client ID</label>
                              <input
                                type="text"
                                placeholder="Enter Google Client ID"
                                className="w-full px-2 py-1 border border-gray-300 dark:border-gray-600 rounded text-sm dark:bg-gray-700 dark:text-white"
                              />
                            </div>
                            <div>
                              <label className="block text-xs mb-1">Client Secret</label>
                              <input
                                type="password"
                                placeholder="Enter Google Client Secret"
                                className="w-full px-2 py-1 border border-gray-300 dark:border-gray-600 rounded text-sm dark:bg-gray-700 dark:text-white"
                              />
                            </div>
                          </div>
                        </div>

                        <div className="border border-gray-300 dark:border-gray-600 rounded-lg p-4">
                          <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center space-x-3">
                              <div className="w-8 h-8 bg-black rounded flex items-center justify-center">
                                <span className="text-white font-bold">M</span>
                              </div>
                              <span className="font-medium">Microsoft Azure AD</span>
                            </div>
                            <label className="flex items-center space-x-2">
                              <input type="checkbox" className="rounded text-gold focus:ring-gold" />
                              <span className="text-sm">Enable</span>
                            </label>
                          </div>
                          <div className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                            <div>
                              <label className="block text-xs mb-1">Tenant ID</label>
                              <input
                                type="text"
                                placeholder="Enter Azure Tenant ID"
                                className="w-full px-2 py-1 border border-gray-300 dark:border-gray-600 rounded text-sm dark:bg-gray-700 dark:text-white"
                              />
                            </div>
                            <div>
                              <label className="block text-xs mb-1">Client ID</label>
                              <input
                                type="text"
                                placeholder="Enter Azure Client ID"
                                className="w-full px-2 py-1 border border-gray-300 dark:border-gray-600 rounded text-sm dark:bg-gray-700 dark:text-white"
                              />
                            </div>
                          </div>
                        </div>

                        <div className="border border-gray-300 dark:border-gray-600 rounded-lg p-4">
                          <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center space-x-3">
                              <div className="w-8 h-8 bg-purple-600 rounded flex items-center justify-center">
                                <span className="text-white font-bold">O</span>
                              </div>
                              <span className="font-medium">Okta</span>
                            </div>
                            <label className="flex items-center space-x-2">
                              <input type="checkbox" className="rounded text-gold focus:ring-gold" />
                              <span className="text-sm">Enable</span>
                            </label>
                          </div>
                          <div className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                            <div>
                              <label className="block text-xs mb-1">Domain</label>
                              <input
                                type="text"
                                placeholder="Enter Okta Domain"
                                className="w-full px-2 py-1 border border-gray-300 dark:border-gray-600 rounded text-sm dark:bg-gray-700 dark:text-white"
                              />
                            </div>
                            <div>
                              <label className="block text-xs mb-1">Client ID</label>
                              <input
                                type="text"
                                placeholder="Enter Okta Client ID"
                                className="w-full px-2 py-1 border border-gray-300 dark:border-gray-600 rounded text-sm dark:bg-gray-700 dark:text-white"
                              />
                            </div>
                          </div>
                        </div>

                        <div className="border border-gray-300 dark:border-gray-600 rounded-lg p-4">
                          <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center space-x-3">
                              <div className="w-8 h-8 bg-gray-600 rounded flex items-center justify-center">
                                <span className="text-white font-bold">S</span>
                              </div>
                              <span className="font-medium">SAML 2.0</span>
                            </div>
                            <label className="flex items-center space-x-2">
                              <input type="checkbox" className="rounded text-gold focus:ring-gold" />
                              <span className="text-sm">Enable</span>
                            </label>
                          </div>
                          <div className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                            <div>
                              <label className="block text-xs mb-1">Identity Provider URL</label>
                              <input
                                type="url"
                                placeholder="Enter IdP URL"
                                className="w-full px-2 py-1 border border-gray-300 dark:border-gray-600 rounded text-sm dark:bg-gray-700 dark:text-white"
                              />
                            </div>
                            <div>
                              <label className="block text-xs mb-1">Certificate</label>
                              <textarea
                                placeholder="Enter X.509 Certificate"
                                rows={3}
                                className="w-full px-2 py-1 border border-gray-300 dark:border-gray-600 rounded text-sm dark:bg-gray-700 dark:text-white"
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* SSO Settings */}
                    <div>
                      <h3 className="text-md font-medium text-gray-900 dark:text-white mb-4">SSO Settings</h3>
                      
                      <div className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                              Default Role for SSO Users
                            </label>
                            <select className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-gold dark:bg-gray-700 dark:text-white">
                              <option value="user">User</option>
                              <option value="admin">Admin</option>
                              <option value="viewer">Viewer</option>
                            </select>
                          </div>

                          <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                              Session Duration (hours)
                            </label>
                            <input
                              type="number"
                              defaultValue="8"
                              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-gold dark:bg-gray-700 dark:text-white"
                            />
                          </div>
                        </div>

                        <div className="space-y-2">
                          <label className="flex items-center space-x-2">
                            <input type="checkbox" className="rounded text-gold focus:ring-gold" />
                            <span className="text-sm text-gray-700 dark:text-gray-300">
                              Auto-provision new users
                            </span>
                          </label>
                          
                          <label className="flex items-center space-x-2">
                            <input type="checkbox" className="rounded text-gold focus:ring-gold" />
                            <span className="text-sm text-gray-700 dark:text-gray-300">
                              Require email verification
                            </span>
                          </label>
                          
                          <label className="flex items-center space-x-2">
                            <input type="checkbox" className="rounded text-gold focus:ring-gold" />
                            <span className="text-sm text-gray-700 dark:text-gray-300">
                              Enable Just-In-Time provisioning
                            </span>
                          </label>
                          
                          <label className="flex items-center space-x-2">
                            <input type="checkbox" className="rounded text-gold focus:ring-gold" />
                            <span className="text-sm text-gray-700 dark:text-gray-300">
                              Force SSO authentication
                            </span>
                          </label>
                        </div>
                      </div>
                    </div>

                    {/* Test Configuration */}
                    <div>
                      <h3 className="text-md font-medium text-gray-900 dark:text-white mb-4">Test Configuration</h3>
                      
                      <div className="flex space-x-4">
                        <button className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 font-medium">
                          Test SSO Connection
                        </button>
                        
                        <button className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 font-medium">
                          View Metadata
                        </button>
                        
                        <button className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 font-medium">
                          Download Certificate
                        </button>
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
        {activeTab === 'overview' && 'Enterprise overview loaded'}
        {activeTab === 'whitelabel' && 'White label configuration loaded'}
        {activeTab === 'analytics' && 'Analytics dashboard loaded'}
        {activeTab === 'settings' && 'Enterprise settings loaded'}
        {activeTab === 'sso' && 'SSO configuration loaded'}
      </div>
    </div>
  )
}
