/**
 * Unified Flow Management System for DesignOS
 * Centralizes all app flows, navigation, and data management
 */

'use client'

import { useRouter } from 'next/navigation'
import { useUnifiedAuth } from '@/hooks/use-unified-auth'
import { useState, useEffect } from 'react'

interface User {
  id: string
  uuid: string
  email: string
  name: string
  avatar?: string
  plan: string
  emailVerified: boolean
  authProvider: 'local' | 'google' | 'Code2' | 'apple'
  hasCompletedOnboarding: boolean
  lastLoginAt?: string
  createdAt?: string
}

// Flow Types
export type FlowType = 
  | 'auth' 
  | 'onboarding' 
  | 'dashboard' 
  | 'ai-generator' 
  | 'projects' 
  | 'editor' 
  | 'billing' 
  | 'settings'
  | 'public-project'
  | 'hero-builder'
  | 'showcase-studio'

export type UserRole = 'free' | 'pro' | 'enterprise'

export interface FlowConfig {
  requiresAuth: boolean
  requiresOnboarding: boolean
  minRole?: UserRole
  redirectPath?: string
  title?: string
  description?: string
}

export interface NavigationItem {
  id: string
  label: string
  href: string
  icon?: string
  requiresAuth?: boolean
  requiresOnboarding?: boolean
  minRole?: UserRole
  external?: boolean
  isAction?: boolean
}

export interface ProjectData {
  id: string
  name: string
  description: string
  thumbnail: string
  framework: string
  lastModified: string
  status: 'published' | 'draft'
  htmlContent?: string
  componentTree?: any
  canvasState?: any
  metadata?: any
}

export interface DesignData {
  id: string
  prompt: string
  html: string
  timestamp: Date
  mode: string
  styles: string[]
  name: string
  description?: string
  framework?: string
  colorTheme?: string
  industry?: string
  tags?: string[]
  userId?: string
  createdAt?: string
  updatedAt?: string
}

// Flow Configuration Map
export const FLOW_CONFIGS: Record<FlowType, FlowConfig> = {
  auth: {
    requiresAuth: false,
    requiresOnboarding: false,
    title: 'Authentication',
    description: 'Sign in or create an account to get started'
  },
  onboarding: {
    requiresAuth: true,
    requiresOnboarding: false,
    title: 'Welcome to DesignOS',
    description: 'Let us help you get set up'
  },
  dashboard: {
    requiresAuth: true,
    requiresOnboarding: true,
    title: 'Dashboard',
    description: 'Manage your design projects'
  },
  'ai-generator': {
    requiresAuth: true,
    requiresOnboarding: true,
    title: 'AI Generator',
    description: 'Create designs with AI'
  },
  projects: {
    requiresAuth: true,
    requiresOnboarding: true,
    title: 'Projects',
    description: 'Your design projects'
  },
  editor: {
    requiresAuth: true,
    requiresOnboarding: true,
    title: 'Editor',
    description: 'Edit your design'
  },
  billing: {
    requiresAuth: true,
    requiresOnboarding: true,
    title: 'Billing',
    description: 'Manage your subscription'
  },
  settings: {
    requiresAuth: true,
    requiresOnboarding: true,
    title: 'Settings',
    description: 'Account and application settings'
  },
  'public-project': {
    requiresAuth: false,
    requiresOnboarding: false,
    title: 'Project View',
    description: 'View published project'
  },
  'hero-builder': {
    requiresAuth: true,
    requiresOnboarding: true,
    title: 'Hero Builder',
    description: 'Create cinematic hero sections'
  },
  'showcase-studio': {
    requiresAuth: true,
    requiresOnboarding: true,
    title: 'Showcase Studio',
    description: 'Build logowalls and showcases'
  }
}

