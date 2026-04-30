/**
 * Data-Driven Flow System for DesignOS
 * Replaces hardcoded arrays with database-driven data providers
 */

import { dataProviderV2 } from './comprehensive-data-provider-v2'

// Flow Types and Configuration (keep these as they define app structure)
export type FlowType = 'auth' | 'onboarding' | 'dashboard' | 'ai-generator' | 'projects' | 'editor' | 'billing' | 'settings'

export interface FlowConfig {
  requiresAuth: boolean
  requiresOnboarding: boolean
  minRole?: 'free' | 'pro' | 'enterprise'
  title?: string
  description?: string
}

export interface NavigationItem {
  id: string
  label: string
  href: string
  requiresAuth?: boolean
  requiresOnboarding?: boolean
  minRole?: 'free' | 'pro' | 'enterprise'
  icon?: string
  badge?: string
}

// Flow Configuration (keep as these define app behavior)
export const FLOW_CONFIGS: Record<FlowType, FlowConfig> = {
  auth: {
    requiresAuth: false,
    requiresOnboarding: false,
    title: 'Authentication',
    description: 'Sign in or create an account'
  },
  onboarding: {
    requiresAuth: true,
    requiresOnboarding: false,
    title: 'Onboarding',
    description: 'Complete your profile setup'
  },
  dashboard: {
    requiresAuth: true,
    requiresOnboarding: true,
    title: 'Dashboard',
    description: 'Your design workspace'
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
    description: 'Manage your design projects'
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
    description: 'Account settings'
  }
}

// Navigation Configuration (keep as these define app structure)
export const NAVIGATION_ITEMS: NavigationItem[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    href: '/dashboard',
    requiresAuth: true,
    requiresOnboarding: true,
    icon: 'Layout'
  },
  {
    id: 'ai-generator',
    label: 'AI Generator',
    href: '/ai-generator',
    requiresAuth: true,
    requiresOnboarding: true,
    icon: 'Wand2'
  },
  {
    id: 'projects',
    label: 'Projects',
    href: '/projects',
    requiresAuth: true,
    requiresOnboarding: true,
    icon: 'Folder'
  },
  {
    id: 'gallery',
    label: 'Gallery',
    href: '/gallery',
    requiresAuth: false,
    requiresOnboarding: false,
    icon: 'Image'
  },
  {
    id: 'templates',
    label: 'Templates',
    href: '/templates',
    requiresAuth: false,
    requiresOnboarding: false,
    icon: 'FileText'
  },
  {
    id: 'tools',
    label: 'Tools',
    href: '/tools',
    requiresAuth: false,
    requiresOnboarding: false,
    icon: 'Wrench'
  },
  {
    id: 'billing',
    label: 'Billing',
    href: '/billing',
    requiresAuth: true,
    requiresOnboarding: true,
    icon: 'CreditCard'
  },
  {
    id: 'settings',
    label: 'Settings',
    href: '/settings',
    requiresAuth: true,
    requiresOnboarding: true,
    icon: 'Settings'
  }
]

// Data-Driven Data Providers
export class DataDrivenFlowSystem {
  private get dataProvider() {
    return dataProviderV2()
  }
  private cache: Map<string, any> = new Map()
  private cacheTimeout = 5 * 60 * 1000 // 5 minutes

  private async getCachedData<T>(key: string, loader: () => Promise<T>): Promise<T> {
    const cached = this.cache.get(key)
    if (cached && Date.now() - cached.timestamp < this.cacheTimeout) {
      return cached.data
    }

    const data = await loader()
    this.cache.set(key, { data, timestamp: Date.now() })
    return data
  }

  // Design Frameworks - Now data-driven
  async getDesignFrameworks() {
    return this.getCachedData('design-frameworks', () => 
      this.dataProvider.getDesignFrameworks()
    )
  }

  // Design Styles - Now data-driven
  async getDesignStyles() {
    return this.getCachedData('design-styles', () => 
      this.dataProvider.getDesignStyles()
    )
  }

  // Design Modes - Now data-driven
  async getDesignModes() {
    return this.getCachedData('design-modes', () => 
      this.dataProvider.getDesignModes()
    )
  }

  // Industries - Now data-driven
  async getIndustries() {
    return this.getCachedData('industries', () => 
      this.dataProvider.getIndustries()
    )
  }

  // Color Themes - Now data-driven
  async getColorThemes() {
    return this.getCachedData('color-themes', () => 
      this.dataProvider.getColorThemes()
    )
  }

  // Device Presets - Now data-driven
  async getDevicePresets() {
    return this.getCachedData('device-presets', () => 
      this.dataProvider.getDevicePresets()
    )
  }

  // Quick Prompts - Now data-driven
  async getQuickPrompts() {
    return this.getCachedData('quick-prompts', () => 
      this.dataProvider.getQuickPrompts()
    )
  }

