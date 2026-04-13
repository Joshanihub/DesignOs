/**
 * Dynamic Data Service for DesignOS
 * Provides real-time data instead of hardcoded values
 */

import { 
  ProjectData, 
  DesignData, 
  DESIGN_FRAMEWORKS, 
  DESIGN_STYLES, 
  DESIGN_MODES,
  INDUSTRIES,
  COLOR_THEMES,
  DEVICE_PRESETS,
  QUICK_PROMPTS,
  REPLICATE_MODELS,
  SHUFFLE_OPTIONS,
  EXPORT_OPTIONS,
  DEPLOYMENT_PLATFORMS,
  getFrameworks,
  getDesignStyles,
  getDesignModes,
  getIndustries,
  getColorThemes,
  getDevicePresets,
  getQuickPrompts,
  getReplicateModels,
  getShuffleOptions,
  getExportOptions,
  getDeploymentPlatforms
} from './flow-system'
// Supabase client integration removed - using database directly

// Featured Projects Data - Fetch from database using API
export const getFeaturedProjects = async (): Promise<Partial<ProjectData>[]> => {
  try {
    // Use API call for both server and client with proper caching
    const response = await fetch('/api/projects/featured', {
      cache: 'force-cache', // Cache for 5 minutes to prevent continuous retries
      next: { revalidate: 300 } // Revalidate every 5 minutes
    })
    
    if (!response.ok) {
      console.warn('Failed to fetch featured projects from API:', response.status)
      return []
    }
    
    const { projects } = await response.json()
    
    return projects?.map((project: any, index: number) => ({
      id: project.id,
      name: project.name,
      description: project.description,
      thumbnail: `/api/placeholder/thumbnail/${project.slug}`,
      framework: project.framework,
      lastModified: project.updated_at,
      status: project.status
    })) || []
  } catch (error) {
    console.error('Failed to fetch featured projects:', error)
    return []
  }
}

// Design Tools Data - Fetch from API
export const getDesignTools = async () => {
  try {
    const response = await fetch('/api/config/design-tools', {
      cache: 'force-cache',
      next: { revalidate: 3600 } // Cache for 1 hour
    })
    
    if (!response.ok) {
      console.warn('Failed to fetch design tools from API:', response.status)
      return []
    }
    
    const { designTools } = await response.json()
    return designTools || []
  } catch (error) {
    console.error('Failed to fetch design tools:', error)
    return []
  }
}

// Gallery Items Data - Fetch from database using API
export const getGalleryItems = async () => {
  try {
    // Use API call for both server and client with proper caching
    const response = await fetch('/api/projects/gallery', {
      cache: 'force-cache', // Cache for 5 minutes to prevent continuous retries
      next: { revalidate: 300 } // Revalidate every 5 minutes
    })
    
    if (!response.ok) {
      console.warn('Failed to fetch gallery items from API:', response.status)
      return []
    }
    
    const { projects } = await response.json()
    
    return projects?.map((project: any, index: number) => ({
      id: project.id,
      title: project.name,
      category: project.category,
      description: project.description,
      gradient: project.gradient || `gallery-img-${(index % 6) + 1}`,
      tags: project.tags || [project.category?.toLowerCase() || 'design'],
      featured: project.featured || index < 3 // First 3 items are featured
    })) || []
  } catch (error) {
    console.error('Failed to fetch gallery items:', error)
    return []
  }
}

// Features Data - Fetch from API
export const getFeatures = async () => {
  try {
    const response = await fetch('/api/config/features', {
      cache: 'force-cache',
      next: { revalidate: 3600 } // Cache for 1 hour
    })
    
    if (!response.ok) {
      console.warn('Failed to fetch features from API:', response.status)
      return []
    }
    
    const { features } = await response.json()
    return features || []
  } catch (error) {
    console.error('Failed to fetch features:', error)
    return []
  }
}