// Navigation Configuration
export const NAVIGATION_ITEMS: NavigationItem[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    href: '/dashboard',
    icon: 'Layout',
    requiresAuth: true,
    requiresOnboarding: false
  },
  {
    id: 'ai-generator',
    label: 'AI Generator',
    href: '/ai-generator',
    icon: 'Sparkles',
    requiresAuth: true,
    requiresOnboarding: false
  },
  {
    id: 'projects',
    label: 'My Projects',
    href: '/projects',
    icon: 'Folder',
    requiresAuth: true,
    requiresOnboarding: false
  },
  {
    id: 'billing',
    label: 'Billing',
    href: '/billing',
    icon: 'CreditCard',
    requiresAuth: true,
    requiresOnboarding: false
  },
  {
    id: 'settings',
    label: 'Settings',
    href: '/settings',
    icon: 'Settings',
    requiresAuth: true,
    requiresOnboarding: false
  },
  {
    id: 'hero-builder',
    label: 'Hero Builder',
    href: '/hero-builder',
    icon: 'Zap',
    requiresAuth: true,
    requiresOnboarding: true
  },
  {
    id: 'new-project',
    label: 'New Project',
    href: '#', // Will be handled by special function
    icon: 'Plus',
    requiresAuth: true,
    requiresOnboarding: false,
    isAction: true // Special flag for action items
  },
  {
    id: 'showcase-studio',
    label: 'Showcase Studio',
    href: '/showcase-studio',
    icon: 'Layout',
    requiresAuth: true,
    requiresOnboarding: true
  }
]

// Design Frameworks - These should be moved to database/config in production
export const DESIGN_FRAMEWORKS = [
  { value: 'html', label: 'HTML', description: 'Pure HTML with inline styles' },
  { value: 'react', label: 'React', description: 'React components with JSX' },
  { value: 'nextjs', label: 'Next.js', description: 'Next.js with SSR/SSG' },
  { value: 'vue', label: 'Vue', description: 'Vue.js components' },
  { value: 'angular', label: 'Angular', description: 'Angular components' },
  { value: 'svelte', label: 'Svelte', description: 'Svelte components' }
]

// Note: Move DESIGN_FRAMEWORKS to database table 'design_frameworks' for full data-driven approach

// Design Styles - These should be moved to database/config in production
export const DESIGN_STYLES = [
  { value: 'modern', label: 'Modern', description: 'Clean and contemporary' },
  { value: 'minimal', label: 'Minimal', description: 'Simple and focused' },
  { value: 'bold', label: 'Bold', description: 'Strong and impactful' },
  { value: 'elegant', label: 'Elegant', description: 'Sophisticated and refined' },
  { value: 'glassmorphism', label: 'Glassmorphism', description: 'Frosted glass effects' },
  { value: 'dark-luxury', label: 'Dark Luxury', description: 'Premium dark theme' },
  { value: 'neon-brutalist', label: 'Neon Brutalist', description: 'Bold neon colors' },
  { value: 'soft-organic', label: 'Soft Organic', description: 'Natural and flowing' },
  { value: 'tech-minimal', label: 'Tech Minimal', description: 'Clean tech aesthetic' },
  { value: 'aurora', label: 'Aurora', description: 'Northern lights effects' },
  { value: 'editorial', label: 'Editorial', description: 'Magazine-style layout' },
  { value: '3d-depth', label: '3D Depth', description: 'Three-dimensional effects' },
  { value: 'retro-future', label: 'Retro Future', description: 'Vintage futurism' },
  { value: 'bento-grid', label: 'Bento Grid', description: 'Grid-based layout' }
]

// Note: Move DESIGN_STYLES to database table 'design_styles' for full data-driven approach

// Design Modes - These should be moved to database/config in production
export const DESIGN_MODES = [
  { value: 'landing-page', label: 'Landing Page', description: 'Marketing landing page' },
  { value: 'dashboard', label: 'Dashboard', description: 'Analytics dashboard' },
  { value: 'portfolio', label: 'Portfolio', description: 'Personal portfolio' },
  { value: 'mobile-app', label: 'Mobile App UI', description: 'Mobile application interface' },
  { value: 'component-library', label: 'Component Library', description: 'Reusable components' },
  { value: 'marketing-site', label: 'Marketing Site', description: 'Full marketing website' },
  { value: 'ecommerce', label: 'E-commerce', description: 'Online store' },
  { value: 'blog', label: 'Blog', description: 'Blog or publication' },
  { value: 'saas', label: 'SaaS', description: 'Software as a service' }
]

// Note: Move DESIGN_MODES to database table 'design_modes' for full data-driven approach

