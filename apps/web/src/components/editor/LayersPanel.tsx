"use client"

import React, { useState, useRef, useEffect, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { useScreenReader } from '@/hooks/use-accessibility'
import * as fabric from 'fabric'
import {
  Layers,
  Eye,
  EyeOff,
  Lock,
  Unlock,
  Trash2,
  Edit2,
  ChevronDown,
  ChevronRight,
  GripVertical,
  Copy,
  Group,
  Ungroup,
  MoreVertical,
  Search,
  Filter,
  SortAsc,
  Plus,
  Folder,
  FolderOpen,
  Square,
  Circle,
  Type,
  Triangle,
  Star,
  Image as ImageIcon,
  Move
} from "lucide-react"

interface LayerItem {
  id: string
  name: string
  type: string
  visible: boolean
  locked: boolean
  object: fabric.Object
  children?: LayerItem[]
  parent?: string
  level: number
  expanded?: boolean
}

interface LayersPanelProps {
  canvas: fabric.Canvas | null
  selectedObjects: fabric.Object[]
  onLayerSelect: (layerId: string) => void
  onLayerUpdate: (layerId: string, updates: Partial<LayerItem>) => void
}

export function LayersPanel({ canvas, selectedObjects, onLayerSelect, onLayerUpdate }: LayersPanelProps) {
  const { announce } = useScreenReader()
  const [layers, setLayers] = useState<LayerItem[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [sortBy, setSortBy] = useState<'name' | 'type' | 'order'>('order')
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set())
  const [editingLayer, setEditingLayer] = useState<string | null>(null)
  const [editingName, setEditingName] = useState("")
  const [draggedLayer, setDraggedLayer] = useState<LayerItem | null>(null)
  const [dragOverLayer, setDragOverLayer] = useState<string | null>(null)
  
  const dragCounter = useRef(0)

  // Update layers from canvas
  const updateLayers = useCallback(() => {
    if (!canvas) return

    const canvasObjects = canvas.getObjects()
    const newLayers: LayerItem[] = []

    canvasObjects.forEach((obj, index) => {
      const layerItem: LayerItem = {
        id: (obj as any).id || `layer-${index}`,
        name: (obj as any).name || `Layer ${index + 1}`,
        type: obj.type || 'unknown',
        visible: obj.visible,
        locked: !obj.selectable,
        object: obj,
        level: 0,
        expanded: false
      }

      // Handle groups
      if (obj.type === 'group') {
        const group = obj as fabric.Group
        const children = group.getObjects()
        
        layerItem.children = children.map((child, childIndex) => ({
          id: (child as any).id || `child-${index}-${childIndex}`,
          name: (child as any).name || `Child ${childIndex + 1}`,
          type: child.type || 'unknown',
          visible: child.visible,
          locked: !child.selectable,
          object: child,
          level: 1,
          parent: layerItem.id,
          expanded: false
        }))
      }

      newLayers.push(layerItem)
    })

    // Sort layers (reverse to show top layers first)
    const sortedLayers = [...newLayers].reverse()
    
    // Apply search and sort
    let filteredLayers = sortedLayers
    
    if (searchQuery) {
      filteredLayers = filteredLayers.filter(layer =>
        layer.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        layer.type.toLowerCase().includes(searchQuery.toLowerCase())
      )
    }

    if (sortBy === 'name') {
      filteredLayers.sort((a, b) => a.name.localeCompare(b.name))
    } else if (sortBy === 'type') {
      filteredLayers.sort((a, b) => a.type.localeCompare(b.type))
    }

    setLayers(filteredLayers)
  }, [canvas, searchQuery, sortBy])

  useEffect(() => {
    updateLayers()
  }, [updateLayers])

  // Get icon for layer type
  const getLayerIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case 'rect':
      case 'rectangle':
        return <Square className="w-4 h-4" />
      case 'circle':
        return <Circle className="w-4 h-4" />
      case 'text':
      case 'i-text':
        return <Type className="w-4 h-4" />
      case 'triangle':
        return <Triangle className="w-4 h-4" />
      case 'star':
        return <Star className="w-4 h-4" />
      case 'image':
        return <ImageIcon className="w-4 h-4" />
      case 'group':
        return <Group className="w-4 h-4" />
      default:
        return <Square className="w-4 h-4" />
    }
  }

  // Toggle layer visibility
  const toggleLayerVisibility = (layerId: string) => {
    const layer = layers.find(l => l.id === layerId)
    if (layer) {
      layer.object.visible = !layer.object.visible
      canvas?.renderAll()
      updateLayers()
      announce(`${layer.name} ${layer.object.visible ? 'shown' : 'hidden'}`)
    }
  }

  // Toggle layer lock
  const toggleLayerLock = (layerId: string) => {
    const layer = layers.find(l => l.id === layerId)
    if (layer) {
      layer.object.set({
        selectable: !layer.object.selectable,
        evented: !layer.object.evented
      })
      canvas?.renderAll()
      updateLayers()
      announce(`${layer.name} ${layer.object.selectable ? 'unlocked' : 'locked'}`)
    }
  }

  // Select layer
  const selectLayer = (layerId: string, event?: React.MouseEvent) => {
    if (event && event.ctrlKey) {
      // Multi-select with Ctrl+Click
      const layer = layers.find(l => l.id === layerId)
      if (layer) {
        const currentSelection = canvas?.getActiveObjects() || []
        const isSelected = currentSelection.includes(layer.object)
        
        if (isSelected) {
          ;(canvas as any).discardActiveObject()
        } else {
          ;(canvas as any).setActiveObject(layer.object, { addToSelection: true })
        }
        canvas?.renderAll()
      }
    } else {
      const layer = layers.find(l => l.id === layerId)
      if (layer) {
        canvas?.setActiveObject(layer.object)
        canvas?.renderAll()
        onLayerSelect(layerId)
        announce(`Selected ${layer.name}`)
      }
    }
  }

  // Delete layer
  const deleteLayer = (layerId: string) => {
    const layer = layers.find(l => l.id === layerId)
    if (layer) {
      canvas?.remove(layer.object)
      canvas?.renderAll()
      updateLayers()
      announce(`Deleted ${layer.name}`)
    }
  }

  // Duplicate layer
  const duplicateLayer = (layerId: string) => {
    const layer = layers.find(l => l.id === layerId)
    if (layer) {
      layer.object.clone().then((cloned: fabric.Object) => {
        cloned.set({
          left: layer.object.left! + 20,
          top: layer.object.top! + 20,
          id: `copy-${Date.now()}`,
          name: `${layer.name} Copy`
        })
        canvas?.add(cloned)
        canvas?.setActiveObject(cloned)
        canvas?.renderAll()
        updateLayers()
        announce(`Duplicated ${layer.name}`)
      })
    }
  }

  // Group selected layers
  const groupSelectedLayers = () => {
    if (!canvas) return

    const activeObjects = canvas.getActiveObjects()
    if (activeObjects.length > 1) {
      const group = new fabric.Group(activeObjects, {})
      
      // Set custom properties
      group.set('id', `group-${Date.now()}`)
      group.set('name', 'Group')

      canvas.discardActiveObject()
      canvas.add(group)
      canvas.setActiveObject(group)
      canvas.renderAll()
      updateLayers()
      announce(`Grouped ${activeObjects.length} objects`)
    }
  }

  // Ungroup selected layer
  const ungroupSelectedLayer = () => {
    if (!canvas) return

    const activeObject = canvas.getActiveObject()
    if (activeObject && activeObject.type === 'group') {
      const group = activeObject as any
      const items = group._objects || []
      canvas.remove(group)
      
      items.forEach((item: any) => {
        canvas.add(item)
      })
      
      canvas?.renderAll()
      updateLayers()
      announce(`Ungrouped ${items.length} objects`)
    }
  }

  // Start editing layer name
  const startEditingLayer = (layerId: string) => {
    const layer = layers.find(l => l.id === layerId)
    if (layer) {
      setEditingLayer(layerId)
      setEditingName(layer.name)
      setTimeout(() => {
        const input = document.getElementById(`layer-name-${layerId}`) as HTMLInputElement
        input?.focus()
        input?.select()
      }, 0)
    }
  }

  // Save layer name
  const saveLayerName = (layerId: string) => {
    const layer = layers.find(l => l.id === layerId)
    if (layer && editingName.trim()) {
      layer.object.set('name', editingName.trim())
      layer.name = editingName.trim()
      canvas?.renderAll()
      updateLayers()
      announce(`Renamed layer to ${editingName}`)
    }
    setEditingLayer(null)
    setEditingName("")
  }

  // Cancel editing
  const cancelEditing = () => {
    setEditingLayer(null)
    setEditingName("")
  }

  // Drag and drop handlers
  const handleDragStart = (e: React.DragEvent, layer: LayerItem) => {
    setDraggedLayer(layer)
    e.dataTransfer.effectAllowed = 'move'
    announce(`Started dragging ${layer.name}`)
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
  }

  const handleDragEnter = (e: React.DragEvent, layerId: string) => {
    e.preventDefault()
    dragCounter.current++
    setDragOverLayer(layerId)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    dragCounter.current--
    if (dragCounter.current === 0) {
      setDragOverLayer(null)
    }
  }

  const handleDrop = (e: React.DragEvent, targetLayerId: string) => {
    e.preventDefault()
    dragCounter.current = 0
    setDragOverLayer(null)

    if (!draggedLayer || draggedLayer.id === targetLayerId) return

    // Reorder layers
    const targetIndex = layers.findIndex(l => l.id === targetLayerId)
    const sourceIndex = layers.findIndex(l => l.id === draggedLayer.id)

    if (targetIndex !== -1 && sourceIndex !== -1) {
      const newLayers = [...layers]
      const [removed] = newLayers.splice(sourceIndex, 1)
      newLayers.splice(targetIndex, 0, removed)

      // Update canvas object order
      newLayers.forEach((layer, index) => {
        ;(canvas as any).bringToFront(layer.object)
      })

      canvas?.renderAll()
      setLayers(newLayers)
      announce(`Moved ${draggedLayer.name} to new position`)
    }

    setDraggedLayer(null)
  }

  const handleDragEnd = () => {
    setDraggedLayer(null)
    setDragOverLayer(null)
    dragCounter.current = 0
  }

  // Render layer item
  const renderLayerItem = (layer: LayerItem) => {
    const isSelected = selectedObjects.includes(layer.object)
    const isEditing = editingLayer === layer.id
    const isDragOver = dragOverLayer === layer.id

    return (
      <div key={layer.id}>
        <div
          className={`
            group flex items-center gap-2 p-2 rounded cursor-pointer transition-all
            ${isSelected ? 'bg-[var(--gold)]/20 border border-[var(--gold)]/50' : 'hover:bg-[var(--mid)]'}
            ${isDragOver ? 'border-2 border-[var(--gold)]' : ''}
          `}
          style={{ paddingLeft: `${layer.level * 16 + 8}px` }}
          draggable
          onDragStart={(e) => handleDragStart(e, layer)}
          onDragOver={handleDragOver}
          onDragEnter={(e) => handleDragEnter(e, layer.id)}
          onDragLeave={handleDragLeave}
          onDrop={(e) => handleDrop(e, layer.id)}
          onDragEnd={handleDragEnd}
          onClick={(e) => selectLayer(layer.id, e)}
        >
          {/* Drag Handle */}
          <GripVertical className="w-3 h-3 text-[var(--text-muted)] opacity-0 group-hover:opacity-100" />

          {/* Expand/Collapse for groups */}
          {layer.type === 'group' && layer.children && layer.children.length > 0 && (
            <button
              onClick={(e) => {
                e.stopPropagation()
                const newExpanded = new Set(expandedFolders)
                if (newExpanded.has(layer.id)) {
                  newExpanded.delete(layer.id)
                } else {
                  newExpanded.add(layer.id)
                }
                setExpandedFolders(newExpanded)
              }}
              className="p-0.5 hover:bg-[var(--mid)] rounded"
            >
              {expandedFolders.has(layer.id) ? (
                <ChevronDown className="w-3 h-3 text-[var(--text-muted)]" />
              ) : (
                <ChevronRight className="w-3 h-3 text-[var(--text-muted)]" />
              )}
            </button>
          )}

          {/* Layer Icon */}
          <div className="text-[var(--text-muted)]">
            {getLayerIcon(layer.type)}
          </div>

          {/* Layer Name */}
          <div className="flex-1 min-w-0">
            {isEditing ? (
              <Input
                id={`layer-name-${layer.id}`}
                value={editingName}
                onChange={(e) => setEditingName(e.target.value)}
                onBlur={() => saveLayerName(layer.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    saveLayerName(layer.id)
                  } else if (e.key === 'Escape') {
                    cancelEditing()
                  }
                }}
                className="h-6 text-xs bg-[var(--dark)] border-[var(--border)]"
                autoFocus
              />
            ) : (
              <div
                className="text-sm text-[var(--text)] truncate"
                onDoubleClick={() => startEditingLayer(layer.id)}
              >
                {layer.name}
              </div>
            )}
          </div>

          {/* Layer Actions */}
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100">
            <Button
              variant="ghost"
              size="sm"
              className="h-6 w-6 p-0"
              onClick={(e) => {
                e.stopPropagation()
                toggleLayerVisibility(layer.id)
              }}
              aria-label={layer.visible ? 'Hide layer' : 'Show layer'}
            >
              {layer.visible ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
            </Button>

            <Button
              variant="ghost"
              size="sm"
              className="h-6 w-6 p-0"
              onClick={(e) => {
                e.stopPropagation()
                toggleLayerLock(layer.id)
              }}
              aria-label={layer.locked ? 'Unlock layer' : 'Lock layer'}
            >
              {layer.locked ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
            </Button>

            <Button
              variant="ghost"
              size="sm"
              className="h-6 w-6 p-0"
              onClick={(e) => {
                e.stopPropagation()
                duplicateLayer(layer.id)
              }}
              aria-label="Duplicate layer"
            >
              <Copy className="w-3 h-3" />
            </Button>

            <Button
              variant="ghost"
              size="sm"
              className="h-6 w-6 p-0 text-red-400 hover:text-red-500"
              onClick={(e) => {
                e.stopPropagation()
                if (confirm(`Delete "${layer.name}"?`)) {
                  deleteLayer(layer.id)
                }
              }}
              aria-label="Delete layer"
            >
              <Trash2 className="w-3 h-3" />
            </Button>
          </div>
        </div>

        {/* Render children if expanded */}
        {layer.type === 'group' && layer.children && expandedFolders.has(layer.id) && (
          <div className="ml-4">
            {layer.children.map(child => renderLayerItem(child))}
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="bg-[var(--dark2)] border border-[var(--border)] rounded-lg p-4 h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-medium text-[var(--text)] flex items-center gap-2">
          <Layers className="w-4 h-4" />
          Layers ({layers.length})
        </h3>
        
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            className="h-6 w-6 p-0"
            onClick={groupSelectedLayers}
            disabled={selectedObjects.length < 2}
            aria-label="Group selected layers"
          >
            <Group className="w-3 h-3" />
          </Button>
          
          <Button
            variant="ghost"
            size="sm"
            className="h-6 w-6 p-0"
            onClick={ungroupSelectedLayer}
            disabled={!selectedObjects.some(obj => obj.type === 'group')}
            aria-label="Ungroup selected layer"
          >
            <Ungroup className="w-3 h-3" />
          </Button>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="space-y-2 mb-4">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 w-3 h-3 text-[var(--text-muted)]" />
          <Input
            placeholder="Search layers..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-8 h-8 text-xs bg-[var(--dark)] border-[var(--border)]"
          />
        </div>

        {/* Sort */}
        <div className="flex items-center gap-2">
          <SortAsc className="w-3 h-3 text-[var(--text-muted)]" />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="text-xs bg-[var(--dark)] border-[var(--border)] rounded px-2 py-1 text-[var(--text)]"
          >
            <option value="order">Order</option>
            <option value="name">Name</option>
            <option value="type">Type</option>
          </select>
        </div>
      </div>

      {/* Layers List */}
      <ScrollArea className="flex-1">
        <div className="space-y-1">
          {layers.length === 0 ? (
            <div className="text-center text-[var(--text-muted)] text-sm py-8">
              No layers yet
            </div>
          ) : (
            layers.map(layer => renderLayerItem(layer))
          )}
        </div>
      </ScrollArea>

      {/* Footer */}
      <div className="mt-4 pt-4 border-t border-[var(--border)]">
        <div className="text-xs text-[var(--text-muted)]">
          {selectedObjects.length > 0 && (
            <div className="flex items-center justify-between">
              <span>{selectedObjects.length} selected</span>
              <div className="flex gap-1">
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-5 px-2 text-xs"
                  onClick={() => {
                    selectedObjects.forEach(obj => {
                      obj.visible = false
                    })
                    canvas?.renderAll()
                    updateLayers()
                    announce(`Hidden ${selectedObjects.length} layers`)
                  }}
                >
                  Hide All
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-5 px-2 text-xs"
                  onClick={() => {
                    selectedObjects.forEach(obj => {
                      obj.visible = true
                    })
                    canvas?.renderAll()
                    updateLayers()
                    announce(`Shown ${selectedObjects.length} layers`)
                  }}
                >
                  Show All
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

