"use client"

import { useState, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { 
  Search, 
  Filter, 
  Grid3X3, 
  List, 
  Plus,
  Download,
  Eye,
  Copy,
  Code,
  Star,
  DownloadCloud,
  Settings,
  Layout,
  Navigation,
  FileText,
  Database,
  MessageSquare,
  Image,
  Type,
  MousePointer,
  Layers,
  BarChart,
  Wrench
} from 'lucide-react'
import { useComponentLibrary, ComponentLibraryItem, ComponentCategory } from '@/lib/component-library'
import { useScreenReader } from '@/hooks/use-accessibility'

interface ComponentLibraryProps {
  onComponentSelect?: (component: ComponentLibraryItem) => void
  className?: string
}

export function ComponentLibrary({ 
  onComponentSelect,
  className = ""
}: ComponentLibraryProps) {
  const { announce } = useScreenReader()
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [selectedComponent, setSelectedComponent] = useState<ComponentLibraryItem | null>(null)
  const [showCode, setShowCode] = useState(false)
  const [codeFormat, setCodeFormat] = useState<'html' | 'react' | 'vue' | 'angular' | 'svelte'>('react')
  const [componentCode, setComponentCode] = useState('')

  const {
    components,
    selectedComponent: librarySelected,
    setSelectedComponent: setLibrarySelected,
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    getComponent,
    exportComponent,
    getComponentsByCategory,
    getStatistics
  } = useComponentLibrary()

  const stats = getStatistics()

  // Initialize with first category
  const categories: ComponentCategory[] = [
    'layout',
    'navigation', 
    'forms',
    'data-display',
    'feedback',
    'media',
    'typography',
    'buttons',
    'modals',
    'charts',
    'utilities'
  ]

  const handleComponentSelect = useCallback((component: ComponentLibraryItem) => {
    setSelectedComponent(component)
    setLibrarySelected(component)
    announce(`Selected component: ${component.name}`)
    if (onComponentSelect) {
      onComponentSelect(component)
    }
  }, [setSelectedComponent, setLibrarySelected, announce, onComponentSelect])

  const handleSearch = useCallback((query: string) => {
    setSearchQuery(query)
    announce(`Searching for: ${query}`)
  }, [setSearchQuery, announce])

  const handleCategoryFilter = useCallback((category: ComponentCategory) => {
    setSelectedCategory(category === selectedCategory ? '' : category)
    announce(`Filtering by category: ${category || 'All'}`)
  }, [setSelectedCategory, selectedCategory, announce])

  const handleExport = useCallback((componentId: string, format: 'html' | 'react' | 'vue' | 'angular' | 'svelte') => {
    const code = exportComponent(componentId, format)
    if (code) {
      setComponentCode(code)
      setShowCode(true)
      navigator.clipboard.writeText(code)
      announce(`${format.toUpperCase()} code copied to clipboard`)
    }
  }, [exportComponent, announce])

  const getCategoryIcon = (category: ComponentCategory) => {
    switch (category) {
      case 'layout':
        return <Layout className="w-4 h-4" />
      case 'navigation':
        return <Navigation className="w-4 h-4" />
      case 'forms':
        return <FileText className="w-4 h-4" />
      case 'data-display':
        return <Database className="w-4 h-4" />
      case 'feedback':
        return <MessageSquare className="w-4 h-4" />
      case 'media':
        return <Image className="w-4 h-4" />
      case 'typography':
        return <Type className="w-4 h-4" />
      case 'buttons':
        return <MousePointer className="w-4 h-4" />
      case 'modals':
        return <Layers className="w-4 h-4" />
      case 'charts':
        return <BarChart className="w-4 h-4" />
      case 'utilities':
        return <Wrench className="w-4 h-4" />
      default:
        return <Settings className="w-4 h-4" />
    }
  }

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner':
        return 'bg-green-500/20 text-green-400 border-green-500/30'
      case 'intermediate':
        return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30'
      case 'advanced':
        return 'bg-red-500/20 text-red-400 border-red-500/30'
      default:
        return 'bg-[var(--gold)]/20 text-[var(--gold)] border-[var(--gold)]/30'
    }
  }

  const ComponentCard = ({ component }: { component: ComponentLibraryItem }) => (
    <Card 
      className={`bg-[var(--dark2)] border-[var(--border)] cursor-pointer transition-all hover:border-[var(--gold)]/50 hover:shadow-lg ${
        selectedComponent?.id === component.id ? 'border-[var(--gold)] bg-[var(--gold)]/10' : ''
      }`}
      onClick={() => handleComponentSelect(component)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          handleComponentSelect(component)
        }
      }}
      aria-selected={selectedComponent?.id === component.id}
    >
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-[var(--dark)] rounded border border-[var(--border)] flex items-center justify-center">
              {getCategoryIcon(component.category)}
            </div>
            <div>
              <CardTitle className="text-[var(--text)] text-sm">{component.name}</CardTitle>
              <div className="text-xs text-[var(--text-muted)]">{component.category}</div>
            </div>
          </div>
          <div className="flex gap-1">
            <Button
              variant="ghost"
              size="sm"
              className="h-6 w-6 p-0 text-[var(--text-muted)] hover:text-[var(--text)]"
              onClick={(e) => {
                e.stopPropagation()
                handleExport(component.id, 'react')
              }}
              aria-label={`Export ${component.name} code`}
            >
              <Download className="w-3 h-3" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="space-y-2">
          <div className="h-20 bg-[var(--dark)] rounded border border-[var(--border)] flex items-center justify-center">
            <Eye className="w-6 h-6 text-[var(--text-muted)]" />
          </div>
          
          <div className="flex flex-wrap gap-1">
            {component.tags.slice(0, 3).map((tag) => (
              <Badge 
                key={tag} 
                variant="outline" 
                className="border-[var(--border)] text-[var(--text-muted)] text-xs"
              >
                {tag}
              </Badge>
            ))}
          </div>
          
          <p className="text-xs text-[var(--text-muted)] line-clamp-2">
            {component.description}
          </p>

          <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
            <div className="flex items-center gap-1">
              <Star className="w-3 h-3 text-[var(--gold)]" />
              <span>{component.metadata.rating}</span>
            </div>
            <div className="flex items-center gap-1">
              <DownloadCloud className="w-3 h-3" />
              <span>{component.metadata.downloads}</span>
            </div>
          </div>

          <div className="flex gap-1">
            <Badge 
              variant="outline" 
              className={`text-xs ${getDifficultyColor(component.metadata.difficulty)}`}
            >
              {component.metadata.difficulty}
            </Badge>
            <Badge 
              variant="outline" 
              className="border-[var(--gold)] text-[var(--gold)] text-xs"
            >
              {component.accessibility.wcagLevel}
            </Badge>
          </div>
        </div>
      </CardContent>
    </Card>
  )

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Header */}
      <Card className="bg-[var(--dark2)] border-[var(--border)]">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-[var(--text)] flex items-center gap-2">
              <Layout className="w-5 h-5 text-[var(--gold)]" />
              Component Library
            </CardTitle>
            <div className="flex items-center gap-2">
              <div className="text-sm text-[var(--text-muted)]">
                {stats?.totalComponents || 0} components
              </div>
              <Button
                variant="ghost"
                size="sm"
                className="text-[var(--text-muted)] hover:text-[var(--text)]"
                aria-label="Library settings"
              >
                <Settings className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
            <Input
              placeholder="Search components..."
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
              className="pl-10 bg-[var(--dark)] border-[var(--border)] text-[var(--text)] placeholder-[var(--text-muted)]"
              aria-label="Search components"
            />
          </div>

          {/* Category Filter */}
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              size="sm"
              className="border-[var(--border)] text-[var(--text-muted)] text-xs"
              aria-label="Filter by category"
            >
              <Filter className="w-3 h-3 mr-1" />
              Category
            </Button>
            {categories.map((category) => (
              <Button
                key={category}
                variant={selectedCategory === category ? "default" : "outline"}
                size="sm"
                className={`text-xs ${
                  selectedCategory === category 
                    ? 'bg-[var(--gold)] text-[var(--dark)]' 
                    : 'border-[var(--border)] text-[var(--text-muted)]'
                }`}
                onClick={() => handleCategoryFilter(category)}
                aria-label={`Filter by ${category}`}
              >
                <div className="flex items-center gap-1">
                  {getCategoryIcon(category)}
                  <span>{category}</span>
                </div>
              </Button>
            ))}
          </div>

          {/* View Mode */}
          <div className="flex items-center justify-between">
            <div className="text-sm text-[var(--text-muted)]">
              {components.length} components found
            </div>
            <div className="flex gap-1">
              <Button
                variant={viewMode === 'grid' ? 'default' : 'ghost'}
                size="sm"
                className={viewMode === 'grid' ? 'bg-[var(--gold)] text-[var(--dark)]' : 'text-[var(--text-muted)]'}
                onClick={() => setViewMode('grid')}
                aria-label="Grid view"
              >
                <Grid3X3 className="w-4 h-4" />
              </Button>
              <Button
                variant={viewMode === 'list' ? 'default' : 'ghost'}
                size="sm"
                className={viewMode === 'list' ? 'bg-[var(--gold)] text-[var(--dark)]' : 'text-[var(--text-muted)]'}
                onClick={() => setViewMode('list')}
                aria-label="List view"
              >
                <List className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Category Statistics */}
      {stats && (
        <Card className="bg-[var(--dark2)] border-[var(--border)]">
          <CardHeader className="pb-3">
            <CardTitle className="text-[var(--text)] text-sm">Library Overview</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-[var(--gold)]">{stats.totalComponents}</div>
                <div className="text-xs text-[var(--text-muted)]">Total Components</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-[var(--gold)]">{stats.totalCategories}</div>
                <div className="text-xs text-[var(--text-muted)]">Categories</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-[var(--gold)]">{stats.averageRating?.toFixed(1)}</div>
                <div className="text-xs text-[var(--text-muted)]">Avg Rating</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-[var(--gold)]">{stats.totalDownloads?.toLocaleString()}</div>
                <div className="text-xs text-[var(--text-muted)]">Total Downloads</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Components Grid/List */}
      <div className={viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4' : 'space-y-3'}>
        {components.map((component) => (
          <ComponentCard key={component.id} component={component} />
        ))}
      </div>

      {/* Empty State */}
      {components.length === 0 && (
        <Card className="bg-[var(--dark2)] border-[var(--border)]">
          <CardContent className="py-12 text-center">
            <Layout className="w-12 h-12 text-[var(--text-muted)] mx-auto mb-4" />
            <h3 className="text-lg font-medium text-[var(--text)] mb-2">No components found</h3>
            <p className="text-[var(--text-muted)] mb-4">
              Try adjusting your search or filters to find what you're looking for.
            </p>
            <Button
              variant="outline"
              onClick={() => {
                setSearchQuery('')
                setSelectedCategory('')
              }}
              className="border-[var(--border)] text-[var(--text)]"
            >
              Clear Filters
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Component Code Export */}
      {showCode && (
        <Card className="bg-[var(--dark2)] border-[var(--border)]">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-[var(--text)] text-sm">Component Code</CardTitle>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowCode(false)}
                className="border-[var(--border)] text-[var(--text)]"
              >
                Close
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-5 gap-2">
              {(['html', 'react', 'vue', 'angular', 'svelte'] as const).map((format) => (
                <Button
                  key={format}
                  variant={codeFormat === format ? "default" : "outline"}
                  size="sm"
                  className={`text-xs ${
                    codeFormat === format 
                      ? 'bg-[var(--gold)] text-[var(--dark)]' 
                      : 'border-[var(--border)] text-[var(--text)]'
                  }`}
                  onClick={() => setCodeFormat(format)}
                >
                  <Code className="w-3 h-3 mr-1" />
                  {format.toUpperCase()}
                </Button>
              ))}
            </div>

            {selectedComponent && (
              <div className="space-y-2">
                <div className="text-sm text-[var(--text)]">
                  {selectedComponent.name} - {codeFormat.toUpperCase()}
                </div>
                <pre className="bg-[var(--dark)] border border-[var(--border)] rounded p-4 text-xs text-[var(--text)] overflow-x-auto">
                  {componentCode}
                </pre>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}

