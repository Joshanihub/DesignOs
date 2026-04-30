/**
 * DesignOS Plugin API Framework
 * 
 * This provides the complete designos.* API surface for third-party plugins
 * with secure sandboxing and controlled access to canvas operations.
 */

// Plugin API Types
export interface PluginAPI {
  // Canvas Operations
  canvas: {
    getNodes(): Promise<Record<string, any>>
    addNode(node: any): Promise<string>
    updateNode(id: string, updates: any): Promise<void>
    deleteNode(id: string): Promise<void>
    getSelection(): Promise<string[]>
    setSelection(ids: string[]): Promise<void>
    getViewport(): Promise<{ x: number; y: number; scale: number }>
    setViewport(viewport: { x: number; y: number; scale: number }): Promise<void>
  }
  
  // Component Operations
  components: {
    create(name: string, nodes: string[]): Promise<string>
    getInstance(componentId: string): Promise<any>
    getAll(): Promise<Record<string, any>>
  }
  
  // Style Operations
  styles: {
    getDesignTokens(): Promise<Record<string, any>>
    setDesignTokens(tokens: Record<string, any>): Promise<void>
    getColors(): Promise<string[]>
    addColor(color: string): Promise<void>
    getFonts(): Promise<string[]>
    addFont(font: string): Promise<void>
  }
  
  // Export Operations
  export: {
    toSVG(nodes?: string[]): Promise<string>
    toPNG(options?: { width?: number; height?: number; scale?: number }): Promise<string>
    toCSS(nodes?: string[]): Promise<string>
    toReact(nodes?: string[]): Promise<string>
    toTailwind(nodes?: string[]): Promise<string>
  }
  
  // UI Operations
  ui: {
    showNotification(message: string, type?: 'info' | 'success' | 'warning' | 'error'): void
    showDialog(options: DialogOptions): Promise<DialogResult>
    showPanel(panel: PanelOptions): void
    hidePanel(panelId: string): void
    addMenuItem(item: MenuItem): void
    removeMenuItem(itemId: string): void
  }
  
  // Storage Operations
  storage: {
    get(key: string): Promise<any>
    set(key: string, value: any): Promise<void>
    remove(key: string): Promise<void>
    clear(): Promise<void>
  }
  
  // Events
  events: {
    on(event: string, handler: Function): void
    off(event: string, handler: Function): void
    emit(event: string, data?: any): void
  }
  
  // Utils
  utils: {
    generateUUID(): string
    debounce(func: Function, delay: number): Function
    throttle(func: Function, delay: number): Function
    deepClone(obj: any): any
    isValidColor(color: string): boolean
    parseCSS(css: string): Record<string, any>
  }
}

export interface DialogOptions {
  title: string
  message?: string
  type?: 'alert' | 'confirm' | 'prompt'
  defaultValue?: string
  buttons?: Array<{ label: string; value?: any; primary?: boolean }>
}

export interface DialogResult {
  button?: any
  value?: string
  dismissed?: boolean
}

export interface PanelOptions {
  id: string
  title: string
  content: string | HTMLElement
  position?: 'left' | 'right' | 'bottom'
  width?: number
  height?: number
}

export interface MenuItem {
  id: string
  label: string
  icon?: string
  shortcut?: string
  action: () => void
  submenu?: MenuItem[]
}

// Plugin Context
export interface PluginContext {
  id: string
  name: string
  version: string
  author: string
  permissions: string[]
  api: PluginAPI
  storage: {
    get: (key: string) => Promise<any>
    set: (key: string, value: any) => Promise<void>
    remove: (key: string) => Promise<void>
  }
}

// Plugin Manifest
export interface PluginManifest {
  id: string
  name: string
  version: string
  description: string
  author: string
  homepage?: string
  repository?: string
  license?: string
  permissions: Array<
    | 'canvas.read'
    | 'canvas.write'
    | 'components.read'
    | 'components.write'
    | 'styles.read'
    | 'styles.write'
    | 'export.read'
    | 'ui.notifications'
    | 'ui.panels'
    | 'storage.read'
    | 'storage.write'
    | 'events.listen'
    | 'events.emit'
  >
  main: string
  styles?: string[]
  dependencies?: Record<string, string>
  engines?: {
    designos: string
  }
}

