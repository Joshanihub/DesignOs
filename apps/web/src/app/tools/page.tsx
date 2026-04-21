'use client'

import { useState } from 'react'
import Link from 'next/link'
import { SkipLink } from '@/components/accessibility/skip-link'
import { Navigation } from '@/components/navigation'
import { Footer } from '@/components/layout/footer'
import { useScreenReader } from '@/hooks/use-accessibility'
import {
  Wrench,
  Palette,
  Code,
  Box,
  Layers,
  Move,
  Type,
  Square,
  Circle,
  Triangle,
  Download,
  Play,
  Settings,
  Zap,
  ArrowRight,
  Search,
  Filter,
  Star,
  Clock
} from 'lucide-react'

const designTools = [
  {
    id: 'canvas-editor',
    name: 'Canvas Editor',
    category: 'Design Tools',
    description: 'Advanced visual editor with drag-and-drop, layers, and real-time collaboration.',
    icon: Box,
    features: ['Drag & Drop', 'Layers Panel', 'Real-time Collaboration', 'Export Options'],
    rating: 4.9,
    usage: 'Advanced',
    link: '/dashboard'
  },
  {
    id: 'ai-generator',
    name: 'AI Generator',
    category: 'AI Tools',
    description: 'Generate designs, components, and complete layouts using AI technology.',
    icon: Zap,
    features: ['Text to Design', 'Component Generation', 'Style Transfer', 'Batch Generation'],
    rating: 4.8,
    usage: 'All Levels',
    link: '/ai-generator'
  },
  {
    id: 'color-palette',
    name: 'Color Palette Generator',
    category: 'Design Tools',
    description: 'Create beautiful color schemes with AI assistance and accessibility checks.',
    icon: Palette,
    features: ['AI Suggestions', 'Accessibility', 'Export Formats', 'Color Theory'],
    rating: 4.7,
    usage: 'Beginner',
    link: '/ai-generator'
  },
  {
    id: 'typography-tool',
    name: 'Typography Studio',
    category: 'Text Tools',
    description: 'Perfect your typography with advanced font pairing and text styling.',
    icon: Type,
    features: ['Font Pairing', 'Text Effects', 'Web Fonts', 'Responsive Typography'],
    rating: 4.6,
    usage: 'Intermediate',
    link: '/dashboard'
  },
  {
    id: 'shape-builder',
    name: 'Shape Builder',
    category: 'Design Tools',
    description: 'Create custom shapes and geometric patterns with precision tools.',
    icon: Square,
    features: ['Custom Shapes', 'Geometric Patterns', 'Boolean Operations', 'Path Editing'],
    rating: 4.5,
    usage: 'Intermediate',
    link: '/dashboard'
  },
  {
    id: 'animation-studio',
    name: 'Animation Studio',
    category: 'Animation',
    description: 'Bring your designs to life with powerful animation and timeline tools.',
    icon: Play,
    features: ['Timeline Editor', 'Keyframe Animation', 'Interactive Prototypes', 'Export GIF/Video'],
    rating: 4.8,
    usage: 'Advanced',
    link: '/animation-studio'
  },
  {
    id: 'component-library',
    name: 'Component Library',
    category: 'Development',
    description: 'Build and manage reusable components for your design system.',
    icon: Layers,
    features: ['Component Management', 'Version Control', 'Code Export', 'Documentation'],
    rating: 4.7,
    usage: 'All Levels',
    link: '/dashboard'
  },
  {
    id: 'export-tools',
    name: 'Export Suite',
    category: 'Productivity',
    description: 'Export your designs in multiple formats with advanced optimization.',
    icon: Download,
    features: ['Multiple Formats', 'Optimization', 'Batch Export', 'Code Generation'],
    rating: 4.6,
    usage: 'All Levels',
    link: '/dashboard'
  }
]

const categories = ['All', 'Design Tools', 'AI Tools', 'Text Tools', 'Animation', 'Development', 'Productivity']
const usageLevels = ['All Levels', 'Beginner', 'Intermediate', 'Advanced']