// Industries - These should be moved to database/config in production
export const INDUSTRIES = [
  { value: 'any', label: 'Any Industry' },
  { value: 'saas', label: 'SaaS' },
  { value: 'ecommerce', label: 'E-commerce' },
  { value: 'portfolio', label: 'Portfolio' },
  { value: 'blog', label: 'Blog' },
  { value: 'landing', label: 'Landing Page' },
  { value: 'dashboard', label: 'Dashboard' },
  { value: 'mobile-app', label: 'Mobile App' },
  { value: 'agency', label: 'Agency' },
  { value: 'startup', label: 'Startup' },
  { value: 'enterprise', label: 'Enterprise' },
  { value: 'education', label: 'Education' },
  { value: 'healthcare', label: 'Healthcare' }
]

// Note: Move INDUSTRIES to database table 'industries' for full data-driven approach

// Color Themes - These should be moved to database/config in production
export const COLOR_THEMES = [
  { value: 'auto', label: 'Auto', description: 'AI-selected colors' },
  { value: 'blue-purple', label: 'Blue to Purple', description: 'Cool gradient' },
  { value: 'green-teal', label: 'Green to Teal', description: 'Fresh gradient' },
  { value: 'orange-pink', label: 'Orange to Pink', description: 'Warm gradient' },
  { value: 'red-yellow', label: 'Red to Yellow', description: 'Vibrant gradient' },
  { value: 'monochrome', label: 'Monochrome', description: 'Black and white' },
  { value: 'gold-black', label: 'Gold & Black', description: 'Luxury theme' },
  { value: 'pastel', label: 'Pastel', description: 'Soft colors' }
]

// Note: Move COLOR_THEMES to database table 'color_themes' for full data-driven approach

// Device Presets
export const DEVICE_PRESETS = [
  { 
    name: 'Desktop', 
    width: '1280px', 
    height: '720px',
    scale: 0.8, 
    category: 'desktop'
  },
  { 
    name: 'Tablet', 
    width: '768px', 
    height: '1024px',
    scale: 0.9, 
    category: 'tablet'
  },
  { 
    name: 'Mobile', 
    width: '375px', 
    height: '667px',
    scale: 1.2, 
    category: 'mobile'
  },
  { 
    name: 'Ultrawide', 
    width: '2560px', 
    height: '1080px',
    scale: 0.6, 
    category: 'desktop'
  }
]

// Quick Prompts - These should be moved to database/config in production
export const QUICK_PROMPTS = [
  'Create a modern SaaS landing page with hero section, features, pricing, and testimonials',
  'Design a dark-themed dashboard with sidebar navigation, charts, and KPI cards',
  'Build a luxury e-commerce product page with editorial layout and premium typography',
  'Create a mobile app UI landing page with phone mockup and feature showcase',
  'Design a portfolio website with project gallery and smooth animations',
  'Build a tech startup landing page with gradient backgrounds and modern typography',
  'Create an elegant blog layout with typography focus and reading optimization',
  'Design a fintech dashboard with real-time data visualization and clean interface'
]

// Note: Move QUICK_PROMPTS to database table 'quick_prompts' for full data-driven approach