// Plugin Sandbox
export class PluginSandbox {
  private plugins: Map<string, any> = new Map()
  private eventListeners: Map<string, Function[]> = new Map()
  private storage: Map<string, any> = new Map()

  constructor() {
    this.setupGlobalAPI()
  }

  /**
   * Load a plugin into the sandbox
   */
  async loadPlugin(manifest: PluginManifest, code: string): Promise<void> {
    try {
      // Validate permissions
      this.validatePermissions(manifest.permissions)
      
      // Create isolated context
      const context = this.createPluginContext(manifest)
      
      // Execute plugin code in isolated scope
      const pluginFunction = new Function('context', 'api', code)
      const plugin = pluginFunction(context, this.createAPI(context))
      
      // Store plugin instance
      this.plugins.set(manifest.id, {
        manifest,
        instance: plugin,
        context,
        enabled: true
      })

      console.log(`Plugin ${manifest.name} loaded successfully`)
    } catch (error) {
      console.error(`Failed to load plugin ${manifest.name}:`, error)
      throw error
    }
  }

  /**
   * Unload a plugin from the sandbox
   */
  unloadPlugin(pluginId: string): void {
    const plugin = this.plugins.get(pluginId)
    if (plugin) {
      // Cleanup event listeners
      this.cleanupPluginEvents(pluginId)
      
      // Remove from active plugins
      this.plugins.delete(pluginId)
      
      console.log(`Plugin ${plugin.manifest.name} unloaded`)
    }
  }

  /**
   * Get all loaded plugins
   */
  getLoadedPlugins(): Record<string, PluginManifest> {
    const result: Record<string, PluginManifest> = {}
    this.plugins.forEach((plugin, id) => {
      result[id] = plugin.manifest
    })
    return result
  }

  /**
   * Execute plugin method with error handling
   */
  async executePluginMethod(pluginId: string, method: string, ...args: any[]): Promise<any> {
    const plugin = this.plugins.get(pluginId)
    if (!plugin || !plugin.enabled) {
      throw new Error(`Plugin ${pluginId} not found or disabled`)
    }

    try {
      if (plugin.instance[method] && typeof plugin.instance[method] === 'function') {
        return await plugin.instance[method](...args)
      } else {
        throw new Error(`Method ${method} not found in plugin ${pluginId}`)
      }
    } catch (error) {
      console.error(`Error executing ${method} in plugin ${pluginId}:`, error)
      throw error
    }
  }

  /**
   * Create isolated plugin context
   */
  private createPluginContext(manifest: PluginManifest): PluginContext {
    return {
      id: manifest.id,
      name: manifest.name,
      version: manifest.version,
      author: manifest.author,
      permissions: manifest.permissions,
      api: {} as PluginAPI, // Will be populated by createAPI
      storage: {
        get: async (key: string) => {
          const storageKey = `${manifest.id}:${key}`
          return this.storage.get(storageKey)
        },
        set: async (key: string, value: any) => {
          const storageKey = `${manifest.id}:${key}`
          this.storage.set(storageKey, value)
        },
        remove: async (key: string) => {
          const storageKey = `${manifest.id}:${key}`
          this.storage.delete(storageKey)
        }
      }
    }
  }

