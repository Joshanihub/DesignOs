"use client"

import { useState, useCallback, useRef, useEffect } from 'react'

// Types for publish engine
export interface PublishProject {
  id: string
  title: string
  description: string
  slug: string
  url: string
  thumbnail: string
  preview: string
  author: Author
  tags: string[]
  category: string
  visibility: 'public' | 'private' | 'unlisted'
  password?: string
  embedCode: string
  embedSettings: EmbedSettings
  analytics: Analytics
  published: string
  lastModified: string
  metadata: PublishMetadata
}

export interface Author {
  id: string
  name: string
  username: string
  avatar: string
  verified: boolean
  followers: number
  designs: number
}

export interface EmbedSettings {
  width: number
  height: number
  theme: 'light' | 'dark' | 'auto'
  showTitle: boolean
  showAuthor: boolean
  showControls: boolean
  allowFullscreen: boolean
  customCSS?: string
  borderRadius: number
  padding: number
}

export interface Analytics {
  views: number
  uniqueViews: number
  embeds: number
  downloads: number
  shares: number
  likes: number
  comments: number
  averageTime: number
  bounceRate: number
  referrers: Referrer[]
  devices: Device[]
  locations: Location[]
  dailyViews: DailyView[]
}

export interface Referrer {
  source: string
  count: number
  percentage: number
}

export interface Device {
  type: 'desktop' | 'mobile' | 'tablet'
  count: number
  percentage: number
}

export interface Location {
  country: string
  city?: string
  count: number
  percentage: number
}

export interface DailyView {
  date: string
  views: number
  uniqueViews: number
}

export interface PublishMetadata {
  version: string
  framework: string
  dependencies: string[]
  buildTime: number
  bundleSize: number
  features: string[]
  accessibility: boolean
  responsive: boolean
  seo: boolean
}

export interface PublishOptions {
  visibility: 'public' | 'private' | 'unlisted'
  password?: string
  customSlug?: string
  embedSettings?: Partial<EmbedSettings>
  seo?: SEOOptions
  analytics?: boolean
  comments?: boolean
  downloads?: boolean
  sharing?: boolean
}

export interface SEOOptions {
  title: string
  description: string
  keywords: string[]
  ogImage?: string
  canonical?: string
  noIndex?: boolean
}

export interface PublishStats {
  totalProjects: number
  publicProjects: number
  privateProjects: number
  totalViews: number
  totalEmbeds: number
  totalDownloads: number
  topProjects: PublishProject[]
  recentActivity: Activity[]
}

export interface Activity {
  id: string
  type: 'view' | 'embed' | 'download' | 'share' | 'comment' | 'like'
  project: string
  user?: string
  timestamp: string
  metadata?: any
}

// Publish Engine
export class PublishEngine {
  private projects: Map<string, PublishProject> = new Map()
  private slugs: Map<string, string> = new Map() // slug -> project id
  private baseUrl = 'https://designos.app/p'

  constructor() {
    this.initializeSampleProjects()
  }

