"use client"

import { useState, useCallback, useRef, useEffect } from 'react'

// Types for community gallery
export interface GalleryDesign {
  id: string
  title: string
  description: string
  author: Author
  thumbnail: string
  images: string[]
  tags: string[]
  category: string
  style: DesignStyle
  industry: string
  colors: string[]
  components: string[]
  framework: string
  likes: number
  views: number
  comments: Comment[]
  remixes: number
  featured: boolean
  trending: boolean
  published: string
  lastModified: string
  public: boolean
  license: string
  metadata: DesignMetadata
}

export interface Author {
  id: string
  name: string
  username: string
  avatar: string
  bio?: string
  website?: string
  social?: SocialLinks
  verified: boolean
  followers: number
  following: number
  designs: number
  joined: string
}

export interface SocialLinks {
  Code2?: string
  twitter?: string
  linkedin?: string
  dribbble?: string
  behance?: string
}

export interface Comment {
  id: string
  author: Author
  content: string
  timestamp: string
  likes: number
  replies: Comment[]
  edited?: string
}

export interface DesignStyle {
  primary: string
  secondary: string[]
  mood: string
  aesthetic: string[]
}

export interface DesignMetadata {
  device: string
  dimensions: { width: number; height: number }
  tools: string[]
  duration?: number
  complexity: 'simple' | 'moderate' | 'complex'
  accessibility: boolean
  responsive: boolean
  interactive: boolean
}

export interface GalleryFilters {
  category?: string
  style?: string
  industry?: string
  framework?: string
  tags?: string[]
  featured?: boolean
  trending?: boolean
  timeRange?: 'today' | 'week' | 'month' | 'year' | 'all'
  sortBy?: 'popular' | 'newest' | 'oldest' | 'trending' | 'featured'
}

export interface GalleryStats {
  totalDesigns: number
  totalAuthors: number
  totalLikes: number
  totalViews: number
  totalComments: number
  topCategories: Array<{ category: string; count: number }>
  topTags: Array<{ tag: string; count: number }>
  trendingDesigns: GalleryDesign[]
  featuredDesigns: GalleryDesign[]
}

// Community Gallery Manager
export class CommunityGalleryManager {
  private designs: Map<string, GalleryDesign> = new Map()
  private authors: Map<string, Author> = new Map()
  private categories: Set<string> = new Set()
  private tags: Set<string> = new Set()

  constructor() {
    this.initializeSampleData()
  }

