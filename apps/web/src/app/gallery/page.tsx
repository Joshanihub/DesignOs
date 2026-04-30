'use client'

import { useState } from 'react'
import Link from 'next/link'
import { SkipLink } from '@/components/accessibility/skip-link'
import { Navigation } from '@/components/navigation'
import { Footer } from '@/components/layout/footer'
import { useScreenReader } from '@/hooks/use-accessibility'
import {
  Heart,
  Eye,
  Download,
  Filter,
  Search,
  Grid,
  List,
  Star,
  TrendingUp,
  Clock,
  User,
  ArrowRight,
  ExternalLink,
  Share2,
  Bookmark,
  Upload
} from 'lucide-react'

const galleryItems = [
  {
    id: 'modern-saas-landing',
    title: 'Modern SaaS Landing',
    designer: 'Alex Chen',
    category: 'Landing Pages',
    description: 'Clean and professional SaaS landing page with hero section, features grid, and pricing tables.',
    image: '/api/placeholder/600/400',
    tags: ['SaaS', 'Modern', 'Professional'],
    likes: 342,
    views: 1250,
    featured: true,
    trending: true,
    createdat: '2024-01-15'
  },
  {
    id: 'creative-portfolio',
    title: 'Creative Portfolio',
    designer: 'Sarah Johnson',
    category: 'Portfolios',
    description: 'Stunning portfolio design with smooth animations, project galleries, and contact sections.',
    image: '/api/placeholder/600/400',
    tags: ['Portfolio', 'Creative', 'Animation'],
    likes: 289,
    views: 987,
    featured: true,
    trending: false,
    createdat: '2024-01-12'
  },
  {
    id: 'ecommerce-fashion',
    title: 'Fashion E-commerce',
    designer: 'Mike Wilson',
    category: 'E-commerce',
    description: 'Elegant fashion store with product showcases, shopping cart, and checkout flow.',
    image: '/api/placeholder/600/400',
    tags: ['E-commerce', 'Fashion', 'Retail'],
    likes: 198,
    views: 756,
    featured: false,
    trending: true,
    createdat: '2024-01-10'
  },
  {
    id: 'dashboard-analytics',
    title: 'Analytics Dashboard',
    designer: 'Emma Davis',
    category: 'Dashboards',
    description: 'Comprehensive analytics dashboard with charts, metrics, and data visualization components.',
    image: '/api/placeholder/600/400',
    tags: ['Dashboard', 'Analytics', 'Data'],
    likes: 267,
    views: 1102,
    featured: true,
    trending: true,
    createdat: '2024-01-08'
  },
  {
    id: 'mobile-app-ui',
    title: 'Mobile App UI Kit',
    designer: 'David Kim',
    category: 'Mobile Apps',
    description: 'Complete mobile app UI kit with screens, components, and interactive elements.',
    image: '/api/placeholder/600/400',
    tags: ['Mobile', 'UI Kit', 'App'],
    likes: 156,
    views: 623,
    featured: false,
    trending: false,
    createdat: '2024-01-05'
  },
  {
    id: 'blog-magazine',
    title: 'Blog Magazine Layout',
    designer: 'Lisa Anderson',
    category: 'Content',
    description: 'Modern blog and magazine layout with article cards, sidebar widgets, and newsletter.',
    image: '/api/placeholder/600/400',
    tags: ['Blog', 'Magazine', 'Content'],
    likes: 134,
    views: 512,
    featured: false,
    trending: false,
    createdat: '2024-01-03'
  },
  {
    id: 'restaurant-website',
    title: 'Restaurant Website',
    designer: 'Tom Martinez',
    category: 'Hospitality',
    description: 'Beautiful restaurant website with menu, reservations, and gallery sections.',
    image: '/api/placeholder/600/400',
    tags: ['Restaurant', 'Hospitality', 'Food'],
    likes: 178,
    views: 689,
    featured: false,
    trending: true,
    createdat: '2024-01-01'
  },
  {
    id: 'fitness-app',
    title: 'Fitness App Design',
    designer: 'Rachel Green',
    category: 'Health & Fitness',
    description: 'Modern fitness app with workout tracking, progress charts, and social features.',
    image: '/api/placeholder/600/400',
    tags: ['Fitness', 'Health', 'App'],
    likes: 223,
    views: 891,
    featured: true,
    trending: false,
    createdat: '2023-12-28'
  }
]

const categories = ['All', 'Landing Pages', 'Portfolios', 'E-commerce', 'Dashboards', 'Mobile Apps', 'Content', 'Hospitality', 'Health & Fitness']
const sortOptions = ['Featured', 'Trending', 'Most Liked', 'Most Viewed', 'Recent']