export default function ToolsPage() {
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [selectedUsage, setSelectedUsage] = useState('All Levels')
  const [searchQuery, setSearchQuery] = useState('')
  const { announce } = useScreenReader()

  const filteredTools = designTools.filter(tool => {
    const matchesCategory = selectedCategory === 'All' || tool.category === selectedCategory
    const matchesUsage = selectedUsage === 'All Levels' || tool.usage === selectedUsage
    const matchesSearch = tool.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         tool.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         tool.features.some(feature => feature.toLowerCase().includes(searchQuery.toLowerCase()))
    return matchesCategory && matchesUsage && matchesSearch
  })

  const handleToolLaunch = (toolId: string, toolName: string) => {
    announce(`Launching ${toolName} tool`)
  }

  return (
    <div className="pt-20 min-h-screen bg-[var(--dark)] text-[var(--text)]" data-page="tools">
      {/* Skip Navigation Link */}
      <SkipLink />
      <Navigation />
      {/* Hero Section */}
      <section className="pt-24 bg-gradient-to-br from-[var(--dark2)] to-[var(--mid)] border-b border-[var(--border)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center">
            <div className="flex justify-center mb-6">
              <div className="w-16 h-16 bg-[var(--gold)]/10 rounded-2xl flex items-center justify-center">
                <Wrench className="w-8 h-8 text-[var(--gold)]" />
              </div>
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-[var(--text)] mb-6">
              Design Tools
            </h1>
            <p className="text-xl text-[var(--text-muted)] max-w-3xl mx-auto mb-8">
              Professional design tools powered by AI. Create, edit, and export stunning designs with our comprehensive toolkit.
            </p>
            
            {/* Search Bar */}
            <div className="max-w-2xl mx-auto mb-8">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-[var(--text-muted)]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search tools..."
                  className="w-full pl-12 pr-4 py-3 bg-[var(--dark)] border border-[var(--border)] rounded-lg text-[var(--text)] placeholder-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--gold)] focus:border-transparent"
                  aria-label="Search design tools"
                />
              </div>
            </div>

            {/* Filters */}
            <div className="flex flex-wrap justify-center gap-4">
              <div className="flex flex-wrap gap-2">
                {categories.map((category) => (
                  <button
                    key={category}
                    onClick={() => setSelectedCategory(category)}
                    className={`px-4 py-2 rounded-lg transition-colors ${
                      selectedCategory === category
                        ? 'bg-[var(--gold)] text-[var(--dark)]'
                        : 'bg-[var(--mid)] text-[var(--text-muted)] hover:text-[var(--text)]'
                    }`}
                    aria-label={`Filter by ${category}`}
                  >
                    {category}
                  </button>
                ))}
              </div>
              
              <div className="flex flex-wrap gap-2">
                {usageLevels.map((level) => (
                  <button
                    key={level}
                    onClick={() => setSelectedUsage(level)}
                    className={`px-4 py-2 rounded-lg transition-colors ${
                      selectedUsage === level
                        ? 'bg-[var(--gold)]/20 text-[var(--gold)] border border-[var(--gold)]/30'
                        : 'bg-[var(--mid)] text-[var(--text-muted)] hover:text-[var(--text)] border border-[var(--border)]'
                    }`}
                    aria-label={`Filter by ${level}`}
                  >
                    {level}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Tools Grid */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex items-center justify-between">
            <h2 className="text-2xl font-bold text-[var(--text)]">
              {filteredTools.length} Tools Found
            </h2>
            <div className="flex items-center space-x-4 text-[var(--text-muted)]">
              <div className="flex items-center space-x-2">
                <Filter className="w-4 h-4" />
                <span>{selectedCategory}</span>
              </div>
              <div className="flex items-center space-x-2">
                <Clock className="w-4 h-4" />
                <span>{selectedUsage}</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredTools.map((tool) => {
              const Icon = tool.icon
              return (
                <div
                  key={tool.id}
                  className="bg-[var(--dark2)] border border-[var(--border)] rounded-xl p-6 hover:border-[var(--gold)]/50 transition-all group"
                >
                  {/* Tool Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-12 h-12 bg-[var(--gold)]/10 rounded-xl flex items-center justify-center group-hover:bg-[var(--gold)]/20 transition-colors">
                      <Icon className="w-6 h-6 text-[var(--gold)]" />
                    </div>
                    <div className="flex items-center space-x-2">
                      <Star className="w-4 h-4 text-yellow-400" />
                      <span className="text-sm text-[var(--text-muted)]">
                        {tool.rating}
                      </span>
                    </div>
                  </div>

                  {/* Tool Info */}
                  <div className="mb-2">
                    <span className="text-sm text-[var(--gold)] font-medium">
                      {tool.category}
                    </span>
                  </div>
                  
                  <h3 className="text-lg font-semibold text-[var(--text)] mb-2 group-hover:text-[var(--gold)] transition-colors">
                    {tool.name}
                  </h3>
                  
                  <p className="text-[var(--text-muted)] text-sm mb-4 line-clamp-2">
                    {tool.description}
                  </p>

                  {/* Features */}
                  <div className="mb-6">
                    <div className="flex flex-wrap gap-2">
                      {tool.features.slice(0, 3).map((feature) => (
                        <span
                          key={feature}
                          className="px-2 py-1 bg-[var(--mid)] text-[var(--text-muted)] text-xs rounded-md"
                        >
                          {feature}
                        </span>
                      ))}
                      {tool.features.length > 3 && (
                        <span className="px-2 py-1 bg-[var(--mid)] text-[var(--text-muted)] text-xs rounded-md">
                          +{tool.features.length - 3} more
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Usage Level */}
                  <div className="mb-4">
                    <span className={`inline-flex items-center px-2 py-1 rounded-md text-xs font-medium ${
                      tool.usage === 'Beginner' ? 'bg-green-500/10 text-green-400' :
                      tool.usage === 'Intermediate' ? 'bg-yellow-500/10 text-yellow-400' :
                      tool.usage === 'Advanced' ? 'bg-red-500/10 text-red-400' :
                      'bg-[var(--gold)]/10 text-[var(--gold)]'
                    }`}>
                      {tool.usage}
                    </span>
                  </div>

                  {/* Action Button */}
                  <Link
                    href={tool.link}
                    onClick={() => handleToolLaunch(tool.id, tool.name)}
                    className="w-full inline-flex items-center justify-center px-4 py-2 bg-[var(--gold)] hover:bg-[var(--gold-light)] text-[var(--dark)] font-medium rounded-lg transition-colors"
                  >
                    Launch Tool
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Link>
                </div>
              )
            })}
          </div>

          {/* Empty State */}
          {filteredTools.length === 0 && (
            <div className="text-center py-16">
              <div className="w-16 h-16 bg-[var(--gold)]/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Wrench className="w-8 h-8 text-[var(--gold)]" />
              </div>
              <h3 className="text-xl font-semibold text-[var(--text)] mb-2">
                No tools found
              </h3>
              <p className="text-[var(--text-muted)]">
                Try adjusting your search or filter criteria.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-gradient-to-br from-[var(--gold)]/10 to-[var(--gold)]/5 border-t border-[var(--border)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-[var(--text)] mb-4">
              Need Custom Tools?
            </h2>
            <p className="text-[var(--text-muted)] text-lg max-w-2xl mx-auto mb-8">
              Our AI can help you create custom design tools tailored to your specific workflow and needs.
            </p>
            <Link
              href="/ai-generator"
              className="inline-flex items-center px-8 py-3 bg-[var(--gold)] hover:bg-[var(--gold-light)] text-[var(--dark)] font-semibold rounded-lg transition-colors"
            >
              Build Custom Tool
              <ArrowRight className="w-5 h-5 ml-2" />
            </Link>
          </div>
        </div>
      </section>
      
      {/* Footer */}
      <Footer />
    </div>
  )
}