// Company/About Data
export const getCompanyData = () => ({
  name: 'DesignOS',
  tagline: 'Design Without Limits',
  founded: 2024,
  description: 'Founded in 2024, DesignOS emerged from a simple vision: to democratize design through artificial intelligence. We believe that great design shouldn\'t be limited by technical skills or budget constraints.',
  stats: [
    { label: 'Active Users', value: 'Growing Fast', growth: '+12%' },
    { label: 'Designs Created', value: 'Thousands+', growth: '+25%' },
    { label: 'Countries', value: 'Global', growth: '+8%' },
    { label: 'Uptime', value: '99.9%', growth: 'stable' }
  ],
  values: [
    {
      id: 'innovation',
      title: 'Innovation First',
      description: 'We push the boundaries of what\'s possible with AI and design technology, constantly exploring new frontiers in creative tools.',
      icon: '🚀'
    },
    {
      id: 'excellence',
      title: 'Design Excellence',
      description: 'Every feature we build is crafted with meticulous attention to detail and a commitment to exceptional user experience.',
      icon: '🎨'
    },
    {
      id: 'accessibility',
      title: 'Accessibility for All',
      description: 'We believe great design should be accessible to everyone, regardless of their technical background or budget.',
      icon: '♿'
    },
    {
      id: 'community',
      title: 'Community Driven',
      description: 'Our platform is shaped by our community of creators who inspire us to build better tools every day.',
      icon: '🤝'
    }
  ]
})

// Pricing Data - Fetch from API
export const getPricingPlans = async () => {
  try {
    const response = await fetch('/api/config/pricing', {
      cache: 'force-cache',
      next: { revalidate: 3600 } // Cache for 1 hour
    })
    
    if (!response.ok) {
      console.warn('Failed to fetch pricing plans from API:', response.status)
      return []
    }
    
    const { pricingPlans } = await response.json()
    return pricingPlans || []
  } catch (error) {
    console.error('Failed to fetch pricing plans:', error)
    return []
  }
}

// Testimonials Data - Fetch from API
export const getTestimonials = async () => {
  try {
    const response = await fetch('/api/config/testimonials', {
      cache: 'force-cache',
      next: { revalidate: 3600 } // Cache for 1 hour
    })
    
    if (!response.ok) {
      console.warn('Failed to fetch testimonials from API:', response.status)
      return []
    }
    
    const { testimonials } = await response.json()
    return testimonials || []
  } catch (error) {
    console.error('Failed to fetch testimonials:', error)
    return []
  }
}

// FAQ Data - Fetch from API
export const getFAQ = async () => {
  try {
    const response = await fetch('/api/config/faq', {
      cache: 'force-cache',
      next: { revalidate: 3600 } // Cache for 1 hour
    })
    
    if (!response.ok) {
      console.warn('Failed to fetch FAQ from API:', response.status)
      return []
    }
    
    const { faq } = await response.json()
    return faq || []
  } catch (error) {
    console.error('Failed to fetch FAQ:', error)
    return []
  }
}

// Quick Actions Data
export const getQuickActions = () => [
  {
    id: 'new-design',
    title: 'Create New Design',
    description: 'Start a fresh AI-generated design',
    icon: '✨',
    action: 'navigate',
    target: '/ai-generator',
    primary: true
  },
  {
    id: 'browse-templates',
    title: 'Browse Templates',
    description: 'Explore our template library',
    icon: '📁',
    action: 'navigate',
    target: '/templates',
    primary: false
  },
  {
    id: 'import-project',
    title: 'Import Project',
    description: 'Import existing designs or code',
    icon: '📤',
    action: 'modal',
    target: 'import',
    primary: false
  },
  {
    id: 'watch-tutorial',
    title: 'Watch Tutorial',
    description: 'Learn the basics with our guide',
    icon: '🎥',
    action: 'external',
    target: 'https://docs.designos.com/tutorial',
    primary: false
  }
]

