'use client'

import { useState } from 'react'
import Link from 'next/link'
import { SkipLink } from '@/components/accessibility/skip-link'
import { Navigation } from '@/components/navigation'
import { Footer } from '@/components/layout/footer'
import { useScreenReader } from '@/hooks/use-accessibility'
import {
  Palette,
  Code,
  Smartphone,
  Monitor,
  Tablet,
  ArrowRight,
  Search,
  Filter,
  Heart,
  Download,
  Eye
} from 'lucide-react'

const designTemplates = [
  {
    id: 'modern-landing',
    name: 'Modern Landing Page',
    category: 'Landing Pages',
    description: 'Clean and professional landing page template with hero section, features, and pricing.',
    preview: '/api/placeholder/400/300',
    tags: ['SaaS', 'Startup', 'Marketing'],
    uses: 1234,
    rating: 4.8
  },
  {
    id: 'portfolio-creative',
    name: 'Creative Portfolio',
    category: 'Portfolios',
    description: 'Stunning portfolio template perfect for designers, photographers, and artists.',
    preview: '/api/placeholder/400/300',
    tags: ['Portfolio', 'Creative', 'Personal'],
    uses: 892,
    rating: 4.9
  },
  {
    id: 'ecommerce-store',
    name: 'E-commerce Store',
    category: 'E-commerce',
    description: 'Complete online store template with product pages, cart, and checkout.',
    preview: '/api/placeholder/400/300',
    tags: ['Shop', 'Retail', 'Products'],
    uses: 2341,
    rating: 4.7
  },
  {
    id: 'dashboard-analytics',
    name: 'Analytics Dashboard',
    category: 'Dashboards',
    description: 'Comprehensive dashboard with charts, metrics, and data visualization.',
    preview: '/api/placeholder/400/300',
    tags: ['Analytics', 'Data', 'Business'],
    uses: 1567,
    rating: 4.6
  },
  {
    id: 'mobile-app-landing',
    name: 'Mobile App Landing',
    category: 'App Pages',
    description: 'Eye-catching landing page for mobile apps with download buttons and features.',
    preview: '/api/placeholder/400/300',
    tags: ['Mobile', 'App', 'Download'],
    uses: 789,
    rating: 4.8
  },
  {
    id: 'blog-magazine',
    name: 'Blog Magazine',
    category: 'Content',
    description: 'Modern blog template with article layouts, categories, and newsletter signup.',
    preview: '/api/placeholder/400/300',
    tags: ['Blog', 'Content', 'Magazine'],
    uses: 623,
    rating: 4.5
  }
]

const categories = ['All', 'Landing Pages', 'Portfolios', 'E-commerce', 'Dashboards', 'App Pages', 'Content']

