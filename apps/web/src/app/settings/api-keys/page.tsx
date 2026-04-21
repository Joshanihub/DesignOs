'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { SkipLink } from '@/components/accessibility/skip-link'
import { Navigation } from '@/components/navigation'
import { 
  Key, 
  Plus, 
  Trash2,
  Shield
} from 'lucide-react'

interface UserAPIKey {
  id: string
  name: string
  providerType: string
  isActive: boolean
  createdat: string
  lastUsedAt?: string
  maskedKey: string
}

interface ProviderType {
  type: string
  name: string
  description: string
  icon: string
  testEndpoint: string
}

const PROVIDER_TYPES: ProviderType[] = [
  {
    type: 'anthropic',
    name: 'Anthropic Claude',
    description: 'Advanced reasoning and analysis',
    icon: '🤖',
    testEndpoint: '/api/ai/test-key/anthropic'
  },
  {
    type: 'openai',
    name: 'OpenAI GPT',
    description: 'Versatile language understanding',
    icon: '🧠',
    testEndpoint: '/api/ai/test-key/openai'
  },
  {
    type: 'google',
    name: 'Google Gemini',
    description: 'Multimodal AI capabilities',
    icon: '🔍',
    testEndpoint: '/api/ai/test-key/google'
  }
]

export default function APIKeyManager() {
  const [keys, setKeys] = useState<UserAPIKey[]>([])
  const [loading, setLoading] = useState(true)
  const [showAddDialog, setShowAddDialog] = useState(false)
  const [newKey, setNewKey] = useState({
    name: '',
    providerType: '',
    apiKey: '',
    description: ''
  })

  useEffect(() => {
    loadKeys()
  }, [])

  const loadKeys = async () => {
    try {
      const response = await fetch('/api/ai/user-keys')
      const data = await response.json()
      setKeys(data.keys || [])
    } catch (error) {
      console.error('Failed to load keys:', error)
    } finally {
      setLoading(false)
    }
  }

  const addKey = async () => {
    try {
      const response = await fetch('/api/ai/user-keys', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newKey)
      })
      
      if (response.ok) {
        setShowAddDialog(false)
        setNewKey({ name: '', providerType: '', apiKey: '', description: '' })
        await loadKeys()
      }
    } catch (error) {
      console.error('Failed to add key:', error)
    }
  }

  const deleteKey = async (keyId: string) => {
    if (!confirm('Are you sure you want to delete this API key? This action cannot be undone.')) {
      return
    }

    try {
      const response = await fetch(`/api/ai/user-keys/${keyId}`, {
        method: 'DELETE'
      })
      
      if (response.ok) {
        await loadKeys()
      }
    } catch (error) {
      console.error('Failed to delete key:', error)
    }
  }

  const toggleKey = async (keyId: string, isActive: boolean) => {
    try {
      const response = await fetch(`/api/ai/user-keys/${keyId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive })
      })
      
      if (response.ok) {
        await loadKeys()
      }
    } catch (error) {
      console.error('Failed to toggle key:', error)
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString()
  }

  if (loading) {
    return (
      <div className="container mx-auto py-8">
        <div className="animate-pulse">
          <div className="h-8 bg-[var(--dark2)] rounded w-64 mb-8"></div>
          <div className="grid gap-6">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-32 bg-[var(--dark2)] rounded"></div>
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
          <h1 className="text-3xl font-bold text-[var(--text)]">API Key Manager</h1>
          <p className="text-[var(--text-muted)] mt-2">
            Manage your personal API keys for AI provider fallback
          </p>
        </div>
        <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add API Key
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Add API Key</DialogTitle>
              <DialogDescription>
                Add your personal API key to use as a fallback when app providers fail
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="name">Key Name</Label>
                <Input
                  id="name"
                  placeholder="My Anthropic Key"
                  value={newKey.name}
                  onChange={(e) => setNewKey(prev => ({ ...prev, name: e.target.value }))}
                />
              </div>
              <div>
                <Label htmlFor="provider">Provider</Label>
                <Select value={newKey.providerType} onValueChange={(value) => setNewKey(prev => ({ ...prev, providerType: value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select provider" />
                  </SelectTrigger>
                  <SelectContent>
                    {PROVIDER_TYPES.map((provider) => (
                      <SelectItem key={provider.type} value={provider.type}>
                        <div className="flex items-center gap-2">
                          <span>{provider.icon}</span>
                          <div>
                            <div className="font-medium">{provider.name}</div>
                            <div className="text-sm text-[var(--text-muted)]">{provider.description}</div>
                          </div>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="apiKey">API Key</Label>
                <Input
                  id="apiKey"
                  type="password"
                  placeholder="sk-ant-..."
                  value={newKey.apiKey}
                  onChange={(e) => setNewKey(prev => ({ ...prev, apiKey: e.target.value }))}
                />
              </div>
              <div>
                <Label htmlFor="description">Description (Optional)</Label>
                <Textarea
                  id="description"
                  placeholder="Add notes about this key..."
                  value={newKey.description}
                  onChange={(e) => setNewKey(prev => ({ ...prev, description: e.target.value }))}
                />
              </div>
              <div className="flex gap-3 pt-4">
                <Button onClick={addKey} disabled={!newKey.name || !newKey.providerType || !newKey.apiKey}>
                  Add Key
                </Button>
                <Button variant="outline" onClick={() => setShowAddDialog(false)}>
                  Cancel
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Security Notice */}
      <Alert>
        <Shield className="h-4 w-4" />
        <AlertDescription>
          <strong>Security Notice:</strong> Your API keys are encrypted at rest and never exposed to the client. 
          They are only used for AI generation when app providers fail. Never share your API keys publicly.
        </AlertDescription>
      </Alert>

      {/* Keys List */}
      {keys.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <Key className="h-12 w-12 text-[var(--text-muted)] mx-auto mb-4" />
            <h3 className="text-lg font-medium text-[var(--text)] mb-2">
              No API keys configured
            </h3>
            <p className="text-[var(--text-muted)] mb-4">
              Add your personal API keys to ensure AI generation always works
            </p>
            <Button onClick={() => setShowAddDialog(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Add Your First API Key
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {keys.map((key) => {
            const provider = PROVIDER_TYPES.find(p => p.type === key.providerType)

            return (
              <Card key={key.id}>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-4">
                        <h3 className="text-lg font-semibold text-[var(--text)]">
                          {key.name}
                        </h3>
                        <Badge variant={key.isActive ? 'default' : 'secondary'}>
                          {key.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                        {provider && (
                          <Badge variant="outline">
                            <span className="mr-1">{provider.icon}</span>
                            {provider.name}
                          </Badge>
                        )}
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-[var(--text-muted)]">API Key:</span>
                          <code className="text-sm bg-[var(--dark2)] px-2 py-1 rounded">
                            {key.maskedKey}
                          </code>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                          <div>
                            <span className="text-[var(--text-muted)]">Created:</span>
                            <span className="ml-2">{formatDate(key.createdat)}</span>
                          </div>
                          {key.lastUsedAt && (
                            <div>
                              <span className="text-[var(--text-muted)]">Last Used:</span>
                              <span className="ml-2">{formatDate(key.lastUsedAt)}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 ml-6">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => toggleKey(key.id, !key.isActive)}
                      >
                        {key.isActive ? 'Disable' : 'Enable'}
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => deleteKey(key.id)}
                        className="text-[var(--text-muted)] hover:text-[var(--error)]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}

      {/* Provider Information */}
      <Card>
        <CardHeader>
          <CardTitle>Supported Providers</CardTitle>
          <CardDescription>
            Information about supported AI providers and their capabilities
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4">
            {PROVIDER_TYPES.map((provider) => (
              <div key={provider.type} className="flex items-start gap-4 p-4 border rounded-lg">
                <div className="text-2xl">{provider.icon}</div>
                <div className="flex-1">
                  <h3 className="font-semibold text-[var(--text)]">{provider.name}</h3>
                  <p className="text-sm text-[var(--text-muted)]">{provider.description}</p>
                </div>
                <Badge variant="outline">{provider.type}</Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
    </div>
  )
}

