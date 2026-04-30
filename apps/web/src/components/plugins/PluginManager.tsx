'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Puzzle, 
  Download, 
  Upload, 
  Settings, 
  Search, 
  Filter,
  Star,
  GitBranch,
  Shield,
  Zap,
  Eye,
  EyeOff,
  Trash2,
  RefreshCw,
  Check,
  X,
  ChevronDown,
  ExternalLink,
  Code,
  Package,
  Users,
  Calendar,
  Tag,
  AlertTriangle,
  CheckCircle
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useToast } from '@/hooks/use-toast'
import { initializePluginAPI, getPluginAPI, type PluginManifest } from '@/lib/plugin-api'

interface PluginRegistryItem {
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
  }
}

interface InstalledPlugin {
  id: string
  manifest: PluginManifest
  enabled: boolean
  version: string
  installDate: string
  lastUsed: string
  permissions: string[]
  storage: Record<string, any>
}

interface PluginManagerProps {
  isOpen: boolean
  onClose: () => void
}

export const PluginManager: React.FC<PluginManagerProps> = ({ isOpen, onClose }) => {
  const { toast } = useToast()
  const [activeTab, setActiveTab] = useState<'installed' | 'registry' | 'develop'>('installed')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [sortBy, setSortBy] = useState<'name' | 'downloads' | 'rating' | 'updated'>('downloads')
  const [showOnlyVerified, setShowOnlyVerified] = useState(false)
  const [installedPlugins, setInstalledPlugins] = useState<InstalledPlugin[]>([])
  const [registryPlugins, setRegistryPlugins] = useState<PluginRegistryItem[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [selectedPlugin, setSelectedPlugin] = useState<PluginRegistryItem | InstalledPlugin | null>(null)
  const [installDialogOpen, setInstallDialogOpen] = useState(false)
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false)
  const [pluginCode, setPluginCode] = useState('')
  const [pluginManifest, setPluginManifest] = useState('')

  // Mock registry data - in production this would come from an API
  const mockRegistryPlugins: PluginRegistryItem[] = [
    {
      id: 'figma-importer',
      manifest: {
        id: 'figma-importer',
        name: 'Figma Importer',
        version: '2.1.0',
        description: 'Import designs directly from Figma with layers, components, and styles preserved.',
        author: 'DesignOS Team',
        homepage: 'https://designos.dev/plugins/figma-importer',
        repository: 'https://github.com/designos/figma-importer',
        license: 'MIT',
        permissions: ['canvas.read', 'canvas.write', 'components.write'],
        main: 'index.js'
      },
      downloads: 15420,
      rating: 4.8,
      reviews: 324,
      tags: ['import', 'figma', 'migration'],
      verified: true,
      featured: true,
      lastUpdated: '2024-01-15',
      author: {
        name: 'DesignOS Team',
        verified: true
      }
    },
    {
      id: 'tailwind-generator',
      manifest: {
        id: 'tailwind-generator',
        name: 'Tailwind CSS Generator',
        version: '1.5.2',
        description: 'Generate production-ready Tailwind CSS classes from your designs automatically.',
        author: 'Sarah Chen',
        homepage: 'https://designos.dev/plugins/tailwind-generator',
        repository: 'https://github.com/sarahchen/tailwind-generator',
        license: 'MIT',
        permissions: ['canvas.read', 'export.read'],
        main: 'index.js'
      },
      downloads: 8930,
      rating: 4.6,
      reviews: 156,
      tags: ['export', 'tailwind', 'css'],
      verified: true,
      featured: false,
      lastUpdated: '2024-01-10',
      author: {
        name: 'Sarah Chen',
        verified: true
      }
    },
    {
      id: 'component-library',
      manifest: {
        id: 'component-library',
        name: 'Component Library',
        version: '3.0.1',
        description: 'Access a comprehensive library of pre-built components and templates.',
        author: 'Mike Johnson',
        homepage: 'https://designos.dev/plugins/component-library',
        repository: 'https://github.com/mikejohnson/component-library',
        license: 'Commercial',
        permissions: ['components.read', 'components.write', 'ui.panels'],
        main: 'index.js'
      },
      downloads: 6780,
      rating: 4.4,
      reviews: 89,
      tags: ['components', 'library', 'templates'],
      verified: false,
      featured: false,
      lastUpdated: '2024-01-08',
      author: {
        name: 'Mike Johnson',
        verified: false
      }
    }
  ]

  // Load installed plugins
  useEffect(() => {
    if (isOpen) {
      loadInstalledPlugins()
      loadRegistryPlugins()
    }
  }, [isOpen])

  const loadInstalledPlugins = useCallback(async () => {
    setIsLoading(true)
    try {
      const pluginAPI = getPluginAPI()
      const loadedPlugins = pluginAPI.getLoadedPlugins()
      
      const installed: InstalledPlugin[] = Object.entries(loadedPlugins).map(([id, manifest]) => ({
        id,
        manifest,
        enabled: true,
        version: manifest.version,
        installDate: new Date().toISOString(),
        lastUsed: new Date().toISOString(),
        permissions: manifest.permissions,
        storage: {}
      }))
      
      setInstalledPlugins(installed)
    } catch (error) {
      console.error('Failed to load installed plugins:', error)
    } finally {
      setIsLoading(false)
    }
  }, [])

  const loadRegistryPlugins = useCallback(async () => {
    setIsLoading(true)
    try {
      // In production, this would be an API call
      setTimeout(() => {
        setRegistryPlugins(mockRegistryPlugins)
        setIsLoading(false)
      }, 1000)
    } catch (error) {
      console.error('Failed to load registry plugins:', error)
      setIsLoading(false)
    }
  }, [])

  // Install plugin
  const installPlugin = useCallback(async (plugin: PluginRegistryItem) => {
    setIsLoading(true)
    try {
      const pluginAPI = getPluginAPI()
      
      // In a real implementation, we would download and install the plugin
      // For now, we'll simulate the installation
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      const newInstalledPlugin: InstalledPlugin = {
        id: plugin.id,
        manifest: plugin.manifest,
        enabled: true,
        version: plugin.manifest.version,
        installDate: new Date().toISOString(),
        lastUsed: new Date().toISOString(),
        permissions: plugin.manifest.permissions,
        storage: {}
      }
      
      setInstalledPlugins(prev => [...prev, newInstalledPlugin])
      
      toast({
        title: 'Plugin Installed',
        description: `${plugin.manifest.name} has been successfully installed.`,
      })
      
      setInstallDialogOpen(false)
      setSelectedPlugin(null)
    } catch (error) {
      console.error('Failed to install plugin:', error)
      toast({
        title: 'Installation Failed',
        description: 'Unable to install the plugin. Please try again.',
        variant: 'destructive'
      })
    } finally {
      setIsLoading(false)
    }
  }, [toast])

  // Uninstall plugin
  const uninstallPlugin = useCallback(async (pluginId: string) => {
    setIsLoading(true)
    try {
      const pluginAPI = getPluginAPI()
      pluginAPI.unloadPlugin(pluginId)
      
      setInstalledPlugins(prev => prev.filter(p => p.id !== pluginId))
      
      toast({
        title: 'Plugin Uninstalled',
        description: 'The plugin has been successfully removed.',
      })
    } catch (error) {
      console.error('Failed to uninstall plugin:', error)
      toast({
        title: 'Uninstallation Failed',
        description: 'Unable to uninstall the plugin.',
        variant: 'destructive'
      })
    } finally {
      setIsLoading(false)
    }
  }, [toast])

  // Toggle plugin enabled state
  const togglePlugin = useCallback(async (pluginId: string, enabled: boolean) => {
    try {
      setInstalledPlugins(prev => 
        prev.map(p => p.id === pluginId ? { ...p, enabled } : p)
      )
      
      toast({
        title: enabled ? 'Plugin Enabled' : 'Plugin Disabled',
        description: `The plugin has been ${enabled ? 'enabled' : 'disabled'}.`,
      })
    } catch (error) {
      console.error('Failed to toggle plugin:', error)
    }
  }, [toast])

  // Filter and sort registry plugins
  const filteredRegistryPlugins = registryPlugins
    .filter(plugin => {
      const matchesSearch = plugin.manifest.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           plugin.manifest.description.toLowerCase().includes(searchQuery.toLowerCase())
      const matchesCategory = selectedCategory === 'all' || plugin.tags.includes(selectedCategory)
      const matchesVerified = !showOnlyVerified || plugin.verified
      
      return matchesSearch && matchesCategory && matchesVerified
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return a.manifest.name.localeCompare(b.manifest.name)
        case 'downloads':
          return b.downloads - a.downloads
        case 'rating':
          return b.rating - a.rating
        case 'updated':
          return new Date(b.lastUpdated).getTime() - new Date(a.lastUpdated).getTime()
        default:
          return 0
      }
    })

  if (!isOpen) return null

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-[var(--dark2)] border border-[var(--border)] rounded-xl w-full max-w-6xl h-[80vh] flex flex-col"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-[var(--border)]">
          <div className="flex items-center gap-3">
            <Puzzle className="w-6 h-6 text-[var(--gold)]" />
            <h1 className="text-2xl font-bold text-[var(--text)]">Plugin Manager</h1>
          </div>
          <div className="flex items-center gap-2">
            <Dialog open={uploadDialogOpen} onOpenChange={setUploadDialogOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm" className="flex items-center gap-2">
                  <Upload className="w-4 h-4" />
                  <span>Upload Plugin</span>
                </Button>
              </DialogTrigger>
              <DialogContent className="bg-[var(--dark2)] border-[var(--border)]">
                <DialogHeader>
                  <DialogTitle className="text-[var(--text)]">Upload Plugin</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="manifest" className="text-[var(--text)]">Plugin Manifest (JSON)</Label>
                    <Textarea
                      id="manifest"
                      placeholder="Paste your plugin manifest JSON here..."
                      value={pluginManifest}
                      onChange={(e) => setPluginManifest(e.target.value)}
                      className="bg-[var(--dark)] border-[var(--border)] text-[var(--text)]"
                      rows={6}
                    />
                  </div>
                  <div>
                    <Label htmlFor="code" className="text-[var(--text)]">Plugin Code</Label>
                    <Textarea
                      id="code"
                      placeholder="Paste your plugin code here..."
                      value={pluginCode}
                      onChange={(e) => setPluginCode(e.target.value)}
                      className="bg-[var(--dark)] border-[var(--border)] text-[var(--text)]"
                      rows={10}
                    />
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button variant="outline" onClick={() => setUploadDialogOpen(false)}>
                      Cancel
                    </Button>
                    <Button className="bg-[var(--gold)] text-[var(--dark)]">
                      Upload Plugin
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 overflow-hidden">
          <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as any)} className="h-full">
            <TabsList className="grid w-full grid-cols-3 m-0 border-b border-[var(--border)] rounded-none">
              <TabsTrigger value="installed" className="flex items-center gap-2">
                <Package className="w-4 h-4" />
                <span>Installed</span>
                <Badge variant="secondary" className="ml-1">
                  {installedPlugins.length}
                </Badge>
              </TabsTrigger>
              <TabsTrigger value="registry" className="flex items-center gap-2">
                <GitBranch className="w-4 h-4" />
                <span>Registry</span>
                <Badge variant="secondary" className="ml-1">
                  {registryPlugins.length}
                </Badge>
              </TabsTrigger>
              <TabsTrigger value="develop" className="flex items-center gap-2">
                <Code className="w-4 h-4" />
                <span>Develop</span>
              </TabsTrigger>
            </TabsList>

            {/* Installed Plugins Tab */}
            <TabsContent value="installed" className="h-full m-0">
              <div className="h-full flex flex-col">
                <div className="p-4 border-b border-[var(--border)]">
                  <div className="flex items-center gap-4">
                    <div className="flex-1 relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
                      <Input
                        placeholder="Search installed plugins..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10 bg-[var(--dark)] border-[var(--border)] text-[var(--text)]"
                      />
                    </div>
                    <Button variant="outline" size="sm">
                      <RefreshCw className="w-4 h-4" />
                    </Button>
                  </div>
                </div>

                <ScrollArea className="flex-1">
                  <div className="p-4 space-y-4">
                    {installedPlugins.length === 0 ? (
                      <div className="text-center py-12">
                        <Package className="w-16 h-16 mx-auto mb-4 text-[var(--text-muted)]" />
                        <h3 className="text-lg font-medium text-[var(--text)] mb-2">No Plugins Installed</h3>
                        <p className="text-[var(--text-muted)] mb-4">
                          Install plugins from the registry to extend DesignOS functionality.
                        </p>
                        <Button 
                          onClick={() => setActiveTab('registry')}
                          className="bg-[var(--gold)] text-[var(--dark)]"
                        >
                          Browse Registry
                        </Button>
                      </div>
                    ) : (
                      installedPlugins.map((plugin) => (
                        <Card key={plugin.id} className="bg-[var(--dark)] border-[var(--border)]">
                          <CardHeader className="pb-3">
                            <div className="flex items-start justify-between">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-[var(--gold)]/20 rounded-lg flex items-center justify-center">
                                  <Puzzle className="w-5 h-5 text-[var(--gold)]" />
                                </div>
                                <div>
                                  <CardTitle className="text-[var(--text)]">{plugin.manifest.name}</CardTitle>
                                  <p className="text-sm text-[var(--text-muted)]">v{plugin.version} • {plugin.manifest.author}</p>
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                <Switch
                                  checked={plugin.enabled}
                                  onCheckedChange={(enabled) => togglePlugin(plugin.id, enabled)}
                                />
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => uninstallPlugin(plugin.id)}
                                  className="text-red-400 hover:text-red-300"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </div>
                            </div>
                          </CardHeader>
                          <CardContent>
                            <p className="text-sm text-[var(--text-muted)] mb-3">
                              {plugin.manifest.description}
                            </p>
                            <div className="flex items-center gap-2 flex-wrap">
                              {plugin.manifest.permissions.map((permission) => (
                                <Badge key={permission} variant="secondary" className="text-xs">
                                  {permission.replace('.', ' → ')}
                                </Badge>
                              ))}
                            </div>
                          </CardContent>
                        </Card>
                      ))
                    )}
                  </div>
                </ScrollArea>
              </div>
            </TabsContent>

            {/* Registry Tab */}
            <TabsContent value="registry" className="h-full m-0">
              <div className="h-full flex flex-col">
                {/* Search and Filters */}
                <div className="p-4 border-b border-[var(--border)] space-y-3">
                  <div className="flex items-center gap-4">
                    <div className="flex-1 relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
                      <Input
                        placeholder="Search plugins..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10 bg-[var(--dark)] border-[var(--border)] text-[var(--text)]"
                      />
                    </div>
                    <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                      <SelectTrigger className="w-40 bg-[var(--dark)] border-[var(--border)]">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Categories</SelectItem>
                        <SelectItem value="import">Import</SelectItem>
                        <SelectItem value="export">Export</SelectItem>
                        <SelectItem value="components">Components</SelectItem>
                        <SelectItem value="design">Design</SelectItem>
                        <SelectItem value="productivity">Productivity</SelectItem>
                      </SelectContent>
                    </Select>
                    <Select value={sortBy} onValueChange={(value: any) => setSortBy(value)}>
                      <SelectTrigger className="w-32 bg-[var(--dark)] border-[var(--border)]">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="downloads">Downloads</SelectItem>
                        <SelectItem value="rating">Rating</SelectItem>
                        <SelectItem value="name">Name</SelectItem>
                        <SelectItem value="updated">Updated</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex items-center gap-2">
                    <Switch
                      id="verified-only"
                      checked={showOnlyVerified}
                      onCheckedChange={setShowOnlyVerified}
                    />
                    <Label htmlFor="verified-only" className="text-sm text-[var(--text)]">
                      Show only verified plugins
                    </Label>
                  </div>
                </div>

                <ScrollArea className="flex-1">
                  <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                    {filteredRegistryPlugins.map((plugin) => (
                      <Card key={plugin.id} className="bg-[var(--dark)] border-[var(--border)] hover:border-[var(--gold)]/50 transition-colors">
                        <CardHeader className="pb-3">
                          <div className="flex items-start justify-between">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 bg-[var(--gold)]/20 rounded-lg flex items-center justify-center">
                                <Puzzle className="w-5 h-5 text-[var(--gold)]" />
                              </div>
                              <div className="flex-1">
                                <div className="flex items-center gap-2">
                                  <CardTitle className="text-[var(--text)]">{plugin.manifest.name}</CardTitle>
                                  {plugin.verified && (
                                    <CheckCircle className="w-4 h-4 text-blue-400" />
                                  )}
                                  {plugin.featured && (
                                    <Star className="w-4 h-4 text-[var(--gold)]" />
                                  )}
                                </div>
                                <p className="text-sm text-[var(--text-muted)]">
                                  by {plugin.author.name} • v{plugin.manifest.version}
                                </p>
                              </div>
                            </div>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setSelectedPlugin(plugin)
                                setInstallDialogOpen(true)
                              }}
                              className="bg-[var(--gold)] text-[var(--dark)] hover:bg-[var(--gold)]/90"
                            >
                              <Download className="w-4 h-4" />
                            </Button>
                          </div>
                        </CardHeader>
                        <CardContent>
                          <p className="text-sm text-[var(--text-muted)] mb-3 line-clamp-2">
                            {plugin.manifest.description}
                          </p>
                          
                          <div className="flex items-center gap-4 mb-3 text-sm">
                            <div className="flex items-center gap-1">
                              <Star className="w-4 h-4 text-yellow-400 fill-current" />
                              <span className="text-[var(--text)]">{plugin.rating}</span>
                              <span className="text-[var(--text-muted)]">({plugin.reviews})</span>
                            </div>
                            <div className="flex items-center gap-1 text-[var(--text-muted)]">
                              <Download className="w-4 h-4" />
                              <span>{plugin.downloads.toLocaleString()}</span>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 flex-wrap mb-3">
                            {plugin.tags.map((tag) => (
                              <Badge key={tag} variant="secondary" className="text-xs">
                                {tag}
                              </Badge>
                            ))}
                          </div>

                          <div className="flex items-center gap-2">
                            <Badge variant="outline" className="text-xs">
                              {plugin.manifest.license}
                            </Badge>
                            {plugin.manifest.homepage && (
                              <Button
                                variant="ghost"
                                size="sm"
                                asChild
                                className="text-xs text-[var(--text-muted)] hover:text-[var(--gold)]"
                              >
                                <a href={plugin.manifest.homepage} target="_blank" rel="noopener noreferrer">
                                  <ExternalLink className="w-3 h-3" />
                                </a>
                              </Button>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </ScrollArea>
              </div>
            </TabsContent>

            {/* Develop Tab */}
            <TabsContent value="develop" className="h-full m-0">
              <div className="h-full flex flex-col">
                <ScrollArea className="flex-1">
                  <div className="p-6 max-w-4xl mx-auto space-y-6">
                    <div>
                      <h2 className="text-xl font-bold text-[var(--text)] mb-4">Plugin Development</h2>
                      <p className="text-[var(--text-muted)] mb-6">
                        Create custom plugins to extend DesignOS functionality. Use the DesignOS Plugin API to interact with the canvas, components, and user interface.
                      </p>
                    </div>

                    <Card className="bg-[var(--dark)] border-[var(--border)]">
                      <CardHeader>
                        <CardTitle className="text-[var(--text)]">Getting Started</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div>
                          <h4 className="font-medium text-[var(--text)] mb-2">1. Create Plugin Manifest</h4>
                          <p className="text-sm text-[var(--text-muted)] mb-2">
                            Create a JSON file that describes your plugin:
                          </p>
                          <pre className="bg-[var(--dark2)] p-3 rounded text-xs text-[var(--text)] overflow-x-auto">
{`{
  "id": "my-plugin",
  "name": "My Plugin",
  "version": "1.0.0",
  "description": "A brief description of your plugin",
  "author": "Your Name",
  "permissions": ["canvas.read", "canvas.write"],
  "main": "index.js"
}`}
                          </pre>
                        </div>

                        <div>
                          <h4 className="font-medium text-[var(--text)] mb-2">2. Write Plugin Code</h4>
                          <p className="text-sm text-[var(--text-muted)] mb-2">
                            Use the DesignOS Plugin API to interact with the application:
                          </p>
                          <pre className="bg-[var(--dark2)] p-3 rounded text-xs text-[var(--text)] overflow-x-auto">
{`// Plugin entry point
function plugin(context, api) {
  // Access canvas
  const nodes = await api.canvas.getNodes()
  
  // Add a new rectangle
  await api.canvas.addNode({
    type: 'rectangle',
    x: 100,
    y: 100,
    width: 200,
    height: 150
  })
  
  // Show notification
  api.ui.showNotification('Plugin executed successfully!')
}

return plugin`}
                          </pre>
                        </div>

                        <div>
                          <h4 className="font-medium text-[var(--text)] mb-2">3. Available APIs</h4>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <h5 className="font-medium text-[var(--gold)] mb-1">Canvas API</h5>
                              <ul className="text-sm text-[var(--text-muted)] space-y-1">
                                <li>• Get and manipulate nodes</li>
                                <li>• Control selection and viewport</li>
                                <li>• Add, update, delete elements</li>
                              </ul>
                            </div>
                            <div>
                              <h5 className="font-medium text-[var(--gold)] mb-1">Export API</h5>
                              <ul className="text-sm text-[var(--text-muted)] space-y-1">
                                <li>• Generate HTML, CSS, React code</li>
                                <li>• Export to SVG and PNG</li>
                                <li>• Create Tailwind classes</li>
                              </ul>
                            </div>
                            <div>
                              <h5 className="font-medium text-[var(--gold)] mb-1">UI API</h5>
                              <ul className="text-sm text-[var(--text-muted)] space-y-1">
                                <li>• Show notifications and dialogs</li>
                                <li>• Create custom panels</li>
                                <li>• Add menu items</li>
                              </ul>
                            </div>
                            <div>
                              <h5 className="font-medium text-[var(--gold)] mb-1">Storage API</h5>
                              <ul className="text-sm text-[var(--text-muted)] space-y-1">
                                <li>• Persistent plugin storage</li>
                                <li>• User preferences</li>
                                <li>• Cache management</li>
                              </ul>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <Card className="bg-[var(--dark)] border-[var(--border)]">
                      <CardHeader>
                        <CardTitle className="text-[var(--text)]">Permissions</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm text-[var(--text-muted)] mb-4">
                          Plugins must request permissions to access different parts of the application:
                        </p>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                          {[
                            'canvas.read', 'canvas.write',
                            'components.read', 'components.write',
                            'styles.read', 'styles.write',
                            'export.read', 'ui.notifications',
                            'ui.panels', 'storage.read',
                            'storage.write', 'events.listen', 'events.emit'
                          ].map((permission) => (
                            <Badge key={permission} variant="secondary" className="text-xs font-mono">
                              {permission}
                            </Badge>
                          ))}
                        </div>
                      </CardContent>
                    </Card>

                    <Card className="bg-[var(--dark)] border-[var(--border)]">
                      <CardHeader>
                        <CardTitle className="text-[var(--text)]">Resources</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <div className="flex items-center justify-between p-3 border border-[var(--border)] rounded-lg">
                          <div>
                            <h5 className="font-medium text-[var(--text)]">Plugin API Documentation</h5>
                            <p className="text-sm text-[var(--text-muted)]">Complete API reference and examples</p>
                          </div>
                          <Button variant="outline" size="sm">
                            <ExternalLink className="w-4 h-4" />
                          </Button>
                        </div>
                        <div className="flex items-center justify-between p-3 border border-[var(--border)] rounded-lg">
                          <div>
                            <h5 className="font-medium text-[var(--text)]">Sample Plugins</h5>
                            <p className="text-sm text-[var(--text-muted)]">Example plugins to learn from</p>
                          </div>
                          <Button variant="outline" size="sm">
                            <ExternalLink className="w-4 h-4" />
                          </Button>
                        </div>
                        <div className="flex items-center justify-between p-3 border border-[var(--border)] rounded-lg">
                          <div>
                            <h5 className="font-medium text-[var(--text)]">Community Forum</h5>
                            <p className="text-sm text-[var(--text-muted)]">Get help and share your plugins</p>
                          </div>
                          <Button variant="outline" size="sm">
                            <ExternalLink className="w-4 h-4" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </ScrollArea>
              </div>
            </TabsContent>
          </Tabs>
        </div>

        {/* Install Plugin Dialog */}
        <Dialog open={installDialogOpen} onOpenChange={setInstallDialogOpen}>
          <DialogContent className="bg-[var(--dark2)] border-[var(--border)] max-w-2xl">
            <DialogHeader>
              <DialogTitle className="text-[var(--text)]">Install Plugin</DialogTitle>
            </DialogHeader>
            {selectedPlugin && 'manifest' in selectedPlugin && (
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 bg-[var(--gold)]/20 rounded-lg flex items-center justify-center">
                    <Puzzle className="w-8 h-8 text-[var(--gold)]" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-[var(--text)]">{selectedPlugin.manifest.name}</h3>
                    <p className="text-[var(--text-muted)]">by {typeof selectedPlugin.manifest.author === 'string' ? selectedPlugin.manifest.author : (selectedPlugin.manifest.author as any)?.name || 'Unknown'}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="secondary">v{selectedPlugin.manifest.version}</Badge>
                      {('verified' in selectedPlugin) && selectedPlugin.verified && (
                        <Badge variant="default" className="bg-blue-500">Verified</Badge>
                      )}
                    </div>
                  </div>
                </div>

                <p className="text-[var(--text-muted)]">{selectedPlugin.manifest.description}</p>

                <div>
                  <h4 className="font-medium text-[var(--text)] mb-2">Required Permissions</h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedPlugin.manifest.permissions.map((permission) => (
                      <Badge key={permission} variant="outline" className="text-xs">
                        {permission.replace('.', ' → ')}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-2 p-3 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
                  <AlertTriangle className="w-4 h-4 text-yellow-400" />
                  <p className="text-sm text-yellow-200">
                    This plugin requires access to your canvas and components. Only install plugins from trusted sources.
                  </p>
                </div>

                <div className="flex justify-end gap-2">
                  <Button variant="outline" onClick={() => setInstallDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button
                    onClick={() => 'manifest' in selectedPlugin && 'downloads' in selectedPlugin ? installPlugin(selectedPlugin) : null}
                    disabled={isLoading}
                    className="bg-[var(--gold)] text-[var(--dark)]"
                  >
                    {isLoading ? (
                      <>
                        <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                        Installing...
                      </>
                    ) : (
                      <>
                        <Download className="w-4 h-4 mr-2" />
                        Install Plugin
                      </>
                    )}
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </motion.div>
    </motion.div>
  )
}