// Replicate AI Models
export const REPLICATE_MODELS = [
  {
    id: 'stability-ai/sdxl',
    name: 'SDXL',
    provider: 'Stability AI',
    description: 'High-quality image generation with excellent detail and style',
    category: 'image-generation',
    features: ['High resolution', 'Style control', 'Multiple aspect ratios'],
    defaultInputs: {
      num_outputs: 1,
      aspect_ratio: "1:1",
      output_format: "webp",
      output_quality: 80,
      negative_prompt: "",
      num_inference_steps: 25,
      guidance_scale: 7.5
    },
    pricing: {
      costPerGeneration: 0.04,
      currency: 'USD'
    },
    tags: ['photorealistic', 'artistic', 'high-quality', 'versatile']
  },
  {
    id: 'stability-ai/stable-diffusion-3',
    name: 'Stable Diffusion 3',
    provider: 'Stability AI',
    description: 'Latest generation with improved prompt following and quality',
    category: 'image-generation',
    features: ['Advanced prompt understanding', 'Better composition', 'Reduced artifacts'],
    defaultInputs: {
      num_outputs: 1,
      aspect_ratio: "1:1",
      output_format: "webp",
      output_quality: 80,
      negative_prompt: "",
      num_inference_steps: 28,
      guidance_scale: 7.5
    },
    pricing: {
      costPerGeneration: 0.05,
      currency: 'USD'
    },
    tags: ['latest', 'prompt-following', 'composition', 'clean']
  },
  {
    id: 'black-forest-labs/flux-1.1-pro',
    name: 'FLUX.1.1 Pro',
    provider: 'Black Forest Labs',
    description: 'Professional-grade image generation with exceptional quality',
    category: 'image-generation',
    features: ['Professional quality', 'Detail enhancement', 'Style consistency'],
    defaultInputs: {
      num_outputs: 1,
      aspect_ratio: "1:1",
      output_format: "webp",
      output_quality: 80,
      guidance_scale: 3.5,
      num_inference_steps: 28
    },
    pricing: {
      costPerGeneration: 0.06,
      currency: 'USD'
    },
    tags: ['professional', 'high-detail', 'consistent', 'premium']
  },
  {
    id: 'black-forest-labs/flux-schnell',
    name: 'FLUX Schnell',
    provider: 'Black Forest Labs',
    description: 'Fast generation with good quality for rapid iteration',
    category: 'image-generation',
    features: ['Fast generation', 'Quick iteration', 'Good quality'],
    defaultInputs: {
      num_outputs: 1,
      aspect_ratio: "1:1",
      output_format: "webp",
      guidance_scale: 3.5,
      num_inference_steps: 4
    },
    pricing: {
      costPerGeneration: 0.02,
      currency: 'USD'
    },
    tags: ['fast', 'quick', 'iteration', 'efficient']
  },
  {
    id: 'recraft-ai/recraft-v3',
    name: 'Recraft V3',
    provider: 'Recraft AI',
    description: 'Design-focused generation perfect for UI/UX and marketing',
    category: 'image-generation',
    features: ['Design optimized', 'UI/UX focused', 'Marketing materials'],
    defaultInputs: {
      num_outputs: 1,
      aspect_ratio: "1:1",
      output_format: "webp",
      output_quality: 80,
      guidance_scale: 7.5,
      num_inference_steps: 25
    },
    pricing: {
      costPerGeneration: 0.045,
      currency: 'USD'
    },
    tags: ['design', 'ui', 'ux', 'marketing', 'professional']
  },
  {
    id: 'ideogram-ai/ideogram-v2',
    name: 'Ideogram V2',
    provider: 'Ideogram AI',
    description: 'Excellent text generation and typography in images',
    category: 'image-generation',
    features: ['Text generation', 'Typography', 'Logo design', 'Posters'],
    defaultInputs: {
      num_outputs: 1,
      aspect_ratio: "1:1",
      output_format: "webp",
      output_quality: 80,
      guidance_scale: 7.5,
      num_inference_steps: 25
    },
    pricing: {
      costPerGeneration: 0.04,
      currency: 'USD'
    },
    tags: ['text', 'typography', 'logo', 'poster', 'design']
  }
]

// Shuffle Options - These should be moved to database/config in production
export const SHUFFLE_OPTIONS = [
  { 
    id: 'colors', 
    label: 'Colors', 
    description: 'Change color scheme',
    icon: 'palette'
  },
  { 
    id: 'typography', 
    label: 'Typography', 
    description: 'Update fonts and text styles',
    icon: 'type'
  },
  { 
    id: 'layout', 
    label: 'Layout', 
    description: 'Rearrange elements',
    icon: 'layout'
  },
  { 
    id: 'animations', 
    label: 'Animations', 
    description: 'Add motion effects',
    icon: 'play'
  },
  { 
    id: 'style', 
    label: 'Style', 
    description: 'Complete visual overhaul',
    icon: 'sparkles'
  },
  { 
    id: 'content', 
    label: 'Content', 
    description: 'Update text and images',
    icon: 'edit'
  }
]

