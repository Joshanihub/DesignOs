/**
 * DesignOS Plugin Registry Service
 * 
 * Handles plugin discovery, installation, updates, and management
 * from the central plugin repository.
 */

import type { PluginManifest } from '@/lib/plugin-api'

export interface RegistryPlugin {
  id: string
  manifest: PluginManifest
  downloads: number
  rating: number
  reviews: number
  tags: string[]
  verified: boolean
  featured: boolean
  lastUpdated: string
  author: {
    name: string
    avatar?: string
    verified: boolean
    email?: string
    website?: string
  }
  versions: RegistryVersion[]
  screenshots: string[]
  changelog: string
  license: string
  price?: {
    amount: number
    currency: string
    type: 'one-time' | 'subscription'
  }
}

export interface RegistryVersion {
  version: string
  releaseDate: string
  changelog: string
  downloadUrl: string
  minDesignOSVersion: string
  maxDesignOSVersion?: string
  deprecated: boolean
  security: boolean
}

export interface RegistryStats {
  totalPlugins: number
  totalDownloads: number
  categories: Record<string, number>
  topPlugins: RegistryPlugin[]
  recentUpdates: RegistryPlugin[]
}

export interface SearchFilters {
  query?: string
  category?: string
  tags?: string[]
  verified?: boolean
  featured?: boolean
  price?: 'free' | 'paid' | 'all'
  sortBy?: 'name' | 'downloads' | 'rating' | 'updated' | 'created'
  sortOrder?: 'asc' | 'desc'
  limit?: number
  offset?: number
}

export interface SearchResult {
  plugins: RegistryPlugin[]
  total: number
  hasMore: boolean
}

class PluginRegistry {
  private baseUrl: string
  private apiKey?: string
  private cache: Map<string, any> = new Map()
  private cacheTimeout = 5 * 60 * 1000 // 5 minutes

  constructor(options: { baseUrl?: string; apiKey?: string } = {}) {
    this.baseUrl = options.baseUrl || 'https://registry.designos.dev/api/v1'
    this.apiKey = options.apiKey
  }

  /**
   * Search for plugins in the registry
   */
  async searchPlugins(filters: SearchFilters = {}): Promise<SearchResult> {
    const cacheKey = `search:${JSON.stringify(filters)}`
    const cached = this.getFromCache(cacheKey)
    if (cached) return cached

    const params = new URLSearchParams()
    
    if (filters.query) params.append('q', filters.query)
    if (filters.category) params.append('category', filters.category)
    if (filters.tags?.length) params.append('tags', filters.tags.join(','))
    if (filters.verified !== undefined) params.append('verified', filters.verified.toString())
    if (filters.featured !== undefined) params.append('featured', filters.featured.toString())
    if (filters.price) params.append('price', filters.price)
    if (filters.sortBy) params.append('sort', filters.sortBy)
    if (filters.sortOrder) params.append('order', filters.sortOrder)
    if (filters.limit) params.append('limit', filters.limit.toString())
    if (filters.offset) params.append('offset', filters.offset.toString())

    try {
      const response = await this.fetchWithAuth(`/plugins/search?${params}`)
      const result = await response.json()
      
      this.setCache(cacheKey, result)
      return result
    } catch (error) {
      console.error('Failed to search plugins:', error)
      throw new Error('Plugin search failed')
    }
  }

  /**
   * Get plugin details by ID
   */
  async getPlugin(id: string): Promise<RegistryPlugin | null> {
    const cacheKey = `plugin:${id}`
    const cached = this.getFromCache(cacheKey)
    if (cached) return cached

    try {
      const response = await this.fetchWithAuth(`/plugins/${id}`)
      if (!response.ok) return null
      
      const plugin = await response.json()
      this.setCache(cacheKey, plugin)
      return plugin
    } catch (error) {
      console.error(`Failed to get plugin ${id}:`, error)
      return null
    }
  }

  /**
   * Get plugin versions
   */
  async getPluginVersions(id: string): Promise<RegistryVersion[]> {
    const cacheKey = `versions:${id}`
    const cached = this.getFromCache(cacheKey)
    if (cached) return cached

    try {
      const response = await this.fetchWithAuth(`/plugins/${id}/versions`)
      const versions = await response.json()
      
      this.setCache(cacheKey, versions)
      return versions
    } catch (error) {
      console.error(`Failed to get plugin versions ${id}:`, error)
      return []
    }
  }

