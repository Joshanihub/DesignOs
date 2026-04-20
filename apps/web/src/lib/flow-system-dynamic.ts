/**
 * Dynamic Flow Management System for DesignOS
 * Replaces all hardcoded arrays with database-driven data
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
  authProvider: 'local' | 'google' | 'github' | 'apple'
  hasCompletedOnboarding: boolean
  lastLoginAt?: string
  createdAt?: string
}

// Flow Types (unchanged)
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

// Dynamic Data Interfaces
export interface DesignFramework {
  value: string
  label: string
  description: string
}

export interface DesignStyle {
  value: string
  label: string
  description: string
}

export interface DesignMode {
  value: string
  label: string
  description: string
}

export interface Industry {
  value: string
  label: string
  description?: string
}

export interface ColorTheme {
  value: string
  label: string
  description: string
}

export interface DevicePreset {
  name: string
  width: string
  height: string
  scale: number
  category: string
}

export interface QuickPrompt {
  id: string
  prompt: string
  category: string
}

export interface AIModel {
  id: string
  model_id: string
  name: string
  provider: string
  description: string
  category: string
  features: string[]
  default_inputs: any
  pricing: any
  tags: string[]
}

export interface ShuffleOption {
  id: string
  label: string
  description: string
  icon: string
}

export interface ExportOption {
  id: string
  label: string
  description: string
  extension: string
  mime_type: string
}

export interface DeploymentPlatform {
  id: string
  platform_id: string
  name: string
  url: string
  description: string
}

// Flow Configuration Map (unchanged)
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

// Dynamic Data Fetching Functions
export const getFrameworks = async (): Promise<DesignFramework[]> => {
  try {
    const response = await fetch('/api/config/frameworks', {
      cache: 'force-cache',
      next: { revalidate: 3600 } // Cache for 1 hour
    })
    
    if (!response.ok) {
      console.warn('Failed to fetch frameworks from API:', response.status)
      return []
    }
    
    const { frameworks } = await response.json()
    return frameworks || []
  } catch (error) {
    console.error('Failed to fetch frameworks:', error)
    return []
  }
}

export const getDesignStyles = async (): Promise<DesignStyle[]> => {
  try {
    const response = await fetch('/api/config/styles', {
      cache: 'force-cache',
      next: { revalidate: 3600 }
    })
    
    if (!response.ok) {
      console.warn('Failed to fetch design styles from API:', response.status)
      return []
    }
    
    const { styles } = await response.json()
    return styles || []
  } catch (error) {
    console.error('Failed to fetch design styles:', error)
    return []
  }
}

export const getDesignModes = async (): Promise<DesignMode[]> => {
  try {
    const response = await fetch('/api/config/modes', {
      cache: 'force-cache',
      next: { revalidate: 3600 }
    })
    
    if (!response.ok) {
      console.warn('Failed to fetch design modes from API:', response.status)
      return []
    }
    
    const { modes } = await response.json()
    return modes || []
  } catch (error) {
    console.error('Failed to fetch design modes:', error)
    return []
  }
}

export const getIndustries = async (): Promise<Industry[]> => {
  try {
    const response = await fetch('/api/config/industries', {
      cache: 'force-cache',
      next: { revalidate: 3600 }
    })
    
    if (!response.ok) {
      console.warn('Failed to fetch industries from API:', response.status)
      return []
    }
    
    const { industries } = await response.json()
    return industries || []
  } catch (error) {
    console.error('Failed to fetch industries:', error)
    return []
  }
}

export const getColorThemes = async (): Promise<ColorTheme[]> => {
  try {
    const response = await fetch('/api/config/color-themes', {
      cache: 'force-cache',
      next: { revalidate: 3600 }
    })
    
    if (!response.ok) {
      console.warn('Failed to fetch color themes from API:', response.status)
      return []
    }
    
    const { themes } = await response.json()
    return themes || []
  } catch (error) {
    console.error('Failed to fetch color themes:', error)
    return []
  }
}

export const getDevicePresets = async (): Promise<DevicePreset[]> => {
  try {
    const response = await fetch('/api/config/device-presets', {
      cache: 'force-cache',
      next: { revalidate: 3600 }
    })
    
    if (!response.ok) {
      console.warn('Failed to fetch device presets from API:', response.status)
      return []
    }
    
    const { presets } = await response.json()
    return presets || []
  } catch (error) {
    console.error('Failed to fetch device presets:', error)
    return []
  }
}

export const getQuickPrompts = async (): Promise<QuickPrompt[]> => {
  try {
    const response = await fetch('/api/config/quick-prompts', {
      cache: 'force-cache',
      next: { revalidate: 3600 }
    })
    
    if (!response.ok) {
      console.warn('Failed to fetch quick prompts from API:', response.status)
      return []
    }
    
    const { prompts } = await response.json()
    return prompts || []
  } catch (error) {
    console.error('Failed to fetch quick prompts:', error)
    return []
  }
}

export const getAIModels = async (): Promise<AIModel[]> => {
  try {
    const response = await fetch('/api/config/ai-models', {
      cache: 'force-cache',
      next: { revalidate: 3600 }
    })
    
    if (!response.ok) {
      console.warn('Failed to fetch AI models from API:', response.status)
      return []
    }
    
    const { models } = await response.json()
    return models || []
  } catch (error) {
    console.error('Failed to fetch AI models:', error)
    return []
  }
}

export const getShuffleOptions = async (): Promise<ShuffleOption[]> => {
  try {
    const response = await fetch('/api/config/shuffle-options', {
      cache: 'force-cache',
      next: { revalidate: 3600 }
    })
    
    if (!response.ok) {
      console.warn('Failed to fetch shuffle options from API:', response.status)
      return []
    }
    
    const { options } = await response.json()
    return options || []
  } catch (error) {
    console.error('Failed to fetch shuffle options:', error)
    return []
  }
}

export const getExportOptions = async (): Promise<ExportOption[]> => {
  try {
    const response = await fetch('/api/config/export-options', {
      cache: 'force-cache',
      next: { revalidate: 3600 }
    })
    
    if (!response.ok) {
      console.warn('Failed to fetch export options from API:', response.status)
      return []
    }
    
    const { options } = await response.json()
    return options || []
  } catch (error) {
    console.error('Failed to fetch export options:', error)
    return []
  }
}

export const getDeploymentPlatforms = async (): Promise<DeploymentPlatform[]> => {
  try {
    const response = await fetch('/api/config/deployment-platforms', {
      cache: 'force-cache',
      next: { revalidate: 3600 }
    })
    
    if (!response.ok) {
      console.warn('Failed to fetch deployment platforms from API:', response.status)
      return []
    }
    
    const { platforms } = await response.json()
    return platforms || []
  } catch (error) {
    console.error('Failed to fetch deployment platforms:', error)
    return []
  }
}

export const getNavigationItems = async (): Promise<NavigationItem[]> => {
  try {
    const response = await fetch('/api/config/navigation-items', {
      cache: 'force-cache',
      next: { revalidate: 3600 }
    })
    
    if (!response.ok) {
      console.warn('Failed to fetch navigation items from API:', response.status)
      return []
    }
    
    const { items } = await response.json()
    return items || []
  } catch (error) {
    console.error('Failed to fetch navigation items:', error)
    return []
  }
}

// Dynamic Flow Manager Hook
export function useFlowManager() {
  const router = useRouter()
  const { isSignedIn, user } = useUnifiedAuth()
  const [onboardingStatus, setOnboardingStatus] = useState<boolean | null>(null)
  const [statusChecked, setStatusChecked] = useState(false)
  const [navigationItems, setNavigationItems] = useState<NavigationItem[]>([])

  // Load navigation items dynamically
  useEffect(() => {
    const loadNavigationItems = async () => {
      const items = await getNavigationItems()
      setNavigationItems(items)
    }
    
    loadNavigationItems()
  }, [])

  // Check onboarding status from database
  useEffect(() => {
    // Only proceed if user is definitely signed in and has an ID
    if (isSignedIn === true && user?.id && !statusChecked) {
      setStatusChecked(true)
      
      console.log('Flow Manager: Using existing user data for onboarding status')
      
      // Use existing user data instead of making additional API calls
      if (user?.hasCompletedOnboarding) {
        setOnboardingStatus(true)
        console.log('Flow Manager: Onboarding completed (from user data)')
      } else {
        setOnboardingStatus(false)
        console.log('Flow Manager: Onboarding not completed (from user data)')
      }
    } else if (!isSignedIn) {
      setOnboardingStatus(false)
      setStatusChecked(false)
    }
  }, [isSignedIn, statusChecked, user])

  const getUserRole = (): UserRole => {
    // Default to 'free' if no user or role is specified
    return (user?.plan as UserRole) || 'free'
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
    return navigationItems.filter(item => {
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
    user,
    navigationItems
  }
}

// Utility Functions (unchanged)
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