  // Shuffle Options - Now data-driven
  async getShuffleOptions() {
    return this.getCachedData('shuffle-options', () => 
      this.dataProvider.getShuffleOptions()
    )
  }

  // Export Options - Now data-driven
  async getExportOptions() {
    return this.getCachedData('export-options', () => 
      this.dataProvider.getExportOptions()
    )
  }

  // Deployment Platforms - Now data-driven
  async getDeploymentPlatforms() {
    return this.getCachedData('deployment-platforms', () => 
      Promise.resolve([]) // For now, return empty array as method doesn't exist yet
    )
  }

  // Pricing Plans - Now data-driven
  async getPricingPlans() {
    return this.getCachedData('pricing-plans', () => 
      this.dataProvider.getPricingPlans()
    )
  }

  // Testimonials - Now data-driven
  async getTestimonials() {
    return this.getCachedData('testimonials', () => 
      this.dataProvider.getTestimonials()
    )
  }

  // Features - Now data-driven
  async getFeatures() {
    return this.getCachedData('features', () => 
      this.dataProvider.getFeatures()
    )
  }

  // Design Tools - Now data-driven
  async getDesignTools() {
    return this.getCachedData('design-tools', () => 
      this.dataProvider.getDesignTools()
    )
  }

  // FAQ - Now data-driven
  async getFAQ() {
    return this.getCachedData('faq', () => 
      this.dataProvider.getFAQ()
    )
  }

  // Clear cache for fresh data
  clearCache() {
    this.cache.clear()
  }

  // Batch load all data
  async loadAllData() {
    const [
      designFrameworks,
      designStyles,
      designModes,
      industries,
      colorThemes,
      devicePresets,
      quickPrompts,
      shuffleOptions,
      exportOptions,
      deploymentPlatforms,
      pricingPlans,
      testimonials,
      features,
      designTools,
      faq
    ] = await Promise.all([
      this.getDesignFrameworks(),
      this.getDesignStyles(),
      this.getDesignModes(),
      this.getIndustries(),
      this.getColorThemes(),
      this.getDevicePresets(),
      this.getQuickPrompts(),
      this.getShuffleOptions(),
      this.getExportOptions(),
      this.getDeploymentPlatforms(),
      this.getPricingPlans(),
      this.getTestimonials(),
      this.getFeatures(),
      this.getDesignTools(),
      this.getFAQ()
    ])

    return {
      designFrameworks,
      designStyles,
      designModes,
      industries,
      colorThemes,
      devicePresets,
      quickPrompts,
      shuffleOptions,
      exportOptions,
      deploymentPlatforms,
      pricingPlans,
      testimonials,
      features,
      designTools,
      faq
    }
  }
}

// Singleton instance
export const dataDrivenFlowSystem = new DataDrivenFlowSystem()

// Export convenience functions for backward compatibility
export const getDesignFrameworks = () => dataDrivenFlowSystem.getDesignFrameworks()
export const getDesignStyles = () => dataDrivenFlowSystem.getDesignStyles()
export const getDesignModes = () => dataDrivenFlowSystem.getDesignModes()
export const getIndustries = () => dataDrivenFlowSystem.getIndustries()
export const getColorThemes = () => dataDrivenFlowSystem.getColorThemes()
export const getDevicePresets = () => dataDrivenFlowSystem.getDevicePresets()
export const getQuickPrompts = () => dataDrivenFlowSystem.getQuickPrompts()
export const getShuffleOptions = () => dataDrivenFlowSystem.getShuffleOptions()
export const getExportOptions = () => dataDrivenFlowSystem.getExportOptions()
export const getDeploymentPlatforms = () => dataDrivenFlowSystem.getDeploymentPlatforms()
export const getPricingPlans = () => dataDrivenFlowSystem.getPricingPlans()
export const getTestimonials = () => dataDrivenFlowSystem.getTestimonials()
export const getFeatures = () => dataDrivenFlowSystem.getFeatures()
export const getDesignTools = () => dataDrivenFlowSystem.getDesignTools()
export const getFAQ = () => dataDrivenFlowSystem.getFAQ()

// Utility functions
export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

export const debounce = <T extends (...args: any[]) => any>(
  func: T,
  wait: number
): ((...args: Parameters<T>) => void) => {
  let timeout: NodeJS.Timeout
  return (...args: Parameters<T>) => {
    clearTimeout(timeout)
    timeout = setTimeout(() => func(...args), wait)
  }
}

export const throttle = <T extends (...args: any[]) => any>(
  func: T,
  limit: number
): ((...args: Parameters<T>) => void) => {
  let inThrottle: boolean
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func(...args)
      inThrottle = true
      setTimeout(() => (inThrottle = false), limit)
    }
  }
}
