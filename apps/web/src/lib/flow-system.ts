/**
 * Unified Flow Management System for DesignOS
 * Centralizes all app flows, navigation, and data management
 */

import { useRouter } from 'next/navigation'
import { useAuth } from '@/hooks/use-auth'
import { useState, useEffect } from 'react'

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
    requiresOnboarding: true
  },
  {
    id: 'ai-generator',
    label: 'AI Generator',
    href: '/ai-generator',
    icon: 'Sparkles',
    requiresAuth: true,
    requiresOnboarding: true
  },
  {
    id: 'projects',
    label: 'Projects',
    href: '/projects',
    icon: 'Folder',
    requiresAuth: true,
    requiresOnboarding: true
  },
  {
    id: 'billing',
    label: 'Billing',
    href: '/billing',
    icon: 'CreditCard',
    requiresAuth: true,
    requiresOnboarding: true
  },
  {
    id: 'settings',
    label: 'Settings',
    href: '/settings',
    icon: 'Settings',
    requiresAuth: true,
    requiresOnboarding: true
  }
]

// Design Frameworks
export const DESIGN_FRAMEWORKS = [
  { value: 'html', label: 'HTML', description: 'Pure HTML with inline styles' },
  { value: 'react', label: 'React', description: 'React components with JSX' },
  { value: 'nextjs', label: 'Next.js', description: 'Next.js with SSR/SSG' },
  { value: 'vue', label: 'Vue', description: 'Vue.js components' },
  { value: 'angular', label: 'Angular', description: 'Angular components' },
  { value: 'svelte', label: 'Svelte', description: 'Svelte components' }
]

// Design Styles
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

// Design Modes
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

// Industries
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

// Color Themes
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

// Quick Prompts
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

// Shuffle Options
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

// Export Options
export const EXPORT_OPTIONS = [
  { 
    value: 'html', 
    label: 'HTML', 
    description: 'Standalone HTML file',
    icon: 'globe'
  },
  { 
    value: 'react', 
    label: 'React', 
    description: 'React components',
    icon: 'code'
  },
  { 
    value: 'nextjs', 
    label: 'Next.js', 
    description: 'Next.js app',
    icon: 'code'
  },
  { 
    value: 'vue', 
    label: 'Vue', 
    description: 'Vue components',
    icon: 'code'
  },
  { 
    value: 'figma', 
    label: 'Figma', 
    description: 'Figma design file',
    icon: 'pen-tool'
  },
  { 
    value: 'sketch', 
    label: 'Sketch', 
    description: 'Sketch design file',
    icon: 'pen-tool'
  }
]

// Deployment Platforms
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
  github: {
    name: 'GitHub Pages',
    url: 'https://github.com/new',
    description: 'Deploy to GitHub Pages'
  },
  codesandbox: {
    name: 'CodeSandbox',
    url: 'https://codesandbox.io/s',
    description: 'Open in CodeSandbox'
  }
}

// Main Flow Manager Hook
export function useFlowManager() {
  const router = useRouter()
  const { isSignedIn, user } = useAuth()
  const [onboardingStatus, setOnboardingStatus] = useState<boolean | null>(null)
  const [statusChecked, setStatusChecked] = useState(false)

  // Check onboarding status from database
  useEffect(() => {
    // Only proceed if user is definitely signed in and has an ID
    if (isSignedIn === true && user?.id && !statusChecked) {
      setStatusChecked(true)
      
      // Check if Supabase is configured
      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
      const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
      
      if (!supabaseUrl || !supabaseAnonKey || supabaseUrl === 'undefined' || supabaseAnonKey === 'undefined') {
        console.warn('Supabase not configured, using Clerk metadata fallback')
        // Fallback to Clerk metadata directly
        if (user?.publicMetadata?.onboardingCompleted) {
          setOnboardingStatus(true)
        } else {
          setOnboardingStatus(false)
        }
        return
      }
      
      // Only fetch if user is properly authenticated
      // Use a timeout to prevent hanging requests
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 3000) // 3 second timeout
      
      fetch('/api/user/onboarding-status', {
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        signal: controller.signal
      })
        .then(res => {
          clearTimeout(timeoutId) // Clear timeout
          if (!res.ok) {
            if (res.status === 401) {
              console.warn('User not authenticated for onboarding status check')
              // Fallback to Clerk metadata
              if (user?.publicMetadata?.onboardingCompleted) {
                setOnboardingStatus(true)
              } else {
                setOnboardingStatus(false)
              }
              return
            }
            throw new Error(`HTTP error! status: ${res.status}`)
          }
          return res.json()
        })
        .then(data => {
          clearTimeout(timeoutId) // Ensure timeout is cleared
          if (data) {
            console.log('Onboarding status response:', data)
            setOnboardingStatus(data.hasCompletedOnboarding)
          }
        })
        .catch(error => {
          clearTimeout(timeoutId) // Clear timeout on error
          // Don't log abort errors as they're expected behavior
          if (error.name !== 'AbortError') {
            console.error('Error checking onboarding status:', error)
          }
          // Fallback: check Clerk metadata directly
          if (user?.publicMetadata?.onboardingCompleted) {
            setOnboardingStatus(true)
          } else {
            setOnboardingStatus(false)
          }
        })
    } else if (!isSignedIn) {
      setOnboardingStatus(false)
      setStatusChecked(false)
    }
  }, [isSignedIn, statusChecked, user])

  const getUserRole = (): UserRole => {
    // This would typically come from user metadata or subscription service
    return (user?.publicMetadata?.role as UserRole) || 'free'
  }

  const hasCompletedOnboarding = (): boolean => {
    // Return true only if onboarding is confirmed completed
    // Return false if not completed or still loading
    return onboardingStatus === true
  }

  const isOnboardingLoading = (): boolean => {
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
