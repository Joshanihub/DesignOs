"use client"

import { useState, useEffect } from 'react'
// Using custom useAuth hook
import { useUnifiedAuth } from '@/hooks/use-unified-auth'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { SkipLink } from '@/components/accessibility/skip-link'
import { Navigation } from '@/components/navigation'
import { 
  Users, 
  DollarSign, 
  TrendingUp, 
  Activity,
  AlertTriangle,
  CheckCircle,
  Clock,
  X,
  Zap,
  Database,
  Mail,
  Settings,
  Download,
  RefreshCw
} from 'lucide-react'

interface AdminStats {
  totalUsers: number
  activeUsers: number
  totalRevenue: number
  monthlyRevenue: number
  totalProjects: number
  publishedProjects: number
  aiGenerations: number
  errorRate: number
  avgResponseTime: number
  topFeatures: Array<{ name: string; usage: number }>
  recentActivity: Array<{
    type: string
    description: string
    timestamp: string
    user?: string
  }>
  systemHealth: {
    database: 'healthy' | 'degraded' | 'down'
    api: 'healthy' | 'degraded' | 'down'
    storage: 'healthy' | 'degraded' | 'down'
    email: 'healthy' | 'degraded' | 'down'
  }
}

export default function AdminDashboard() {
  const { user, isSignedIn } = useUnifiedAuth()
  const [stats, setStats] = useState<AdminStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  useEffect(() => {
    if (isSignedIn) {
      checkAdminAccess()
    }
  }, [isSignedIn])

  const checkAdminAccess = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/admin/stats')
      
      if (response.status === 403) {
        // Not an admin
        window.location.href = '/'
        return
      }
      
      if (response.ok) {
        const data = await response.json()
        setStats(data.stats)
      } else {
        throw new Error('Failed to fetch admin stats')
      }
    } catch (error) {
      console.error('Failed to check admin access:', error)
    } finally {
      setLoading(false)
    }
  }

  const refreshStats = async () => {
    setRefreshing(true)
    await checkAdminAccess()
    setRefreshing(false)
  }

  const exportData = async (type: 'users' | 'revenue' | 'usage') => {
    try {
      const response = await fetch(`/api/admin/export/${type}`)
      const data = await response.json()
      
      // Create download
      const blob = new Blob([JSON.stringify(data, null, 2)], { 
        type: 'application/json' 
      })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${type}-export-${new Date().toISOString().split('T')[0]}.json`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    } catch (error) {
      console.error('Failed to export data:', error)
    }
  }

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount)
  }

  const formatNumber = (num: number): string => {
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`
    return num.toString()
  }

  const getHealthColor = (status: string) => {
    switch (status) {
      case 'healthy': return 'text-green-400'
      case 'degraded': return 'text-yellow-400'
      case 'down': return 'text-red-400'
      default: return 'text-gray-400'
    }
  }

  const getHealthIcon = (status: string) => {
    switch (status) {
      case 'healthy': return <CheckCircle className="w-4 h-4" />
      case 'degraded': return <AlertTriangle className="w-4 h-4" />
      case 'down': return <X className="w-4 h-4" />
      default: return <Clock className="w-4 h-4" />
    }
  }

  if (loading) {
    return (
      <>
        <SkipLink />
        <Navigation />
        <div className="pt-20 min-h-screen bg-[var(--dark)] text-[var(--text)] p-8">
          <div className="max-w-7xl mx-auto">
            <div className="animate-pulse">
              <div className="w-48 h-8 bg-[var(--mid)] rounded mb-8" />
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {[...Array(8)].map((_, i) => (
                  <div key={i} className="bg-[var(--mid)] rounded-lg h-32" />
                ))}
              </div>
            </div>
          </div>
        </div>
      </>
    )
  }

  if (!stats) {
    return (
      <>
        <SkipLink />
        <Navigation />
        <div className="pt-20 min-h-screen bg-[var(--dark)] text-[var(--text)] p-8">
          <div className="max-w-7xl mx-auto text-center">
            <AlertTriangle className="w-16 h-16 text-yellow-400 mx-auto mb-4" />
            <h1 className="text-2xl font-bold mb-2">Access Denied</h1>
            <p className="text-[var(--text-muted)]">
              You don't have permission to access the admin dashboard.
            </p>
          </div>
        </div>
      </>
    )
  }

  return (
    <>
      <SkipLink />
      <Navigation />
      <div className="pt-20 min-h-screen bg-[var(--dark)] text-[var(--text)] p-8">
        <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-[var(--text)]">Admin Dashboard</h1>
            <p className="text-[var(--text-muted)]">
              Monitor and manage DesignOS operations
            </p>
          </div>
          
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              onClick={refreshStats}
              disabled={refreshing}
            >
              <RefreshCw className={`w-4 h-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
            
            <div className="flex items-center space-x-1 bg-[var(--mid)] rounded-lg p-1">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => exportData('users')}
                className="text-[var(--text)]"
              >
                <Users className="w-4 h-4 mr-2" />
                Users
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => exportData('revenue')}
                className="text-[var(--text)]"
              >
                <DollarSign className="w-4 h-4 mr-2" />
                Revenue
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => exportData('usage')}
                className="text-[var(--text)]"
              >
                <Zap className="w-4 h-4 mr-2" />
                Usage
              </Button>
            </div>
          </div>
        </div>

        {/* System Health */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Activity className="w-5 h-5 mr-2 text-[var(--gold)]" />
              System Health
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {Object.entries(stats.systemHealth).map(([service, status]) => (
                <div key={service} className="flex items-center space-x-2 p-3 bg-[var(--mid)] rounded-lg">
                  {getHealthIcon(status)}
                  <span className="capitalize">{service}</span>
                  <Badge className={getHealthColor(status)}>
                    {status}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-[var(--text-muted)]">Total Users</p>
                  <p className="text-2xl font-bold text-[var(--text)]">
                    {formatNumber(stats.totalUsers)}
                  </p>
                  <p className="text-xs text-green-400">
                    +{formatNumber(stats.activeUsers)} active
                  </p>
                </div>
                <Users className="w-8 h-8 text-blue-400" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-[var(--text-muted)]">Total Revenue</p>
                  <p className="text-2xl font-bold text-[var(--text)]">
                    {formatCurrency(stats.totalRevenue)}
                  </p>
                  <p className="text-xs text-green-400">
                    {formatCurrency(stats.monthlyRevenue)} / month
                  </p>
                </div>
                <DollarSign className="w-8 h-8 text-green-400" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-[var(--text-muted)]">Projects</p>
                  <p className="text-2xl font-bold text-[var(--text)]">
                    {formatNumber(stats.totalProjects)}
                  </p>
                  <p className="text-xs text-[var(--text-muted)]">
                    {formatNumber(stats.publishedProjects)} published
                  </p>
                </div>
                <Database className="w-8 h-8 text-purple-400" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-[var(--text-muted)]">AI Generations</p>
                  <p className="text-2xl font-bold text-[var(--text)]">
                    {formatNumber(stats.aiGenerations)}
                  </p>
                  <p className="text-xs text-[var(--text-muted)]">
                    This month
                  </p>
                </div>
                <Zap className="w-8 h-8 text-orange-400" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Performance Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <TrendingUp className="w-5 h-5 mr-2 text-[var(--gold)]" />
                Performance
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-[var(--mid)] rounded-lg">
                <span>Error Rate</span>
                <Badge className={stats.errorRate > 5 ? 'bg-red-500/20 text-red-400' : 'bg-green-500/20 text-green-400'}>
                  {stats.errorRate.toFixed(2)}%
                </Badge>
              </div>
              <div className="flex items-center justify-between p-3 bg-[var(--mid)] rounded-lg">
                <span>Avg Response Time</span>
                <Badge className={stats.avgResponseTime > 1000 ? 'bg-yellow-500/20 text-yellow-400' : 'bg-green-500/20 text-green-400'}>
                  {stats.avgResponseTime}ms
                </Badge>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Settings className="w-5 h-5 mr-2 text-[var(--gold)]" />
                Top Features
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {stats.topFeatures.slice(0, 5).map((feature, index) => (
                  <div key={feature.name} className="flex items-center justify-between p-2 bg-[var(--mid)] rounded">
                    <span className="text-sm text-[var(--text)]">{feature.name}</span>
                    <span className="text-sm text-[var(--text-muted)]">{formatNumber(feature.usage)}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Clock className="w-5 h-5 mr-2 text-[var(--gold)]" />
              Recent Activity
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {stats.recentActivity.slice(0, 10).map((activity, index) => (
                <div key={index} className="flex items-center justify-between p-3 border border-[var(--border)] rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className={`w-2 h-2 rounded-full ${
                      activity.type === 'error' ? 'bg-red-400' :
                      activity.type === 'warning' ? 'bg-yellow-400' :
                      activity.type === 'success' ? 'bg-green-400' :
                      'bg-blue-400'
                    }`} />
                    <div>
                      <p className="text-sm text-[var(--text)]">{activity.description}</p>
                      {activity.user && (
                        <p className="text-xs text-[var(--text-muted)]">by {activity.user}</p>
                      )}
                    </div>
                  </div>
                  <span className="text-xs text-[var(--text-muted)]">
                    {new Date(activity.timestamp).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>
              Common administrative tasks
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Button variant="outline" className="h-20 flex-col">
                <Mail className="w-6 h-6 mb-2" />
                Send Newsletter
              </Button>
              <Button variant="outline" className="h-20 flex-col">
                <Users className="w-6 h-6 mb-2" />
                Manage Users
              </Button>
              <Button variant="outline" className="h-20 flex-col">
                <Database className="w-6 h-6 mb-2" />
                Database Backup
              </Button>
              <Button variant="outline" className="h-20 flex-col">
                <Settings className="w-6 h-6 mb-2" />
                System Settings
              </Button>
            </div>
          </CardContent>
        </Card>
        </div>
      </div>
    </>
  )
}

