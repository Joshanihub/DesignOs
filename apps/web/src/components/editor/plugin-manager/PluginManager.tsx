'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Puzzle, 
  Download, 
  Upload, 
  Settings, 
  Plus, 
  Trash2, 
  Eye, 
  EyeOff, 
  Power, 
  RefreshCw, 
  Check, 
  X, 
  AlertCircle,
  Star,
  GitBranch,
  Package,
  Shield,
  Zap,
  Clock,
  Users,
  Search,
  Filter,
  ChevronDown,
  ExternalLink,
  FileText,
  Code
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { useToast } from '@/hooks/use-toast'
import { getPluginAPI } from '@/lib/plugin-api'

interface Plugin {
  id: string
  name: string
  version: string
  description: string
  author: string
  status: 'installed' | 'available' | 'update-available' | 'error'
  permissions: string[]
  enabled: boolean
  rating?: number
  downloads?: number
  lastUpdated?: Date
  size?: string
  category?: string
  tags?: string[]
}

interface PluginManagerProps {
  isOpen: boolean
  onClose: () => void
}

export const PluginManager: React.FC<PluginManagerProps> = ({ isOpen, onClose }) => {
  const { toast } = useToast()
  const [activeTab, setActiveTab] = useState<'installed' | 'marketplace' | 'settings'>('installed')
  const [searchQuery, setSearchQuery] = useState('')
  const [filterCategory, setFilterCategory] = useState<string>('all')
  const [sortBy, setSortBy] = useState<'name' | 'updated' | 'rating' | 'downloads'>('updated')
  const [selectedPlugin, setSelectedPlugin] = useState<string | null>(null)
  const [isInstalling, setIsInstalling] = useState<string | null>(null)
  const [isUninstalling, setIsUninstalling] = useState<string | null>(null)

  // Mock plugin data - in real implementation, this would come from API
  const [installedPlugins, setInstalledPlugins] = useState<Plugin[]>([
    {
      id: 'color-picker',
      name: 'Color Picker Pro',
      version: '2.1.0',
      description: 'Advanced color picker with palette generation',
      author: 'DesignOS Team',
      status: 'installed',
      permissions: ['ui.panels', 'styles.read', 'styles.write'],
      enabled: true,
      rating: 4.8,
      downloads: 15234,
      lastUpdated: new Date('2024-03-15'),
      size: '2.4 MB',
      category: 'Design Tools',
      tags: ['color', 'palette', 'design']
    },
    {
      id: 'svg-importer',
      name: 'SVG Importer',
      version: '1.5.2',
      description: 'Import and optimize SVG files',
      author: 'DesignOS Team',
      status: 'installed',
      permissions: ['canvas.read', 'canvas.write'],
      enabled: true,
      rating: 4.2,
      downloads: 8921,
      lastUpdated: new Date('2024-02-28'),
      size: '1.1 MB',
      category: 'Import/Export',
      tags: ['svg', 'import', 'vector']
    },
    {
      id: 'auto-layout',
      name: 'Auto Layout Helper',
      version: '3.0.1',
      description: 'Smart auto-layout suggestions and optimizations',
      author: 'Community',
      status: 'update-available',
      permissions: ['canvas.read', 'canvas.write', 'components.read'],
      enabled: true,
      rating: 4.9,
      downloads: 23456,
      lastUpdated: new Date('2024-03-20'),
      size: '3.2 MB',
      category: 'Layout Tools',
      tags: ['auto-layout', 'flexbox', 'responsive']
    }
  ])

  const [marketplacePlugins, setMarketplacePlugins] = useState<Plugin[]>([
    {
      id: 'animation-timeline',
      name: 'Animation Timeline Plus',
      version: '1.0.0',
      description: 'Professional animation timeline with keyframe editing',
      author: 'Motion Studio',
      status: 'available',
      permissions: ['canvas.read', 'canvas.write', 'export.read'],
      enabled: false,
      rating: 4.7,
      downloads: 5678,
      size: '4.1 MB',
      category: 'Animation',
      tags: ['animation', 'timeline', 'keyframes']
    },
    {
      id: 'component-library',
      name: 'UI Component Library',
      version: '2.3.0',
      description: '1000+ pre-built UI components',
      author: 'Component Masters',
      status: 'available',
      permissions: ['components.read', 'components.write', 'canvas.write'],
      enabled: false,
      rating: 4.6,
      downloads: 12890,
      size: '8.7 MB',
      category: 'Components',
      tags: ['ui', 'components', 'library', 'react']
    },
    {
      id: 'code-generator',
      name: 'Smart Code Generator',
      version: '1.2.0',
      description: 'AI-powered code generation for multiple frameworks',
      author: 'Code Wizards',
      status: 'available',
      permissions: ['export.read', 'canvas.read'],
      enabled: false,
      rating: 4.8,
      downloads: 9234,
      size: '2.8 MB',
      category: 'Developer Tools',
      tags: ['code', 'generation', 'ai', 'developer']
    },
    {
      id: 'collaboration-tools',
      name: 'Real-time Collaboration',
      version: '1.0.0',
      description: 'Multi-user editing with live cursors and comments',
      author: 'Collab Corp',
      status: 'available',
      permissions: ['canvas.read', 'canvas.write', 'events.listen', 'events.emit'],
      enabled: false,
      rating: 4.5,
      downloads: 3456,
      size: '5.2 MB',
      category: 'Collaboration',
      tags: ['collaboration', 'real-time', 'multiplayer']
    }
  ])

  // Filter and search plugins
  const filteredInstalled = installedPlugins.filter(plugin => {
    const matchesSearch = plugin.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         plugin.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         plugin.tags?.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
    const matchesCategory = filterCategory === 'all' || plugin.category === filterCategory
    return matchesSearch && matchesCategory
  }).sort((a, b) => {
    switch (sortBy) {
      case 'name': return a.name.localeCompare(b.name)
      case 'updated': return (b.lastUpdated?.getTime() || 0) - (a.lastUpdated?.getTime() || 0)
      case 'rating': return (b.rating || 0) - (a.rating || 0)
      case 'downloads': return (b.downloads || 0) - (a.downloads || 0)
      default: return 0
    }
  })

  const filteredMarketplace = marketplacePlugins.filter(plugin => {
    const matchesSearch = plugin.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         plugin.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         plugin.tags?.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
    const matchesCategory = filterCategory === 'all' || plugin.category === filterCategory
    return matchesSearch && matchesCategory
  }).sort((a, b) => {
    switch (sortBy) {
      case 'name': return a.name.localeCompare(b.name)
      case 'updated': return (b.lastUpdated?.getTime() || 0) - (a.lastUpdated?.getTime() || 0)
      case 'rating': return (b.rating || 0) - (a.rating || 0)
      case 'downloads': return (b.downloads || 0) - (a.downloads || 0)
      default: return 0
    }
  })

  // Install plugin
  const installPlugin = async (plugin: Plugin) => {
    setIsInstalling(plugin.id)
    try {
      // In real implementation, this would download and install the plugin
      await new Promise(resolve => setTimeout(resolve, 2000)) // Simulate installation
      
      setInstalledPlugins(prev => [
        ...prev,
        { ...plugin, status: 'installed', enabled: true }
      ])
      
      toast({
        title: 'Plugin Installed',
        description: `${plugin.name} has been successfully installed`,
      })
      
      // Remove from marketplace
      setMarketplacePlugins(prev => prev.filter(p => p.id !== plugin.id))
    } catch (error) {
      toast({
        title: 'Installation Failed',
        description: `Failed to install ${plugin.name}`,
        variant: 'destructive'
      })
    } finally {
      setIsInstalling(null)
    }
  }

  // Uninstall plugin
  const uninstallPlugin = async (pluginId: string) => {
    setIsUninstalling(pluginId)
    try {
      const plugin = installedPlugins.find(p => p.id === pluginId)
      if (!plugin) return

      await new Promise(resolve => setTimeout(resolve, 1500)) // Simulate uninstallation
      
      setInstalledPlugins(prev => prev.filter(p => p.id !== pluginId))
      
      toast({
        title: 'Plugin Uninstalled',
        description: `${plugin.name} has been removed`,
      })
      
      setSelectedPlugin(null)
    } catch (error) {
      toast({
        title: 'Uninstallation Failed',
        description: 'Failed to uninstall plugin',
        variant: 'destructive'
      })
    } finally {
      setIsUninstalling(null)
    }
  }

  // Toggle plugin enabled state
  const togglePlugin = async (pluginId: string) => {
    try {
      setInstalledPlugins(prev => prev.map(plugin => 
        plugin.id === pluginId 
          ? { ...plugin, enabled: !plugin.enabled }
          : plugin
      ))
      
      const plugin = installedPlugins.find(p => p.id === pluginId)
      if (plugin) {
        toast({
          title: plugin.enabled ? 'Plugin Disabled' : 'Plugin Enabled',
          description: `${plugin.name} has been ${plugin.enabled ? 'disabled' : 'enabled'}`,
        })
      }
    } catch (error) {
      toast({
        title: 'Failed to Toggle Plugin',
        description: 'Could not change plugin state',
        variant: 'destructive'
      })
    }
  }

  // Get status icon
  const getStatusIcon = (status: Plugin['status']) => {
    switch (status) {
      case 'installed': return <Check className="w-4 h-4 text-green-500" />
      case 'available': return <Download className="w-4 h-4 text-blue-500" />
      case 'update-available': return <RefreshCw className="w-4 h-4 text-orange-500" />
      case 'error': return <AlertCircle className="w-4 h-4 text-red-500" />
      default: return <Shield className="w-4 h-4 text-gray-500" />
    }
  }

  // Get status color
  const getStatusColor = (status: Plugin['status']) => {
    switch (status) {
      case 'installed': return 'text-green-500'
      case 'available': return 'text-blue-500'
      case 'update-available': return 'text-orange-500'
      case 'error': return 'text-red-500'
      default: return 'text-gray-500'
    }
  }

  const currentPlugins = activeTab === 'installed' ? filteredInstalled : filteredMarketplace

  if (!isOpen) return null

  return (
    <motion.div
      initial={{ opacity: 0, x: 400 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 400 }}
      className="fixed right-0 top-0 h-full w-[500px] bg-[var(--dark2)] border-l border-[var(--border)] z-50 flex flex-col"
    >
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-[var(--border)]">
        <div className="flex items-center gap-3">
          <Puzzle className="w-5 h-5 text-[var(--gold)]" />
          <h2 className="text-lg font-bold text-[var(--text)]">Plugin Manager</h2>
        </div>
        <Button variant="ghost" size="sm" onClick={onClose}>
          <X className="w-4 h-4" />
        </Button>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as any)} className="flex-1">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="installed" className="flex items-center gap-2">
            <Package className="w-4 h-4" />
            <span>Installed</span>
          </TabsTrigger>
          <TabsTrigger value="marketplace" className="flex items-center gap-2">
            <ExternalLink className="w-4 h-4" />
            <span>Marketplace</span>
          </TabsTrigger>
          <TabsTrigger value="settings" className="flex items-center gap-2">
            <Settings className="w-4 h-4" />
            <span>Settings</span>
          </TabsTrigger>
        </TabsList>

        {/* Installed Plugins Tab */}
        <TabsContent value="installed" className="flex-1 flex flex-col">
          <div className="p-4 border-b border-[var(--border)]">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-medium text-[var(--text)]">Installed Plugins</h3>
              <div className="text-xs text-[var(--text-muted)]">
                {installedPlugins.length} plugins
              </div>
            </div>
            
            {/* Search and Filters */}
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
                <Input
                  placeholder="Search installed plugins..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 h-8 text-xs bg-[var(--dark)] border-[var(--border)]"
                />
              </div>
              
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="text-xs bg-[var(--dark)] border-[var(--border)] rounded px-2 py-1 text-[var(--text)]"
              >
                <option value="all">All Categories</option>
                <option value="Design Tools">Design Tools</option>
                <option value="Import/Export">Import/Export</option>
                <option value="Layout Tools">Layout Tools</option>
                <option value="Animation">Animation</option>
              </select>
            </div>
          </div>

          {/* Plugins List */}
          <ScrollArea className="flex-1">
            <div className="space-y-3">
              {filteredInstalled.length === 0 ? (
                <div className="text-center py-8 text-[var(--text-muted)]">
                  <Package className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No installed plugins found</p>
                  <p className="text-xs">Try the marketplace to discover plugins</p>
                </div>
              ) : (
                filteredInstalled.map(plugin => (
                  <Card key={plugin.id} className="cursor-pointer hover:border-[var(--gold)]/50 transition-colors">
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3 flex-1">
                          {getStatusIcon(plugin.status)}
                          <div className="ml-3">
                            <CardTitle className="text-sm text-[var(--text)]">{plugin.name}</CardTitle>
                            <p className="text-xs text-[var(--text-muted)] mt-1">
                              v{plugin.version} • {plugin.author}
                            </p>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => togglePlugin(plugin.id)}
                            className="w-8 h-8 p-0"
                            title={plugin.enabled ? 'Disable plugin' : 'Enable plugin'}
                          >
                            {plugin.enabled ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                          </Button>
                          
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setSelectedPlugin(plugin.id)}
                            className="w-8 h-8 p-0"
                            title="Plugin details"
                          >
                            <Settings className="w-4 h-4" />
                          </Button>
                          
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => uninstallPlugin(plugin.id)}
                            disabled={isUninstalling === plugin.id}
                            className="w-8 h-8 p-0 text-red-400 hover:text-red-500"
                            title="Uninstall plugin"
                          >
                            {isUninstalling === plugin.id ? (
                              <div className="w-4 h-4 border-2 border-red-500 border-t-transparent rounded-full animate-spin" />
                            ) : <Trash2 className="w-4 h-4" />}
                          </Button>
                        </div>
                      </div>
                    </CardHeader>
                    
                    <CardContent className="pt-0">
                      <p className="text-sm text-[var(--text-muted)] mb-2">{plugin.description}</p>
                      
                      <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
                        <div className="flex items-center gap-3">
                          <div className="flex items-center gap-1">
                            <Star className="w-3 h-3 text-yellow-400" />
                            <span>{plugin.rating || 0}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Download className="w-3 h-3" />
                            <span>{plugin.downloads || 0}</span>
                          </div>
                          {plugin.size && <span>{plugin.size}</span>}
                        </div>
                        
                        {plugin.lastUpdated && (
                          <div className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            <span>{plugin.lastUpdated.toLocaleDateString()}</span>
                          </div>
                        )}
                      </div>
                      
                      {/* Permissions */}
                      <div className="mt-3 pt-3 border-t border-[var(--border)]">
                        <div className="text-xs text-[var(--text-muted)] mb-1">Permissions:</div>
                        <div className="flex flex-wrap gap-1">
                          {plugin.permissions.map(permission => (
                            <Badge key={permission} variant="secondary" className="text-xs">
                              {permission}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </ScrollArea>
        </TabsContent>

        {/* Marketplace Tab */}
        <TabsContent value="marketplace" className="flex-1 flex flex-col">
          <div className="p-4 border-b border-[var(--border)]">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-medium text-[var(--text)]">Plugin Marketplace</h3>
              <div className="text-xs text-[var(--text-muted)]">
                {marketplacePlugins.length} available
              </div>
            </div>
            
            {/* Search and Filters */}
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
                <Input
                  placeholder="Search marketplace..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 h-8 text-xs bg-[var(--dark)] border-[var(--border)]"
                />
              </div>
              
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="text-xs bg-[var(--dark)] border-[var(--border)] rounded px-2 py-1 text-[var(--text)]"
              >
                <option value="all">All Categories</option>
                <option value="Animation">Animation</option>
                <option value="Components">Components</option>
                <option value="Collaboration">Collaboration</option>
                <option value="Developer Tools">Developer Tools</option>
              </select>
            </div>
          </div>

          {/* Plugins Grid */}
          <ScrollArea className="flex-1">
            <div className="grid grid-cols-1 gap-4">
              {filteredMarketplace.length === 0 ? (
                <div className="col-span-full text-center py-8 text-[var(--text-muted)]">
                  <ExternalLink className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No plugins found</p>
                  <p className="text-xs">Try adjusting your search or filters</p>
                </div>
              ) : (
                filteredMarketplace.map(plugin => (
                  <Card key={plugin.id} className="hover:border-[var(--gold)]/50 transition-colors">
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3 flex-1">
                          {getStatusIcon(plugin.status)}
                          <div className="ml-3">
                            <CardTitle className="text-sm text-[var(--text)]">{plugin.name}</CardTitle>
                            <p className="text-xs text-[var(--text-muted)] mt-1">
                              v{plugin.version} • {plugin.author}
                            </p>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-1">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => installPlugin(plugin)}
                            disabled={isInstalling === plugin.id || plugin.status === 'installed'}
                            className="flex items-center gap-1"
                          >
                            {isInstalling === plugin.id ? (
                              <div className="w-4 h-4 border-2 border-[var(--gold)] border-t-transparent rounded-full animate-spin" />
                            ) : (
                              <>
                                <Download className="w-3 h-3" />
                                <span className="text-xs">Install</span>
                              </>
                            )}
                          </Button>
                        </div>
                      </div>
                    </CardHeader>
                    
                    <CardContent className="pt-0">
                      <p className="text-sm text-[var(--text-muted)] mb-2">{plugin.description}</p>
                      
                      <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
                        <div className="flex items-center gap-3">
                          <div className="flex items-center gap-1">
                            <Star className="w-3 h-3 text-yellow-400" />
                            <span>{plugin.rating || 0}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Download className="w-3 h-3" />
                            <span>{plugin.downloads || 0}</span>
                          </div>
                          {plugin.size && <span>{plugin.size}</span>}
                        </div>
                        
                        {/* Tags */}
                        <div className="flex flex-wrap gap-1 mt-2">
                          {plugin.tags?.map(tag => (
                            <Badge key={tag} variant="outline" className="text-xs">
                              {tag}
                            </Badge>
                          ))}
                        </div>
                      </div>
                      
                      {/* Permissions */}
                      <div className="mt-3 pt-3 border-t border-[var(--border)]">
                        <div className="text-xs text-[var(--text-muted)] mb-1">Permissions:</div>
                        <div className="flex flex-wrap gap-1">
                          {plugin.permissions.map(permission => (
                            <Badge key={permission} variant="secondary" className="text-xs">
                              {permission}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </ScrollArea>
        </TabsContent>

        {/* Settings Tab */}
        <TabsContent value="settings" className="flex-1 p-4">
          <div className="space-y-6">
            <div>
              <h3 className="text-sm font-medium text-[var(--text)] mb-3">Plugin Settings</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-[var(--text)]">Auto-update plugins</p>
                    <p className="text-xs text-[var(--text-muted)]">Automatically check for updates</p>
                  </div>
                  <Button variant="outline" size="sm">
                    Enable
                  </Button>
                </div>
                
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-[var(--text)]">Allow unsigned plugins</p>
                    <p className="text-xs text-[var(--text-muted)]">Install plugins without verification</p>
                  </div>
                  <Button variant="outline" size="sm">
                    Disable
                  </Button>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-medium text-[var(--text)] mb-3">Security</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-[var(--text)]">Plugin sandbox</p>
                    <p className="text-xs text-[var(--text-muted)]">Isolate plugins in secure environment</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Shield className="w-4 h-4 text-green-500" />
                    <span className="text-xs text-green-500">Active</span>
                  </div>
                </div>
                
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-[var(--text)]">Permission validation</p>
                    <p className="text-xs text-[var(--text-muted)]">Strict permission checking</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Shield className="w-4 h-4 text-green-500" />
                    <span className="text-xs text-green-500">Active</span>
                  </div>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-medium text-[var(--text)] mb-3">Advanced</h3>
              <div className="space-y-4">
                <Button variant="outline" size="sm" className="w-full justify-start">
                  <FileText className="w-4 h-4 mr-2" />
                  <div className="text-left">
                    <div className="text-sm text-[var(--text)]">View plugin logs</div>
                    <div className="text-xs text-[var(--text-muted)]">Debug plugin issues</div>
                  </div>
                </Button>
                
                <Button variant="outline" size="sm" className="w-full justify-start mt-2">
                  <Code className="w-4 h-4 mr-2" />
                  <div className="text-left">
                    <div className="text-sm text-[var(--text)]">Plugin developer mode</div>
                    <div className="text-xs text-[var(--text-muted)]">Enable plugin debugging</div>
                  </div>
                </Button>
              </div>
            </div>
          </div>
          </TabsContent>
      </Tabs>

      {/* Plugin Details Modal */}
      <AnimatePresence>
        {selectedPlugin && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-[60]"
            onClick={() => setSelectedPlugin(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-[var(--dark2)] border border-[var(--border)] rounded-lg p-6 max-w-lg w-full mx-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-[var(--text)]">Plugin Details</h3>
                <Button variant="ghost" size="sm" onClick={() => setSelectedPlugin(null)}>
                  <X className="w-4 h-4" />
                </Button>
              </div>
              
              {(() => {
                const plugin = [...installedPlugins, ...marketplacePlugins].find(p => p.id === selectedPlugin)
                if (!plugin) return null
                
                return (
                  <div className="space-y-4">
                    <div className="flex items-center gap-4">
                      <div className="w-16 h-16 bg-[var(--mid)] rounded-lg flex items-center justify-center">
                        {getStatusIcon(plugin.status)}
                      </div>
                      <div>
                        <h4 className="text-lg font-bold text-[var(--text)]">{plugin.name}</h4>
                        <p className="text-sm text-[var(--text-muted)]">v{plugin.version} • {plugin.author}</p>
                        <p className="text-sm text-[var(--text)] mt-2">{plugin.description}</p>
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm text-[var(--text-muted)]">Status:</span>
                        <span className={`text-sm ${getStatusColor(plugin.status)}`}>
                          {plugin.status.replace('-', ' ').toUpperCase()}
                        </span>
                      </div>
                      
                      <div className="flex justify-between">
                        <span className="text-sm text-[var(--text-muted)]">Category:</span>
                        <span className="text-sm text-[var(--text)]">{plugin.category}</span>
                      </div>
                      
                      <div className="flex justify-between">
                        <span className="text-sm text-[var(--text-muted)]">Size:</span>
                        <span className="text-sm text-[var(--text)]">{plugin.size}</span>
                      </div>
                      
                      <div className="flex justify-between">
                        <span className="text-sm text-[var(--text-muted)]">Downloads:</span>
                        <span className="text-sm text-[var(--text)]">{plugin.downloads}</span>
                      </div>
                      
                      <div className="flex justify-between">
                        <span className="text-sm text-[var(--text-muted)]">Rating:</span>
                        <div className="flex items-center gap-1">
                          <Star className="w-3 h-3 text-yellow-400" />
                          <span className="text-sm text-[var(--text)]">{plugin.rating}</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="mt-4 pt-4 border-t border-[var(--border)]">
                      <div className="text-sm text-[var(--text-muted)] mb-2">Permissions:</div>
                      <div className="flex flex-wrap gap-1">
                        {plugin.permissions.map(permission => (
                          <Badge key={permission} variant="secondary" className="text-xs">
                            {permission}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    
                    <div className="mt-4 pt-4 border-t border-[var(--border)]">
                      <div className="text-sm text-[var(--text-muted)] mb-2">Tags:</div>
                      <div className="flex flex-wrap gap-1">
                        {plugin.tags?.map(tag => (
                          <Badge key={tag} variant="outline" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                )
              })()}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