export default function TemplatesPage() {
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [searchQuery, setSearchQuery] = useState('')
  const { announce } = useScreenReader()

  const filteredTemplates = designTemplates.filter(template => {
    const matchesCategory = selectedCategory === 'All' || template.category === selectedCategory
    const matchesSearch = template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         template.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         template.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
    return matchesCategory && matchesSearch
  })

  const handleTemplatePreview = (templateId: string) => {
    announce(`Previewing ${templateId} template`)
  }

  const handleTemplateUse = (templateId: string) => {
    announce(`Using ${templateId} template`)
  }

  return (
    <div className="pt-20 min-h-screen bg-[var(--dark)] text-[var(--text)]" data-page="templates">
      {/* Skip Navigation Link */}
      <SkipLink />
      <Navigation />
      {/* Hero Section */}
      <section className="pt-24 bg-gradient-to-br from-[var(--dark2)] to-[var(--mid)] border-b border-[var(--border)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center">
            <div className="flex justify-center mb-6">
              <div className="w-16 h-16 bg-[var(--gold)]/10 rounded-2xl flex items-center justify-center">
                <Palette className="w-8 h-8 text-[var(--gold)]" />
              </div>
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-[var(--text)] mb-6">
              Design Templates
            </h1>
            <p className="text-xl text-[var(--text-muted)] max-w-3xl mx-auto mb-8">
              Choose from our collection of professionally designed templates. Each template is fully customizable and ready to use.
            </p>
            
            {/* Search Bar */}
            <div className="max-w-2xl mx-auto mb-8">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-[var(--text-muted)]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search templates..."
                  className="w-full pl-12 pr-4 py-3 bg-[var(--dark)] border border-[var(--border)] rounded-lg text-[var(--text)] placeholder-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--gold)] focus:border-transparent"
                  aria-label="Search templates"
                />
              </div>
            </div>

            {/* Category Filter */}
            <div className="flex flex-wrap justify-center gap-2">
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
          </div>
        </div>
      </section>

      {/* Templates Grid */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex items-center justify-between">
            <h2 className="text-2xl font-bold text-[var(--text)]">
              {filteredTemplates.length} Templates Found
            </h2>
            <div className="flex items-center space-x-2 text-[var(--text-muted)]">
              <Filter className="w-4 h-4" />
              <span>Filtered by: {selectedCategory}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredTemplates.map((template) => (
              <div
                key={template.id}
                className="bg-[var(--dark2)] border border-[var(--border)] rounded-xl overflow-hidden hover:border-[var(--gold)]/50 transition-all group"
              >
                {/* Preview Image */}
                <div className="relative aspect-video bg-[var(--mid)] overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-br from-[var(--gold)]/10 to-[var(--gold)]/5" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Monitor className="w-16 h-16 text-[var(--gold)]/20" />
                  </div>
                  
                  {/* Hover Actions */}
                  <div className="absolute inset-0 bg-[var(--dark)]/80 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center space-x-4">
                    <button
                      onClick={() => handleTemplatePreview(template.id)}
                      className="p-3 bg-[var(--gold)]/20 hover:bg-[var(--gold)]/30 rounded-lg transition-colors"
                      aria-label={`Preview ${template.name}`}
                    >
                      <Eye className="w-5 h-5 text-[var(--gold)]" />
                    </button>
                    <button
                      onClick={() => handleTemplateUse(template.id)}
                      className="p-3 bg-[var(--gold)] hover:bg-[var(--gold-light)] text-[var(--dark)] rounded-lg transition-colors"
                      aria-label={`Use ${template.name} template`}
                    >
                      <Download className="w-5 h-5" />
                    </button>
                  </div>
                </div>

                {/* Template Info */}
                <div className="p-6">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-[var(--gold)] font-medium">
                      {template.category}
                    </span>
                    <div className="flex items-center space-x-1">
                      <Heart className="w-4 h-4 text-[var(--text-muted)]" />
                      <span className="text-sm text-[var(--text-muted)]">
                        {template.uses}
                      </span>
                    </div>
                  </div>
                  
                  <h3 className="text-lg font-semibold text-[var(--text)] mb-2 group-hover:text-[var(--gold)] transition-colors">
                    {template.name}
                  </h3>
                  
                  <p className="text-[var(--text-muted)] text-sm mb-4 line-clamp-2">
                    {template.description}
                  </p>
                  
                  <div className="flex flex-wrap gap-2 mb-4">
                    {template.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2 py-1 bg-[var(--mid)] text-[var(--text-muted)] text-xs rounded-md"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-1">
                      <span className="text-yellow-400">{'\u2605'}</span>
                      <span className="text-sm text-[var(--text-muted)]">
                        {template.rating}
                      </span>
                    </div>
                    
                    <Link
                      href={`/ai-generator?template=${template.id}`}
                      className="inline-flex items-center text-[var(--gold)] hover:text-[var(--gold-light)] transition-colors text-sm font-medium"
                    >
                      Use Template
                      <ArrowRight className="w-4 h-4 ml-1" />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Empty State */}
          {filteredTemplates.length === 0 && (
            <div className="text-center py-16">
              <div className="w-16 h-16 bg-[var(--gold)]/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Palette className="w-8 h-8 text-[var(--gold)]" />
              </div>
              <h3 className="text-xl font-semibold text-[var(--text)] mb-2">
                No templates found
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
              Need a Custom Template?
            </h2>
            <p className="text-[var(--text-muted)] text-lg max-w-2xl mx-auto mb-8">
              Use our AI Generator to create unique designs tailored to your specific needs and brand.
            </p>
            <Link
              href="/ai-generator"
              className="inline-flex items-center px-8 py-3 bg-[var(--gold)] hover:bg-[var(--gold-light)] text-[var(--dark)] font-semibold rounded-lg transition-colors"
            >
              Generate Custom Design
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