  /**
   * Download plugin code
   */
  async downloadPlugin(pluginId: string, version?: string): Promise<{ manifest: PluginManifest; code: string }> {
    const params = version ? `?version=${version}` : ''
    
    try {
      const response = await this.fetchWithAuth(`/plugins/${pluginId}/download${params}`)
      if (!response.ok) {
        throw new Error(`Download failed: ${response.statusText}`)
      }
      
      return await response.json()
    } catch (error) {
      console.error(`Failed to download plugin ${pluginId}:`, error)
      throw new Error('Plugin download failed')
    }
  }

  /**
   * Get registry statistics
   */
  async getRegistryStats(): Promise<RegistryStats> {
    const cacheKey = 'stats'
    const cached = this.getFromCache(cacheKey)
    if (cached) return cached

    try {
      const response = await this.fetchWithAuth('/stats')
      const stats = await response.json()
      
      this.setCache(cacheKey, stats)
      return stats
    } catch (error) {
      console.error('Failed to get registry stats:', error)
      throw new Error('Failed to get registry statistics')
    }
  }

  /**
   * Get popular categories
   */
  async getCategories(): Promise<Array<{ name: string; count: number; description: string }>> {
    const cacheKey = 'categories'
    const cached = this.getFromCache(cacheKey)
    if (cached) return cached

    try {
      const response = await this.fetchWithAuth('/categories')
      const categories = await response.json()
      
      this.setCache(cacheKey, categories)
      return categories
    } catch (error) {
      console.error('Failed to get categories:', error)
      return []
    }
  }

  /**
   * Get featured plugins
   */
  async getFeaturedPlugins(limit: number = 10): Promise<RegistryPlugin[]> {
    const cacheKey = `featured:${limit}`
    const cached = this.getFromCache(cacheKey)
    if (cached) return cached

    try {
      const response = await this.fetchWithAuth(`/plugins/featured?limit=${limit}`)
      const plugins = await response.json()
      
      this.setCache(cacheKey, plugins)
      return plugins
    } catch (error) {
      console.error('Failed to get featured plugins:', error)
      return []
    }
  }

  /**
   * Rate a plugin
   */
  async ratePlugin(pluginId: string, rating: number, review?: string): Promise<void> {
    try {
      await this.fetchWithAuth(`/plugins/${pluginId}/rate`, {
        method: 'POST',
        body: JSON.stringify({ rating, review })
      })
      
      // Clear relevant caches
      this.cache.delete(`plugin:${pluginId}`)
      this.cache.delete(`search:${JSON.stringify({})}`)
    } catch (error) {
      console.error(`Failed to rate plugin ${pluginId}:`, error)
      throw new Error('Failed to submit rating')
    }
  }

  /**
   * Report a plugin
   */
  async reportPlugin(pluginId: string, reason: string, description: string): Promise<void> {
    try {
      await this.fetchWithAuth(`/plugins/${pluginId}/report`, {
        method: 'POST',
        body: JSON.stringify({ reason, description })
      })
    } catch (error) {
      console.error(`Failed to report plugin ${pluginId}:`, error)
      throw new Error('Failed to submit report')
    }
  }

  /**
   * Validate plugin manifest
   */
  validateManifest(manifest: any): { valid: boolean; errors: string[] } {
    const errors: string[] = []

    if (!manifest.id || typeof manifest.id !== 'string') {
      errors.push('Plugin ID is required and must be a string')
    }

    if (!manifest.name || typeof manifest.name !== 'string') {
      errors.push('Plugin name is required and must be a string')
    }

    if (!manifest.version || typeof manifest.version !== 'string') {
      errors.push('Plugin version is required and must be a string')
    }

    if (!manifest.description || typeof manifest.description !== 'string') {
      errors.push('Plugin description is required and must be a string')
    }

    if (!manifest.author || typeof manifest.author !== 'string') {
      errors.push('Plugin author is required and must be a string')
    }

    if (!manifest.main || typeof manifest.main !== 'string') {
      errors.push('Plugin main entry point is required and must be a string')
    }

    if (!Array.isArray(manifest.permissions)) {
      errors.push('Plugin permissions must be an array')
    } else {
      const validPermissions = [
        'canvas.read', 'canvas.write', 'components.read', 'components.write',
        'styles.read', 'styles.write', 'export.read', 'ui.notifications',
        'ui.panels', 'storage.read', 'storage.write', 'events.listen', 'events.emit'
      ]

      for (const permission of manifest.permissions) {
        if (!validPermissions.includes(permission)) {
          errors.push(`Invalid permission: ${permission}`)
        }
      }
    }

    return {
      valid: errors.length === 0,
      errors
    }
  }

