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
  Upload,
  Eye,
  Copy,
  Trash2,
  Settings,
  Zap,
  Box,
  Globe,
  Type,
  Sparkles
} from 'lucide-react'
import { use3DLibrary, Component3D, Component3DType } from '@/lib/3d-library'
import { useScreenReader } from '@/hooks/use-accessibility'

interface Component3DLibraryProps {
  onComponentSelect?: (component: Component3D) => void
  className?: string
}

export function Component3DLibrary({ 
  onComponentSelect,
  className = ""
}: Component3DLibraryProps) {
  const { announce } = useScreenReader()
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [selectedComponent, setSelectedComponent] = useState<Component3D | null>(null)
  const [showImport, setShowImport] = useState(false)
  
  const {
    components,
    selectedComponent: librarySelected,
    setSelectedComponent: setLibrarySelected,
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    selectedType,
    setSelectedType,
    getCategories,
    getTypes,
    exportComponent,
    importComponent
  } = use3DLibrary()

  const categories = getCategories()
  const types = getTypes()

  const handleComponentSelect = useCallback((component: Component3D) => {
    setSelectedComponent(component)
    setLibrarySelected(component)
    announce(`Selected 3D component: ${component.name}`)
    if (onComponentSelect) {
      onComponentSelect(component)
    }
  }, [setSelectedComponent, setLibrarySelected, announce, onComponentSelect])

  const handleSearch = useCallback((query: string) => {
    setSearchQuery(query)
    announce(`Searching for: ${query}`)
  }, [setSearchQuery, announce])

  const handleCategoryFilter = useCallback((category: string) => {
    setSelectedCategory(category === selectedCategory ? '' : category)
    announce(`Filtering by category: ${category || 'All'}`)
  }, [setSelectedCategory, selectedCategory, announce])

  const handleTypeFilter = useCallback((type: Component3DType) => {
    setSelectedType(type === selectedType ? '' : type)
    announce(`Filtering by type: ${type || 'All'}`)
  }, [setSelectedType, selectedType, announce])

  const handleExport = useCallback((componentId: string) => {
    const json = exportComponent(componentId)
    if (json) {
      navigator.clipboard.writeText(json)
      announce('Component exported to clipboard')
    }
  }, [exportComponent, announce])

  const handleImport = useCallback((json: string) => {
    const success = importComponent(json)
    if (success) {
      announce('Component imported successfully')
      setShowImport(false)
    } else {
      announce('Failed to import component')
    }
  }, [importComponent, announce])

  const getTypeIcon = (type: Component3DType) => {
    switch (type) {
      case 'floating-shapes':
        return <Box className="w-4 h-4" />
      case 'particle-system':
        return <Sparkles className="w-4 h-4" />
      case '3d-text':
        return <Type className="w-4 h-4" />
      case 'interactive-globe':
        return <Globe className="w-4 h-4" />
      default:
        return <Zap className="w-4 h-4" />
    }
  }

  const ComponentCard = ({ component }: { component: Component3D }) => (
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
              {getTypeIcon(component.type)}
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
                handleExport(component.id)
              }}
              aria-label={`Export ${component.name}`}
            >
              <Download className="w-3 h-3" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="space-y-2">
          <div className="h-20 bg-[var(--dark)] rounded border border-[var(--border)] flex items-center justify-center">
            <div className="text-xs text-[var(--text-muted)]">Preview</div>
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
              <Box className="w-5 h-5 text-[var(--gold)]" />
              3D Component Library
            </CardTitle>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowImport(!showImport)}
                className="border-[var(--border)] text-[var(--text)]"
                aria-label="Import component"
              >
                <Upload className="w-4 h-4 mr-1" />
                Import
              </Button>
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
              placeholder="Search 3D components..."
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
              className="pl-10 bg-[var(--dark)] border-[var(--border)] text-[var(--text)] placeholder-[var(--text-muted)]"
              aria-label="Search 3D components"
            />
          </div>

          {/* Filters */}
          <div className="flex flex-wrap gap-2">
            {/* Category Filter */}
            <div className="flex gap-1">
              <Button
                variant="outline"
                size="sm"
                className="border-[var(--border)] text-[var(--text-muted)] text-xs"
                aria-label="Filter by category"
              >
                <Filter className="w-3 h-3 mr-1" />
                Category
              </Button>
              {categories.slice(0, 4).map((category) => (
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
                  {category}
                </Button>
              ))}
            </div>

            {/* Type Filter */}
            <div className="flex gap-1">
              <Button
                variant="outline"
                size="sm"
                className="border-[var(--border)] text-[var(--text-muted)] text-xs"
                aria-label="Filter by type"
              >
                <Filter className="w-3 h-3 mr-1" />
                Type
              </Button>
              {types.slice(0, 3).map((type) => (
                <Button
                  key={type}
                  variant={selectedType === type ? "default" : "outline"}
                  size="sm"
                  className={`text-xs ${
                    selectedType === type 
                      ? 'bg-[var(--gold)] text-[var(--dark)]' 
                      : 'border-[var(--border)] text-[var(--text-muted)]'
                  }`}
                  onClick={() => handleTypeFilter(type)}
                  aria-label={`Filter by ${type}`}
                >
                  {type.replace('-', ' ')}
                </Button>
              ))}
            </div>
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

      {/* Import Dialog */}
      {showImport && (
        <Card className="bg-[var(--dark2)] border-[var(--border)]">
          <CardHeader className="pb-3">
            <CardTitle className="text-[var(--text)] text-sm">Import 3D Component</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <textarea
              placeholder="Paste component JSON here..."
              className="w-full h-32 bg-[var(--dark)] border border-[var(--border)] rounded p-3 text-[var(--text)] placeholder-[var(--text-muted)] font-mono text-xs"
              onChange={(e) => {
                // Handle import when text is pasted
                if (e.target.value.trim()) {
                  handleImport(e.target.value)
                }
              }}
              aria-label="Component JSON"
            />
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowImport(false)}
                className="border-[var(--border)] text-[var(--text)]"
              >
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Components Grid/List */}
      <div className={viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4' : 'space-y-3'}>
        {components.map((component) => (
          <ComponentCard key={component.id} component={component} />
        ))}
      </div>

      {/* Empty State */}
      {components.length === 0 && (
        <Card className="bg-[var(--dark2)] border-[var(--border)]">
          <CardContent className="py-12 text-center">
            <Box className="w-12 h-12 text-[var(--text-muted)] mx-auto mb-4" />
            <h3 className="text-lg font-medium text-[var(--text)] mb-2">No 3D components found</h3>
            <p className="text-[var(--text-muted)] mb-4">
              Try adjusting your search or filters to find what you're looking for.
            </p>
            <Button
              variant="outline"
              onClick={() => {
                setSearchQuery('')
                setSelectedCategory('')
                setSelectedType('')
              }}
              className="border-[var(--border)] text-[var(--text)]"
            >
              Clear Filters
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