// Export Options - These should be moved to database/config in production
export const EXPORT_OPTIONS = [
  {
    id: 'html',
    label: 'HTML',
    description: 'Export as static HTML files',
    extension: '.html',
    mimeType: 'text/html'
  },
  {
    id: 'react',
    label: 'React Components',
    description: 'Export as React components',
    extension: '.jsx',
    mimeType: 'text/jsx'
  },
  {
    id: 'react-tailwind',
    label: 'React + Tailwind',
    description: 'React components with Tailwind CSS',
    extension: '.tsx',
    mimeType: 'text/tsx'
  },
  {
    id: 'nextjs',
    label: 'Next.js',
    description: 'Export as Next.js pages',
    extension: '.tsx',
    mimeType: 'text/tsx'
  },
  {
    id: 'vue',
    label: 'Vue Components',
    description: 'Export as Vue components',
    extension: '.vue',
    mimeType: 'text/vue'
  },
  {
    id: 'css',
    label: 'CSS',
    description: 'Export CSS stylesheets',
    extension: '.css',
    mimeType: 'text/css'
  },
  {
    id: 'json',
    label: 'JSON',
    description: 'Export design as JSON',
    extension: '.json',
    mimeType: 'application/json'
  },
  {
    id: 'figma',
    label: 'Figma',
    description: 'Export to Figma format',
    extension: '.fig',
    mimeType: 'application/json'
  },
  {
    id: 'sketch',
    label: 'Sketch',
    description: 'Export to Sketch format',
    extension: '.sketch',
    mimeType: 'application/json'
  }
]

// Note: Move EXPORT_OPTIONS to database table 'export_options' for full data-driven approach

// Deployment Platforms - These should be moved to database/config in production
export const DEPLOYMENT_PLATFORMS = {
  vercel: {
    name: 'Vercel',
    url: 'https://vercel.com/new',
    description: 'Deploy to Vercel'
  },
  netlify: {
    name: 'Netlify',
    url: 'https://app.netlify.com/drop',
    description: 'Deploy to Netlify'
  },
  Code2: {
    name: 'Code2 Pages',
    url: 'https://Code2.com/new',
    description: 'Deploy to Code2 Pages'
  },
  codesandbox: {
    name: 'CodeSandbox',
    url: 'https://codesandbox.io/s',
    description: 'Open in CodeSandbox'
  }
}

// Note: Move DEPLOYMENT_PLATFORMS to database table 'deployment_platforms' for full data-driven approach