  private initializeSampleProjects() {
    const sampleProjects: PublishProject[] = [
      {
        id: 'pub-1',
        title: 'Modern Dashboard Design',
        description: 'A clean and modern dashboard with data visualization and responsive design.',
        slug: 'modern-dashboard',
        url: `${this.baseUrl}/modern-dashboard`,
        thumbnail: '/projects/modern-dashboard-thumb.jpg',
        preview: '/projects/modern-dashboard-preview.jpg',
        author: {
          id: 'author-1',
          name: 'Sarah Chen',
          username: 'sarahchen',
          avatar: '/avatars/sarah.jpg',
          verified: true,
          followers: 1250,
          designs: 42
        },
        tags: ['dashboard', 'analytics', 'modern', 'responsive'],
        category: 'Dashboard',
        visibility: 'public',
        embedCode: this.generateEmbedCode('modern-dashboard'),
        embedSettings: {
          width: 800,
          height: 600,
          theme: 'dark',
          showTitle: true,
          showAuthor: true,
          showControls: true,
          allowFullscreen: true,
          borderRadius: 8,
          padding: 16
        },
        analytics: {
          views: 1520,
          uniqueViews: 1240,
          embeds: 45,
          downloads: 89,
          shares: 34,
          likes: 234,
          comments: 12,
          averageTime: 180,
          bounceRate: 0.32,
          referrers: [
            { source: 'direct', count: 680, percentage: 44.7 },
            { source: 'twitter', count: 320, percentage: 21.1 },
            { source: 'dribbble', count: 280, percentage: 18.4 },
            { source: 'google', count: 240, percentage: 15.8 }
          ],
          devices: [
            { type: 'desktop', count: 912, percentage: 60 },
            { type: 'mobile', count: 456, percentage: 30 },
            { type: 'tablet', count: 152, percentage: 10 }
          ],
          locations: [
            { country: 'United States', count: 760, percentage: 50 },
            { country: 'United Kingdom', count: 304, percentage: 20 },
            { country: 'Canada', count: 228, percentage: 15 },
            { country: 'Australia', count: 228, percentage: 15 }
          ],
          dailyViews: this.generateDailyViews(30)
        },
        published: '2024-01-15',
        lastModified: '2024-01-20',
        metadata: {
          version: '1.2.0',
          framework: 'React',
          dependencies: ['react', 'react-dom', 'tailwindcss'],
          buildTime: 1200,
          bundleSize: 256000,
          features: ['responsive', 'dark-mode', 'data-visualization'],
          accessibility: true,
          responsive: true,
          seo: true
        }
      },
      {
        id: 'pub-2',
        title: 'E-commerce Landing Page',
        description: 'High-converting e-commerce landing page with product showcase and checkout flow.',
        slug: 'ecommerce-landing',
        url: `${this.baseUrl}/ecommerce-landing`,
        thumbnail: '/projects/ecommerce-thumb.jpg',
        preview: '/projects/ecommerce-preview.jpg',
        author: {
          id: 'author-2',
          name: 'Marcus Rodriguez',
          username: 'mrodriguez',
          avatar: '/avatars/marcus.jpg',
          verified: false,
          followers: 890,
          designs: 28
        },
        tags: ['ecommerce', 'landing', 'conversion', 'modern'],
        category: 'E-commerce',
        visibility: 'public',
        password: 'preview123',
        embedCode: this.generateEmbedCode('ecommerce-landing'),
        embedSettings: {
          width: 1000,
          height: 800,
          theme: 'light',
          showTitle: false,
          showAuthor: true,
          showControls: true,
          allowFullscreen: false,
          borderRadius: 12,
          padding: 24
        },
        analytics: {
          views: 980,
          uniqueViews: 820,
          embeds: 23,
          downloads: 156,
          shares: 67,
          likes: 189,
          comments: 8,
          averageTime: 240,
          bounceRate: 0.28,
          referrers: [
            { source: 'direct', count: 490, percentage: 50 },
            { source: 'facebook', count: 196, percentage: 20 },
            { source: 'linkedin', count: 147, percentage: 15 },
            { source: 'instagram', count: 147, percentage: 15 }
          ],
          devices: [
            { type: 'mobile', count: 588, percentage: 60 },
            { type: 'desktop', count: 294, percentage: 30 },
            { type: 'tablet', count: 98, percentage: 10 }
          ],
          locations: [
            { country: 'United States', count: 490, percentage: 50 },
            { country: 'United Kingdom', count: 196, percentage: 20 },
            { country: 'Germany', count: 147, percentage: 15 },
            { country: 'France', count: 147, percentage: 15 }
          ],
          dailyViews: this.generateDailyViews(30)
        },
        published: '2024-01-12',
        lastModified: '2024-01-18',
        metadata: {
          version: '1.0.0',
          framework: 'Vue.js',
          dependencies: ['vue', 'vue-router', 'vuex'],
          buildTime: 800,
          bundleSize: 180000,
          features: ['responsive', 'checkout', 'product-gallery'],
          accessibility: true,
          responsive: true,
          seo: true
        }
      },
      {
        id: 'pub-3',
        title: 'Creative Portfolio',
        description: 'Beautiful portfolio design with animations and interactive elements.',
        slug: 'creative-portfolio',
        url: `${this.baseUrl}/creative-portfolio`,
        thumbnail: '/projects/portfolio-thumb.jpg',
        preview: '/projects/portfolio-preview.jpg',
        author: {
          id: 'author-3',
          name: 'Emily Watson',
          username: 'emilywatson',
          avatar: '/avatars/emily.jpg',
          verified: true,
          followers: 2100,
          designs: 67
        },
        tags: ['portfolio', 'creative', 'animation', 'interactive'],
        category: 'Portfolio',
        visibility: 'public',
        embedCode: this.generateEmbedCode('creative-portfolio'),
        embedSettings: {
          width: 1200,
          height: 900,
          theme: 'auto',
          showTitle: true,
          showAuthor: true,
          showControls: true,
          allowFullscreen: true,
          borderRadius: 16,
          padding: 32,
          customCSS: '.portfolio-container { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); }'
        },
        analytics: {
          views: 2100,
          uniqueViews: 1890,
          embeds: 78,
          downloads: 234,
          shares: 123,
          likes: 412,
          comments: 24,
          averageTime: 320,
          bounceRate: 0.18,
          referrers: [
            { source: 'direct', count: 1050, percentage: 50 },
            { source: 'behance', count: 420, percentage: 20 },
            { source: 'dribbble', count: 315, percentage: 15 },
            { source: 'pinterest', count: 315, percentage: 15 }
          ],
          devices: [
            { type: 'desktop', count: 1260, percentage: 60 },
            { type: 'mobile', count: 630, percentage: 30 },
            { type: 'tablet', count: 210, percentage: 10 }
          ],
          locations: [
            { country: 'United States', count: 840, percentage: 40 },
            { country: 'United Kingdom', count: 420, percentage: 20 },
            { country: 'Canada', count: 315, percentage: 15 },
            { country: 'Australia', count: 315, percentage: 15 },
            { country: 'Netherlands', count: 210, percentage: 10 }
          ],
          dailyViews: this.generateDailyViews(30)
        },
        published: '2024-01-08',
        lastModified: '2024-01-16',
        metadata: {
          version: '2.1.0',
          framework: 'Next.js',
          dependencies: ['next', 'react', 'framer-motion'],
          buildTime: 1500,
          bundleSize: 320000,
          features: ['responsive', 'animations', 'dark-mode', 'interactive'],
          accessibility: true,
          responsive: true,
          seo: true
        }
      }
    ]

    sampleProjects.forEach(project => {
      this.projects.set(project.id, project)
      this.slugs.set(project.slug, project.id)
    })
  }

