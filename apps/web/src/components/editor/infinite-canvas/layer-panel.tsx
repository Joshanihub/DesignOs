'use client'

import React, { useState, useCallback, useRef, useEffect } from 'react'
import { motion } from 'framer-motion'

interface CanvasElement {
  id: string
  x: number
  y: number
  width: number
  height: number
  type: string
  zIndex: number
  visible: boolean
  locked: boolean
  rotation: number
  opacity: number
  style?: React.CSSProperties
  content?: React.ReactNode
  tags?: string[]
  notes?: string
  createdat: number
  updatedat: number
}

interface Layer {
  id: string
  name: string
  visible: boolean
  locked: boolean
  opacity: number
  elements: string[]
  expanded: boolean
  color: string
}

interface LayerPanelProps {
  layers: Layer[]
  elements: CanvasElement[]
  activeLayerId: string
  onLayerUpdate: (layerId: string, updates: Partial<Layer>) => void
  onLayerCreate: () => void
  onLayerDelete: (layerId: string) => void
  onLayerReorder: (fromIndex: number, toIndex: number) => void
  onActiveLayerChange: (layerId: string) => void
  onElementsMove: (elementIds: string[], targetLayerId: string) => void
}

export default function LayerPanel({
  layers,
  elements,
  activeLayerId,
  onLayerUpdate,
  onLayerCreate,
  onLayerDelete,
  onLayerReorder,
  onActiveLayerChange,
  onElementsMove
}: LayerPanelProps) {
  const [draggedLayerId, setDraggedLayerId] = useState<string | null>(null)
  const [draggedElementIds, setDraggedElementIds] = useState<string[]>([])
  const [editingLayerId, setEditingLayerId] = useState<string | null>(null)
  const [layerName, setLayerName] = useState('')
  const dragCounter = useRef(0)

  // Handle layer drag start
  const handleLayerDragStart = useCallback((layerId: string) => {
    setDraggedLayerId(layerId)
    dragCounter.current = 0
  }, [])

  // Handle layer drag over
  const handleLayerDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    dragCounter.current++
  }, [])

  // Handle layer drop
  const handleLayerDrop = useCallback((targetLayerId: string, e: React.DragEvent) => {
    e.preventDefault()
    
    if (draggedLayerId && draggedLayerId !== targetLayerId) {
      const fromIndex = layers.findIndex(l => l.id === draggedLayerId)
      const toIndex = layers.findIndex(l => l.id === targetLayerId)
      
      if (fromIndex !== -1 && toIndex !== -1) {
        onLayerReorder(fromIndex, toIndex)
      }
    }
    
    // Handle element drop on layer
    if (draggedElementIds.length > 0 && !draggedLayerId) {
      onElementsMove(draggedElementIds, targetLayerId)
    }
    
    setDraggedLayerId(null)
    setDraggedElementIds([])
    dragCounter.current = 0
  }, [draggedLayerId, draggedElementIds, layers, onLayerReorder, onElementsMove])

  // Handle layer name edit
  const handleLayerNameEdit = useCallback((layerId: string, currentName: string) => {
    setEditingLayerId(layerId)
    setLayerName(currentName)
  }, [])

  // Handle layer name save
  const handleLayerNameSave = useCallback(() => {
    if (editingLayerId && layerName.trim()) {
      onLayerUpdate(editingLayerId, { name: layerName.trim() })
    }
    setEditingLayerId(null)
    setLayerName('')
  }, [editingLayerId, layerName, onLayerUpdate])

  // Handle layer name cancel
  const handleLayerNameCancel = useCallback(() => {
    setEditingLayerId(null)
    setLayerName('')
  }, [])

  // Get element count for layer
  const getElementCount = useCallback((layerId: string) => {
    return elements.filter(el => layers.find(l => l.id === layerId)?.elements.includes(el.id)).length
  }, [elements, layers])

  // Get layer color
  const getLayerColor = useCallback((layerId: string) => {
    const layer = layers.find(l => l.id === layerId)
    return layer?.color || '#3b82f6'
  }, [layers])

  // Toggle layer visibility
  const toggleLayerVisibility = useCallback((layerId: string) => {
    const layer = layers.find(l => l.id === layerId)
    if (layer) {
      onLayerUpdate(layerId, { visible: !layer.visible })
    }
  }, [layers, onLayerUpdate])

  // Toggle layer lock
  const toggleLayerLock = useCallback((layerId: string) => {
    const layer = layers.find(l => l.id === layerId)
    if (layer) {
      onLayerUpdate(layerId, { locked: !layer.locked })
    }
  }, [layers, onLayerUpdate])

  // Delete layer
  const deleteLayer = useCallback((layerId: string) => {
    if (layers.length > 1) {
      onLayerDelete(layerId)
    }
  }, [layers.length, onLayerDelete])

  return (
    <motion.div
      initial={{ opacity: 0, x: -50 }}
      animate={{ opacity: 1, x: 0 }}
      className="bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-600 p-4 w-72 max-h-screen overflow-y-auto"
    >
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
            Layers
          </h2>
          <button
            onClick={onLayerCreate}
            className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors"
            title="Add new layer"
          >
            <svg className="w-5 h-5 text-gray-600 dark:text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
          </button>
        </div>

        {/* Layers List */}
        <div className="space-y-1">
          {layers.map((layer, index) => (
            <motion.div
              key={layer.id}
              draggable
              onDragStart={() => handleLayerDragStart(layer.id)}
              onDragOver={handleLayerDragOver}
              onDrop={(e) => handleLayerDrop(layer.id, e)}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
              className={`group relative border rounded-lg transition-all ${
                layer.id === activeLayerId
                  ? 'border-gold bg-gold/10'
                  : 'border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500'
              } ${draggedLayerId === layer.id ? 'opacity-50' : ''}`}
            >
              {/* Layer Header */}
              <div className="flex items-center justify-between p-3">
                <div className="flex items-center space-x-2 flex-1 min-w-0">
                  {/* Layer Color Indicator */}
                  <div
                    className="w-3 h-3 rounded-full flex-shrink-0"
                    style={{ backgroundColor: getLayerColor(layer.id) }}
                  />
                  
                  {/* Layer Name */}
                  <div className="flex-1 min-w-0">
                    {editingLayerId === layer.id ? (
                      <input
                        type="text"
                        value={layerName}
                        onChange={(e) => setLayerName(e.target.value)}
                        onBlur={handleLayerNameSave}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleLayerNameSave()
                          if (e.key === 'Escape') handleLayerNameCancel()
                        }}
                        className="w-full px-1 py-0.5 border border-gold rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 text-sm"
                        autoFocus
                      />
                    ) : (
                      <button
                        onClick={() => onActiveLayerChange(layer.id)}
                        className="text-left font-medium text-gray-900 dark:text-gray-100 text-sm truncate hover:text-gold transition-colors"
                      >
                        {layer.name}
                      </button>
                    )}
                  </div>
                  
                  {/* Element Count */}
                  <span className="text-xs text-gray-500 dark:text-gray-400">
                    {getElementCount(layer.id)}
                  </span>
                </div>

                {/* Layer Controls */}
                <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => handleLayerNameEdit(layer.id, layer.name)}
                    className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors"
                    title="Rename layer"
                  >
                    <svg className="w-3 h-3 text-gray-600 dark:text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                    </svg>
                  </button>
                  
                  <button
                    onClick={() => toggleLayerVisibility(layer.id)}
                    className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors"
                    title={layer.visible ? 'Hide layer' : 'Show layer'}
                  >
                    {layer.visible ? (
                      <svg className="w-3 h-3 text-gray-600 dark:text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                    ) : (
                      <svg className="w-3 h-3 text-gray-600 dark:text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                      </svg>
                    )}
                  </button>
                  
                  <button
                    onClick={() => toggleLayerLock(layer.id)}
                    className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors"
                    title={layer.locked ? 'Unlock layer' : 'Lock layer'}
                  >
                    {layer.locked ? (
                      <svg className="w-3 h-3 text-gray-600 dark:text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                      </svg>
                    ) : (
                      <svg className="w-3 h-3 text-gray-600 dark:text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 11V7a4 4 0 118 0m-4 8v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2z" />
                      </svg>
                    )}
                  </button>
                  
                  {layers.length > 1 && (
                    <button
                      onClick={() => deleteLayer(layer.id)}
                      className="p-1 hover:bg-red-100 dark:hover:bg-red-900 rounded transition-colors"
                      title="Delete layer"
                    >
                      <svg className="w-3 h-3 text-red-600 dark:text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  )}
                </div>
              </div>

              {/* Layer Elements */}
              {layer.expanded && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="border-t border-gray-200 dark:border-gray-600"
                >
                  <div className="p-2 space-y-1">
                    {elements
                      .filter(el => layer.elements.includes(el.id))
                      .map(element => (
                        <div
                          key={element.id}
                          draggable
                          onDragStart={() => setDraggedElementIds([element.id])}
                          className="flex items-center space-x-2 p-2 bg-gray-50 dark:bg-gray-700 rounded text-xs hover:bg-gray-100 dark:hover:bg-gray-600 cursor-move transition-colors"
                        >
                          <div
                            className="w-2 h-2 rounded-full flex-shrink-0"
                            style={{ backgroundColor: getLayerColor(element.type) }}
                          />
                          <span className="flex-1 truncate text-gray-700 dark:text-gray-300">
                            {element.type} - {element.id.slice(-8)}
                          </span>
                          <span className="text-gray-500 dark:text-gray-400">
                            {element.visible ? '👁️' : '🙈️'}
                          </span>
                          <span className="text-gray-500 dark:text-gray-400">
                            {element.locked ? '🔒' : '🔓'}
                          </span>
                        </div>
                      ))}
                  </div>
                </motion.div>
              )}
            </motion.div>
          ))}
        </div>

        {/* Layer Drop Zone */}
        <div
          onDragOver={handleLayerDragOver}
          onDrop={(e) => {
            e.preventDefault()
            if (draggedElementIds.length > 0 && !draggedLayerId) {
              // Create new layer with dropped elements
              onLayerCreate()
              // Note: In a real implementation, you'd need to handle this differently
              // as the new layer ID won't be available immediately
            }
          }}
          className={`border-2 border-dashed rounded-lg p-4 text-center transition-colors ${
            draggedElementIds.length > 0 && !draggedLayerId
              ? 'border-gold bg-gold/10'
              : 'border-gray-300 dark:border-gray-600'
          }`}
        >
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {draggedElementIds.length > 0 && !draggedLayerId
              ? 'Drop here to create new layer'
              : 'Drag elements here to move to new layer'
            }
          </p>
        </div>

        {/* Instructions */}
        <div className="text-xs text-gray-500 dark:text-gray-400 border-t border-gray-200 dark:border-gray-600 pt-3">
          <p className="mb-1">• Drag layers to reorder</p>
          <p className="mb-1">• Drag elements to move between layers</p>
          <p>• Double-click layer name to rename</p>
        </div>
      </div>
    </motion.div>
  )
}