  /**
   * Check plugin compatibility
   */
  async checkCompatibility(pluginId: string, version?: string): Promise<{
    compatible: boolean
    designOSVersion: string
    requiredVersion: string
    issues: string[]
  }> {
    try {
      const plugin = await this.getPlugin(pluginId)
      if (!plugin) {
        throw new Error('Plugin not found')
      }

      const targetVersion = version || plugin.manifest.version
      const pluginVersion = plugin.versions.find(v => v.version === targetVersion)
      
      if (!pluginVersion) {
        throw new Error('Plugin version not found')
      }

      const currentDesignOSVersion = '1.0.0' // Get from app config
      const issues: string[] = []

      // Check version compatibility
      if (pluginVersion.minDesignOSVersion) {
        if (this.compareVersions(currentDesignOSVersion, pluginVersion.minDesignOSVersion) < 0) {
          issues.push(`Requires DesignOS ${pluginVersion.minDesignOSVersion} or higher`)
        }
      }

      if (pluginVersion.maxDesignOSVersion) {
        if (this.compareVersions(currentDesignOSVersion, pluginVersion.maxDesignOSVersion) > 0) {
          issues.push(`Requires DesignOS ${pluginVersion.maxDesignOSVersion} or lower`)
        }
      }

      return {
        compatible: issues.length === 0,
        designOSVersion: currentDesignOSVersion,
        requiredVersion: pluginVersion.minDesignOSVersion,
        issues
      }
    } catch (error) {
      console.error(`Failed to check compatibility for ${pluginId}:`, error)
      throw new Error('Compatibility check failed')
    }
  }

  /**
   * Install plugin from registry
   */
  async installFromRegistry(pluginId: string, version?: string): Promise<{
    manifest: PluginManifest
    code: string
    compatibility: any
  }> {
    try {
      const [pluginData, compatibility] = await Promise.all([
        this.downloadPlugin(pluginId, version),
        this.checkCompatibility(pluginId, version)
      ])

      if (!compatibility.compatible) {
        throw new Error(`Plugin compatibility issues: ${compatibility.issues.join(', ')}`)
      }

      return {
        ...pluginData,
        compatibility
      }
    } catch (error) {
      console.error(`Failed to install plugin ${pluginId}:`, error)
      throw error
    }
  }

  /**
   * Make authenticated API requests
   */
  private async fetchWithAuth(endpoint: string, options: RequestInit = {}): Promise<Response> {
    const url = `${this.baseUrl}${endpoint}`
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...options.headers
    }

    if (this.apiKey) {
      (headers as any)['Authorization'] = `Bearer ${this.apiKey}`
    }

    return fetch(url, {
      ...options,
      headers
    })
  }

  /**
   * Cache management
   */
  private getFromCache(key: string): any {
    const cached = this.cache.get(key)
    if (cached && Date.now() - cached.timestamp < this.cacheTimeout) {
      return cached.data
    }
    this.cache.delete(key)
    return null
  }

  private setCache(key: string, data: any): void {
    this.cache.set(key, {
      data,
      timestamp: Date.now()
    })
  }

  /**
   * Compare semantic versions
   */
  private compareVersions(a: string, b: string): number {
    const aParts = a.split('.').map(Number)
    const bParts = b.split('.').map(Number)
    
    for (let i = 0; i < Math.max(aParts.length, bParts.length); i++) {
      const aPart = aParts[i] || 0
      const bPart = bParts[i] || 0
      
      if (aPart > bPart) return 1
      if (aPart < bPart) return -1
    }
    
    return 0
  }

  /**
   * Clear cache
   */
  clearCache(): void {
    this.cache.clear()
  }

  /**
   * Set API key for authenticated requests
   */
  setApiKey(apiKey: string): void {
    this.apiKey = apiKey
  }
}

// Global registry instance
let globalRegistry: PluginRegistry | null = null

/**
 * Get the global plugin registry instance
 */
export function getPluginRegistry(): PluginRegistry {
  if (!globalRegistry) {
    globalRegistry = new PluginRegistry()
  }
  return globalRegistry
}

/**
 * Initialize plugin registry with custom configuration
 */
export function initializePluginRegistry(options: { baseUrl?: string; apiKey?: string }): PluginRegistry {
  globalRegistry = new PluginRegistry(options)
  return globalRegistry
}

export { PluginRegistry }
