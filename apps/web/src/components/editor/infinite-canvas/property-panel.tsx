'use client'

import React, { useState, useCallback, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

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

interface PropertyPanelProps {
  selectedElements: CanvasElement[]
  onUpdateElements: (elementIds: string[], updates: Partial<CanvasElement>) => void
  onDeleteElements: (elementIds: string[]) => void
  onDuplicateElements: (elementIds: string[]) => void
}

export default function PropertyPanel({ 
  selectedElements, 
  onUpdateElements, 
  onDeleteElements, 
  onDuplicateElements 
}: PropertyPanelProps) {
  const [activeTab, setActiveTab] = useState<'properties' | 'style' | 'advanced'>('properties')
  const [localValues, setLocalValues] = useState<Partial<CanvasElement>>({})
  const timeoutRef = useRef<NodeJS.Timeout>(null)

  // Update local values when selection changes
  useEffect(() => {
    if (selectedElements.length === 1) {
      setLocalValues(selectedElements[0])
    } else if (selectedElements.length > 1) {
      // Show common values for multiple selection
      const common: Partial<CanvasElement> = {}
      
      // Check which properties are common across all selected elements
      const firstElement = selectedElements[0]
      
      const properties = ['x', 'y', 'width', 'height', 'rotation', 'opacity', 'visible', 'locked'] as const
      properties.forEach(prop => {
        const value = firstElement[prop as keyof CanvasElement]
        const allSame = selectedElements.every(el => el[prop as keyof CanvasElement] === value)
        if (allSame) {
          (common as any)[prop] = value
        }
      })
      
      setLocalValues(common)
    } else {
      setLocalValues({})
    }
  }, [selectedElements])

  // Debounced update
  const debouncedUpdate = useCallback((updates: Partial<CanvasElement>) => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
    }
    
    timeoutRef.current = setTimeout(() => {
      const elementIds = selectedElements.map(el => el.id)
      onUpdateElements(elementIds, updates)
    }, 300)
  }, [selectedElements, onUpdateElements])

  // Handle value change
  const handleValueChange = useCallback((property: keyof CanvasElement, value: any) => {
    const updates = { [property]: value }
    setLocalValues(prev => ({ ...prev, ...updates }))
    debouncedUpdate(updates)
  }, [debouncedUpdate])

  // Handle style change
  const handleStyleChange = useCallback((property: string, value: any) => {
    const updates = {
      style: { ...localValues.style, [property]: value }
    }
    setLocalValues(prev => ({ 
      ...prev, 
      style: { ...prev.style, [property]: value }
    }))
    debouncedUpdate(updates)
  }, [localValues.style, debouncedUpdate])

  // Handle tags change
  const handleTagsChange = useCallback((tags: string[]) => {
    const updates = { tags }
    setLocalValues(prev => ({ ...prev, tags }))
    debouncedUpdate(updates)
  }, [debouncedUpdate])

  const selectedElementIds = selectedElements.map(el => el.id)

  if (selectedElements.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, x: 50 }}
        animate={{ opacity: 1, x: 0 }}
        className="bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-600 p-4 w-80"
      >
        <div className="text-center py-8">
          <div className="text-gray-400 text-lg mb-2">🎯</div>
          <p className="text-gray-500 dark:text-gray-400 text-sm">
            Select an element to view and edit its properties
          </p>
        </div>
      </motion.div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: 50 }}
      animate={{ opacity: 1, x: 0 }}
      className="bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-600 p-4 w-80"
    >
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
            Properties
          </h2>
          <div className="text-sm text-gray-500 dark:text-gray-400">
            {selectedElements.length} {selectedElements.length === 1 ? 'element' : 'elements'} selected
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex space-x-2">
          <button
            onClick={() => onDuplicateElements(selectedElementIds)}
            className="flex-1 px-3 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors text-sm font-medium"
          >
            Duplicate
          </button>
          <button
            onClick={() => onDeleteElements(selectedElementIds)}
            className="flex-1 px-3 py-2 bg-red-500 text-white rounded-md hover:bg-red-600 transition-colors text-sm font-medium"
          >
            Delete
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-200 dark:border-gray-600">
          {(['properties', 'style', 'advanced'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 px-3 py-2 text-sm font-medium transition-colors ${
                activeTab === tab
                  ? 'text-gold border-b-2 border-gold'
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
              }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

        {/* Properties Tab */}
        {activeTab === 'properties' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-4"
          >
            {/* Position */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Position
              </label>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">X</label>
                  <input
                    type="number"
                    value={localValues.x || 0}
                    onChange={(e) => handleValueChange('x', Number(e.target.value))}
                    className="w-full px-2 py-1 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">Y</label>
                  <input
                    type="number"
                    value={localValues.y || 0}
                    onChange={(e) => handleValueChange('y', Number(e.target.value))}
                    className="w-full px-2 py-1 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 text-sm"
                  />
                </div>
              </div>
            </div>

            {/* Size */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Size
              </label>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">Width</label>
                  <input
                    type="number"
                    value={localValues.width || 0}
                    onChange={(e) => handleValueChange('width', Number(e.target.value))}
                    className="w-full px-2 py-1 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">Height</label>
                  <input
                    type="number"
                    value={localValues.height || 0}
                    onChange={(e) => handleValueChange('height', Number(e.target.value))}
                    className="w-full px-2 py-1 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 text-sm"
                  />
                </div>
              </div>
            </div>

            {/* Rotation */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Rotation
              </label>
              <div className="flex items-center space-x-2">
                <input
                  type="range"
                  min="0"
                  max="360"
                  value={localValues.rotation || 0}
                  onChange={(e) => handleValueChange('rotation', Number(e.target.value))}
                  className="flex-1"
                />
                <input
                  type="number"
                  min="0"
                  max="360"
                  value={localValues.rotation || 0}
                  onChange={(e) => handleValueChange('rotation', Number(e.target.value))}
                  className="w-16 px-2 py-1 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 text-sm"
                />
                <span className="text-sm text-gray-500 dark:text-gray-400">°</span>
              </div>
            </div>

            {/* Opacity */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Opacity
              </label>
              <div className="flex items-center space-x-2">
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.1"
                  value={localValues.opacity || 1}
                  onChange={(e) => handleValueChange('opacity', Number(e.target.value))}
                  className="flex-1"
                />
                <input
                  type="number"
                  min="0"
                  max="1"
                  step="0.1"
                  value={localValues.opacity || 1}
                  onChange={(e) => handleValueChange('opacity', Number(e.target.value))}
                  className="w-16 px-2 py-1 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 text-sm"
                />
              </div>
            </div>

            {/* Visibility and Lock */}
            <div className="space-y-2">
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={localValues.visible !== false}
                  onChange={(e) => handleValueChange('visible', e.target.checked)}
                  className="rounded"
                />
                <span className="text-sm text-gray-700 dark:text-gray-300">Visible</span>
              </label>
              
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={localValues.locked || false}
                  onChange={(e) => handleValueChange('locked', e.target.checked)}
                  className="rounded"
                />
                <span className="text-sm text-gray-700 dark:text-gray-300">Locked</span>
              </label>
            </div>
          </motion.div>
        )}

        {/* Style Tab */}
        {activeTab === 'style' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-4"
          >
            {/* Background Color */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Background Color
              </label>
              <input
                type="color"
                value={localValues.style?.backgroundColor || '#000000'}
                onChange={(e) => handleStyleChange('backgroundColor', e.target.value)}
                className="w-full h-10 border border-gray-300 dark:border-gray-600 rounded cursor-pointer"
              />
            </div>

            {/* Border */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Border
              </label>
              <div className="space-y-2">
                <input
                  type="color"
                  value={localValues.style?.borderColor || '#000000'}
                  onChange={(e) => handleStyleChange('borderColor', e.target.value)}
                  className="w-full h-8 border border-gray-300 dark:border-gray-600 rounded cursor-pointer"
                />
                <input
                  type="number"
                  placeholder="Border width"
                  value={parseInt(localValues.style?.borderWidth?.toString() || '0') || 0}
                  onChange={(e) => handleStyleChange('borderWidth', `${e.target.value}px`)}
                  className="w-full px-2 py-1 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 text-sm"
                />
              </div>
            </div>

            {/* Border Radius */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Border Radius
              </label>
              <input
                type="number"
                value={parseInt(localValues.style?.borderRadius?.toString() || '0') || 0}
                onChange={(e) => handleStyleChange('borderRadius', `${e.target.value}px`)}
                className="w-full px-2 py-1 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 text-sm"
              />
            </div>

            {/* Text Color (for text elements) */}
            {selectedElements.some(el => el.type === 'text') && (
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Text Color
                </label>
                <input
                  type="color"
                  value={localValues.style?.color || '#000000'}
                  onChange={(e) => handleStyleChange('color', e.target.value)}
                  className="w-full h-10 border border-gray-300 dark:border-gray-600 rounded cursor-pointer"
                />
              </div>
            )}
          </motion.div>
        )}

        {/* Advanced Tab */}
        {activeTab === 'advanced' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-4"
          >
            {/* Element ID */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Element ID
              </label>
              <input
                type="text"
                value={selectedElements[0]?.id || ''}
                readOnly
                className="w-full px-2 py-1 border border-gray-300 dark:border-gray-600 rounded bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 text-sm"
              />
            </div>

            {/* Element Type */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Type
              </label>
              <input
                type="text"
                value={selectedElements[0]?.type || ''}
                readOnly
                className="w-full px-2 py-1 border border-gray-300 dark:border-gray-600 rounded bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 text-sm"
              />
            </div>

            {/* Z-Index */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Z-Index
              </label>
              <input
                type="number"
                value={localValues.zIndex || 0}
                onChange={(e) => handleValueChange('zIndex', Number(e.target.value))}
                className="w-full px-2 py-1 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 text-sm"
              />
            </div>

            {/* Tags */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Tags
              </label>
              <input
                type="text"
                value={localValues.tags?.join(', ') || ''}
                onChange={(e) => handleTagsChange(e.target.value.split(',').map(tag => tag.trim()).filter(Boolean))}
                placeholder="Enter tags separated by commas"
                className="w-full px-2 py-1 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 text-sm"
              />
            </div>

            {/* Notes */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Notes
              </label>
              <textarea
                value={localValues.notes || ''}
                onChange={(e) => handleValueChange('notes', e.target.value)}
                rows={3}
                placeholder="Add notes about this element..."
                className="w-full px-2 py-1 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 text-sm resize-none"
              />
            </div>
          </motion.div>
        )}
      </div>
    </motion.div>
  )
}
