'use client'

import React, { useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { UnsplashSearchDialog } from '@/components/common/unsplash-search-dialog'
import { Search, Image as ImageIcon, Plus, Layout, Type, MousePointer } from 'lucide-react'
import { Button } from '@/components/ui/button'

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

interface ElementTemplate {
  id: string
  name: string
  type: string
  category: string
  icon: string
  defaultProps: Partial<CanvasElement>
  preview?: React.ReactNode
}

interface ElementLibraryProps {
  onAddElement: (type: string, position?: { x: number, y: number }) => void
  onAddTemplate: (template: ElementTemplate, position?: { x: number, y: number }) => void
}

export type { ElementTemplate }

const elementTemplates: ElementTemplate[] = [
  // Basic Shapes
  {
    id: 'rectangle',
    name: 'Rectangle',
    type: 'shape',
    category: 'Basic Shapes',
    icon: '▢',
    defaultProps: {
      width: 150,
      height: 100,
      style: { backgroundColor: '#3b82f6', borderRadius: '4px' }
    }
  },
  {
    id: 'circle',
    name: 'Circle',
    type: 'shape',
    category: 'Basic Shapes',
    icon: '○',
    defaultProps: {
      width: 100,
      height: 100,
      style: { backgroundColor: '#10b981', borderRadius: '50%' }
    }
  },
  {
    id: 'triangle',
    name: 'Triangle',
    type: 'shape',
    category: 'Basic Shapes',
    icon: '△',
    defaultProps: {
      width: 120,
      height: 120,
      style: { 
        backgroundColor: '#f59e0b',
        clipPath: 'polygon(50% 0%, 0% 100%, 100% 100%)'
      }
    }
  },
  
  // UI Components
  {
    id: 'button',
    name: 'Button',
    type: 'component',
    category: 'UI Components',
    icon: '🔘',
    defaultProps: {
      width: 120,
      height: 40,
      style: { 
        backgroundColor: '#3b82f6',
        borderRadius: '6px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: 'white',
        fontSize: '14px',
        fontWeight: '500'
      },
      content: 'Click Me'
    }
  },
  {
    id: 'input',
    name: 'Input Field',
    type: 'component',
    category: 'UI Components',
    icon: '📝',
    defaultProps: {
      width: 200,
      height: 40,
      style: {
        border: '1px solid #d1d5db',
        borderRadius: '4px',
        padding: '0 12px',
        backgroundColor: 'white',
        fontSize: '14px'
      },
      content: 'Enter text...'
    }
  },
  {
    id: 'card',
    name: 'Card',
    type: 'component',
    category: 'UI Components',
    icon: '🃏',
    defaultProps: {
      width: 250,
      height: 150,
      style: {
        backgroundColor: 'white',
        border: '1px solid #e5e7eb',
        borderRadius: '8px',
        padding: '16px',
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
      },
      content: (
        <div>
          <h3 style={{ margin: '0 0 8px 0', fontSize: '16px', fontWeight: '600' }}>Card Title</h3>
          <p style={{ margin: 0, fontSize: '14px', color: '#6b7280' }}>Card description text goes here.</p>
        </div>
      )
    }
  },
  
  // Text Elements
  {
    id: 'heading',
    name: 'Heading',
    type: 'text',
    category: 'Text',
    icon: 'H',
    defaultProps: {
      width: 200,
      height: 40,
      style: {
        fontSize: '24px',
        fontWeight: 'bold',
        color: '#111827'
      },
      content: 'Heading Text'
    }
  },
  {
    id: 'paragraph',
    name: 'Paragraph',
    type: 'text',
    category: 'Text',
    icon: 'P',
    defaultProps: {
      width: 300,
      height: 80,
      style: {
        fontSize: '14px',
        lineHeight: '1.5',
        color: '#374151'
      },
      content: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt.'
    }
  },
  {
    id: 'label',
    name: 'Label',
    type: 'text',
    category: 'Text',
    icon: 'L',
    defaultProps: {
      width: 100,
      height: 20,
      style: {
        fontSize: '12px',
        fontWeight: '500',
        color: '#6b7280'
      },
      content: 'Label Text'
    }
  },
  
  // Layout Components
  {
    id: 'frame',
    name: 'Frame',
    type: 'frame',
    category: 'Layout',
    icon: '⬜',
    defaultProps: {
      width: 400,
      height: 300,
      style: {
        border: '2px dashed #d1d5db',
        borderRadius: '8px',
        backgroundColor: 'rgba(59, 130, 246, 0.05)'
      }
    }
  },
  {
    id: 'container',
    name: 'Container',
    type: 'frame',
    category: 'Layout',
    icon: '📦',
    defaultProps: {
      width: 350,
      height: 200,
      style: {
        backgroundColor: '#f9fafb',
        border: '1px solid #e5e7eb',
        borderRadius: '6px'
      }
    }
  },
  
  // Media
  {
    id: 'image-placeholder',
    name: 'Image',
    type: 'image',
    category: 'Media',
    icon: '🖼️',
    defaultProps: {
      width: 200,
      height: 150,
      style: {
        backgroundColor: '#f3f4f6',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: '4px'
      },
      content: (
        <div style={{ textAlign: 'center', color: '#9ca3af' }}>
          <div style={{ fontSize: '24px', marginBottom: '4px' }}>🖼️</div>
          <div style={{ fontSize: '12px' }}>Image</div>
        </div>
      )
    }
  },
  {
    id: 'icon',
    name: 'Icon',
    type: 'component',
    category: 'Media',
    icon: '⭐',
    defaultProps: {
      width: 40,
      height: 40,
      style: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '20px'
      },
      content: '⭐'
    }
  }
]

const categories = Array.from(new Set(elementTemplates.map(template => template.category)))

