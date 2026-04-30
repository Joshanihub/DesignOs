'use client'

import { useState, useEffect, useCallback } from 'react'
import { useToast } from '@/hooks/use-toast'
import { getPluginStore, type InstalledPlugin } from '@/lib/plugin-store/plugin-store'
import { getPluginRegistry, type RegistryPlugin, type SearchFilters } from '@/lib/plugin-registry/plugin-registry'
import { type PluginManifest } from '@/lib/plugin-api'

export interface UsePluginManagerReturn {
  // Installed plugins
  installedPlugins: InstalledPlugin[]
  enabledPlugins: InstalledPlugin[]
  pluginsWithUpdates: InstalledPlugin[]
  
  // Registry plugins
  registryPlugins: RegistryPlugin[]
  featuredPlugins: RegistryPlugin[]
  
  // Loading states
  isLoading: boolean
  isInstalling: boolean
  isSearching: boolean
  
  // Search and filters
  searchQuery: string
  setSearchQuery: (query: string) => void
  selectedCategory: string
  setSelectedCategory: (category: string) => void
  sortBy: string
  setSortBy: (sort: string) => void
  showOnlyVerified: boolean
  setShowOnlyVerified: (show: boolean) => void
  
  // Actions
  installPlugin: (plugin: RegistryPlugin) => Promise<void>
  uninstallPlugin: (pluginId: string) => Promise<void>
  togglePlugin: (pluginId: string, enabled: boolean) => Promise<void>
  updatePlugin: (pluginId: string) => Promise<void>
  searchPlugins: () => Promise<void>
  refreshPlugins: () => Promise<void>
  
  // Plugin details
  getPlugin: (pluginId: string) => InstalledPlugin | undefined
  getRegistryPlugin: (pluginId: string) => Promise<RegistryPlugin | null>
}