  private initializeSampleData() {
    // Sample authors
    const authors = [
      {
        id: 'author-1',
        name: 'Sarah Chen',
        username: 'sarahchen',
        avatar: '/avatars/sarah.jpg',
        bio: 'UI/UX Designer passionate about accessible design',
        website: 'https://sarahchen.design',
        social: {
          dribbble: 'sarahchen',
          twitter: 'sarahchen_ui'
        },
        verified: true,
        followers: 1250,
        following: 340,
        designs: 42,
        joined: '2023-01-15'
      },
      {
        id: 'author-2',
        name: 'Marcus Rodriguez',
        username: 'mrodriguez',
        avatar: '/avatars/marcus.jpg',
        bio: 'Frontend developer & design system enthusiast',
        social: {
          Code2: 'mrodriguez',
          twitter: 'mrodriguez_dev'
        },
        verified: false,
        followers: 890,
        following: 210,
        designs: 28,
        joined: '2023-03-22'
      },
      {
        id: 'author-3',
        name: 'Emily Watson',
        username: 'emilywatson',
        avatar: '/avatars/emily.jpg',
        bio: 'Creative director with love for bold typography',
        social: {
          behance: 'emilywatson',
          linkedin: 'emilywatson'
        },
        verified: true,
        followers: 2100,
        following: 180,
        designs: 67,
        joined: '2022-11-08'
      }
    ]

    authors.forEach(author => {
      this.authors.set(author.id, author)
    })

    // Sample designs
    const designs: GalleryDesign[] = [
      {
        id: 'design-1',
        title: 'Modern SaaS Dashboard',
        description: 'Clean and intuitive dashboard design for a B2B analytics platform with dark mode support',
        author: authors[0],
        thumbnail: '/designs/dashboard-thumb.jpg',
        images: ['/designs/dashboard-1.jpg', '/designs/dashboard-2.jpg'],
        tags: ['dashboard', 'analytics', 'dark-mode', 'minimal'],
        category: 'Dashboard',
        style: {
          primary: 'minimal',
          secondary: ['modern', 'clean'],
          mood: 'professional',
          aesthetic: ['data-driven', 'corporate']
        },
        industry: 'Technology',
        colors: ['#1A1A1A', '#FFD700', '#FFFFFF', '#374151'],
        components: ['charts', 'tables', 'cards', 'navigation'],
        framework: 'React',
        likes: 234,
        views: 1520,
        comments: [
          {
            id: 'comment-1',
            author: authors[1],
            content: 'Love the color scheme! The contrast is perfect for accessibility.',
            timestamp: '2024-01-15T10:30:00Z',
            likes: 12,
            replies: []
          }
        ],
        remixes: 8,
        featured: true,
        trending: false,
        published: '2024-01-10',
        lastModified: '2024-01-12',
        public: true,
        license: 'MIT',
        metadata: {
          device: 'Desktop',
          dimensions: { width: 1920, height: 1080 },
          tools: ['Figma', 'React', 'Tailwind CSS'],
          complexity: 'moderate',
          accessibility: true,
          responsive: true,
          interactive: true
        }
      },
      {
        id: 'design-2',
        title: 'E-commerce Product Page',
        description: 'Vibrant e-commerce product page with focus on user experience and conversion optimization',
        author: authors[1],
        thumbnail: '/designs/ecommerce-thumb.jpg',
        images: ['/designs/ecommerce-1.jpg', '/designs/ecommerce-2.jpg'],
        tags: ['ecommerce', 'product-page', 'conversion', 'vibrant'],
        category: 'E-commerce',
        style: {
          primary: 'bold',
          secondary: ['colorful', 'dynamic'],
          mood: 'energetic',
          aesthetic: ['commercial', 'user-friendly']
        },
        industry: 'Retail',
        colors: ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4'],
        components: ['product-gallery', 'pricing', 'reviews', 'checkout'],
        framework: 'Vue.js',
        likes: 189,
        views: 980,
        comments: [],
        remixes: 5,
        featured: false,
        trending: true,
        published: '2024-01-14',
        lastModified: '2024-01-14',
        public: true,
        license: 'Creative Commons',
        metadata: {
          device: 'Responsive',
          dimensions: { width: 1440, height: 900 },
          tools: ['Sketch', 'Vue.js', 'Bootstrap'],
          complexity: 'simple',
          accessibility: true,
          responsive: true,
          interactive: true
        }
      },
      {
        id: 'design-3',
        title: 'Portfolio Landing',
        description: 'Creative portfolio landing page with unique typography and smooth animations',
        author: authors[2],
        thumbnail: '/designs/portfolio-thumb.jpg',
        images: ['/designs/portfolio-1.jpg', '/designs/portfolio-2.jpg'],
        tags: ['portfolio', 'creative', 'typography', 'animation'],
        category: 'Portfolio',
        style: {
          primary: 'bold',
          secondary: ['artistic', 'experimental'],
          mood: 'inspiring',
          aesthetic: ['personal', 'showcase']
        },
        industry: 'Creative',
        colors: ['#2D3436', '#6C5CE7', '#A29BFE', '#FD79A8'],
        components: ['hero', 'gallery', 'testimonials', 'contact'],
        framework: 'Next.js',
        likes: 412,
        views: 2100,
        comments: [
          {
            id: 'comment-2',
            author: authors[0],
            content: 'The typography choices are stunning! How did you approach the font pairing?',
            timestamp: '2024-01-13T14:20:00Z',
            likes: 24,
            replies: [
              {
                id: 'comment-2-reply-1',
                author: authors[2],
                content: 'Thanks! I used a combination of serif for headings and sans-serif for body to create hierarchy.',
                timestamp: '2024-01-13T15:45:00Z',
                likes: 8,
                replies: []
              }
            ]
          }
        ],
        remixes: 15,
        featured: true,
        trending: true,
        published: '2024-01-08',
        lastModified: '2024-01-11',
        public: true,
        license: 'MIT',
        metadata: {
          device: 'Responsive',
          dimensions: { width: 1600, height: 1200 },
          tools: ['Adobe XD', 'Next.js', 'GSAP'],
          complexity: 'complex',
          accessibility: true,
          responsive: true,
          interactive: true
        }
      },
      {
        id: 'design-4',
        title: 'Mobile Banking App',
        description: 'Clean and secure mobile banking interface with focus on usability and trust',
        author: authors[0],
        thumbnail: '/designs/banking-thumb.jpg',
        images: ['/designs/banking-1.jpg', '/designs/banking-2.jpg'],
        tags: ['mobile', 'banking', 'fintech', 'secure'],
        category: 'Mobile App',
        style: {
          primary: 'minimal',
          secondary: ['clean', 'professional'],
          mood: 'trustworthy',
          aesthetic: ['financial', 'user-friendly']
        },
        industry: 'Finance',
        colors: ['#1E3A8A', '#3B82F6', '#10B981', '#F59E0B'],
        components: ['dashboard', 'transactions', 'cards', 'security'],
        framework: 'React Native',
        likes: 156,
        views: 890,
        comments: [],
        remixes: 3,
        featured: false,
        trending: false,
        published: '2024-01-12',
        lastModified: '2024-01-12',
        public: true,
        license: 'Proprietary',
        metadata: {
          device: 'Mobile',
          dimensions: { width: 375, height: 812 },
          tools: ['Figma', 'React Native', 'TypeScript'],
          complexity: 'moderate',
          accessibility: true,
          responsive: false,
          interactive: true
        }
      },
      {
        id: 'design-5',
        title: 'Restaurant Website',
        description: 'Elegant restaurant website with immersive imagery and smooth reservations',
        author: authors[2],
        thumbnail: '/designs/restaurant-thumb.jpg',
        images: ['/designs/restaurant-1.jpg', '/designs/restaurant-2.jpg'],
        tags: ['restaurant', 'hospitality', 'elegant', 'reservation'],
        category: 'Hospitality',
        style: {
          primary: 'elegant',
          secondary: ['luxury', 'warm'],
          mood: 'sophisticated',
          aesthetic: ['culinary', 'inviting']
        },
        industry: 'Hospitality',
        colors: ['#8B4513', '#D2691E', '#F5DEB3', '#2F4F4F'],
        components: ['hero', 'menu', 'gallery', 'reservation'],
        framework: 'HTML/CSS',
        likes: 298,
        views: 1650,
        comments: [
          {
            id: 'comment-3',
            author: authors[1],
            content: 'The image presentation is fantastic! What did you use for the image optimization?',
            timestamp: '2024-01-11T09:15:00Z',
            likes: 18,
            replies: []
          }
        ],
        remixes: 12,
        featured: true,
        trending: false,
        published: '2024-01-09',
        lastModified: '2024-01-10',
        public: true,
        license: 'MIT',
        metadata: {
          device: 'Responsive',
          dimensions: { width: 1440, height: 960 },
          tools: ['Photoshop', 'Webflow', 'JavaScript'],
          complexity: 'simple',
          accessibility: true,
          responsive: true,
          interactive: true
        }
      }
    ]

    designs.forEach(design => {
      // Ensure complexity is properly typed
      if (design.metadata && typeof design.metadata.complexity === 'string') {
        const validComplexities = ['simple', 'moderate', 'complex']
        if (validComplexities.includes(design.metadata.complexity)) {
          design.metadata.complexity = design.metadata.complexity as 'simple' | 'moderate' | 'complex'
        }
      }
      
      this.designs.set(design.id, design)
      this.categories.add(design.category)
      design.tags.forEach(tag => this.tags.add(tag))
    })
  }