export default function ElementLibrary({ onAddElement, onAddTemplate }: ElementLibraryProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All')
  const [searchQuery, setSearchQuery] = useState('')
  const [isDragging, setIsDragging] = useState<string | null>(null)
  const [showUnsplashDialog, setShowUnsplashDialog] = useState(false)

  const handleAddUnsplashImage = (image: { url: string; author: string }) => {
    onAddTemplate({
      id: `unsplash-${Date.now()}`,
      name: `Unsplash by ${image.author}`,
      type: 'image',
      category: 'Media',
      icon: '🖼️',
      defaultProps: {
        width: 400,
        height: 300,
        style: {
          backgroundImage: `url(${image.url})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          borderRadius: '8px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.15)'
        }
      }
    })
    setShowUnsplashDialog(false)
  }

  // Filter templates
  const filteredTemplates = elementTemplates.filter(template => {
    const matchesCategory = selectedCategory === 'All' || template.category === selectedCategory
    const matchesSearch = template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         template.type.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesCategory && matchesSearch
  })

  // Handle drag start
  const handleDragStart = useCallback((template: ElementTemplate) => {
    setIsDragging(template.id)
  }, [])

  // Handle drag end
  const handleDragEnd = useCallback(() => {
    setIsDragging(null)
  }, [])

  // Handle template click
  const handleTemplateClick = useCallback((template: ElementTemplate) => {
    onAddTemplate(template)
  }, [onAddTemplate])

  return (
    <motion.div
      initial={{ opacity: 0, x: 50 }}
      animate={{ opacity: 1, x: 0 }}
      className="bg-[var(--dark2)] rounded-lg shadow-lg border border-[var(--border)] p-4 w-80 max-h-screen overflow-y-auto"
    >
      <div className="space-y-4">
        {/* Header */}
        <div>
          <h2 className="text-lg font-semibold text-[var(--text)] mb-2">
            Element Library
          </h2>
          
          {/* Search */}
          <div className="relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search elements..."
              className="w-full px-3 py-2 pr-10 border border-[var(--border)] rounded-md bg-[var(--dark2)] text-[var(--text)] text-sm focus:ring-2 focus:ring-gold focus:border-transparent"
            />
            <div className="absolute right-2 top-2.5">
              <svg className="w-4 h-4 text-[var(--text-muted)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
          </div>
          
          {/* Unsplash Quick Search Button */}
          <Button 
            variant="outline" 
            size="sm" 
            className="w-full mt-2 bg-[var(--gold)]/10 border-[var(--gold)]/30 text-[var(--gold)] hover:bg-[var(--gold)]/20 flex items-center justify-center gap-2"
            onClick={() => setShowUnsplashDialog(true)}
          >
            <ImageIcon className="w-4 h-4" />
            <span className="text-[11px] font-bold uppercase tracking-wider">Search Unsplash</span>
          </Button>

          <UnsplashSearchDialog 
            isOpen={showUnsplashDialog}
            onClose={() => setShowUnsplashDialog(false)}
            onSelect={handleAddUnsplashImage}
          />
        </div>

        {/* Category Filter */}
        <div>
          <label className="block text-sm font-medium text-[var(--text-muted)] mb-2">
            Category
          </label>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full px-3 py-2 border border-[var(--border)] rounded-md bg-[var(--dark2)] text-[var(--text)] text-sm focus:ring-2 focus:ring-gold focus:border-transparent"
          >
            <option value="All">All Categories</option>
            {categories.map(category => (
              <option key={category} value={category}>{category}</option>
            ))}
          </select>
        </div>

        {/* Template Grid */}
        <div className="space-y-3">
          {filteredTemplates.map(template => (
            <motion.div
              key={template.id}
              draggable
              onDragStart={() => handleDragStart(template)}
              onDragEnd={handleDragEnd}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => handleTemplateClick(template)}
              className={`p-3 border rounded-lg cursor-pointer transition-all ${
                isDragging === template.id
                  ? 'border-gold bg-gold/10 scale-95 opacity-50'
                  : 'border-[var(--border)] hover:border-gold hover:bg-[var(--dark)] dark:hover:bg-gray-700'
              }`}
            >
              <div className="flex items-center space-x-3">
                {/* Icon */}
                <div className="flex-shrink-0 w-10 h-10 bg-[var(--dark2)] dark:bg-gray-700 rounded-md flex items-center justify-center text-lg">
                  {template.icon}
                </div>
                
                {/* Info */}
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-medium text-[var(--text)] truncate">
                    {template.name}
                  </h3>
                  <p className="text-xs text-[var(--text-muted)]">
                    {template.category}
                  </p>
                </div>
                
                {/* Size indicator */}
                <div className="text-xs text-[var(--text-muted)]">
                  {template.defaultProps.width}×{template.defaultProps.height}
                </div>
              </div>
              
              {/* Preview */}
              {template.preview && (
                <div className="mt-2 p-2 bg-[var(--dark)] dark:bg-gray-700 rounded text-xs">
                  {template.preview}
                </div>
              )}
            </motion.div>
          ))}
        </div>

        {/* Empty State */}
        {filteredTemplates.length === 0 && (
          <div className="text-center py-8">
            <div className="text-[var(--text-muted)] text-lg mb-2">🔍</div>
            <p className="text-[var(--text-muted)] text-sm">
              No elements found matching "{searchQuery}"
            </p>
          </div>
        )}

        {/* Instructions */}
        <div className="text-xs text-[var(--text-muted)] border-t border-[var(--border)] pt-3">
          <p className="mb-1">• Click to add element to canvas</p>
          <p className="mb-1">• Drag and drop to position</p>
          <p>• Elements will be added to active layer</p>
        </div>
      </div>
    </motion.div>
  )
}