// Dynamic Content Getters
export const getDynamicContent = {
  featuredProjects: getFeaturedProjects,
  designTools: getDesignTools,
  galleryItems: getGalleryItems,
  features: getFeatures,
  companyData: getCompanyData,
  pricingPlans: getPricingPlans,
  testimonials: getTestimonials,
  faq: getFAQ,
  quickActions: getQuickActions,
  frameworks: getFrameworks,
  styles: getDesignStyles,
  modes: getDesignModes,
  industries: getIndustries,
  colorThemes: getColorThemes,
  devicePresets: getDevicePresets,
  quickPrompts: getQuickPrompts,
  replicateModels: getReplicateModels,
  shuffleOptions: getShuffleOptions,
  exportOptions: getExportOptions,
  deploymentPlatforms: getDeploymentPlatforms
}

// Content Filtering and Sorting
export const filterContent = <T extends Record<string, any>>(
  items: T[],
  filters: {
    search?: string
    category?: string
    tags?: string[]
    status?: string
  }
): T[] => {
  return items.filter(item => {
    if (filters.search) {
      const searchLower = filters.search.toLowerCase()
      const searchableFields = ['name', 'title', 'description', 'content']
      const matchesSearch = searchableFields.some(field => 
        item[field] && item[field].toLowerCase().includes(searchLower)
      )
      if (!matchesSearch) return false
    }

    if (filters.category && item.category !== filters.category) {
      return false
    }

    if (filters.tags && filters.tags.length > 0) {
      const itemTags = item.tags || []
      const hasMatchingTag = filters.tags.some(tag => itemTags.includes(tag))
      if (!hasMatchingTag) return false
    }

    if (filters.status && item.status !== filters.status) {
      return false
    }

    return true
  })
}

export const sortContent = <T extends Record<string, any>>(
  items: T[],
  sortBy: 'name' | 'date' | 'popularity' | 'status',
  order: 'asc' | 'desc' = 'desc'
): T[] => {
  return [...items].sort((a, b) => {
    let aValue: any = a[sortBy]
    let bValue: any = b[sortBy]

    if (sortBy === 'date') {
      aValue = new Date(aValue).getTime()
      bValue = new Date(bValue).getTime()
    }

    if (typeof aValue === 'string') {
      aValue = aValue.toLowerCase()
      bValue = bValue.toLowerCase()
    }

    if (order === 'asc') {
      return aValue < bValue ? -1 : aValue > bValue ? 1 : 0
    } else {
      return aValue > bValue ? -1 : aValue < bValue ? 1 : 0
    }
  })
}

// Onboarding Form Data
export const getOnboardingFields = () => [
  {
    id: 'firstName',
    label: 'First Name',
    type: 'text',
    placeholder: 'Enter your first name',
    required: true,
    order: 1
  },
  {
    id: 'lastName',
    label: 'Last Name',
    type: 'text',
    placeholder: 'Enter your last name',
    required: true,
    order: 2
  },
  {
    id: 'company',
    label: 'Company (Optional)',
    type: 'text',
    placeholder: 'Enter your company',
    required: false,
    order: 3
  },
  {
    id: 'role',
    label: 'Your Role',
    type: 'select',
    placeholder: 'Select your role',
    required: true,
    order: 4
  },
  {
    id: 'experience',
    label: 'Experience Level',
    type: 'select',
    placeholder: 'Select experience level',
    required: true,
    order: 5
  }
]

export const getRoleOptions = () => [
  {
    value: 'designer',
    label: 'Designer',
    description: 'UI/UX, graphic, or product designer'
  },
  {
    value: 'developer',
    label: 'Developer',
    description: 'Frontend, backend, or full-stack developer'
  },
  {
    value: 'manager',
    label: 'Manager',
    description: 'Product, project, or design manager'
  },
  {
    value: 'other',
    label: 'Other',
    description: 'Any other role or discipline'
  }
]

export const getExperienceOptions = () => [
  {
    value: 'beginner',
    label: 'Beginner',
    description: 'Just starting with design'
  },
  {
    value: 'intermediate',
    label: 'Intermediate',
    description: 'Some design experience'
  },
  {
    value: 'advanced',
    label: 'Advanced',
    description: 'Experienced designer'
  },
  {
    value: 'expert',
    label: 'Expert',
    description: 'Professional designer'
  }
]
