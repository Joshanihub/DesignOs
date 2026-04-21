"use client"

import React, { useState, useRef, useEffect, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { useScreenReader } from '@/hooks/use-accessibility'
import * as fabric from 'fabric'
import {
  History,
  Save,
  Clock,
  Eye,
  EyeOff,
  GitBranch,
  GitCommit,
  GitMerge,
  RefreshCw,
  Download,
  Share2,
  Trash,
  Copy,
  Check,
  X,
  ChevronDown,
  ChevronRight,
  Users,
  Calendar,
  Tag,
  Zap,
  AlertCircle,
  CheckCircle,
  ArrowLeft,
  ArrowRight,
  Layers,
  Hash,
  Search,
  Filter,
  SortAsc,
  Plus,
  Camera,
  Video,
  Image as ImageIcon,
  Undo,
  Redo,
  Globe,
  Smartphone,
  Tablet,
  Monitor,
  FileCode
} from "lucide-react"

interface VersionHistoryProps {
  canvas: fabric.Canvas | null
  projectData?: any
  onVersionRestore?: (version: Version) => void
}

interface Version {
  id: string
  name: string
  description?: string
  timestamp: Date
  author?: string
  type: 'auto' | 'manual' | 'snapshot'
  thumbnail?: string
  data: any
  changes?: string[]
  tags?: string[]
  isCurrent?: boolean
}

interface AutoSaveStatus {
  enabled: boolean
  interval: number
  lastSave: Date | null
  pending: boolean
  error?: string
}

export function VersionHistory({ canvas, projectData, onVersionRestore }: VersionHistoryProps) {
  const { announce } = useScreenReader()
  const [versions, setVersions] = useState<Version[]>([])
  const [selectedVersion, setSelectedVersion] = useState<Version | null>(null)
  const [isComparing, setIsComparing] = useState(false)
  const [compareVersion, setCompareVersion] = useState<Version | null>(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [filterType, setFilterType] = useState<'all' | 'auto' | 'manual' | 'snapshot'>('all')
  const [sortBy, setSortBy] = useState<'date' | 'name' | 'type'>('date')
  const [autoSave, setAutoSave] = useState<AutoSaveStatus>({
    enabled: true,
    interval: 120000, // 2 minutes
    lastSave: null,
    pending: false
  })
  const [isCreatingSnapshot, setIsCreatingSnapshot] = useState(false)
  
  const autoSaveInterval = useRef<NodeJS.Timeout | null>(null)
  const lastCanvasState = useRef<string>("")

  // Generate canvas state hash
  const getCanvasStateHash = useCallback(() => {
    if (!canvas) return ""
    return JSON.stringify(canvas.toJSON())
  }, [canvas])

  // Create a version from current canvas state
  const createVersion = useCallback((type: Version['type'], name?: string, description?: string) => {
    if (!canvas) return null

    const now = new Date()
    const canvasState = canvas.toJSON()
    
    const version: Version = {
      id: `version-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      name: name || `${type.charAt(0).toUpperCase() + type.slice(1)} ${now.toLocaleTimeString()}`,
      description,
      timestamp: now,
      type,
      author: 'Current User',
      thumbnail: canvas.toDataURL({ width: 200, height: 150, multiplier: 0.5 }),
      data: canvasState,
      changes: [],
      tags: type === 'auto' ? ['auto-save'] : [],
      isCurrent: true
    }

    return version
  }, [canvas])

  // Auto-save functionality
  const startAutoSave = useCallback(() => {
    if (autoSaveInterval.current) {
      clearInterval(autoSaveInterval.current)
    }

    if (autoSave.enabled) {
      autoSaveInterval.current = setInterval(() => {
        const currentState = getCanvasStateHash()
        
        if (currentState !== lastCanvasState.current) {
          setAutoSave(prev => ({ ...prev, pending: true }))
          
          const version = createVersion('auto')
          if (version) {
            setVersions(prev => {
              const newVersions = prev.map(v => ({ ...v, isCurrent: false }))
              return [version, ...newVersions].slice(0, 50) // Keep last 50 versions
            })
            
            setAutoSave(prev => ({ 
              ...prev, 
              pending: false, 
              lastSave: new Date() 
            }))
            
            lastCanvasState.current = currentState
            announce('Auto-saved project')
          }
        }
      }, autoSave.interval)
    }
  }, [autoSave.enabled, autoSave.interval, createVersion, getCanvasStateHash])

  useEffect(() => {
    startAutoSave()
    return () => {
      if (autoSaveInterval.current) {
        clearInterval(autoSaveInterval.current)
      }
    }
  }, [startAutoSave])

  // Manual save
  const manualSave = useCallback(() => {
    const version = createVersion('manual', 'Manual Save', 'User manually saved the project')
    if (version) {
      setVersions(prev => {
        const newVersions = prev.map(v => ({ ...v, isCurrent: false }))
        return [version, ...newVersions].slice(0, 50)
      })
      announce('Project saved successfully')
    }
  }, [createVersion])

  // Create snapshot
  const createSnapshot = useCallback((name: string, description?: string) => {
    setIsCreatingSnapshot(true)
    
    setTimeout(() => {
      const version = createVersion('snapshot', name, description)
      if (version) {
        setVersions(prev => {
          const newVersions = prev.map(v => ({ ...v, isCurrent: false }))
          return [version, ...newVersions].slice(0, 50)
        })
        announce(`Snapshot "${name}" created`)
      }
      setIsCreatingSnapshot(false)
    }, 500)
  }, [createVersion])

  // Restore version
  const restoreVersion = useCallback((version: Version) => {
    if (!canvas) return

    try {
      canvas.loadFromJSON(version.data, () => {
        canvas.renderAll()
        
        setVersions(prev => prev.map(v => ({ 
          ...v, 
          isCurrent: v.id === version.id 
        })))
        
        setSelectedVersion(version)
        onVersionRestore?.(version)
        
        announce(`Restored to ${version.name}`)
      })
    } catch (error) {
      console.error('Failed to restore version:', error)
      announce('Failed to restore version')
    }
  }, [canvas, onVersionRestore])

  // Compare versions
  const startComparison = useCallback((version: Version) => {
    setCompareVersion(version)
    setIsComparing(true)
    announce(`Comparing with ${version.name}`)
  }, [])

  const stopComparison = useCallback(() => {
    setIsComparing(false)
    setCompareVersion(null)
    announce('Comparison stopped')
  }, [])

  // Delete version
  const deleteVersion = useCallback((version: Version) => {
    if (version.isCurrent) {
      announce('Cannot delete current version')
      return
    }

    setVersions(prev => prev.filter(v => v.id !== version.id))
    announce(`Deleted ${version.name}`)
  }, [])

  // Duplicate version
  const duplicateVersion = useCallback((version: Version) => {
    const duplicated: Version = {
      ...version,
      id: `version-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      name: `${version.name} (Copy)`,
      timestamp: new Date(),
      description: `Copy of ${version.name}`,
      isCurrent: false
    }

    setVersions(prev => [duplicated, ...prev])
    announce(`Duplicated ${version.name}`)
  }, [])

  // Filter and sort versions
  const filteredVersions = versions
    .filter(version => {
      const matchesSearch = version.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         (version.description && version.description.toLowerCase().includes(searchQuery.toLowerCase()))
      const matchesType = filterType === 'all' || version.type === filterType
      return matchesSearch && matchesType
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'date':
          return b.timestamp.getTime() - a.timestamp.getTime()
        case 'name':
          return a.name.localeCompare(b.name)
        case 'type':
          return a.type.localeCompare(b.type)
        default:
          return 0
      }
    })

  // Get version icon
  const getVersionIcon = (type: Version['type']) => {
    switch (type) {
      case 'auto':
        return <Clock className="w-4 h-4" />
      case 'manual':
        return <Save className="w-4 h-4" />
      case 'snapshot':
        return <Camera className="w-4 h-4" />
      default:
        return <GitCommit className="w-4 h-4" />
    }
  }

  // Get version type color
  const getVersionTypeColor = (type: Version['type']) => {
    switch (type) {
      case 'auto':
        return 'text-blue-400'
      case 'manual':
        return 'text-green-400'
      case 'snapshot':
        return 'text-purple-400'
      default:
        return 'text-[var(--text-muted)]'
    }
  }

  // Format timestamp
  const formatTimestamp = (date: Date) => {
    const now = new Date()
    const diff = now.getTime() - date.getTime()
    const minutes = Math.floor(diff / 60000)
    const hours = Math.floor(diff / 3600000)
    const days = Math.floor(diff / 86400000)

    if (minutes < 1) return 'Just now'
    if (minutes < 60) return `${minutes} minute${minutes > 1 ? 's' : ''} ago`
    if (hours < 24) return `${hours} hour${hours > 1 ? 's' : ''} ago`
    if (days < 7) return `${days} day${days > 1 ? 's' : ''} ago`
    
    return date.toLocaleDateString()
  }

  return (
    <div className="bg-[var(--dark2)] border border-[var(--border)] rounded-lg h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-[var(--border)]">
        <div className="flex items-center gap-3">
          <h3 className="text-sm font-medium text-[var(--text)] flex items-center gap-2">
            <History className="w-4 h-4" />
            Version History
          </h3>
          
          <div className="text-xs text-[var(--text-muted)]">
            {versions.length} versions
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Auto-save toggle */}
          <Button
            variant={autoSave.enabled ? 'default' : 'ghost'}
            size="sm"
            className={autoSave.enabled ? 'bg-[var(--gold)] text-[var(--dark)]' : 'text-[var(--text-muted)] hover:text-[var(--text)]'}
            onClick={() => {
              setAutoSave(prev => ({ ...prev, enabled: !prev.enabled }))
              announce(autoSave.enabled ? 'Auto-save disabled' : 'Auto-save enabled')
            }}
            aria-label={autoSave.enabled ? 'Disable auto-save' : 'Enable auto-save'}
            aria-pressed={autoSave.enabled}
          >
            <Zap className="w-4 h-4 mr-1" />
            Auto-save
          </Button>

          {/* Manual save */}
          <Button
            variant="ghost"
            size="sm"
            className="text-[var(--text-muted)] hover:text-[var(--text)]"
            onClick={manualSave}
            aria-label="Save current state"
          >
            <Save className="w-4 h-4" />
          </Button>

          {/* Create snapshot */}
          <Button
            variant="ghost"
            size="sm"
            className="text-[var(--text-muted)] hover:text-[var(--text)]"
            onClick={() => {
              const name = prompt('Snapshot name:')
              if (name) {
                createSnapshot(name, 'User created snapshot')
              }
            }}
            aria-label="Create snapshot"
          >
            <Camera className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="p-4 border-b border-[var(--border)] space-y-3">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
          <Input
            placeholder="Search versions..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 h-8 text-xs bg-[var(--dark)] border-[var(--border)]"
          />
        </div>

        {/* Filters */}
        <div className="flex items-center gap-3">
          {/* Type filter */}
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-[var(--text-muted)]" />
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value as any)}
              className="text-xs bg-[var(--dark)] border-[var(--border)] rounded px-2 py-1 text-[var(--text)]"
            >
              <option value="all">All Types</option>
              <option value="auto">Auto-saves</option>
              <option value="manual">Manual</option>
              <option value="snapshot">Snapshots</option>
            </select>
          </div>

          {/* Sort */}
          <div className="flex items-center gap-2">
            <SortAsc className="w-4 h-4 text-[var(--text-muted)]" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="text-xs bg-[var(--dark)] border-[var(--border)] rounded px-2 py-1 text-[var(--text)]"
            >
              <option value="date">Date</option>
              <option value="name">Name</option>
              <option value="type">Type</option>
            </select>
          </div>
        </div>
      </div>

      {/* Auto-save Status */}
      {autoSave.enabled && (
        <div className="px-4 pb-2">
          <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
            <div className="flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full ${autoSave.pending ? 'bg-yellow-500 animate-pulse' : 'bg-green-500'}`} />
              <span>Auto-save {autoSave.pending ? 'saving...' : 'enabled'}</span>
            </div>
            <span>
              {autoSave.lastSave ? `Last: ${formatTimestamp(autoSave.lastSave)}` : 'No saves yet'}
            </span>
          </div>
        </div>
      )}

      {/* Versions List */}
      <ScrollArea className="flex-1 p-4">
        <div className="space-y-3">
          {filteredVersions.length === 0 ? (
            <div className="text-center text-[var(--text-muted)] text-sm py-8">
              <History className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>No versions found</p>
              <p className="text-xs">Start editing to create your first version</p>
            </div>
          ) : (
            filteredVersions.map((version) => (
              <div
                key={version.id}
                className={`
                  group relative border rounded-lg p-3 transition-all cursor-pointer
                  ${version.isCurrent 
                    ? 'border-[var(--gold)] bg-[var(--gold)]/10' 
                    : 'border-[var(--border)] hover:border-[var(--border)] hover:bg-[var(--mid)]'
                  }
                  ${selectedVersion?.id === version.id ? 'ring-2 ring-[var(--gold)]' : ''}
                `}
                onClick={() => setSelectedVersion(version)}
              >
                {/* Header */}
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    {getVersionIcon(version.type)}
                    <div>
                      <h4 className="text-sm font-medium text-[var(--text)]">
                        {version.name}
                        {version.isCurrent && (
                          <CheckCircle className="inline w-3 h-3 ml-1 text-[var(--gold)]" />
                        )}
                      </h4>
                      <p className="text-xs text-[var(--text-muted)]">
                        {version.description}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-6 w-6 p-0"
                      onClick={(e) => {
                        e.stopPropagation()
                        restoreVersion(version)
                      }}
                      aria-label={`Restore ${version.name}`}
                      disabled={version.isCurrent}
                    >
                      <ArrowLeft className="w-3 h-3" />
                    </Button>
                    
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-6 w-6 p-0"
                      onClick={(e) => {
                        e.stopPropagation()
                        if (isComparing && compareVersion?.id === version.id) {
                          stopComparison()
                        } else {
                          startComparison(version)
                        }
                      }}
                      aria-label={`Compare with ${version.name}`}
                    >
                      {isComparing && compareVersion?.id === version.id ? (
                        <X className="w-3 h-3" />
                      ) : (
                        <GitBranch className="w-3 h-3" />
                      )}
                    </Button>
                    
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-6 w-6 p-0"
                      onClick={(e) => {
                        e.stopPropagation()
                        duplicateVersion(version)
                      }}
                      aria-label={`Duplicate ${version.name}`}
                    >
                      <Copy className="w-3 h-3" />
                    </Button>
                    
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-6 w-6 p-0 text-red-400 hover:text-red-500"
                      onClick={(e) => {
                        e.stopPropagation()
                        if (confirm(`Delete "${version.name}"?`)) {
                          deleteVersion(version)
                        }
                      }}
                      aria-label={`Delete ${version.name}`}
                      disabled={version.isCurrent}
                    >
                      <Trash className="w-3 h-3" />
                    </Button>
                  </div>
                </div>

                {/* Metadata */}
                <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
                  <div className="flex items-center gap-3">
                    <span className={getVersionTypeColor(version.type)}>
                      {version.type}
                    </span>
                    <span>•</span>
                    <span>{formatTimestamp(version.timestamp)}</span>
                    {version.author && (
                      <>
                        <span>•</span>
                        <span>{version.author}</span>
                      </>
                    )}
                  </div>
                  
                  {version.tags && version.tags.length > 0 && (
                    <div className="flex gap-1">
                      {version.tags.map(tag => (
                        <span
                          key={tag}
                          className="px-2 py-0.5 bg-[var(--mid)] rounded text-xs"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Thumbnail */}
                {version.thumbnail && (
                  <div className="mt-2">
                    <img
                      src={version.thumbnail}
                      alt={version.name}
                      className="w-full h-20 object-cover rounded border border-[var(--border)]"
                    />
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </ScrollArea>

      {/* Comparison View */}
      {isComparing && compareVersion && selectedVersion && (
        <div className="border-t border-[var(--border)] p-4">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-sm font-medium text-[var(--text)] flex items-center gap-2">
              <GitBranch className="w-4 h-4" />
              Comparing Versions
            </h4>
            <Button
              variant="ghost"
              size="sm"
              className="text-[var(--text-muted)] hover:text-[var(--text)]"
              onClick={stopComparison}
              aria-label="Close comparison"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <h5 className="text-xs font-medium text-[var(--text)] mb-2">Current</h5>
              <div className="text-xs text-[var(--text-muted)]">
                {selectedVersion.name} • {formatTimestamp(selectedVersion.timestamp)}
              </div>
              {selectedVersion.thumbnail && (
                <img
                  src={selectedVersion.thumbnail}
                  alt={selectedVersion.name}
                  className="w-full h-32 object-cover rounded border border-[var(--border)]"
                />
              )}
            </div>
            
            <div>
              <h5 className="text-xs font-medium text-[var(--text)] mb-2">{compareVersion.name}</h5>
              <div className="text-xs text-[var(--text-muted)]">
                {compareVersion.name} • {formatTimestamp(compareVersion.timestamp)}
              </div>
              {compareVersion.thumbnail && (
                <img
                  src={compareVersion.thumbnail}
                  alt={compareVersion.name}
                  className="w-full h-32 object-cover rounded border border-[var(--border)]"
                />
              )}
            </div>
          </div>
          
          <div className="mt-3 flex gap-2">
            <Button
              variant="outline"
              size="sm"
              className="border-[var(--border)] text-[var(--text)] hover:bg-[var(--mid)]"
              onClick={() => restoreVersion(compareVersion)}
              aria-label={`Restore to ${compareVersion.name}`}
            >
              <ArrowLeft className="w-3 h-3 mr-1" />
              Restore to {compareVersion.name}
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}

