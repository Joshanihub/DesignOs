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
  createdAt: number
  updatedAt: number
}

interface SearchFilter {
  query: string
  tags: string[]
  types: string[]
  dateRange?: { start: number, end: number }
  visibleOnly: boolean
  lockedOnly: boolean
}

interface CanvasSearchProps {
  elements: CanvasElement[]
  onFilter: (filteredElements: CanvasElement[]) => void
  onSelectElements: (elementIds: string[]) => void
}

export type { SearchFilter }

export default function CanvasSearch({ elements, onFilter, onSelectElements }: CanvasSearchProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedTags, setSelectedTags] = useState<string[]>([])
  const [selectedTypes, setSelectedTypes] = useState<string[]>([])
  const [showAdvanced, setShowAdvanced] = useState(false)
  const [searchResults, setSearchResults] = useState<CanvasElement[]>([])
  const [isSearching, setIsSearching] = useState(false)
  
  const allTags = Array.from(new Set(elements.flatMap(el => el.tags || [])))
  const allTypes = Array.from(new Set(elements.map(el => el.type)))

  // Perform search
  const performSearch = useCallback(() => {
    setIsSearching(true)
    
    const filter: SearchFilter = {
      query: searchQuery.toLowerCase(),
      tags: selectedTags,
      types: selectedTypes,
      visibleOnly: false,
      lockedOnly: false
    }

    const filtered = elements.filter(element => {
      // Text search
      if (filter.query) {
        const searchableText = [
          element.id,
          element.type,
          element.content?.toString() || '',
          element.notes || '',
          ...(element.tags || [])
        ].join(' ').toLowerCase()
        
        if (!searchableText.includes(filter.query)) {
          return false
        }
      }

      // Tag filter
      if (filter.tags.length > 0) {
        const elementTags = element.tags || []
        if (!filter.tags.some(tag => elementTags.includes(tag))) {
          return false
        }
      }

      // Type filter
      if (filter.types.length > 0) {
        if (!filter.types.includes(element.type)) {
          return false
        }
      }

      return true
    })

    setSearchResults(filtered)
    onFilter(filtered)
    setIsSearching(false)
  }, [elements, searchQuery, selectedTags, selectedTypes, onFilter])

  // Auto-search on query change
  useEffect(() => {
    const timeoutId = setTimeout(performSearch, 300)
    return () => clearTimeout(timeoutId)
  }, [performSearch])

  // Select all search results
  const selectAllResults = useCallback(() => {
    onSelectElements(searchResults.map(el => el.id))
  }, [searchResults, onSelectElements])

  // Clear search
  const clearSearch = useCallback(() => {
    setSearchQuery('')
    setSelectedTags([])
    setSelectedTypes([])
    setSearchResults(elements)
    onFilter(elements)
  }, [elements, onFilter])

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-600 p-4"
    >
      <div className="space-y-4">
        {/* Search Input */}
        <div className="relative">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search elements by name, type, or tags..."
            className="w-full px-4 py-2 pr-10 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-gold focus:border-transparent"
          />
          <div className="absolute right-2 top-2.5">
            {isSearching ? (
              <div className="animate-spin w-4 h-4 border-2 border-gold border-t-transparent rounded-full"></div>
            ) : (
              <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            )}
          </div>
        </div>

        {/* Advanced Search Toggle */}
        <button
          onClick={() => setShowAdvanced(!showAdvanced)}
          className="text-sm text-gold hover:text-gold/80 transition-colors"
        >
          {showAdvanced ? 'Hide' : 'Show'} Advanced Search
        </button>

        {/* Advanced Filters */}
        {showAdvanced && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="space-y-4 border-t border-gray-200 dark:border-gray-600 pt-4"
          >
            {/* Type Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Element Types
              </label>
              <div className="flex flex-wrap gap-2">
                {allTypes.map(type => (
                  <button
                    key={type}
                    onClick={() => {
                      setSelectedTypes(prev => 
                        prev.includes(type) 
                          ? prev.filter(t => t !== type)
                          : [...prev, type]
                      )
                    }}
                    className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                      selectedTypes.includes(type)
                        ? 'bg-gold text-white'
                        : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>

            {/* Tag Filter */}
            {allTags.length > 0 && (
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Tags
                </label>
                <div className="flex flex-wrap gap-2">
                  {allTags.map(tag => (
                    <button
                      key={tag}
                      onClick={() => {
                        setSelectedTags(prev => 
                          prev.includes(tag) 
                            ? prev.filter(t => t !== tag)
                            : [...prev, tag]
                        )
                      }}
                      className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                        selectedTags.includes(tag)
                          ? 'bg-gold text-white'
                          : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                      }`}
                    >
                      #{tag}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        )}

        {/* Search Results Summary */}
        <div className="flex items-center justify-between text-sm text-gray-600 dark:text-gray-400">
          <span>
            {searchResults.length} of {elements.length} elements found
          </span>
          <div className="space-x-2">
            {searchResults.length > 0 && (
              <button
                onClick={selectAllResults}
                className="text-gold hover:text-gold/80 transition-colors"
              >
                Select All
              </button>
            )}
            <button
              onClick={clearSearch}
              className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 transition-colors"
            >
              Clear
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  )
}
