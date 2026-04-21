"use client"

import { useState, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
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
  Palette,
  Type,
  Square,
  Layers,
  Sun,
  Moon,
  Code,
  Save
} from 'lucide-react'
import { useDesignSystem, DesignToken, TokenCategory, Theme } from '@/lib/design-system'
import { useScreenReader } from '@/hooks/use-accessibility'

interface DesignSystemManagerProps {
  onTokenUpdate?: (tokens: DesignToken[]) => void
  className?: string
}

export function DesignSystemManager({ 
  onTokenUpdate,
  className = ""
}: DesignSystemManagerProps) {
  const { announce } = useScreenReader()
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [selectedToken, setSelectedToken] = useState<DesignToken | null>(null)
  const [editingToken, setEditingToken] = useState<DesignToken | null>(null)
  const [showExport, setShowExport] = useState(false)
  const [exportFormat, setExportFormat] = useState<'css' | 'scss' | 'json' | 'tailwind'>('css')
  const [exportCode, setExportCode] = useState('')

  const {
    systems,
    currentSystem,
    tokens,
    themes,
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    createSystem,
    selectSystem,
    addToken,
    updateToken,
    removeToken,
    searchTokens,
    exportTokens,
    getTokensByCategory
  } = useDesignSystem()

  const categories: TokenCategory[] = [
    'colors',
    'typography',
    'spacing',
    'borders',
    'shadows',
    'z-index',
    'breakpoints',
    'animations',
    'gradients',
    'effects'
  ]

  const handleTokenSelect = useCallback((token: DesignToken) => {
    setSelectedToken(token)
    announce(`Selected token: ${token.name}`)
  }, [announce])

  const handleTokenEdit = useCallback((token: DesignToken) => {
    setEditingToken(token)
    announce(`Editing token: ${token.name}`)
  }, [announce])

  const handleTokenSave = useCallback(() => {
    if (editingToken) {
      updateToken(editingToken.id, editingToken)
      announce(`Token updated: ${editingToken.name}`)
      setEditingToken(null)
    }
  }, [editingToken, updateToken, announce])

  const handleTokenDelete = useCallback((tokenId: string) => {
    const success = removeToken(tokenId)
    if (success) {
      announce('Token deleted successfully')
      setSelectedToken(null)
    }
  }, [removeToken, announce])

  const handleExport = useCallback(() => {
    const code = exportTokens(exportFormat)
    if (code) {
      setExportCode(code)
      setShowExport(true)
      navigator.clipboard.writeText(code)
      announce(`${exportFormat.toUpperCase()} code exported to clipboard`)
    }
  }, [exportFormat, exportTokens, announce])

  const getCategoryIcon = (category: TokenCategory) => {
    switch (category) {
      case 'colors':
        return <Palette className="w-4 h-4" />
      case 'typography':
        return <Type className="w-4 h-4" />
      case 'spacing':
        return <Square className="w-4 h-4" />
      case 'borders':
        return <Square className="w-4 h-4" />
      case 'shadows':
        return <Layers className="w-4 h-4" />
      default:
        return <Settings className="w-4 h-4" />
    }
  }

  const getThemeIcon = (type: string) => {
    return type === 'dark' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />
  }

  const TokenCard = ({ token }: { token: DesignToken }) => (
    <Card 
      className={`bg-[var(--dark2)] border-[var(--border)] cursor-pointer transition-all hover:border-[var(--gold)]/50 hover:shadow-lg ${
        selectedToken?.id === token.id ? 'border-[var(--gold)] bg-[var(--gold)]/10' : ''
      }`}
      onClick={() => handleTokenSelect(token)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          handleTokenSelect(token)
        }
      }}
      aria-selected={selectedToken?.id === token.id}
    >
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-[var(--dark)] rounded border border-[var(--border)] flex items-center justify-center">
              {getCategoryIcon(token.category)}
            </div>
            <div>
              <CardTitle className="text-[var(--text)] text-sm">{token.name}</CardTitle>
              <div className="text-xs text-[var(--text-muted)]">{token.type}</div>
            </div>
          </div>
          <div className="flex gap-1">
            <Button
              variant="ghost"
              size="sm"
              className="h-6 w-6 p-0 text-[var(--text-muted)] hover:text-[var(--text)]"
              onClick={(e) => {
                e.stopPropagation()
                handleTokenEdit(token)
              }}
              aria-label={`Edit ${token.name}`}
            >
              <Settings className="w-3 h-3" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="h-6 w-6 p-0 text-[var(--text-muted)] hover:text-[var(--text)]"
              onClick={(e) => {
                e.stopPropagation()
                navigator.clipboard.writeText(String(token.value))
                announce(`Copied ${token.name} value`)
              }}
              aria-label={`Copy ${token.name} value`}
            >
              <Copy className="w-3 h-3" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <div className="text-xs text-[var(--text-muted)]">Value:</div>
            <div className="text-xs text-[var(--text)] font-mono bg-[var(--dark)] px-2 py-1 rounded">
              {String(token.value)}
            </div>
          </div>
          
          {token.description && (
            <p className="text-xs text-[var(--text-muted)] line-clamp-2">
              {token.description}
            </p>
          )}
          
          <div className="flex gap-1">
            <Badge variant="outline" className="border-[var(--border)] text-[var(--text-muted)] text-xs">
              {token.category}
            </Badge>
            {token.metadata?.global && (
              <Badge variant="outline" className="border-[var(--gold)] text-[var(--gold)] text-xs">
                Global
              </Badge>
            )}
            {token.metadata?.themeable && (
              <Badge variant="outline" className="border-[var(--border)] text-[var(--text-muted)] text-xs">
                Themeable
              </Badge>
            )}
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
              <Palette className="w-5 h-5 text-[var(--gold)]" />
              Design System Manager
            </CardTitle>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowExport(!showExport)}
                className="border-[var(--border)] text-[var(--text)]"
                aria-label="Export tokens"
              >
                <Download className="w-4 h-4 mr-1" />
                Export
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="text-[var(--text-muted)] hover:text-[var(--text)]"
                aria-label="Design system settings"
              >
                <Settings className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {/* System Selector */}
          <div className="flex items-center gap-2">
            <div className="text-sm text-[var(--text)]">System:</div>
            <select
              value={currentSystem?.id || ''}
              onChange={(e) => selectSystem(e.target.value)}
              className="bg-[var(--dark)] border border-[var(--border)] text-[var(--text)] px-2 py-1 rounded text-sm"
              aria-label="Select design system"
            >
              {systems.map((system) => (
                <option key={system.id} value={system.id}>
                  {system.name}
                </option>
              ))}
            </select>
            <div className="text-xs text-[var(--text-muted)]">
              {currentSystem?.tokens.length || 0} tokens
            </div>
          </div>

          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
            <Input
              placeholder="Search design tokens..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-[var(--dark)] border-[var(--border)] text-[var(--text)] placeholder-[var(--text-muted)]"
              aria-label="Search design tokens"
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
                onClick={() => setSelectedCategory(category === selectedCategory ? '' : category)}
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
              {tokens.length} tokens found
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

      {/* Themes */}
      {themes.length > 0 && (
        <Card className="bg-[var(--dark2)] border-[var(--border)]">
          <CardHeader className="pb-3">
            <CardTitle className="text-[var(--text)] text-sm">Themes</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {themes.map((theme) => (
                <div
                  key={theme.id}
                  className="flex items-center gap-2 p-2 bg-[var(--dark)] border border-[var(--border)] rounded"
                >
                  {getThemeIcon(theme.type)}
                  <div className="flex-1">
                    <div className="text-sm text-[var(--text)]">{theme.name}</div>
                    <div className="text-xs text-[var(--text-muted)]">{theme.type}</div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Tokens Grid/List */}
      <div className={viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4' : 'space-y-3'}>
        {tokens.map((token) => (
          <TokenCard key={token.id} token={token} />
        ))}
      </div>

      {/* Empty State */}
      {tokens.length === 0 && (
        <Card className="bg-[var(--dark2)] border-[var(--border)]">
          <CardContent className="py-12 text-center">
            <Palette className="w-12 h-12 text-[var(--text-muted)] mx-auto mb-4" />
            <h3 className="text-lg font-medium text-[var(--text)] mb-2">No tokens found</h3>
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

      {/* Token Editor */}
      {editingToken && (
        <Card className="bg-[var(--dark2)] border-[var(--border)]">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-[var(--text)] text-sm">Edit Token</CardTitle>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setEditingToken(null)}
                className="border-[var(--border)] text-[var(--text)]"
              >
                Cancel
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm text-[var(--text)]">Name</label>
                <Input
                  value={editingToken.name}
                  onChange={(e) => setEditingToken({ ...editingToken, name: e.target.value })}
                  className="bg-[var(--dark)] border-[var(--border)] text-[var(--text)]"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm text-[var(--text)]">Value</label>
                <Input
                  value={String(editingToken.value)}
                  onChange={(e) => setEditingToken({ ...editingToken, value: e.target.value })}
                  className="bg-[var(--dark)] border-[var(--border)] text-[var(--text)]"
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <label className="text-sm text-[var(--text)]">Description</label>
              <Textarea
                value={editingToken.description || ''}
                onChange={(e) => setEditingToken({ ...editingToken, description: e.target.value })}
                className="bg-[var(--dark)] border-[var(--border)] text-[var(--text)]"
                rows={3}
              />
            </div>

            <div className="flex gap-2">
              <Button
                onClick={handleTokenSave}
                className="bg-[var(--gold)] hover:bg-[var(--gold-light)] text-[var(--dark)]"
              >
                <Save className="w-4 h-4 mr-1" />
                Save
              </Button>
              <Button
                variant="outline"
                onClick={() => setEditingToken(null)}
                className="border-[var(--border)] text-[var(--text)]"
              >
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Export Dialog */}
      {showExport && (
        <Card className="bg-[var(--dark2)] border-[var(--border)]">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-[var(--text)] text-sm">Export Design Tokens</CardTitle>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowExport(false)}
                className="border-[var(--border)] text-[var(--text)]"
              >
                Close
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-4 gap-2">
              {(['css', 'scss', 'json', 'tailwind'] as const).map((format) => (
                <Button
                  key={format}
                  variant={exportFormat === format ? "default" : "outline"}
                  size="sm"
                  className={`${
                    exportFormat === format 
                      ? 'bg-[var(--gold)] text-[var(--dark)]' 
                      : 'border-[var(--border)] text-[var(--text)]'
                  }`}
                  onClick={() => setExportFormat(format)}
                >
                  <Code className="w-4 h-4 mr-1" />
                  {format.toUpperCase()}
                </Button>
              ))}
            </div>

            <Button
              onClick={handleExport}
              className="bg-[var(--gold)] hover:bg-[var(--gold-light)] text-[var(--dark)]"
            >
              <Download className="w-4 h-4 mr-1" />
              Export {exportFormat.toUpperCase()}
            </Button>

            {exportCode && (
              <div className="space-y-2">
                <label className="text-sm text-[var(--text)]">Exported Code</label>
                <pre className="bg-[var(--dark)] border border-[var(--border)] rounded p-4 text-xs text-[var(--text)] overflow-x-auto">
                  {exportCode}
                </pre>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}

