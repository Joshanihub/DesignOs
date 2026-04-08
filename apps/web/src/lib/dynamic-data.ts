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
  SHUFFLE_OPTIONS,
  EXPORT_OPTIONS,
  DEPLOYMENT_PLATFORMS
} from './flow-system'
import { supabaseAdmin, getSupabaseAdmin } from './supabase-client'

// Featured Projects Data - Fetch from database using Supabase
export const getFeaturedProjects = async (): Promise<Partial<ProjectData>[]> => {
  // Skip fetch during SSR
  if (typeof window === 'undefined') {
    return []
  }

  try {
    // Use Supabase client directly instead of API call
    const client = await getSupabaseAdmin()
    
    if (!client) {
      console.warn('Supabase admin client not available for featured projects')
      return []
    }
    
    const { data: projects, error } = await (client as any)
      .from('projects')
      .select('*')
      .limit(6)
      .order('created_at', { ascending: false })
    
    if (error) {
      console.error('Failed to fetch featured projects:', error)
      return []
    }
    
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
  
  return []
}

// Design Tools Data
export const getDesignTools = () => [
  {
    id: 'ai-generation',
    title: 'AI Generation',
    description: 'Generate designs with advanced AI assistance',
    icon: '🤖',
    features: ['Text-to-design', 'Style transfer', 'Auto-layout', 'Color palette generation'],
    link: '/ai-generator',
    category: 'ai',
    enabled: true
  },
  {
    id: 'code-export',
    title: 'Code Export',
    description: 'Export your projects as clean, production-ready code',
    icon: '💻',
    features: ['React/Next.js', 'Vue/Nuxt', 'HTML/CSS', 'Component library'],
    link: '/ai-generator',
    category: 'export',
    enabled: true
  },
  {
    id: 'design-tools',
    title: 'Design Tools',
    description: 'Professional design and customization tools',
    icon: '🎨',
    features: ['Vector editor', 'Typography tools', 'Color manager', 'Asset library'],
    link: '/dashboard',
    category: 'design',
    enabled: true
  },
  {
    id: 'collaboration',
    title: 'Collaboration',
    description: 'Real-time collaboration with your team',
    icon: '👥',
    features: ['Live editing', 'Version control', 'Comments', 'Share links'],
    link: '/dashboard',
    category: 'collaboration',
    enabled: true
  }
]

// Gallery Items Data - Fetch from database using Supabase
export const getGalleryItems = async () => {
  // Skip fetch during SSR
  if (typeof window === 'undefined') {
    return []
  }

  try {
    // Use Supabase client directly instead of API call
    const client = await getSupabaseAdmin()
    
    if (!client) {
      console.warn('Supabase admin client not available for gallery items')
      return []
    }
    
    const { data: projects, error } = await (client as any)
      .from('projects')
      .select('*')
      .limit(12)
      .order('created_at', { ascending: false })
    
    if (error) {
      console.error('Failed to fetch gallery items:', error)
      return []
    }
    
    return projects?.map((project: any, index: number) => ({
      id: project.id,
      title: project.name,
      category: project.framework,
      description: project.description,
      gradient: `gallery-img-${(index % 6) + 1}`,
      tags: [project.framework.toLowerCase(), project.status],
      featured: index < 3 // First 3 items are featured
    })) || []
  } catch (error) {
    console.error('Failed to fetch gallery items:', error)
    return []
  }
  
  return []
}

// Features Data
export const getFeatures = () => [
  {
    id: 'ai-powered',
    title: 'AI-Powered Generation',
    description: 'Transform your ideas into stunning designs with our advanced AI technology. Simply describe what you want, and watch as our AI creates professional-grade designs in seconds.',
    icon: '🤖',
    features: ['Text-to-design conversion', 'Multiple style options', 'Instant iterations', 'Smart suggestions'],
    highlight: true,
    category: 'core'
  },
  {
    id: 'real-time-collaboration',
    title: 'Real-Time Collaboration',
    description: 'Work together seamlessly with your team in real-time. Share designs, get feedback, and iterate together no matter where you are in the world.',
    icon: '👥',
    features: ['Live editing', 'Comment system', 'Version history', 'Share links'],
    highlight: false,
    category: 'collaboration'
  },
  {
    id: 'code-export',
    title: 'Code Export',
    description: 'Export your designs as clean, production-ready code. Choose from multiple frameworks and get pixel-perfect implementations every time.',
    icon: '💻',
    features: ['React/Next.js', 'Vue/Nuxt', 'HTML/CSS', 'Component libraries'],
    highlight: false,
    category: 'export'
  },
  {
    id: 'design-system',
    title: 'Design System',
    description: 'Maintain consistency across all your projects with our comprehensive design system. Reusable components, brand guidelines, and more.',
    icon: '🎨',
    features: ['Component library', 'Style guides', 'Brand tokens', 'Typography system'],
    highlight: false,
    category: 'design'
  },
  {
    id: 'cloud-storage',
    title: 'Cloud Storage',
    description: 'All your designs safely stored in the cloud with automatic backups. Access your work from anywhere and never lose your progress.',
    icon: '☁️',
    features: ['Auto-save', 'Version control', 'Unlimited storage', 'Offline mode'],
    highlight: false,
    category: 'storage'
  },
  {
    id: 'analytics',
    title: 'Analytics & Insights',
    description: 'Get detailed insights about your designs and user interactions. Make data-driven decisions to improve your design outcomes.',
    icon: '📊',
    features: ['Usage analytics', 'Performance metrics', 'User feedback', 'A/B testing'],
    highlight: false,
    category: 'analytics'
  }
]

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

// Pricing Data
export const getPricingPlans = () => [
  {
    id: 'free',
    name: 'Free',
    price: '$0',
    period: 'month',
    description: 'Perfect for trying out DesignOS',
    features: [
      '5 designs per month',
      'Basic templates',
      'Community support',
      'Export to HTML',
      'Basic AI generation'
    ],
    limitations: [
      'Limited to 5 designs/month',
      'Basic templates only',
      'Community support'
    ],
    cta: 'Start Free',
    popular: false
  },
  {
    id: 'pro',
    name: 'Pro',
    price: '$29',
    period: 'month',
    description: 'For professional designers and teams',
    features: [
      'Unlimited designs',
      'Premium templates',
      'Priority support',
      'Export to all formats',
      'Advanced AI features',
      'Collaboration tools',
      'Custom branding',
      'Version history'
    ],
    limitations: [],
    cta: 'Start Pro Trial',
    popular: true
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    price: 'Custom',
    period: 'month',
    description: 'For large teams and organizations',
    features: [
      'Everything in Pro',
      'Unlimited team members',
      'SSO & advanced security',
      'Dedicated support',
      'Custom integrations',
      'On-premise option',
      'SLA guarantee',
      'Custom training'
    ],
    limitations: [],
    cta: 'Contact Sales',
    popular: false
  }
]

// Testimonials Data
export const getTestimonials = () => [
  {
    id: 'testimonial-1',
    name: 'Alex Chen',
    role: 'Product Designer',
    company: 'Tech Company',
    content: 'DesignOS has revolutionized our design workflow. What used to take days now takes hours, and the quality is exceptional.',
    avatar: '/api/placeholder/avatar/alex',
    rating: 5
  },
  {
    id: 'testimonial-2',
    name: 'Jordan Rodriguez',
    role: 'Frontend Developer',
    company: 'Startup',
    content: 'The code export feature is a game-changer. I get pixel-perfect implementations every time, which saves me countless hours.',
    avatar: '/api/placeholder/avatar/jordan',
    rating: 5
  },
  {
    id: 'testimonial-3',
    name: 'Taylor Watson',
    role: 'Marketing Manager',
    company: 'Growth Co',
    content: 'Our landing pages have never looked better. The AI understands our brand and creates designs that convert.',
    avatar: '/api/placeholder/avatar/taylor',
    rating: 5
  }
]

// FAQ Data
export const getFAQ = () => [
  {
    id: 'faq-1',
    question: 'How does the AI generation work?',
    answer: 'Our AI uses advanced machine learning models trained on millions of designs. Simply describe what you want, and the AI creates a unique design based on your specifications, style preferences, and industry best practices.',
    category: 'ai'
  },
  {
    id: 'faq-2',
    question: 'Can I export my designs to code?',
    answer: 'Yes! DesignOS supports exporting to multiple frameworks including React, Next.js, Vue, and plain HTML. The generated code is clean, production-ready, and follows best practices.',
    category: 'export'
  },
  {
    id: 'faq-3',
    question: 'Is there a limit to how many designs I can create?',
    answer: 'Free users can create up to 5 designs per month. Pro users have unlimited designs, and Enterprise users have unlimited designs with additional team features.',
    category: 'pricing'
  },
  {
    id: 'faq-4',
    question: 'Can I collaborate with my team?',
    answer: 'Pro and Enterprise plans include real-time collaboration features. You can share designs, leave comments, and work together in real-time.',
    category: 'collaboration'
  },
  {
    id: 'faq-5',
    question: 'What happens to my designs if I cancel?',
    answer: 'Your designs are always accessible and you can export them at any time. However, you won\'t be able to create new designs or use premium features after cancellation.',
    category: 'billing'
  }
]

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
  frameworks: () => DESIGN_FRAMEWORKS,
  styles: () => DESIGN_STYLES,
  modes: () => DESIGN_MODES,
  industries: () => INDUSTRIES,
  colorThemes: () => COLOR_THEMES,
  devicePresets: () => DEVICE_PRESETS,
  quickPrompts: () => QUICK_PROMPTS,
  shuffleOptions: () => SHUFFLE_OPTIONS,
  exportOptions: () => EXPORT_OPTIONS,
  deploymentPlatforms: () => DEPLOYMENT_PLATFORMS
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