  // Design Management
  addDesign(design: Omit<GalleryDesign, 'id' | 'published' | 'lastModified'>): GalleryDesign {
    const newDesign: GalleryDesign = {
      ...design,
      id: `design-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      published: new Date().toISOString(),
      lastModified: new Date().toISOString()
    }

    this.designs.set(newDesign.id, newDesign)
    this.categories.add(newDesign.category)
    newDesign.tags.forEach(tag => this.tags.add(tag))

    return newDesign
  }

  getDesign(id: string): GalleryDesign | undefined {
    return this.designs.get(id)
  }

  getAllDesigns(): GalleryDesign[] {
    return Array.from(this.designs.values())
  }

  updateDesign(id: string, updates: Partial<GalleryDesign>): GalleryDesign | null {
    const design = this.designs.get(id)
    if (!design) return null

    const updatedDesign = {
      ...design,
      ...updates,
      lastModified: new Date().toISOString()
    }

    this.designs.set(id, updatedDesign)
    return updatedDesign
  }

  deleteDesign(id: string): boolean {
    return this.designs.delete(id)
  }

  // Filtering and Searching
  filterDesigns(filters: GalleryFilters): GalleryDesign[] {
    let designs = this.getAllDesigns()

    // Apply filters
    if (filters.category) {
      designs = designs.filter(d => d.category === filters.category)
    }

    if (filters.style) {
      designs = designs.filter(d => d.style.primary === filters.style)
    }

    if (filters.industry) {
      designs = designs.filter(d => d.industry === filters.industry)
    }

    if (filters.framework) {
      designs = designs.filter(d => d.framework === filters.framework)
    }

    if (filters.tags && filters.tags.length > 0) {
      designs = designs.filter(d => 
        filters.tags!.some(tag => d.tags.includes(tag))
      )
    }

    if (filters.featured !== undefined) {
      designs = designs.filter(d => d.featured === filters.featured)
    }

    if (filters.trending !== undefined) {
      designs = designs.filter(d => d.trending === filters.trending)
    }

    // Time range filter
    if (filters.timeRange && filters.timeRange !== 'all') {
      const now = new Date()
      const cutoffDate = new Date()

      switch (filters.timeRange) {
        case 'today':
          cutoffDate.setHours(0, 0, 0, 0)
          break
        case 'week':
          cutoffDate.setDate(now.getDate() - 7)
          break
        case 'month':
          cutoffDate.setMonth(now.getMonth() - 1)
          break
        case 'year':
          cutoffDate.setFullYear(now.getFullYear() - 1)
          break
      }

      designs = designs.filter(d => new Date(d.published) >= cutoffDate)
    }

    // Sorting
    switch (filters.sortBy) {
      case 'newest':
        designs.sort((a, b) => new Date(b.published).getTime() - new Date(a.published).getTime())
        break
      case 'oldest':
        designs.sort((a, b) => new Date(a.published).getTime() - new Date(b.published).getTime())
        break
      case 'popular':
        designs.sort((a, b) => b.likes - a.likes)
        break
      case 'trending':
        designs.sort((a, b) => b.views - a.views)
        break
      case 'featured':
        designs = designs.filter(d => d.featured)
        break
      default:
        // Default to newest
        designs.sort((a, b) => new Date(b.published).getTime() - new Date(a.published).getTime())
    }

    return designs
  }

  searchDesigns(query: string): GalleryDesign[] {
    const lowerQuery = query.toLowerCase()
    return this.getAllDesigns().filter(design =>
      design.title.toLowerCase().includes(lowerQuery) ||
      design.description.toLowerCase().includes(lowerQuery) ||
      design.tags.some(tag => tag.toLowerCase().includes(lowerQuery)) ||
      design.category.toLowerCase().includes(lowerQuery) ||
      design.author.name.toLowerCase().includes(lowerQuery) ||
      design.author.username.toLowerCase().includes(lowerQuery)
    )
  }

  // Author Management
  getAuthor(id: string): Author | undefined {
    return this.authors.get(id)
  }

  getAllAuthors(): Author[] {
    return Array.from(this.authors.values())
  }

  getAuthorDesigns(authorId: string): GalleryDesign[] {
    return this.getAllDesigns().filter(design => design.author.id === authorId)
  }

  // Social Features
  likeDesign(designId: string, user_id: string): boolean {
    const design = this.designs.get(designId)
    if (!design) return false

    design.likes += 1
    design.lastModified = new Date().toISOString()
    return true
  }

  unlikeDesign(designId: string, user_id: string): boolean {
    const design = this.designs.get(designId)
    if (!design || design.likes <= 0) return false

    design.likes -= 1
    design.lastModified = new Date().toISOString()
    return true
  }

  addComment(designId: string, author: Author, content: string): Comment | null {
    const design = this.designs.get(designId)
    if (!design) return null

    const comment: Comment = {
      id: `comment-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      author,
      content,
      timestamp: new Date().toISOString(),
      likes: 0,
      replies: []
    }

    design.comments.push(comment)
    design.lastModified = new Date().toISOString()
    return comment
  }

