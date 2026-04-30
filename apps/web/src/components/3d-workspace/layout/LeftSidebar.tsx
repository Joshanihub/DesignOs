'use client'

import React from 'react'
import { useWorkspaceStore } from '../store/workspace-store'
import { Eye, EyeOff, Lock, Unlock, Trash2, ChevronRight, ChevronDown, Layers, FolderClosed } from 'lucide-react'

export function LeftSidebar() {
  const objects = useWorkspaceStore(s => s.objects)
  const collections = useWorkspaceStore(s => s.collections)
  const selectedIds = useWorkspaceStore(s => s.selectedIds)
  const selectObject = useWorkspaceStore(s => s.selectObject)
  const updateObject = useWorkspaceStore(s => s.updateObject)
  const removeObject = useWorkspaceStore(s => s.removeObject)
  const toggleLeftSidebar = useWorkspaceStore(s => s.toggleLeftSidebar)
  const [expandedCollections, setExpandedCollections] = React.useState<Set<string>>(new Set(['default']))
  const [searchFilter, setSearchFilter] = React.useState('')

  const filteredObjects = objects.filter(o =>
    o.name.toLowerCase().includes(searchFilter.toLowerCase())
  )

  const toggleCollection = (id: string) => {
    setExpandedCollections(prev => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const getMeshIcon = (type: string) => {
    switch (type) {
      case 'cube': return '⬜'
      case 'sphere': return '⚫'
      case 'cylinder': return '🔲'
      case 'cone': return '△'
      case 'torus': return '◎'
      case 'plane': return '▬'
      default: return '◆'
    }
  }

  return (
    <div className="blender-left-sidebar">
      {/* Header */}
      <div className="blender-sidebar-header">
        <Layers className="w-3.5 h-3.5" />
        <span>Outliner</span>
      </div>

      {/* Search */}
      <div className="blender-sidebar-search">
        <input
          type="text"
          placeholder="Filter…"
          value={searchFilter}
          onChange={e => setSearchFilter(e.target.value)}
          className="blender-search-input"
        />
      </div>

      {/* Scene tree */}
      <div className="blender-outliner-tree">
        {collections.map(col => (
          <div key={col.id} className="blender-outliner-collection">
            <div
              className="blender-outliner-collection-row"
              onClick={() => toggleCollection(col.id)}
            >
              {expandedCollections.has(col.id)
                ? <ChevronDown className="w-3 h-3" />
                : <ChevronRight className="w-3 h-3" />
              }
              <FolderClosed className="w-3 h-3" style={{ color: col.color }} />
              <span className="blender-outliner-name">{col.name}</span>
            </div>

            {expandedCollections.has(col.id) && (
              <div className="blender-outliner-children">
                {filteredObjects
                  .filter(o => o.collectionId === col.id)
                  .map(obj => (
                    <div
                      key={obj.id}
                      className={`blender-outliner-item ${selectedIds.includes(obj.id) ? 'selected' : ''}`}
                      onClick={(e) => selectObject(obj.id, e.shiftKey)}
                    >
                      <span className="blender-outliner-icon">{getMeshIcon(obj.meshType || '')}</span>
                      <span className="blender-outliner-name">{obj.name}</span>
                      <div className="blender-outliner-actions">
                        <button
                          className="blender-outliner-action-btn"
                          onClick={e => { e.stopPropagation(); updateObject(obj.id, { visible: !obj.visible }) }}
                          title={obj.visible ? 'Hide' : 'Show'}
                        >
                          {obj.visible ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                        </button>
                        <button
                          className="blender-outliner-action-btn"
                          onClick={e => { e.stopPropagation(); removeObject(obj.id) }}
                          title="Delete"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  ))
                }
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