export default function GalleryPage() {
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [sortBy, setSortBy] = useState('Featured')
  const [searchQuery, setSearchQuery] = useState('')
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const { announce } = useScreenReader()

  const filteredItems = galleryItems.filter(item => {
    const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory
    const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         item.designer.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         item.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
    return matchesCategory && matchesSearch
  }).sort((a, b) => {
    switch (sortBy) {
      case 'Featured':
        return (b.featured ? 1 : 0) - (a.featured ? 1 : 0)
      case 'Trending':
        return (b.trending ? 1 : 0) - (a.trending ? 1 : 0)
      case 'Most Liked':
        return b.likes - a.likes
      case 'Most Viewed':
        return b.views - a.views
      case 'Recent':
        return new Date(b.createdat).getTime() - new Date(a.createdat).getTime()
      default:
        return 0
    }
  })

  const handleItemLike = (itemId: string, itemTitle: string) => {
    announce(`Liked ${itemTitle}`)
  }

  const handleItemView = (itemId: string, itemTitle: string) => {
    announce(`Viewing ${itemTitle}`)
  }

  const handleItemShare = (itemId: string, itemTitle: string) => {
    announce(`Sharing ${itemTitle}`)
  }

  const handleItemBookmark = (itemId: string, itemTitle: string) => {
    announce(`Bookmarked ${itemTitle}`)
  }

  return (
    <div className="min-h-screen bg-[var(--dark)] text-[var(--text)]" data-page="gallery">
      {/* Skip Navigation Link */}
      <SkipLink />
      <Navigation />
      {/* Hero Section */}
      <section className="pt-24 bg-gradient-to-br from-[var(--dark2)] to-[var(--mid)] border-b border-[var(--border)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center">
            <div className="flex justify-center mb-6">
              <div className="w-16 h-16 bg-[var(--gold)]/10 rounded-2xl flex items-center justify-center">
                <Heart className="w-8 h-8 text-[var(--gold)]" />
              </div>
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-[var(--text)] mb-6">
              Design Gallery
            </h1>
            <p className="text-xl text-[var(--text-muted)] max-w-3xl mx-auto mb-8">
              Explore amazing designs created by our community. Get inspired and share your own creations.
            </p>
            
            {/* Search Bar */}
            <div className="max-w-2xl mx-auto mb-8">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-[var(--text-muted)]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search designs..."
                  className="w-full pl-12 pr-4 py-3 bg-[var(--dark)] border border-[var(--border)] rounded-lg text-[var(--text)] placeholder-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--gold)] focus:border-transparent"
                  aria-label="Search design gallery"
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
            </div>
          </div>
        </div>
      </section>

      {/* Controls Bar */}
      <section className="bg-[var(--dark2)] border-b border-[var(--border)] sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
            <div className="flex items-center space-x-4">
              <span className="text-[var(--text-muted)]">
                {filteredItems.length} designs found
              </span>
              <div className="flex items-center space-x-2">
                <Filter className="w-4 h-4 text-[var(--text-muted)]" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="bg-[var(--dark)] border border-[var(--border)] rounded-lg px-3 py-1 text-[var(--text)] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--gold)]"
                  aria-label="Sort by"
                >
                  {sortOptions.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded-lg transition-colors ${
                  viewMode === 'grid'
                    ? 'bg-[var(--gold)] text-[var(--dark)]'
                    : 'bg-[var(--mid)] text-[var(--text-muted)] hover:text-[var(--text)]'
                }`}
                aria-label="Grid view"
              >
                <Grid className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 rounded-lg transition-colors ${
                  viewMode === 'list'
                    ? 'bg-[var(--gold)] text-[var(--dark)]'
                    : 'bg-[var(--mid)] text-[var(--text-muted)] hover:text-[var(--text)]'
                }`}
                aria-label="List view"
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Gallery Grid/List */}
      <section className="py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {viewMode === 'grid' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredItems.map((item) => (
                <div
                  key={item.id}
                  className="bg-[var(--dark2)] border border-[var(--border)] rounded-xl overflow-hidden hover:border-[var(--gold)]/50 transition-all group"
                >
                  {/* Image */}
                  <div className="relative aspect-[3/2] bg-[var(--mid)] overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-br from-[var(--gold)]/10 to-[var(--gold)]/5" />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-16 h-16 bg-[var(--gold)]/20 rounded-xl flex items-center justify-center">
                        <Eye className="w-8 h-8 text-[var(--gold)]" />
                      </div>
                    </div>
                    
                    {/* Badges */}
                    <div className="absolute top-2 left-2 flex gap-2">
                      {item.featured && (
                        <span className="px-2 py-1 bg-[var(--gold)] text-[var(--dark)] text-xs font-medium rounded-md">
                          Featured
                        </span>
                      )}
                       {item.trending && (
                         <span className="px-2 py-1 bg-emerald-950/40 text-emerald-400 text-xs font-medium rounded-md flex items-center border border-emerald-500/20 backdrop-blur-sm">
                           <TrendingUp className="w-3 h-3 mr-1" />
                           Trending
                         </span>
                       )}
                    </div>

                    {/* Hover Actions */}
                    <div className="absolute inset-0 bg-[var(--dark)]/80 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center space-x-2">
                      <button
                        onClick={() => handleItemView(item.id, item.title)}
                        className="p-2 bg-[var(--gold)]/20 hover:bg-[var(--gold)]/30 rounded-lg transition-colors"
                        aria-label={`View ${item.title}`}
                      >
                        <Eye className="w-4 h-4 text-[var(--gold)]" />
                      </button>
                      <button
                        onClick={() => handleItemLike(item.id, item.title)}
                        className="p-2 bg-[var(--gold)]/20 hover:bg-[var(--gold)]/30 rounded-lg transition-colors"
                        aria-label={`Like ${item.title}`}
                      >
                        <Heart className="w-4 h-4 text-[var(--gold)]" />
                      </button>
                      <button
                        onClick={() => handleItemShare(item.id, item.title)}
                        className="p-2 bg-[var(--gold)]/20 hover:bg-[var(--gold)]/30 rounded-lg transition-colors"
                        aria-label={`Share ${item.title}`}
                      >
                        <Share2 className="w-4 h-4 text-[var(--gold)]" />
                      </button>
                      <button
                        onClick={() => handleItemBookmark(item.id, item.title)}
                        className="p-2 bg-[var(--gold)]/20 hover:bg-[var(--gold)]/30 rounded-lg transition-colors"
                        aria-label={`Bookmark ${item.title}`}
                      >
                        <Bookmark className="w-4 h-4 text-[var(--gold)]" />
                      </button>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-[var(--gold)] font-medium">
                        {item.category}
                      </span>
                      <div className="flex items-center space-x-2 text-[var(--text-muted)] text-xs">
                        <div className="flex items-center space-x-1">
                          <Heart className="w-3 h-3" />
                          <span>{item.likes}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Eye className="w-3 h-3" />
                          <span>{item.views}</span>
                        </div>
                      </div>
                    </div>
                    
                    <h3 className="font-semibold text-[var(--text)] mb-1 group-hover:text-[var(--gold)] transition-colors line-clamp-1">
                      {item.title}
                    </h3>
                    
                    <div className="flex items-center space-x-2 text-[var(--text-muted)] text-xs mb-2">
                      <User className="w-3 h-3" />
                      <span>{item.designer}</span>
                    </div>
                    
                    <p className="text-[var(--text-muted)] text-sm line-clamp-2 mb-3">
                      {item.description}
                    </p>
                    
                    <div className="flex flex-wrap gap-1 mb-3">
                      {item.tags.slice(0, 2).map((tag) => (
                        <span
                          key={tag}
                          className="px-2 py-1 bg-[var(--mid)] text-[var(--text-muted)] text-xs rounded-md"
                        >
                          {tag}
                        </span>
                      ))}
                      {item.tags.length > 2 && (
                        <span className="px-2 py-1 bg-[var(--mid)] text-[var(--text-muted)] text-xs rounded-md">
                          +{item.tags.length - 2}
                        </span>
                      )}
                    </div>
                    
                    <Link
                      href={`/p/${item.id}`}
                      className="inline-flex items-center text-[var(--gold)] hover:text-[var(--gold-light)] transition-colors text-sm font-medium"
                    >
                      View Design
                      <ArrowRight className="w-3 h-3 ml-1" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {filteredItems.map((item) => (
                <div
                  key={item.id}
                  className="bg-[var(--dark2)] border border-[var(--border)] rounded-xl p-6 hover:border-[var(--gold)]/50 transition-all"
                >
                  <div className="flex flex-col lg:flex-row gap-6">
                    {/* Image */}
                    <div className="lg:w-48 aspect-[3/2] bg-[var(--mid)] rounded-lg overflow-hidden flex-shrink-0">
                      <div className="w-full h-full bg-gradient-to-br from-[var(--gold)]/10 to-[var(--gold)]/5 flex items-center justify-center">
                        <Eye className="w-8 h-8 text-[var(--gold)]" />
                      </div>
                    </div>

                    {/* Content */}
                    <div className="flex-1">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-2">
                        <div className="flex items-center space-x-4 mb-2 sm:mb-0">
                          <span className="text-sm text-[var(--gold)] font-medium">
                            {item.category}
                          </span>
                          <div className="flex items-center space-x-2">
                            {item.featured && (
                              <span className="px-2 py-1 bg-[var(--gold)] text-[var(--dark)] text-xs font-medium rounded-md">
                                Featured
                              </span>
                            )}
                             {item.trending && (
                               <span className="px-2 py-1 bg-emerald-950/40 text-emerald-400 text-xs font-medium rounded-md flex items-center border border-emerald-500/20">
                                 <TrendingUp className="w-3 h-3 mr-1" />
                                 Trending
                               </span>
                             )}
                          </div>
                        </div>
                        
                        <div className="flex items-center space-x-4 text-[var(--text-muted)] text-sm">
                          <div className="flex items-center space-x-1">
                            <Heart className="w-4 h-4" />
                            <span>{item.likes}</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <Eye className="w-4 h-4" />
                            <span>{item.views}</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <Clock className="w-4 h-4" />
                            <span>{item.createdat}</span>
                          </div>
                        </div>
                      </div>
                      
                      <h3 className="text-xl font-semibold text-[var(--text)] mb-2 hover:text-[var(--gold)] transition-colors">
                        {item.title}
                      </h3>
                      
                      <div className="flex items-center space-x-2 text-[var(--text-muted)] text-sm mb-3">
                        <User className="w-4 h-4" />
                        <span>by {item.designer}</span>
                      </div>
                      
                      <p className="text-[var(--text-muted)] mb-4">
                        {item.description}
                      </p>
                      
                      <div className="flex flex-wrap gap-2 mb-4">
                        {item.tags.map((tag) => (
                          <span
                            key={tag}
                            className="px-3 py-1 bg-[var(--mid)] text-[var(--text-muted)] text-sm rounded-md"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                      
                      <div className="flex flex-wrap gap-3">
                        <Link
                          href={`/p/${item.id}`}
                          className="inline-flex items-center px-4 py-2 bg-[var(--gold)] hover:bg-[var(--gold-light)] text-[var(--dark)] font-medium rounded-lg transition-colors"
                        >
                          View Design
                          <ArrowRight className="w-4 h-4 ml-2" />
                        </Link>
                        <button
                          onClick={() => handleItemLike(item.id, item.title)}
                          className="inline-flex items-center px-4 py-2 bg-[var(--mid)] hover:bg-[var(--mid)]/80 text-[var(--text)] rounded-lg transition-colors"
                        >
                          <Heart className="w-4 h-4 mr-2" />
                          Like
                        </button>
                        <button
                          onClick={() => handleItemShare(item.id, item.title)}
                          className="inline-flex items-center px-4 py-2 bg-[var(--mid)] hover:bg-[var(--mid)]/80 text-[var(--text)] rounded-lg transition-colors"
                        >
                          <Share2 className="w-4 h-4 mr-2" />
                          Share
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Empty State */}
          {filteredItems.length === 0 && (
            <div className="text-center py-16">
              <div className="w-16 h-16 bg-[var(--gold)]/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Heart className="w-8 h-8 text-[var(--gold)]" />
              </div>
              <h3 className="text-xl font-semibold text-[var(--text)] mb-2">
                No designs found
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
              Share Your Designs
            </h2>
            <p className="text-[var(--text-muted)] text-lg max-w-2xl mx-auto mb-8">
              Create amazing designs with our AI tools and share them with the community. Get feedback, inspire others, and build your portfolio.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/ai-generator"
                className="inline-flex items-center px-8 py-3 bg-[var(--gold)] hover:bg-[var(--gold-light)] text-[var(--dark)] font-semibold rounded-lg transition-colors"
              >
                Create Design
                <ArrowRight className="w-5 h-5 ml-2" />
              </Link>
              <Link
                href="/dashboard"
                className="inline-flex items-center px-8 py-3 bg-[var(--mid)] hover:bg-[var(--mid)]/80 text-[var(--text)] font-semibold rounded-lg transition-colors"
              >
                Upload Your Work
                <Upload className="w-5 h-5 ml-2" />
              </Link>
            </div>
          </div>
        </div>
      </section>
      
      {/* Footer */}
      <Footer />
    </div>
  )
}

