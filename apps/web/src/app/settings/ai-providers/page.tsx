'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { SkipLink } from '@/components/accessibility/skip-link'
import { Navigation } from '@/components/navigation'
import { 
  Settings, 
  Shield, 
  Zap, 
  AlertTriangle, 
  CheckCircle, 
  XCircle,
  RefreshCw,
  Plus,
  Key,
  Activity
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface Provider {
  id: string
  name: string
  type: string
  isActive: boolean
  priority: number
  healthStatus: {
    status: 'healthy' | 'degraded' | 'failed'
    lastSuccess?: Date
    lastFailure?: Date
    consecutiveFailures: number
    averageResponseTime: number
    errorRate: number
  }
  lastHealthCheck?: Date
}

interface ProviderStatus {
  id: string
  name: string
  status: 'healthy' | 'degraded' | 'failed'
  lastSuccess?: Date
  lastFailure?: Date
  responseTime: number
  errorRate: number
  consecutiveFailures: number
}

export default function AIProvidersPage() {
  const [providers, setProviders] = useState<Provider[]>([])
  const [loading, setLoading] = useState(true)
  const [testingProvider, setTestingProvider] = useState<string | null>(null)
  const [userKeys, setUserKeys] = useState<any[]>([])

  useEffect(() => {
    loadProviders()
    loadUserKeys()
  }, [])

  const loadProviders = async () => {
    try {
      const response = await fetch('/api/ai/providers')
      const data = await response.json()
      setProviders(data.providers || [])
    } catch (error) {
      console.error('Failed to load providers:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadUserKeys = async () => {
    try {
      const response = await fetch('/api/ai/user-keys')
      const data = await response.json()
      setUserKeys(data.keys || [])
    } catch (error) {
      console.error('Failed to load user keys:', error)
    }
  }

  const testProvider = async (providerId: string) => {
    setTestingProvider(providerId)
    try {
      const response = await fetch(`/api/ai/providers/${providerId}/test`, {
        method: 'POST'
      })
      const result = await response.json()
      
      if (result.success) {
        await loadProviders() // Refresh status
      }
    } catch (error) {
      console.error('Failed to test provider:', error)
    } finally {
      setTestingProvider(null)
    }
  }

  const toggleProvider = async (providerId: string, isActive: boolean) => {
    try {
      const response = await fetch(`/api/ai/providers/${providerId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive })
      })
      
      if (response.ok) {
        await loadProviders()
      }
    } catch (error) {
      console.error('Failed to toggle provider:', error)
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'healthy':
        return <CheckCircle className="h-4 w-4 text-[var(--success)]" />
      case 'degraded':
        return <AlertTriangle className="h-4 w-4 text-[var(--warning)]" />
      case 'failed':
        return <XCircle className="h-4 w-4 text-[var(--error)]" />
      default:
        return <RefreshCw className="h-4 w-4 text-[var(--border)]" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'healthy':
        return 'bg-green-100 text-green-800 border-green-200'
      case 'degraded':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case 'failed':
        return 'bg-red-100 text-[var(--error)] border-red-200'
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const formatResponseTime = (ms: number) => {
    return `${Math.round(ms)}ms`
  }

  const formatDate = (date?: Date) => {
    if (!date) return 'Never'
    return new Date(date).toLocaleString()
  }

  if (loading) {
    return (
      <div className="container mx-auto py-8">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-64 mb-8"></div>
          <div className="grid gap-6">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-32 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="pt-20 min-h-screen bg-[var(--dark)] text-[var(--text)]">
      <SkipLink />
      <Navigation />
      <div className="container mx-auto py-8 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-[var(--text)]">AI Providers</h1>
          <p className="text-[var(--text-muted)] mt-2">
            Manage AI provider connections, health status, and failover settings
          </p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" onClick={loadProviders}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Add Provider
          </Button>
        </div>
      </div>

      {/* User Keys Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Key className="h-5 w-5" />
            Your API Keys
          </CardTitle>
          <CardDescription>
            Add your own API keys as a fallback when app providers fail
          </CardDescription>
        </CardHeader>
        <CardContent>
          {userKeys.length === 0 ? (
            <div className="text-center py-8">
              <Key className="h-12 w-12 text-[var(--text-muted)] mx-auto mb-4" />
              <h3 className="text-lg font-medium text-[var(--text)] mb-2">
                No personal API keys
              </h3>
              <p className="text-[var(--text-muted)] mb-4">
                Add your own API keys to ensure AI generation always works
              </p>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Add API Key
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {userKeys.map((key) => (
                <div
                  key={key.id}
                  className="flex items-center justify-between p-4 border rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    <Shield className="h-5 w-5 text-[var(--gold)]" />
                    <div>
                      <div className="font-medium">{key.name}</div>
                      <div className="text-sm text-[var(--text-muted)]">{key.providerType}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={key.isActive ? 'default' : 'secondary'}>
                      {key.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                    <Button variant="outline" size="sm">
                      Edit
                    </Button>
                    <Button variant="outline" size="sm">
                      Delete
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Provider Status Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-100 rounded-lg">
                <CheckCircle className="h-6 w-6 text-[var(--success)]" />
              </div>
              <div>
                <div className="text-2xl font-bold text-[var(--text)]">
                  {providers.filter(p => p.healthStatus.status === 'healthy').length}
                </div>
                <div className="text-sm text-[var(--text-muted)]">Healthy</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-yellow-100 rounded-lg">
                <AlertTriangle className="h-6 w-6 text-[var(--warning)]" />
              </div>
              <div>
                <div className="text-2xl font-bold text-[var(--text)]">
                  {providers.filter(p => p.healthStatus.status === 'degraded').length}
                </div>
                <div className="text-sm text-[var(--text-muted)]">Degraded</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-red-100 rounded-lg">
                <XCircle className="h-6 w-6 text-[var(--error)]" />
              </div>
              <div>
                <div className="text-2xl font-bold text-[var(--text)]">
                  {providers.filter(p => p.healthStatus.status === 'failed').length}
                </div>
                <div className="text-sm text-[var(--text-muted)]">Failed</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Provider List */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold text-[var(--text)]">Provider Details</h2>
        
        {providers.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <Settings className="h-12 w-12 text-[var(--text-muted)] mx-auto mb-4" />
              <h3 className="text-lg font-medium text-[var(--text)] mb-2">
                No AI providers configured
              </h3>
              <p className="text-[var(--text-muted)]">
                Add AI providers to enable AI generation features
              </p>
            </CardContent>
          </Card>
        ) : (
          providers.map((provider) => (
            <Card key={provider.id}>
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-4">
                      <h3 className="text-lg font-semibold text-[var(--text)]">
                        {provider.name}
                      </h3>
                      <Badge className={getStatusColor(provider.healthStatus.status)}>
                        {getStatusIcon(provider.healthStatus.status)}
                        <span className="ml-1">{provider.healthStatus.status}</span>
                      </Badge>
                      <Badge variant="outline">
                        Priority {provider.priority}
                      </Badge>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
                      <div>
                        <div className="text-[var(--text-muted)]">Response Time</div>
                        <div className="font-medium">
                          {formatResponseTime(provider.healthStatus.averageResponseTime)}
                        </div>
                      </div>
                      <div>
                        <div className="text-[var(--text-muted)]">Error Rate</div>
                        <div className="font-medium">
                          {(provider.healthStatus.errorRate * 100).toFixed(1)}%
                        </div>
                      </div>
                      <div>
                        <div className="text-[var(--text-muted)]">Last Success</div>
                        <div className="font-medium">
                          {formatDate(provider.healthStatus.lastSuccess)}
                        </div>
                      </div>
                      <div>
                        <div className="text-[var(--text-muted)]">Last Failure</div>
                        <div className="font-medium">
                          {formatDate(provider.healthStatus.lastFailure)}
                        </div>
                      </div>
                    </div>

                    {provider.healthStatus.consecutiveFailures > 0 && (
                      <Alert className="mt-4">
                        <AlertTriangle className="h-4 w-4" />
                        <AlertTitle>Provider Issues</AlertTitle>
                        <AlertDescription>
                          {provider.healthStatus.consecutiveFailures} consecutive failures detected.
                          Consider checking provider status or switching to backup.
                        </AlertDescription>
                      </Alert>
                    )}
                  </div>

                  <div className="flex items-center gap-2 ml-6">
                    <Switch
                      checked={provider.isActive}
                      onCheckedChange={(checked) => toggleProvider(provider.id, checked)}
                      aria-label={`Toggle ${provider.name}`}
                    />
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => testProvider(provider.id)}
                      disabled={testingProvider === provider.id}
                    >
                      {testingProvider === provider.id ? (
                        <RefreshCw className="h-4 w-4 animate-spin" />
                      ) : (
                        <Activity className="h-4 w-4" />
                      )}
                      Test
                    </Button>
                    <Button variant="outline" size="sm">
                      <Settings className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
      </div>
    </div>
  )
}