  private generateDailyViews(days: number): DailyView[] {
    const dailyViews: DailyView[] = []
    const today = new Date()
    
    for (let i = 0; i < days; i++) {
      const date = new Date(today)
      date.setDate(date.getDate() - i)
      
      dailyViews.push({
        date: date.toISOString().split('T')[0],
        views: Math.floor(Math.random() * 100 + 20),
        uniqueViews: Math.floor(Math.random() * 80 + 15)
      })
    }
    
    return dailyViews.reverse()
  }

  public generateEmbedCode(slug: string, settings?: Partial<EmbedSettings>): string {
    const project = this.getProjectBySlug(slug)
    if (!project) return ''

    const embedSettings = { ...project.embedSettings, ...settings }
    
    return `<iframe 
  src="${this.baseUrl}/${slug}/embed" 
  width="${embedSettings.width}" 
  height="${embedSettings.height}" 
  frameborder="0" 
  ${embedSettings.allowFullscreen ? 'allowfullscreen' : ''}
  style="border-radius: ${embedSettings.borderRadius}px; padding: ${embedSettings.padding}px;">
</iframe>`
  }

  // Publish Management
  async publishProject(projectData: Omit<PublishProject, 'id' | 'url' | 'embedCode' | 'published' | 'lastModified'>, options: PublishOptions): Promise<PublishProject> {
    const slug = this.generateUniqueSlug(options.customSlug || projectData.title)
    const url = `${this.baseUrl}/${slug}`
    
    const project: PublishProject = {
      ...projectData,
      id: `pub-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      slug,
      url,
      embedCode: this.generateEmbedCode(slug),
      embedSettings: {
        width: 800,
        height: 600,
        theme: 'dark',
        showTitle: true,
        showAuthor: true,
        showControls: true,
        allowFullscreen: true,
        borderRadius: 8,
        padding: 16,
        ...options.embedSettings
      },
      published: new Date().toISOString(),
      lastModified: new Date().toISOString()
    }

    this.projects.set(project.id, project)
    this.slugs.set(slug, project.id)

    return project
  }

  updateProject(id: string, updates: Partial<PublishProject>): PublishProject | null {
    const project = this.projects.get(id)
    if (!project) return null

    const updatedProject = {
      ...project,
      ...updates,
      lastModified: new Date().toISOString()
    }

    this.projects.set(id, updatedProject)
    
    // Update slug if changed
    if (updates.slug && updates.slug !== project.slug) {
      this.slugs.delete(project.slug)
      this.slugs.set(updates.slug, id)
    }

    return updatedProject
  }

  unpublishProject(id: string): boolean {
    const project = this.projects.get(id)
    if (!project) return false

    this.projects.delete(id)
    this.slugs.delete(project.slug)
    return true
  }

  // Retrieval Methods
  getProject(id: string): PublishProject | undefined {
    return this.projects.get(id)
  }

  getProjectBySlug(slug: string): PublishProject | undefined {
    const projectId = this.slugs.get(slug)
    if (!projectId) return undefined
    return this.projects.get(projectId)
  }

  getAllProjects(): PublishProject[] {
    return Array.from(this.projects.values())
  }

  getPublicProjects(): PublishProject[] {
    return this.getAllProjects().filter(project => project.visibility === 'public')
  }

  getProjectsByAuthor(authorId: string): PublishProject[] {
    return this.getAllProjects().filter(project => project.author.id === authorId)
  }

  searchProjects(query: string): PublishProject[] {
    const lowerQuery = query.toLowerCase()
    return this.getAllProjects().filter(project =>
      project.title.toLowerCase().includes(lowerQuery) ||
      project.description.toLowerCase().includes(lowerQuery) ||
      project.tags.some(tag => tag.toLowerCase().includes(lowerQuery)) ||
      project.category.toLowerCase().includes(lowerQuery) ||
      project.author.name.toLowerCase().includes(lowerQuery)
    )
  }

  // Analytics Methods
  updateAnalytics(projectId: string, type: 'view' | 'embed' | 'download' | 'share' | 'like' | 'comment'): void {
    const project = this.projects.get(projectId)
    if (!project) return

    switch (type) {
      case 'view':
        project.analytics.views++
        break
      case 'embed':
        project.analytics.embeds++
        break
      case 'download':
        project.analytics.downloads++
        break
      case 'share':
        project.analytics.shares++
        break
      case 'like':
        project.analytics.likes++
        break
      case 'comment':
        project.analytics.comments++
        break
    }

    project.lastModified = new Date().toISOString()
  }

  getProjectAnalytics(projectId: string): Analytics | null {
    const project = this.projects.get(projectId)
    return project ? project.analytics : null
  }

  // Embed Methods
  generateEmbedUrl(slug: string): string {
    return `${this.baseUrl}/${slug}/embed`
  }

  // Password Protection
  validatePassword(slug: string, password: string): boolean {
    const project = this.getProjectBySlug(slug)
    if (!project || !project.password) return false
    return project.password === password
  }

  // Statistics
  getPublishStats(): PublishStats {
    const allProjects = this.getAllProjects()
    const publicProjects = this.getPublicProjects()
    
    return {
      totalProjects: allProjects.length,
      publicProjects: publicProjects.length,
      privateProjects: allProjects.length - publicProjects.length,
      totalViews: allProjects.reduce((sum, p) => sum + p.analytics.views, 0),
      totalEmbeds: allProjects.reduce((sum, p) => sum + p.analytics.embeds, 0),
      totalDownloads: allProjects.reduce((sum, p) => sum + p.analytics.downloads, 0),
      topProjects: publicProjects.sort((a, b) => b.analytics.views - a.analytics.views).slice(0, 10),
      recentActivity: [] // Would be populated with actual activity data
    }
  }

  // Slug Management
  private generateUniqueSlug(baseSlug: string): string {
    let slug = baseSlug.toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '')

    let counter = 1
    let uniqueSlug = slug

    while (this.slugs.has(uniqueSlug)) {
      uniqueSlug = `${slug}-${counter}`
      counter++
    }

    return uniqueSlug
  }

  // Validation
  validateProject(project: Partial<PublishProject>): { valid: boolean; errors: string[] } {
    const errors: string[] = []

    if (!project.title || project.title.trim().length === 0) {
      errors.push('Title is required')
    }

    if (!project.description || project.description.trim().length === 0) {
      errors.push('Description is required')
    }

    if (!project.author || !project.author.id) {
      errors.push('Author information is required')
    }

    if (project.slug && !/^[a-z0-9-]+$/.test(project.slug)) {
      errors.push('Slug can only contain lowercase letters, numbers, and hyphens')
    }

    if (project.password && project.password.length < 6) {
      errors.push('Password must be at least 6 characters long')
    }

    return {
      valid: errors.length === 0,
      errors
    }
  }
}

// React hook for publish engine
export function usePublishEngine() {
  const engineRef = useRef<PublishEngine | undefined>(undefined)
  const [projects, setProjects] = useState<PublishProject[]>([])
  const [selectedProject, setSelectedProject] = useState<PublishProject | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [filterCategory, setFilterCategory] = useState<string>('')

  useEffect(() => {
    engineRef.current = new PublishEngine()
    setProjects(engineRef.current.getAllProjects())
  }, [])

  const publishProject = useCallback(async (projectData: any, options: PublishOptions) => {
    if (!engineRef.current) return null

    const project = await engineRef.current.publishProject(projectData, options)
    setProjects(engineRef.current.getAllProjects())
    return project
  }, [])

  const updateProject = useCallback((id: string, updates: any) => {
    if (!engineRef.current) return null

    const project = engineRef.current.updateProject(id, updates)
    if (project) {
      setProjects(engineRef.current.getAllProjects())
    }
    return project
  }, [])

  const unpublishProject = useCallback((id: string) => {
    if (!engineRef.current) return false

    const success = engineRef.current.unpublishProject(id)
    if (success) {
      setProjects(engineRef.current.getAllProjects())
    }
    return success
  }, [])

  const searchProjects = useCallback((query: string) => {
    setSearchQuery(query)
    if (!engineRef.current) return []
    return engineRef.current.searchProjects(query)
  }, [])

  const getProjectBySlug = useCallback((slug: string) => {
    return engineRef.current?.getProjectBySlug(slug)
  }, [])

  const generateEmbedCode = useCallback((slug: string, settings?: any) => {
    return engineRef.current?.generateEmbedCode(slug, settings) || ''
  }, [])

  const updateAnalytics = useCallback((projectId: string, type: any) => {
    if (!engineRef.current) return

    engineRef.current.updateAnalytics(projectId, type)
    setProjects(engineRef.current.getAllProjects())
  }, [])

  const getPublishStats = useCallback(() => {
    return engineRef.current?.getPublishStats()
  }, [])

  return {
    projects,
    selectedProject,
    setSelectedProject,
    searchQuery,
    setSearchQuery,
    filterCategory,
    setFilterCategory,
    publishProject,
    updateProject,
    unpublishProject,
    searchProjects,
    getProjectBySlug,
    generateEmbedCode,
    updateAnalytics,
    getPublishStats
  }
}