  likeComment(designId: string, commentId: string): boolean {
    const design = this.designs.get(designId)
    if (!design) return false

    const comment = this.findComment(design.comments, commentId)
    if (!comment) return false

    comment.likes += 1
    design.lastModified = new Date().toISOString()
    return true
  }

  private findComment(comments: Comment[], commentId: string): Comment | null {
    for (const comment of comments) {
      if (comment.id === commentId) return comment
      const found = this.findComment(comment.replies, commentId)
      if (found) return found
    }
    return null
  }

  remixDesign(originalDesignId: string, remixDesign: Omit<GalleryDesign, 'id' | 'published' | 'lastModified'>): GalleryDesign | null {
    const originalDesign = this.designs.get(originalDesignId)
    if (!originalDesign) return null

    // Increment remix count on original
    originalDesign.remixes += 1
    originalDesign.lastModified = new Date().toISOString()

    // Add remix metadata
    const newDesign = this.addDesign({
      ...remixDesign,
      tags: [...remixDesign.tags, 'remix'],
      metadata: {
        ...remixDesign.metadata
      }
    })

    return newDesign
  }

  // Statistics
  getStatistics(): GalleryStats {
    const designs = this.getAllDesigns()
    const authors = this.getAllAuthors()

    const categoryCounts = new Map<string, number>()
    const tagCounts = new Map<string, number>()

    designs.forEach(design => {
      // Count categories
      categoryCounts.set(design.category, (categoryCounts.get(design.category) || 0) + 1)

      // Count tags
      design.tags.forEach(tag => {
        tagCounts.set(tag, (tagCounts.get(tag) || 0) + 1)
      })
    })

    const topCategories = Array.from(categoryCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([category, count]) => ({ category, count }))

    const topTags = Array.from(tagCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([tag, count]) => ({ tag, count }))

    const trendingDesigns = designs
      .filter(d => d.trending)
      .sort((a, b) => b.views - a.views)
      .slice(0, 6)

    const featuredDesigns = designs
      .filter(d => d.featured)
      .sort((a, b) => b.likes - a.likes)
      .slice(0, 6)

    return {
      totalDesigns: designs.length,
      totalAuthors: authors.length,
      totalLikes: designs.reduce((sum, d) => sum + d.likes, 0),
      totalViews: designs.reduce((sum, d) => sum + d.views, 0),
      totalComments: designs.reduce((sum, d) => sum + d.comments.length, 0),
      topCategories,
      topTags,
      trendingDesigns,
      featuredDesigns
    }
  }

