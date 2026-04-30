import { useState, useEffect, useCallback } from 'react'
import { useUnifiedAuth } from './use-unified-auth'

export interface AIProvider {
  id: string
  name: string
  type: 'anthropic' | 'openai' | 'google' | 'cohere' | 'mistral' | 'replicate'
  models: string[]
  hasUserKey: boolean
  hasAppKey: boolean
  isAvailable: boolean
  status: 'available' | 'no-credits' | 'no-key' | 'error'
  lastError?: string
}

const PROVIDER_DEFINITIONS: Omit<AIProvider, 'hasUserKey' | 'hasAppKey' | 'isAvailable' | 'status' | 'lastError'>[] = [
  {
    id: 'anthropic',
    name: 'Anthropic Claude',
    type: 'anthropic',
    models: ['claude-3-5-sonnet-20241022', 'claude-3-5-haiku-20241022', 'claude-3-opus-20240229', 'claude-3-haiku-20240307']
  },
  {
    id: 'openai',
    name: 'OpenAI GPT',
    type: 'openai',
    models: ['gpt-4o', 'gpt-4o-mini', 'gpt-4-turbo', 'gpt-3.5-turbo']
  },
  {
    id: 'google',
    name: 'Google Gemini',
    type: 'google',
    models: ['gemini-1.5-flash', 'gemini-1.5-flash-8b', 'gemini-1.5-pro', 'gemini-2.0-flash-exp']
  },
  {
    id: 'cohere',
    name: 'Cohere',
    type: 'cohere',
    models: ['command-r-plus', 'command-r', 'command']
  },
  {
    id: 'mistral',
    name: 'Mistral AI',
    type: 'mistral',
    models: ['mistral-small-latest', 'mistral-medium-latest', 'mistral-large-latest']
  },
  {
    id: 'replicate',
    name: 'Replicate',
    type: 'replicate',
    models: ['black-forest-labs/flux-schnell', 'black-forest-labs/flux-dev', 'black-forest-labs/flux-1.1-pro', 'stability-ai/sdxl']
  }
]

export function useAIProviders() {
  const { user, isSignedIn } = useUnifiedAuth()
  const [providers, setProviders] = useState<AIProvider[]>([])
  const [selectedProvider, setSelectedProviderRaw] = useState<string>('anthropic')
  const [selectedModel, setSelectedModel] = useState<string>('claude-3-5-sonnet-20241022')
  const [loading, setLoading] = useState(true)

  // When provider changes, auto-reset model to the first model of that provider
  const setSelectedProvider = useCallback((provider: string) => {
    setSelectedProviderRaw(provider)
    const def = PROVIDER_DEFINITIONS.find(p => p.id === provider)
    if (def?.models?.length) {
      setSelectedModel(def.models[0])
    }
  }, [])

  const loadProviders = useCallback(async () => {
    setLoading(true)
    try {
      // 1. Fetch which app-managed keys exist (server-side env vars)
      let appKeys: Record<string, boolean> = {}
      try {
        const appKeysRes = await fetch('/api/ai/app-keys')
        if (appKeysRes.ok) {
          appKeys = await appKeysRes.json()
        }
      } catch (e) {
        console.warn('Failed to fetch app key availability:', e)
      }

      // 2. Fetch user's own stored keys
      let userKeys: any[] = []
      if (isSignedIn) {
        try {
          const res = await fetch('/api/user/api-keys')
          if (res.ok) {
            const data = await res.json()
            userKeys = data.apiKeys || []
          }
        } catch (e) {
          console.warn('Failed to fetch user API keys:', e)
        }
      }

      // 3. Build provider list with accurate availability
      const results: AIProvider[] = PROVIDER_DEFINITIONS.map((def) => {
        const hasUserKey = userKeys.some((k: any) => k.providerType === def.type && k.isActive)
        const hasAppKey = !!appKeys[def.type]
        const isAvailable = hasUserKey || hasAppKey

        return {
          ...def,
          hasUserKey,
          hasAppKey,
          isAvailable,
          status: isAvailable ? 'available' : 'no-key'
        }
      })

      setProviders(results)

      // Auto-select first available provider if current one is not available
      const currentAvailable = results.find(p => p.id === selectedProvider)?.isAvailable
      if (!currentAvailable) {
        const firstAvailable = results.find(p => p.isAvailable)
        if (firstAvailable) {
          setSelectedProviderRaw(firstAvailable.id)
          setSelectedModel(firstAvailable.models[0])
        }
      }
    } catch (error) {
      console.error('Failed to load AI providers:', error)
    } finally {
      setLoading(false)
    }
  }, [isSignedIn, selectedProvider])

  const refreshProvider = useCallback(async (_providerId: string) => {
    await loadProviders()
  }, [loadProviders])

  const getCurrentProvider = useCallback(() => {
    return providers.find(p => p.id === selectedProvider)
  }, [providers, selectedProvider])

  const getCurrentModels = useCallback(() => {
    return getCurrentProvider()?.models || []
  }, [getCurrentProvider])

  useEffect(() => {
    loadProviders()
  }, [isSignedIn, user?.id])

  return {
    providers,
    selectedProvider,
    selectedModel,
    setSelectedProvider,
    setSelectedModel,
    loading,
    refreshProvider,
    refreshAllProviders: loadProviders,
    getCurrentProvider,
    getCurrentModels,
    hasAvailableProvider: providers.some(p => p.isAvailable)
  }
}