// Main Flow Manager Hook
export function useFlowManager() {
  const router = useRouter()
  const { isSignedIn, user, isLoading: authLoading } = useUnifiedAuth()
  const [onboardingStatus, setOnboardingStatus] = useState<boolean | null>(null)
  const [statusChecked, setStatusChecked] = useState(false)

  // Check onboarding status from database
  useEffect(() => {
    // Only proceed if user is definitely signed in and has an ID
    if (isSignedIn === true && user?.id && !statusChecked) {
      setStatusChecked(true)
      
      console.log('Flow Manager: Using existing user data for onboarding status')
      
      // Use existing user data instead of making additional API calls
      console.log('Flow Manager: User data received:', {
        user: user,
        hasCompletedOnboarding: user?.hasCompletedOnboarding,
        userId: user?.id,
        plan: user?.plan
      })
      
      // Ensure onboarding status is set correctly based on user data
      const onboardingCompleted = user?.hasCompletedOnboarding === true
      setOnboardingStatus(onboardingCompleted)
      
      if (onboardingCompleted) {
        console.log('Flow Manager: Onboarding completed (from user data)')
      } else {
        console.log('Flow Manager: Onboarding not completed (from user data)')
      }
      
    // DO NOT hard-reset onboardingStatus to false while auth is still loading!
    // This previously caused premature false negatives across the application.
    } else if (!authLoading && !isSignedIn) {
      setOnboardingStatus(false)
      setStatusChecked(false)
    }
  }, [isSignedIn, authLoading, statusChecked, user])

  // Note: Custom event listeners removed - using direct API calls for more reliable refresh

  const getUserRole = (): UserRole => {
    // Default to 'free' if no user or role is specified
    return (user?.plan as UserRole) || 'free'
  }

  const hasCompletedOnboarding = (): boolean => {
    // Return true only if onboarding is confirmed completed
    // Return false if not completed or still loading
    console.log('Flow Manager: hasCompletedOnboarding called, returning:', onboardingStatus === true, {
      onboardingStatus,
      isSignedIn,
      userHasCompletedOnboarding: user?.hasCompletedOnboarding
    })
    return onboardingStatus === true
  }

  const isOnboardingLoading = (): boolean => {
    // If the auth framework itself is still loading, onboarding checks are blocked and must also be loading.
    if (authLoading) return true;
    return onboardingStatus === null && isSignedIn === true
  }

  const shouldWaitForOnboarding = (): boolean => {
    // Helper function to determine if we should wait for onboarding status
    // This prevents redirect loops during loading
    return isOnboardingLoading()
  }

  const canAccessFlow = (flow: FlowType): boolean => {
    const config = FLOW_CONFIGS[flow]
    
    if (config.requiresAuth && !isSignedIn) {
      return false
    }
    
    if (config.requiresOnboarding && !hasCompletedOnboarding()) {
      return false
    }
    
    if (config.minRole) {
      const userRole = getUserRole()
      const roleHierarchy = { free: 0, pro: 1, enterprise: 2 }
      return roleHierarchy[userRole] >= roleHierarchy[config.minRole]
    }
    
    return true
  }

  const navigateToFlow = (flow: FlowType, params?: Record<string, string>) => {
    const config = FLOW_CONFIGS[flow]
    
    // Check if user can access this flow
    if (!canAccessFlow(flow)) {
      // Redirect to appropriate flow
      if (config.requiresAuth && !isSignedIn) {
        router.push('/sign-in')
      } else if (config.requiresOnboarding && !hasCompletedOnboarding()) {
        router.push('/onboarding')
      } else if (config.minRole) {
        router.push('/billing')
      }
      return
    }

    // Navigate to the flow
    let path = config.redirectPath || `/${flow}`
    
    if (params) {
      const queryString = new URLSearchParams(params).toString()
      path += queryString ? `?${queryString}` : ''
    }
    
    router.push(path)
  }

  const navigateToDesignFlow = () => {
    if (!isSignedIn) {
      router.push('/sign-in')
      return
    }
    
    if (!hasCompletedOnboarding()) {
      router.push('/onboarding')
      return
    }
    
    router.push('/ai-generator')
  }

  const createNewProject = async () => {
    if (!isSignedIn) {
      router.push('/sign-in')
      return
    }
    
    if (!hasCompletedOnboarding()) {
      router.push('/onboarding')
      return
    }
    
    try {
      const response = await fetch('/api/projects', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify({
          name: 'New Project',
          description: 'Start creating your design',
          framework: 'HTML'
        })
      })
      
      if (response.ok) {
        const data = await response.json()
        console.log('Project created successfully:', data.project.id)
        router.push(`/editor/${data.project.id}`)
      } else {
        const errorData = await response.json().catch(() => ({}))
        console.error('Failed to create project:', response.status, errorData.error || 'Unknown error')
      }
    } catch (error) {
      console.error('Error creating project:', error)
    }
  }

  const getAccessibleNavigation = (): NavigationItem[] => {
    return NAVIGATION_ITEMS.filter(item => {
      if (item.requiresAuth && !isSignedIn) return false
      if (item.requiresOnboarding && !hasCompletedOnboarding()) return false
      if (item.minRole) {
        const userRole = getUserRole()
        const roleHierarchy = { free: 0, pro: 1, enterprise: 2 }
        return roleHierarchy[userRole] >= roleHierarchy[item.minRole]
      }
      return true
    })
  }

  const getFlowConfig = (flow: FlowType): FlowConfig => {
    return FLOW_CONFIGS[flow]
  }

  return {
    navigateToFlow,
    navigateToDesignFlow,
    createNewProject,
    canAccessFlow,
    getAccessibleNavigation,
    getFlowConfig,
    getUserRole,
    hasCompletedOnboarding,
    isOnboardingLoading,
    isSignedIn,
    user
  }
}

