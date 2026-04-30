/**
 * DesignOS Plugin Store
 * 
 * Manages installed plugins, their state, and persistence
 */

import { getPluginAPI, type PluginManifest } from '@/lib/plugin-api'

export interface InstalledPlugin {
  id: string
  manifest: PluginManifest
  enabled: boolean
  version: string
  installDate: string
  lastUsed: string
  usageCount: number
  permissions: string[]
  storage: Record<string, any>
  settings: Record<string, any>
  updates?: {
    available: boolean
    version: string
    changelog: string
    downloadUrl: string
  }
}

export interface PluginInstallationResult {
  success: boolean
  plugin?: InstalledPlugin
  error?: string
}

export interface PluginEvent {
  type: 'installed' | 'uninstalled' | 'enabled' | 'disabled' | 'updated' | 'error'
  pluginId: string
  data?: any
  timestamp: string
}

class PluginStore {
  private plugins: Map<string, InstalledPlugin> = new Map()
  private eventListeners: Map<string, Array<(event: PluginEvent) => void>> = new Map()
  private storageKey = 'designos-plugins'
  private initialized = false

  constructor() {
    this.loadFromStorage()
    this.setupAutoSave()
  }

  /**
   * Initialize the plugin store
   */
  async initialize(): Promise<void> {
    if (this.initialized) return

    try {
      // Load plugins from storage
      await this.loadFromStorage()
      
      // Initialize plugin API for enabled plugins
      const enabledPlugins = this.getEnabledPlugins()
      const pluginAPI = getPluginAPI()
      
      for (const plugin of enabledPlugins) {
        try {
          // In a real implementation, this would load and execute the plugin code
          console.log(`Initializing plugin: ${plugin.manifest.name}`)
        } catch (error) {
          console.error(`Failed to initialize plugin ${plugin.id}:`, error)
          this.emitEvent({
            type: 'error',
            pluginId: plugin.id,
            data: { error: error instanceof Error ? error.message : 'Unknown error' },
            timestamp: new Date().toISOString()
          })
        }
      }
      
      this.initialized = true
      console.log(`Plugin store initialized with ${enabledPlugins.length} enabled plugins`)
    } catch (error) {
      console.error('Failed to initialize plugin store:', error)
      throw error
    }
  }