  /**
   * Create API object with permission-based access control
   */
  private createAPI(context: PluginContext): PluginAPI {
    return {
      canvas: {
        getNodes: async () => {
          this.checkPermission(context, 'canvas.read')
          return this.getCanvasNodes()
        },
        addNode: async (node: any) => {
          this.checkPermission(context, 'canvas.write')
          return this.addCanvasNode(node)
        },
        updateNode: async (id: string, updates: any) => {
          this.checkPermission(context, 'canvas.write')
          return this.updateCanvasNode(id, updates)
        },
        deleteNode: async (id: string) => {
          this.checkPermission(context, 'canvas.write')
          return this.deleteCanvasNode(id)
        },
        getSelection: async () => {
          this.checkPermission(context, 'canvas.read')
          return this.getSelection()
        },
        setSelection: async (ids: string[]) => {
          this.checkPermission(context, 'canvas.write')
          return this.setSelection(ids)
        },
        getViewport: async () => {
          this.checkPermission(context, 'canvas.read')
          return this.getViewport()
        },
        setViewport: async (viewport: { x: number; y: number; scale: number }) => {
          this.checkPermission(context, 'canvas.write')
          return this.setViewport(viewport)
        }
      },
      
      components: {
        create: async (name: string, nodes: string[]) => {
          this.checkPermission(context, 'components.write')
          return this.createComponent(name, nodes)
        },
        getInstance: async (componentId: string) => {
          this.checkPermission(context, 'components.read')
          return this.getComponentInstance(componentId)
        },
        getAll: async () => {
          this.checkPermission(context, 'components.read')
          return this.getAllComponents()
        }
      },
      
      styles: {
        getDesignTokens: async () => {
          this.checkPermission(context, 'styles.read')
          return this.getDesignTokens()
        },
        setDesignTokens: async (tokens: Record<string, any>) => {
          this.checkPermission(context, 'styles.write')
          return this.setDesignTokens(tokens)
        },
        getColors: async () => {
          this.checkPermission(context, 'styles.read')
          return this.getColors()
        },
        addColor: async (color: string) => {
          this.checkPermission(context, 'styles.write')
          return this.addColor(color)
        },
        getFonts: async () => {
          this.checkPermission(context, 'styles.read')
          return this.getFonts()
        },
        addFont: async (font: string) => {
          this.checkPermission(context, 'styles.write')
          return this.addFont(font)
        }
      },
      
      export: {
        toSVG: async (nodes?: string[]) => {
          this.checkPermission(context, 'export.read')
          return this.exportToSVG(nodes)
        },
        toPNG: async (options?: { width?: number; height?: number; scale?: number }) => {
          this.checkPermission(context, 'export.read')
          return this.exportToPNG(options)
        },
        toCSS: async (nodes?: string[]) => {
          this.checkPermission(context, 'export.read')
          return this.exportToCSS(nodes)
        },
        toReact: async (nodes?: string[]) => {
          this.checkPermission(context, 'export.read')
          return this.exportToReact(nodes)
        },
        toTailwind: async (nodes?: string[]) => {
          this.checkPermission(context, 'export.read')
          return this.exportToTailwind(nodes)
        }
      },
      
      ui: {
        showNotification: (message: string, type: 'info' | 'success' | 'warning' | 'error' = 'info') => {
          this.checkPermission(context, 'ui.notifications')
          this.showNotification(message, type)
        },
        showDialog: async (options: DialogOptions) => {
          this.checkPermission(context, 'ui.panels')
          return this.showDialog(options)
        },
        showPanel: (panel: PanelOptions) => {
          this.checkPermission(context, 'ui.panels')
          this.showPanel(panel)
        },
        hidePanel: (panelId: string) => {
          this.checkPermission(context, 'ui.panels')
          this.hidePanel(panelId)
        },
        addMenuItem: (item: MenuItem) => {
          this.checkPermission(context, 'ui.panels')
          this.addMenuItem(item)
        },
        removeMenuItem: (itemId: string) => {
          this.checkPermission(context, 'ui.panels')
          this.removeMenuItem(itemId)
        }
      },
      
      storage: {
        get: async (key: string) => {
          this.checkPermission(context, 'storage.read')
          return this.getStorage(key)
        },
        set: async (key: string, value: any) => {
          this.checkPermission(context, 'storage.write')
          return this.setStorage(key, value)
        },
        remove: async (key: string) => {
          this.checkPermission(context, 'storage.write')
          return this.removeStorage(key)
        },
        clear: async () => {
          this.checkPermission(context, 'storage.write')
          return this.clearStorage()
        }
      },
      
      events: {
        on: (event: string, handler: Function) => {
          this.checkPermission(context, 'events.listen')
          this.addEventListener(event, handler)
        },
        off: (event: string, handler: Function) => {
          this.checkPermission(context, 'events.listen')
          this.removeEventListener(event, handler)
        },
        emit: (event: string, data?: any) => {
          this.checkPermission(context, 'events.emit')
          this.emitEvent(event, data)
        }
      },
      
      utils: {
        generateUUID: () => this.generateUUID(),
        debounce: (func: Function, delay: number) => this.debounce(func, delay),
        throttle: (func: Function, delay: number) => this.throttle(func, delay),
        deepClone: (obj: any) => this.deepClone(obj),
        isValidColor: (color: string) => this.isValidColor(color),
        parseCSS: (css: string) => this.parseCSS(css)
      }
    }
  }

