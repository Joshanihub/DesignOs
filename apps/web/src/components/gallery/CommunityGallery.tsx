"use client"

import { useState, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { 
  Search, 
  Filter, 
  Grid3X3, 
  List, 
  Heart,
  MessageSquare,
  Eye,
  Share2,
  Bookmark,
  TrendingUp,
  Star,
  Calendar,
  User,
  Tag,
  Palette,
  Monitor,
  Code,
  Settings,
  MoreHorizontal,
  Send
} from 'lucide-react'
import { useCommunityGallery, GalleryDesign, GalleryFilters } from '@/lib/community-gallery'
import { useScreenReader } from '@/hooks/use-accessibility'

interface CommunityGalleryProps {
  onDesignSelect?: (design: GalleryDesign) => void
  className?: string
}

export function CommunityGallery({ 
  onDesignSelect,
  className = ""
}: CommunityGalleryProps) {
  const { announce } = useScreenReader()
  const [viewMode, setViewMode] = useState<'grid' | 'masonry'>('masonry')
  const [selectedDesign, setSelectedDesign] = useState<GalleryDesign | null>(null)
  const [showFilters, setShowFilters] = useState(false)
  const [showComments, setShowComments] = useState(false)
  const [newComment, setNewComment] = useState('')
  const [sortBy, setSortBy] = useState<GalleryFilters['sortBy']>('trending')

  const {
    designs,
    selectedDesign: gallerySelected,
    setSelectedDesign: setGallerySelected,
    searchQuery,
    setSearchQuery,
    filters,
    setFilters,
    getDesign,
    likeDesign,
    addComment,
    getStatistics,
    getCategories,
    getTags
  } = useCommunityGallery()

  const stats = getStatistics()

  const categories = getCategories()
  const tags = getTags()

  const handleDesignSelect = useCallback((design: GalleryDesign) => {
    setSelectedDesign(design)
    setGallerySelected(design)
    announce(`Selected design: ${design.title}`)
    if (onDesignSelect) {
      onDesignSelect(design)
    }
  }, [setSelectedDesign, setGallerySelected, announce, onDesignSelect])

  const handleLike = useCallback((designId: string) => {
    const success = likeDesign(designId, 'user-1') // In real app, use actual user ID
    if (success) {
      announce('Design liked')
    }
  }, [likeDesign, announce])

  const handleComment = useCallback(() => {
    if (!newComment.trim() || !selectedDesign) return

    const comment = addComment(selectedDesign.id, {
      id: 'user-1',
      name: 'Current User',
      username: 'currentuser',
      avatar: '/avatars/default.jpg',
      verified: false,
      followers: 0,
      following: 0,
      designs: 0,
      joined: new Date().toISOString()
    }, newComment)

    if (comment) {
      setNewComment('')
      announce('Comment added')
    }
  }, [newComment, selectedDesign, addComment, announce])

  const handleFilter = useCallback((newFilters: Partial<GalleryFilters>) => {
    const updatedFilters = { ...filters, ...newFilters, sortBy }
    setFilters(updatedFilters)
    announce('Filters updated')
  }, [filters, setFilters, announce])

  const handleSearch = useCallback((query: string) => {
    setSearchQuery(query)
    announce(`Searching for: ${query}`)
  }, [setSearchQuery, announce])

  const getIndustryColor = (industry: string) => {
    const colors: Record<string, string> = {
      'Technology': 'bg-blue-500/20 text-blue-400 border-blue-500/30',
      'Retail': 'bg-green-500/20 text-green-400 border-green-500/30',
      'Creative': 'bg-purple-500/20 text-purple-400 border-purple-500/30',
      'Finance': 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
      'Hospitality': 'bg-red-500/20 text-red-400 border-red-500/30'
    }
    return colors[industry] || 'bg-[var(--gold)]/20 text-[var(--gold)] border-[var(--gold)]/30'
  }

  const DesignCard = ({ design, index = 0 }: { design: GalleryDesign; index?: number }) => (
    <Card 
      className={`bg-[var(--dark2)] border-[var(--border)] cursor-pointer transition-all hover:border-[var(--gold)]/50 hover:shadow-lg overflow-hidden ${
        selectedDesign?.id === design.id ? 'border-[var(--gold)] bg-[var(--gold)]/10' : ''
      }`}
      onClick={() => handleDesignSelect(design)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          handleDesignSelect(design)
        }
      }}
      aria-selected={selectedDesign?.id === design.id}
    >
      <div className="relative">
        {/* Thumbnail */}
        <div className="h-48 bg-[var(--dark)] relative overflow-hidden">
          <img 
            src={design.thumbnail} 
            alt={design.title}
            className="w-full h-full object-cover"
            loading="lazy"
          />
          
          {/* Overlay badges */}
          <div className="absolute top-2 left-2 flex gap-1">
            {design.featured && (
              <Badge className="bg-[var(--gold)] text-[var(--dark)] text-xs">
                <Star className="w-3 h-3 mr-1" />
                Featured
              </Badge>
            )}
            {design.trending && (
              <Badge className="bg-green-500 text-white text-xs">
                <TrendingUp className="w-3 h-3 mr-1" />
                Trending
              </Badge>
            )}
          </div>

          {/* Author */}
          <div className="absolute bottom-2 left-2 flex items-center gap-2 bg-[var(--dark)]/80 backdrop-blur-sm rounded px-2 py-1">
            <img 
              src={design.author.avatar} 
              alt={design.author.name}
              className="w-4 h-4 rounded-full"
            />
            <span className="text-xs text-[var(--text)]">{design.author.username}</span>
          </div>
        </div>

        <CardContent className="p-4">
          <div className="space-y-3">
            {/* Title and Description */}
            <div>
              <h3 className="text-[var(--text)] font-medium line-clamp-1">{design.title}</h3>
              <p className="text-xs text-[var(--text-muted)] line-clamp-2 mt-1">
                {design.description}
              </p>
            </div>

            {/* Tags */}
            <div className="flex flex-wrap gap-1">
              {design.tags.slice(0, 3).map((tag) => (
                <Badge 
                  key={tag} 
                  variant="outline" 
                  className="border-[var(--border)] text-[var(--text-muted)] text-xs"
                >
                  #{tag}
                </Badge>
              ))}
              {design.tags.length > 3 && (
                <Badge variant="outline" className="border-[var(--border)] text-[var(--text-muted)] text-xs">
                  +{design.tags.length - 3}
                </Badge>
              )}
            </div>

            {/* Metadata */}
            <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1">
                  <Heart className="w-3 h-3" />
                  <span>{design.likes}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Eye className="w-3 h-3" />
                  <span>{design.views}</span>
                </div>
                <div className="flex items-center gap-1">
                  <MessageSquare className="w-3 h-3" />
                  <span>{design.comments.length}</span>
                </div>
              </div>
              
              <Badge className={`text-xs ${getIndustryColor(design.industry)}`}>
                {design.industry}
              </Badge>
            </div>

            {/* Colors */}
            <div className="flex gap-1">
              {design.colors.slice(0, 4).map((color, index) => (
                <div
                  key={index}
                  className="w-4 h-4 rounded-full border border-[var(--border)]"
                  style={{ backgroundColor: color }}
                  aria-label={`Color ${index + 1}`}
                />
              ))}
            </div>
          </div>
        </CardContent>
      </div>
    </Card>
  )

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <Card className="bg-[var(--dark2)] border-[var(--border)]">
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <CardTitle className="text-[var(--text)] flex items-center gap-2">
              <Palette className="w-5 h-5 text-[var(--gold)]" />
              Community Gallery
            </CardTitle>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowFilters(!showFilters)}
                className="border-[var(--border)] text-[var(--text)]"
                aria-label="Toggle filters"
              >
                <Filter className="w-4 h-4 mr-1" />
                Filters
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="text-[var(--text-muted)] hover:text-[var(--text)]"
                aria-label="Gallery settings"
              >
                <Settings className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
            <Input
              placeholder="Search designs, authors, or tags..."
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
              className="pl-10 bg-[var(--dark)] border-[var(--border)] text-[var(--text)] placeholder-[var(--text-muted)]"
              aria-label="Search designs"
            />
          </div>

          {/* Quick Stats */}
          {stats && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-xl font-bold text-[var(--gold)]">{stats.totalDesigns}</div>
                <div className="text-xs text-[var(--text-muted)]">Designs</div>
              </div>
              <div className="text-center">
                <div className="text-xl font-bold text-[var(--gold)]">{stats.totalAuthors}</div>
                <div className="text-xs text-[var(--text-muted)]">Designers</div>
              </div>
              <div className="text-center">
                <div className="text-xl font-bold text-[var(--gold)]">{stats.totalLikes?.toLocaleString()}</div>
                <div className="text-xs text-[var(--text-muted)]">Likes</div>
              </div>
              <div className="text-center">
                <div className="text-xl font-bold text-[var(--gold)]">{stats.totalViews?.toLocaleString()}</div>
                <div className="text-xs text-[var(--text-muted)]">Views</div>
              </div>
            </div>
          )}

          {/* Sort Options */}
          <div className="flex items-center gap-2">
            <span className="text-sm text-[var(--text-muted)]">Sort by:</span>
            <div className="flex gap-1">
              {(['trending', 'popular', 'newest', 'featured'] as const).map((sort) => (
                <Button
                  key={sort}
                  variant={sortBy === sort ? "default" : "outline"}
                  size="sm"
                  className={`text-xs ${
                    sortBy === sort 
                      ? 'bg-[var(--gold)] text-[var(--dark)]' 
                      : 'border-[var(--border)] text-[var(--text-muted)]'
                  }`}
                  onClick={() => {
                    setSortBy(sort)
                    handleFilter({ sortBy: sort })
                  }}
                >
                  {sort.charAt(0).toUpperCase() + sort.slice(1)}
                </Button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Filters Panel */}
      {showFilters && (
        <Card className="bg-[var(--dark2)] border-[var(--border)]">
          <CardHeader className="pb-3">
            <CardTitle className="text-[var(--text)] text-sm">Filters</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Categories */}
            <div>
              <h4 className="text-sm text-[var(--text)] mb-2">Category</h4>
              <div className="flex flex-wrap gap-2">
                {categories.map((category) => (
                  <Button
                    key={category}
                    variant={filters.category === category ? "default" : "outline"}
                    size="sm"
                    className={`text-xs ${
                      filters.category === category 
                        ? 'bg-[var(--gold)] text-[var(--dark)]' 
                        : 'border-[var(--border)] text-[var(--text-muted)]'
                    }`}
                    onClick={() => handleFilter({ 
                      category: filters.category === category ? undefined : category 
                    })}
                  >
                    {category}
                  </Button>
                ))}
              </div>
            </div>

            {/* Framework */}
            <div>
              <h4 className="text-sm text-[var(--text)] mb-2">Framework</h4>
              <div className="flex flex-wrap gap-2">
                {['React', 'Vue.js', 'Angular', 'HTML/CSS', 'Next.js'].map((framework) => (
                  <Button
                    key={framework}
                    variant={filters.framework === framework ? "default" : "outline"}
                    size="sm"
                    className={`text-xs ${
                      filters.framework === framework 
                        ? 'bg-[var(--gold)] text-[var(--dark)]' 
                        : 'border-[var(--border)] text-[var(--text-muted)]'
                    }`}
                    onClick={() => handleFilter({ 
                      framework: filters.framework === framework ? undefined : framework 
                    })}
                  >
                    <Code className="w-3 h-3 mr-1" />
                    {framework}
                  </Button>
                ))}
              </div>
            </div>

            {/* Popular Tags */}
            <div>
              <h4 className="text-sm text-[var(--text)] mb-2">Popular Tags</h4>
              <div className="flex flex-wrap gap-2">
                {stats?.topTags.slice(0, 8).map(({ tag }) => (
                  <Button
                    key={tag}
                    variant="outline"
                    size="sm"
                    className="border-[var(--border)] text-[var(--text-muted)] text-xs"
                    onClick={() => handleFilter({ tags: [tag] })}
                  >
                    <Tag className="w-3 h-3 mr-1" />
                    #{tag}
                  </Button>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Gallery Grid */}
      <div className={viewMode === 'grid' 
        ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6' 
        : 'columns-1 md:columns-2 lg:columns-3 xl:columns-4 gap-6 space-y-6'
      }>
        {designs.map((design, index) => (
          <div key={design.id} className={viewMode === 'masonry' ? 'break-inside-avoid' : ''}>
            <DesignCard design={design} index={index} />
          </div>
        ))}
      </div>

      {/* Empty State */}
      {designs.length === 0 && (
        <Card className="bg-[var(--dark2)] border-[var(--border)]">
          <CardContent className="py-12 text-center">
            <Palette className="w-12 h-12 text-[var(--text-muted)] mx-auto mb-4" />
            <h3 className="text-lg font-medium text-[var(--text)] mb-2">No designs found</h3>
            <p className="text-[var(--text-muted)] mb-4">
              Try adjusting your search or filters to find what you're looking for.
            </p>
            <Button
              variant="outline"
              onClick={() => {
                setSearchQuery('')
                setFilters({})
              }}
              className="border-[var(--border)] text-[var(--text)]"
            >
              Clear Filters
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Design Detail Modal */}
      {selectedDesign && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <Card className="bg-[var(--dark2)] border-[var(--border)] max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <CardHeader className="pb-4">
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-xl font-bold text-[var(--text)]">{selectedDesign.title}</h2>
                  <p className="text-[var(--text-muted)] mt-1">{selectedDesign.description}</p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSelectedDesign(null)}
                  className="text-[var(--text-muted] hover:text-[var(--text)]"
                >
                  ×
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Images */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {selectedDesign.images.map((image, index) => (
                  <img
                    key={index}
                    src={image}
                    alt={`${selectedDesign.title} - Image ${index + 1}`}
                    className="w-full h-64 object-cover rounded border border-[var(--border)]"
                  />
                ))}
              </div>

              {/* Author Info */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <img
                    src={selectedDesign.author.avatar}
                    alt={selectedDesign.author.name}
                    className="w-12 h-12 rounded-full"
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-[var(--text)] font-medium">{selectedDesign.author.name}</h3>
                      {selectedDesign.author.verified && (
                        <Badge className="bg-[var(--gold)] text-[var(--dark)] text-xs">Verified</Badge>
                      )}
                    </div>
                    <p className="text-sm text-[var(--text-muted)]">@{selectedDesign.author.username}</p>
                  </div>
                </div>
                <Button variant="outline" className="border-[var(--border)] text-[var(--text)]">
                  Follow
                </Button>
              </div>

              {/* Stats and Actions */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleLike(selectedDesign.id)}
                    className="border-[var(--border)] text-[var(--text)]"
                  >
                    <Heart className="w-4 h-4 mr-1" />
                    {selectedDesign.likes}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowComments(!showComments)}
                    className="border-[var(--border)] text-[var(--text)]"
                  >
                    <MessageSquare className="w-4 h-4 mr-1" />
                    {selectedDesign.comments.length}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="border-[var(--border)] text-[var(--text)]"
                  >
                    <Share2 className="w-4 h-4 mr-1" />
                    Share
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="border-[var(--border)] text-[var(--text)]"
                  >
                    <Bookmark className="w-4 h-4 mr-1" />
                    Save
                  </Button>
                </div>
                <div className="text-sm text-[var(--text-muted)]">
                  {selectedDesign.views} views
                </div>
              </div>

              {/* Comments */}
              {showComments && (
                <div className="space-y-4">
                  <h3 className="text-[var(--text)] font-medium">Comments</h3>
                  
                  {/* Add Comment */}
                  <div className="flex gap-2">
                    <Textarea
                      placeholder="Add a comment..."
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      className="flex-1 bg-[var(--dark)] border-[var(--border)] text-[var(--text)]"
                      rows={3}
                    />
                    <Button
                      onClick={handleComment}
                      className="bg-[var(--gold)] hover:bg-[var(--gold-light)] text-[var(--dark)]"
                    >
                      <Send className="w-4 h-4" />
                    </Button>
                  </div>

                  {/* Comments List */}
                  <div className="space-y-3">
                    {selectedDesign.comments.map((comment) => (
                      <div key={comment.id} className="flex gap-3">
                        <img
                          src={comment.author.avatar}
                          alt={comment.author.name}
                          className="w-8 h-8 rounded-full"
                        />
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <span className="text-[var(--text)] font-medium text-sm">{comment.author.name}</span>
                            <span className="text-xs text-[var(--text-muted)]">
                              {new Date(comment.timestamp).toLocaleDateString()}
                            </span>
                          </div>
                          <p className="text-[var(--text)] text-sm mt-1">{comment.content}</p>
                          <div className="flex items-center gap-2 mt-2">
                            <Button variant="ghost" size="sm" className="text-[var(--text-muted] hover:text-[var(--text)] text-xs">
                              <Heart className="w-3 h-3 mr-1" />
                              {comment.likes}
                            </Button>
                            <Button variant="ghost" size="sm" className="text-[var(--text-muted] hover:text-[var(--text)] text-xs">
                              Reply
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Tags and Metadata */}
              <div className="space-y-4">
                <div>
                  <h3 className="text-[var(--text)] font-medium mb-2">Tags</h3>
                  <div className="flex flex-wrap gap-2">
                    {selectedDesign.tags.map((tag) => (
                      <Badge key={tag} variant="outline" className="border-[var(--border)] text-[var(--text)]">
                        #{tag}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <span className="text-[var(--text-muted)]">Category:</span>
                    <div className="text-[var(--text)]">{selectedDesign.category}</div>
                  </div>
                  <div>
                    <span className="text-[var(--text-muted)]">Framework:</span>
                    <div className="text-[var(--text)]">{selectedDesign.framework}</div>
                  </div>
                  <div>
                    <span className="text-[var(--text-muted)]">Industry:</span>
                    <div className="text-[var(--text)]">{selectedDesign.industry}</div>
                  </div>
                  <div>
                    <span className="text-[var(--text-muted)]">License:</span>
                    <div className="text-[var(--text)]">{selectedDesign.license}</div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}