  /**
   * Install a new plugin
   */
  async installPlugin(manifest: PluginManifest, code: string): Promise<PluginInstallationResult> {
    try {
      // Validate manifest
      const validation = this.validateManifest(manifest)
      if (!validation.valid) {
        return {
          success: false,
          error: `Invalid manifest: ${validation.errors.join(', ')}`
        }
      }

      // Check if plugin already exists
      if (this.plugins.has(manifest.id)) {
        return {
          success: false,
          error: 'Plugin already installed'
        }
      }

      // Create installed plugin record
      const installedPlugin: InstalledPlugin = {
        id: manifest.id,
        manifest,
        enabled: true,
        version: manifest.version,
        installDate: new Date().toISOString(),
        lastUsed: new Date().toISOString(),
        usageCount: 0,
        permissions: manifest.permissions,
        storage: {},
        settings: {}
      }

      // Load plugin in sandbox
      const pluginAPI = getPluginAPI()
      await pluginAPI.loadPlugin(manifest, code)

      // Store plugin
      this.plugins.set(manifest.id, installedPlugin)
      await this.saveToStorage()

      // Emit event
      this.emitEvent({
        type: 'installed',
        pluginId: manifest.id,
        data: { manifest },
        timestamp: new Date().toISOString()
      })

      return {
        success: true,
        plugin: installedPlugin
      }
    } catch (error) {
      console.error(`Failed to install plugin ${manifest.id}:`, error)
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Installation failed'
      }
    }
  }

  /**
   * Uninstall a plugin
   */
  async uninstallPlugin(pluginId: string): Promise<boolean> {
    try {
      const plugin = this.plugins.get(pluginId)
      if (!plugin) {
        return false
      }

      // Unload plugin from sandbox
      const pluginAPI = getPluginAPI()
      pluginAPI.unloadPlugin(pluginId)

      // Remove from store
      this.plugins.delete(pluginId)
      await this.saveToStorage()

      // Emit event
      this.emitEvent({
        type: 'uninstalled',
        pluginId,
        data: { manifest: plugin.manifest },
        timestamp: new Date().toISOString()
      })

      return true
    } catch (error) {
      console.error(`Failed to uninstall plugin ${pluginId}:`, error)
      return false
    }
  }

  /**
   * Enable/disable a plugin
   */
  async togglePlugin(pluginId: string, enabled: boolean): Promise<boolean> {
    try {
      const plugin = this.plugins.get(pluginId)
      if (!plugin) {
        return false
      }

      if (plugin.enabled === enabled) {
        return true // No change needed
      }

      plugin.enabled = enabled
      await this.saveToStorage()

      // Load/unload plugin in sandbox
      const pluginAPI = getPluginAPI()
      if (enabled) {
        // Plugin would be reloaded with its code
        console.log(`Enabling plugin: ${plugin.manifest.name}`)
      } else {
        pluginAPI.unloadPlugin(pluginId)
      }

      // Emit event
      this.emitEvent({
        type: enabled ? 'enabled' : 'disabled',
        pluginId,
        timestamp: new Date().toISOString()
      })

      return true
    } catch (error) {
      console.error(`Failed to toggle plugin ${pluginId}:`, error)
      return false
    }
  }

  /**
   * Update a plugin
   */
  async updatePlugin(pluginId: string, newManifest: PluginManifest, newCode: string): Promise<PluginInstallationResult> {
    try {
      const existingPlugin = this.plugins.get(pluginId)
      if (!existingPlugin) {
        return {
          success: false,
          error: 'Plugin not found'
        }
      }

      // Validate new manifest
      const validation = this.validateManifest(newManifest)
      if (!validation.valid) {
        return {
          success: false,
          error: `Invalid manifest: ${validation.errors.join(', ')}`
        }
      }

      // Unload old version
      const pluginAPI = getPluginAPI()
      pluginAPI.unloadPlugin(pluginId)

      // Load new version
      await pluginAPI.loadPlugin(newManifest, newCode)

      // Update plugin record
      existingPlugin.manifest = newManifest
      existingPlugin.version = newManifest.version
      existingPlugin.updates = undefined

      await this.saveToStorage()

      // Emit event
      this.emitEvent({
        type: 'updated',
        pluginId,
        data: { oldVersion: existingPlugin.version, newManifest },
        timestamp: new Date().toISOString()
      })

      return {
        success: true,
        plugin: existingPlugin
      }
    } catch (error) {
      console.error(`Failed to update plugin ${pluginId}:`, error)
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Update failed'
      }
    }
  }

  /**
   * Get plugin by ID
   */
  getPlugin(pluginId: string): InstalledPlugin | undefined {
    return this.plugins.get(pluginId)
  }

  /**
   * Get all installed plugins
   */
  getAllPlugins(): InstalledPlugin[] {
    return Array.from(this.plugins.values())
  }

  /**
   * Get enabled plugins
   */
  getEnabledPlugins(): InstalledPlugin[] {
    return this.getAllPlugins().filter(plugin => plugin.enabled)
  }

  /**
   * Get plugins that have updates available
   */
  getPluginsWithUpdates(): InstalledPlugin[] {
    return this.getAllPlugins().filter(plugin => plugin.updates?.available)
  }

  /**
   * Get plugin storage
   */
  getPluginStorage(pluginId: string): Record<string, any> {
    const plugin = this.plugins.get(pluginId)
    return plugin?.storage || {}
  }

  /**
   * Set plugin storage value
   */
  async setPluginStorage(pluginId: string, key: string, value: any): Promise<void> {
    const plugin = this.plugins.get(pluginId)
    if (!plugin) return

    plugin.storage[key] = value
    await this.saveToStorage()
  }

  /**
   * Get plugin settings
   */
  getPluginSettings(pluginId: string): Record<string, any> {
    const plugin = this.plugins.get(pluginId)
    return plugin?.settings || {}
  }

  /**
   * Set plugin settings
   */
  async setPluginSettings(pluginId: string, settings: Record<string, any>): Promise<void> {
    const plugin = this.plugins.get(pluginId)
    if (!plugin) return

    plugin.settings = { ...plugin.settings, ...settings }
    await this.saveToStorage()
  }

  /**
   * Record plugin usage
   */
  async recordPluginUsage(pluginId: string): Promise<void> {
    const plugin = this.plugins.get(pluginId)
    if (!plugin) return

    plugin.usageCount += 1
    plugin.lastUsed = new Date().toISOString()
    await this.saveToStorage()
  }

  /**
   * Check for plugin updates
   */
  async checkForUpdates(): Promise<void> {
    // This would integrate with the plugin registry to check for updates
    // For now, it's a placeholder implementation
    console.log('Checking for plugin updates...')
  }

  /**
   * Validate plugin manifest
   */
  private validateManifest(manifest: any): { valid: boolean; errors: string[] } {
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
    }

    return {
      valid: errors.length === 0,
      errors
    }
  }

  /**
   * Load plugins from local storage
   */
  private async loadFromStorage(): Promise<void> {
    try {
      if (typeof window === 'undefined') return

      const stored = localStorage.getItem(this.storageKey)
      if (!stored) return

      const data = JSON.parse(stored)
      if (Array.isArray(data.plugins)) {
        this.plugins.clear()
        data.plugins.forEach((pluginData: any) => {
          this.plugins.set(pluginData.id, pluginData)
        })
      }
    } catch (error) {
      console.error('Failed to load plugins from storage:', error)
    }
  }

  /**
   * Save plugins to local storage
   */
  private async saveToStorage(): Promise<void> {
    try {
      if (typeof window === 'undefined') return

      const data = {
        plugins: Array.from(this.plugins.values()),
        lastSaved: new Date().toISOString()
      }
      
      localStorage.setItem(this.storageKey, JSON.stringify(data))
    } catch (error) {
      console.error('Failed to save plugins to storage:', error)
    }
  }

  /**
   * Setup auto-save on changes
   */
  private setupAutoSave(): void {
    // Save to storage every 30 seconds
    setInterval(() => {
      this.saveToStorage()
    }, 30000)
  }

  /**
   * Event handling
   */
  addEventListener(event: string, listener: (event: PluginEvent) => void): void {
    if (!this.eventListeners.has(event)) {
      this.eventListeners.set(event, [])
    }
    this.eventListeners.get(event)!.push(listener)
  }

  removeEventListener(event: string, listener: (event: PluginEvent) => void): void {
    const listeners = this.eventListeners.get(event)
    if (listeners) {
      const index = listeners.indexOf(listener)
      if (index > -1) {
        listeners.splice(index, 1)
      }
    }
  }

  private emitEvent(event: PluginEvent): void {
    const listeners = this.eventListeners.get(event.type)
    if (listeners) {
      listeners.forEach(listener => {
        try {
          listener(event)
        } catch (error) {
          console.error(`Error in plugin event listener for ${event.type}:`, error)
        }
      })
    }
  }

  /**
   * Export plugins configuration
   */
  exportConfiguration(): string {
    const data = {
      plugins: Array.from(this.plugins.values()).map(plugin => ({
        id: plugin.id,
        enabled: plugin.enabled,
        settings: plugin.settings
      })),
      exportDate: new Date().toISOString(),
      version: '1.0.0'
    }
    
    return JSON.stringify(data, null, 2)
  }

  /**
   * Import plugins configuration
   */
  async importConfiguration(configJson: string): Promise<{ success: boolean; imported: number; errors: string[] }> {
    try {
      const config = JSON.parse(configJson)
      const errors: string[] = []
      let imported = 0

      if (!config.plugins || !Array.isArray(config.plugins)) {
        return { success: false, imported: 0, errors: ['Invalid configuration format'] }
      }

      for (const pluginConfig of config.plugins) {
        const plugin = this.plugins.get(pluginConfig.id)
        if (plugin) {
          plugin.enabled = pluginConfig.enabled
          plugin.settings = { ...plugin.settings, ...pluginConfig.settings }
          imported++
        } else {
          errors.push(`Plugin ${pluginConfig.id} not found`)
        }
      }

      if (imported > 0) {
        await this.saveToStorage()
      }

      return {
        success: errors.length === 0,
        imported,
        errors
      }
    } catch (error) {
      return {
        success: false,
        imported: 0,
        errors: ['Invalid JSON format']
      }
    }
  }
}

// Global store instance
let globalStore: PluginStore | null = null

/**
 * Get global plugin store instance
 */
export function getPluginStore(): PluginStore {
  if (!globalStore) {
    globalStore = new PluginStore()
  }
  return globalStore
}

/**
 * Initialize plugin store
 */
export async function initializePluginStore(): Promise<PluginStore> {
  const store = getPluginStore()
  await store.initialize()
  return store
}

export { PluginStore }