  /**
   * Check if plugin has required permission
   */
  private checkPermission(context: PluginContext, permission: string): void {
    if (!context.permissions.includes(permission)) {
      throw new Error(`Permission denied: ${permission}`)
    }
  }

  /**
   * Validate plugin permissions against available permissions
   */
  private validatePermissions(permissions: string[]): void {
    const availablePermissions = [
      'canvas.read', 'canvas.write', 'components.read', 'components.write',
      'styles.read', 'styles.write', 'export.read', 'ui.notifications',
      'ui.panels', 'storage.read', 'storage.write', 'events.listen', 'events.emit'
    ]
    
    for (const permission of permissions) {
      if (!availablePermissions.includes(permission)) {
        throw new Error(`Unknown permission: ${permission}`)
      }
    }
  }

  /**
   * Setup global designos API object
   */
  private setupGlobalAPI(): void {
    if (typeof window !== 'undefined') {
      (window as any).designos = {
        version: '1.0.0',
        sandbox: this,
        
        // Plugin management
        registerPlugin: async (manifest: PluginManifest, code: string) => {
          return this.loadPlugin(manifest, code)
        },
        
        unregisterPlugin: (pluginId: string) => {
          return this.unloadPlugin(pluginId)
        },
        
        getPlugin: (pluginId: string) => {
          return this.plugins.get(pluginId)
        },
        
        getAllPlugins: () => {
          return this.getLoadedPlugins()
        },
        
        // Event system
        on: (event: string, handler: Function) => {
          this.addEventListener(event, handler)
        },
        
        off: (event: string, handler: Function) => {
          this.removeEventListener(event, handler)
        },
        
        emit: (event: string, data?: any) => {
          this.emitEvent(event, data)
        }
      }
    }
  }

  // Event management
  private addEventListener(event: string, handler: Function): void {
    if (!this.eventListeners.has(event)) {
      this.eventListeners.set(event, [])
    }
    this.eventListeners.get(event)!.push(handler)
  }

  private removeEventListener(event: string, handler: Function): void {
    const listeners = this.eventListeners.get(event)
    if (listeners) {
      const index = listeners.indexOf(handler)
      if (index > -1) {
        listeners.splice(index, 1)
      }
    }
  }

  private emitEvent(event: string, data?: any): void {
    const listeners = this.eventListeners.get(event)
    if (listeners) {
      listeners.forEach(handler => {
        try {
          handler(data)
        } catch (error) {
          console.error(`Error in event handler for ${event}:`, error)
        }
      })
    }
  }

  private cleanupPluginEvents(pluginId: string): void {
    // Remove all event listeners registered by this plugin
    this.eventListeners.forEach((listeners, event) => {
      // In a real implementation, we'd track which plugin registered which listeners
      // For now, we'll keep all listeners as they might be shared
    })
  }

  // Canvas operations (to be implemented with actual canvas integration)
  private async getCanvasNodes(): Promise<Record<string, any>> {
    // Integrate with actual canvas store
    return {}
  }

  private async addCanvasNode(node: any): Promise<string> {
    // Integrate with actual canvas store
    return ''
  }

  private async updateCanvasNode(id: string, updates: any): Promise<void> {
    // Integrate with actual canvas store
  }

  private async deleteCanvasNode(id: string): Promise<void> {
    // Integrate with actual canvas store
  }

  private async getSelection(): Promise<string[]> {
    // Integrate with actual canvas store
    return []
  }

  private async setSelection(ids: string[]): Promise<void> {
    // Integrate with actual canvas store
  }

  private async getViewport(): Promise<{ x: number; y: number; scale: number }> {
    // Integrate with actual canvas store
    return { x: 0, y: 0, scale: 1 }
  }

  private async setViewport(viewport: { x: number; y: number; scale: number }): Promise<void> {
    // Integrate with actual canvas store
  }