  // Getters for categories and tags
  getCategories(): string[] {
    return Array.from(this.categories)
  }

  getTags(): string[] {
    return Array.from(this.tags)
  }
}

// React hook for community gallery
export function useCommunityGallery() {
  const galleryRef = useRef<CommunityGalleryManager | undefined>(undefined)
  const [designs, setDesigns] = useState<GalleryDesign[]>([])
  const [selectedDesign, setSelectedDesign] = useState<GalleryDesign | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [filters, setFilters] = useState<GalleryFilters>({})

  useEffect(() => {
    galleryRef.current = new CommunityGalleryManager()
    setDesigns(galleryRef.current.getAllDesigns())
  }, [])

  const searchDesigns = useCallback((query: string) => {
    setSearchQuery(query)
    if (!galleryRef.current) return []
    return galleryRef.current.searchDesigns(query)
  }, [])

  const filterDesigns = useCallback((newFilters: GalleryFilters) => {
    setFilters(newFilters)
    if (!galleryRef.current) return []
    return galleryRef.current.filterDesigns(newFilters)
  }, [])

  const getDesign = useCallback((id: string) => {
    return galleryRef.current?.getDesign(id)
  }, [])

  const likeDesign = useCallback((designId: string, user_id: string) => {
    const success = galleryRef.current?.likeDesign(designId, user_id)
    if (success && selectedDesign?.id === designId) {
      setSelectedDesign({ ...selectedDesign, likes: selectedDesign.likes + 1 })
    }
    return success
  }, [selectedDesign])

  const addComment = useCallback((designId: string, author: any, content: string) => {
    const comment = galleryRef.current?.addComment(designId, author, content)
    if (comment && selectedDesign?.id === designId) {
      setSelectedDesign({
        ...selectedDesign,
        comments: [...selectedDesign.comments, comment]
      })
    }
    return comment
  }, [selectedDesign])

  const getStatistics = useCallback(() => {
    return galleryRef.current?.getStatistics()
  }, [])

  const getCategories = useCallback(() => {
    return galleryRef.current?.getCategories() || []
  }, [])

  const getTags = useCallback(() => {
    return galleryRef.current?.getTags() || []
  }, [])

  return {
    designs: searchQuery ? searchDesigns(searchQuery) : filterDesigns(filters),
    selectedDesign,
    setSelectedDesign,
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
  }
}