// Helper for safe config fetching
const safeConfigFetch = async <T>(url: string, fallback: T): Promise<T> => {
  try {
    const response = await fetch(url, { 
      cache: 'force-cache', 
      next: { revalidate: 3600 } 
    })
    
    if (!response.ok) return fallback
    
    const contentType = response.headers.get('content-type')
    if (!contentType || !contentType.includes('application/json')) {
      console.warn(`[Flow System] Config route ${url} returned non-JSON response:`, contentType)
      return fallback
    }
    
    return await response.json()
  } catch (error) {
    console.error(`[Flow System] Failed to fetch config from ${url}:`, error)
    return fallback
  }
}

// Getter functions for configuration data (to be used with database APIs)
export const getFrameworks = async () => {
  const data = await safeConfigFetch('/api/config/frameworks', { frameworks: DESIGN_FRAMEWORKS })
  return data.frameworks && data.frameworks.length > 0 ? data.frameworks : DESIGN_FRAMEWORKS
}

export const getDesignStyles = async () => {
  const data = await safeConfigFetch('/api/config/styles', { styles: DESIGN_STYLES })
  return data.styles && data.styles.length > 0 ? data.styles : DESIGN_STYLES
}

export const getDesignModes = async () => {
  const data = await safeConfigFetch('/api/config/modes', { modes: DESIGN_MODES })
  return data.modes && data.modes.length > 0 ? data.modes : DESIGN_MODES
}

export const getIndustries = async () => {
  const data = await safeConfigFetch('/api/config/industries', { industries: INDUSTRIES })
  return data.industries && data.industries.length > 0 ? data.industries : INDUSTRIES
}

export const getColorThemes = async () => {
  const data = await safeConfigFetch('/api/config/color-themes', { colorThemes: COLOR_THEMES })
  return data.colorThemes && data.colorThemes.length > 0 ? data.colorThemes : COLOR_THEMES
}

export const getDevicePresets = async () => {
  const data = await safeConfigFetch('/api/config/device-presets', { devicePresets: DEVICE_PRESETS })
  return data.devicePresets && data.devicePresets.length > 0 ? data.devicePresets : DEVICE_PRESETS
}

export const getQuickPrompts = async () => {
  const data = await safeConfigFetch('/api/config/quick-prompts', { quickPrompts: [] })
  return data.quickPrompts && data.quickPrompts.length > 0 ? data.quickPrompts.map((p: any) => p.prompt) : QUICK_PROMPTS
}

export const getReplicateModels = async () => {
  const data = await safeConfigFetch('/api/config/replicate-models', { models: REPLICATE_MODELS })
  return data.models && data.models.length > 0 ? data.models : REPLICATE_MODELS
}

export const getShuffleOptions = async () => {
  const data = await safeConfigFetch('/api/config/shuffle-options', { options: SHUFFLE_OPTIONS })
  return data.options && data.options.length > 0 ? data.options : SHUFFLE_OPTIONS
}

export const getExportOptions = async () => {
  const data = await safeConfigFetch('/api/config/export-options', { exportOptions: EXPORT_OPTIONS })
  return data.exportOptions && data.exportOptions.length > 0 ? data.exportOptions : EXPORT_OPTIONS
}

export const getDeploymentPlatforms = async () => {
  const data = await safeConfigFetch('/api/config/deployment-platforms', DEPLOYMENT_PLATFORMS as any)
  return data.platforms || data || DEPLOYMENT_PLATFORMS
}

// Utility Functions
export const generateProjectName = (prompt: string): string => {
  const words = prompt.split(' ').slice(0, 4).join(' ')
  return words.charAt(0).toUpperCase() + words.slice(1)
}

export const formatDate = (date: string | Date): string => {
  const d = new Date(date)
  return d.toLocaleDateString('en-US', { 
    month: 'short', 
    day: 'numeric', 
    year: 'numeric' 
  })
}

export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

export const truncateText = (text: string, maxLength: number): string => {
  if (text.length <= maxLength) return text
  return text.slice(0, maxLength) + '...'
}

export const getContrastColor = (hexColor: string): string => {
  // Convert hex to RGB
  const r = parseInt(hexColor.slice(1, 3), 16)
  const g = parseInt(hexColor.slice(3, 5), 16)
  const b = parseInt(hexColor.slice(5, 7), 16)
  
  // Calculate luminance
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255
  
  // Return black or white based on luminance
  return luminance > 0.5 ? '#000000' : '#FFFFFF'
}