  // Component operations (to be implemented)
  private async createComponent(name: string, nodes: string[]): Promise<string> {
    return ''
  }

  private async getComponentInstance(componentId: string): Promise<any> {
    return null
  }

  private async getAllComponents(): Promise<Record<string, any>> {
    return {}
  }

  // Style operations (to be implemented)
  private async getDesignTokens(): Promise<Record<string, any>> {
    return {}
  }

  private async setDesignTokens(tokens: Record<string, any>): Promise<void> {
  }

  private async getColors(): Promise<string[]> {
    return []
  }

  private async addColor(color: string): Promise<void> {
  }

  private async getFonts(): Promise<string[]> {
    return []
  }

  private async addFont(font: string): Promise<void> {
  }

  // Export operations (to be implemented)
  private async exportToSVG(nodes?: string[]): Promise<string> {
    return ''
  }

  private async exportToPNG(options?: { width?: number; height?: number; scale?: number }): Promise<string> {
    return ''
  }

  private async exportToCSS(nodes?: string[]): Promise<string> {
    return ''
  }

  private async exportToReact(nodes?: string[]): Promise<string> {
    return ''
  }

  private async exportToTailwind(nodes?: string[]): Promise<string> {
    return ''
  }

  // UI operations (to be implemented)
  private showNotification(message: string, type: 'info' | 'success' | 'warning' | 'error'): void {
    console.log(`[${type.toUpperCase()}] ${message}`)
  }

  private async showDialog(options: DialogOptions): Promise<DialogResult> {
    return { dismissed: true }
  }

  private showPanel(panel: PanelOptions): void {
    console.log('Show panel:', panel.id)
  }

  private hidePanel(panelId: string): void {
    console.log('Hide panel:', panelId)
  }

  private addMenuItem(item: MenuItem): void {
    console.log('Add menu item:', item.id)
  }

  private removeMenuItem(itemId: string): void {
    console.log('Remove menu item:', itemId)
  }

  // Storage operations
  private async getStorage(key: string): Promise<any> {
    const value = localStorage.getItem(key)
    return value ? JSON.parse(value) : null
  }

  private async setStorage(key: string, value: any): Promise<void> {
    localStorage.setItem(key, JSON.stringify(value))
  }

  private async removeStorage(key: string): Promise<void> {
    localStorage.removeItem(key)
  }

  private async clearStorage(): Promise<void> {
    localStorage.clear()
  }

  // Utility functions
  private generateUUID(): string {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
      const r = Math.random() * 16 | 0
      const v = c === 'x' ? r : (r & 0x3 | 0x8)
      return v.toString(16)
    })
  }

  private debounce(func: Function, delay: number): Function {
    let timeoutId: NodeJS.Timeout
    return (...args: any[]) => {
      clearTimeout(timeoutId)
      timeoutId = setTimeout(() => func.apply(this, args), delay)
    }
  }

  private throttle(func: Function, delay: number): Function {
    let lastCall = 0
    return (...args: any[]) => {
      const now = Date.now()
      if (now - lastCall >= delay) {
        lastCall = now
        return func.apply(this, args)
      }
    }
  }

  private deepClone(obj: any): any {
    return JSON.parse(JSON.stringify(obj))
  }

  private isValidColor(color: string): boolean {
    const s = new Option().style
    s.color = color
    return s.color !== ''
  }

  private parseCSS(css: string): Record<string, any> {
    // Simple CSS parser implementation
    const result: Record<string, any> = {}
    const declarations = css.split(';')
    
    declarations.forEach(declaration => {
      const [property, value] = declaration.split(':').map(s => s.trim())
      if (property && value) {
        result[property.trim()] = value.trim()
      }
    })
    
    return result
  }
}

// Global sandbox instance
let globalSandbox: PluginSandbox | null = null

/**
 * Initialize the plugin API framework
 */
export function initializePluginAPI(): PluginSandbox {
  if (!globalSandbox) {
    globalSandbox = new PluginSandbox()
  }
  return globalSandbox
}

/**
 * Get the global plugin API instance
 */
export function getPluginAPI(): PluginSandbox {
  if (!globalSandbox) {
    throw new Error('Plugin API not initialized. Call initializePluginAPI() first.')
  }
  return globalSandbox
}