export function usePluginManager(): UsePluginManagerReturn {
  const { toast } = useToast()
  const [installedPlugins, setInstalledPlugins] = useState<InstalledPlugin[]>([])
  const [registryPlugins, setRegistryPlugins] = useState<RegistryPlugin[]>([])
  const [featuredPlugins, setFeaturedPlugins] = useState<RegistryPlugin[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [isInstalling, setIsInstalling] = useState(false)
  const [isSearching, setIsSearching] = useState(false)
  
  // Search and filter state
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [sortBy, setSortBy] = useState('downloads')
  const [showOnlyVerified, setShowOnlyVerified] = useState(false)

  // Initialize plugin store and load data
  useEffect(() => {
    const initialize = async () => {
      setIsLoading(true)
      try {
        const store = getPluginStore()
        await store.initialize()
        
        setInstalledPlugins(store.getAllPlugins())
        
        // Load registry data
        const registry = getPluginRegistry()
        const [featured, searchResults] = await Promise.all([
          registry.getFeaturedPlugins(6),
          registry.searchPlugins({
            sortBy: 'downloads',
            limit: 20
          })
        ])
        
        setFeaturedPlugins(featured)
        setRegistryPlugins(searchResults.plugins)
      } catch (error) {
        console.error('Failed to initialize plugin manager:', error)
        toast({
          title: 'Initialization Failed',
          description: 'Unable to load plugin data.',
          variant: 'destructive'
        })
      } finally {
        setIsLoading(false)
      }
    }

    initialize()
  }, [toast])

  // Listen to plugin store events
  useEffect(() => {
    const store = getPluginStore()
    
    const handlePluginEvent = (event: any) => {
      setInstalledPlugins(store.getAllPlugins())
      
      // Show toast for plugin events
      switch (event.type) {
        case 'installed':
          toast({
            title: 'Plugin Installed',
            description: `${event.data?.manifest?.name || event.pluginId} has been installed successfully.`
          })
          break
        case 'uninstalled':
          toast({
            title: 'Plugin Uninstalled',
            description: `${event.pluginId} has been removed.`
          })
          break
        case 'enabled':
          toast({
            title: 'Plugin Enabled',
            description: `${event.pluginId} is now active.`
          })
          break
        case 'disabled':
          toast({
            title: 'Plugin Disabled',
            description: `${event.pluginId} has been deactivated.`
          })
          break
        case 'updated':
          toast({
            title: 'Plugin Updated',
            description: `${event.pluginId} has been updated to the latest version.`
          })
          break
        case 'error':
          toast({
            title: 'Plugin Error',
            description: `An error occurred with ${event.pluginId}: ${event.data?.error}`,
            variant: 'destructive'
          })
          break
      }
    }

    // Add event listeners for all plugin events
    const events = ['installed', 'uninstalled', 'enabled', 'disabled', 'updated', 'error']
    events.forEach(event => {
      store.addEventListener(event, handlePluginEvent)
    })

    return () => {
      events.forEach(event => {
        store.removeEventListener(event, handlePluginEvent)
      })
    }
  }, [toast])

  // Search plugins
  const searchPlugins = useCallback(async () => {
    setIsSearching(true)
    try {
      const registry = getPluginRegistry()
      const filters: SearchFilters = {
        query: searchQuery || undefined,
        category: selectedCategory !== 'all' ? selectedCategory : undefined,
        verified: showOnlyVerified || undefined,
        sortBy: sortBy as any,
        limit: 50
      }

      const result = await registry.searchPlugins(filters)
      setRegistryPlugins(result.plugins)
    } catch (error) {
      console.error('Failed to search plugins:', error)
      toast({
        title: 'Search Failed',
        description: 'Unable to search plugins. Please try again.',
        variant: 'destructive'
      })
    } finally {
      setIsSearching(false)
    }
  }, [searchQuery, selectedCategory, sortBy, showOnlyVerified, toast])

  // Auto-search when filters change
  useEffect(() => {
    if (!isLoading) {
      const timeoutId = setTimeout(() => {
        searchPlugins()
      }, 300) // Debounce search

      return () => clearTimeout(timeoutId)
    }
  }, [searchQuery, selectedCategory, sortBy, showOnlyVerified, searchPlugins, isLoading])

  // Install plugin
  const installPlugin = useCallback(async (plugin: RegistryPlugin) => {
    setIsInstalling(true)
    try {
      const store = getPluginStore()
      const registry = getPluginRegistry()
      
      // Download plugin from registry
      const { manifest, code } = await registry.installFromRegistry(plugin.id)
      
      // Install in store
      const result = await store.installPlugin(manifest, code)
      
      if (!result.success) {
        throw new Error(result.error)
      }
      
      toast({
        title: 'Installation Successful',
        description: `${plugin.manifest.name} has been installed and activated.`
      })
      
      // Update local state
      setInstalledPlugins(store.getAllPlugins())
    } catch (error) {
      console.error('Failed to install plugin:', error)
      toast({
        title: 'Installation Failed',
        description: error instanceof Error ? error.message : 'Unable to install plugin.',
        variant: 'destructive'
      })
    } finally {
      setIsInstalling(false)
    }
  }, [toast])

  // Uninstall plugin
  const uninstallPlugin = useCallback(async (pluginId: string) => {
    try {
      const store = getPluginStore()
      const success = await store.uninstallPlugin(pluginId)
      
      if (!success) {
        throw new Error('Failed to uninstall plugin')
      }
      
      toast({
        title: 'Plugin Uninstalled',
        description: 'The plugin has been successfully removed.'
      })
      
      // Update local state
      setInstalledPlugins(store.getAllPlugins())
    } catch (error) {
      console.error('Failed to uninstall plugin:', error)
      toast({
        title: 'Uninstallation Failed',
        description: 'Unable to uninstall the plugin.',
        variant: 'destructive'
      })
    }
  }, [toast])

  // Toggle plugin enabled state
  const togglePlugin = useCallback(async (pluginId: string, enabled: boolean) => {
    try {
      const store = getPluginStore()
      const success = await store.togglePlugin(pluginId, enabled)
      
      if (!success) {
        throw new Error('Failed to toggle plugin')
      }
      
      // Update local state
      setInstalledPlugins(store.getAllPlugins())
    } catch (error) {
      console.error('Failed to toggle plugin:', error)
      toast({
        title: 'Operation Failed',
        description: `Unable to ${enabled ? 'enable' : 'disable'} the plugin.`,
        variant: 'destructive'
      })
    }
  }, [toast])

  // Update plugin
  const updatePlugin = useCallback(async (pluginId: string) => {
    setIsInstalling(true)
    try {
      const store = getPluginStore()
      const registry = getPluginRegistry()
      
      const plugin = store.getPlugin(pluginId)
      if (!plugin) {
        throw new Error('Plugin not found')
      }

      // Get latest version from registry
      const { manifest, code } = await registry.installFromRegistry(pluginId)
      
      // Update plugin
      const result = await store.updatePlugin(pluginId, manifest, code)
      
      if (!result.success) {
        throw new Error(result.error)
      }
      
      toast({
        title: 'Plugin Updated',
        description: `${plugin.manifest.name} has been updated to version ${manifest.version}.`
      })
      
      // Update local state
      setInstalledPlugins(store.getAllPlugins())
    } catch (error) {
      console.error('Failed to update plugin:', error)
      toast({
        title: 'Update Failed',
        description: error instanceof Error ? error.message : 'Unable to update plugin.',
        variant: 'destructive'
      })
    } finally {
      setIsInstalling(false)
    }
  }, [toast])

  // Refresh plugins
  const refreshPlugins = useCallback(async () => {
    setIsLoading(true)
    try {
      const store = getPluginStore()
      const registry = getPluginRegistry()
      
      // Check for updates
      await store.checkForUpdates()
      
      // Reload data
      setInstalledPlugins(store.getAllPlugins())
      
      const [featured, searchResults] = await Promise.all([
        registry.getFeaturedPlugins(6),
        registry.searchPlugins({
          sortBy: 'downloads',
          limit: 20
        })
      ])
      
      setFeaturedPlugins(featured)
      setRegistryPlugins(searchResults.plugins)
      
      toast({
        title: 'Plugins Refreshed',
        description: 'Plugin data has been updated.'
      })
    } catch (error) {
      console.error('Failed to refresh plugins:', error)
      toast({
        title: 'Refresh Failed',
        description: 'Unable to refresh plugin data.',
        variant: 'destructive'
      })
    } finally {
      setIsLoading(false)
    }
  }, [toast])

  // Get plugin by ID
  const getPlugin = useCallback((pluginId: string) => {
    const store = getPluginStore()
    return store.getPlugin(pluginId)
  }, [])

  // Get registry plugin by ID
  const getRegistryPlugin = useCallback(async (pluginId: string) => {
    const registry = getPluginRegistry()
    return await registry.getPlugin(pluginId)
  }, [])

  // Computed values
  const enabledPlugins = installedPlugins.filter(plugin => plugin.enabled)
  const pluginsWithUpdates = installedPlugins.filter(plugin => plugin.updates?.available)

  return {
    installedPlugins,
    enabledPlugins,
    pluginsWithUpdates,
    registryPlugins,
    featuredPlugins,
    isLoading,
    isInstalling,
    isSearching,
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    sortBy,
    setSortBy,
    showOnlyVerified,
    setShowOnlyVerified,
    installPlugin,
    uninstallPlugin,
    togglePlugin,
    updatePlugin,
    searchPlugins,
    refreshPlugins,
    getPlugin,
    getRegistryPlugin
  }
}
