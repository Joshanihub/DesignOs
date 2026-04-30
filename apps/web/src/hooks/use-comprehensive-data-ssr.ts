/**
 * SSR-safe Comprehensive Data Hook for DesignOS
 * Uses client data provider only with proper build-time safety
 * Provides proper hydration and prevents build-time execution issues
 */

import { useState, useEffect, useCallback } from 'react'
import { dataProviderV2, useDataProviderV2 } from '@/lib/comprehensive-data-provider-v2'
import { useUnifiedAuth } from '@/hooks/use-unified-auth'

// Type definitions (same as original)
export interface PageData {
  projects: any[]
  aiGenerations: any[]
  userApiKeys: any[]
  galleryItems: any[]
  featuredProjects: any[]
  aiProviders: any[]
  designFrameworks: any[]
  designStyles: any[]
  designModes: any[]
  industries: any[]
  pricingPlans: any[]
  testimonials: any[]
  faq: any[]
  features: any[]
  designTools: any[]
  devicePresets: any[]
  exportOptions: any[]
  quickPrompts: any[]
  shuffleOptions: any[]
  components: any[]
  colorThemes: any[]
  deploymentPlatforms: any[]
}

// Initial empty state
const initialPageData: PageData = {
  projects: [],
  aiGenerations: [],
  userApiKeys: [],
  galleryItems: [],
  featuredProjects: [],
  aiProviders: [],
  designFrameworks: [],
  designStyles: [],
  designModes: [],
  industries: [],
  pricingPlans: [],
  testimonials: [],
  faq: [],
  features: [],
  designTools: [],
  devicePresets: [],
  exportOptions: [],
  quickPrompts: [],
  shuffleOptions: [],
  components: [],
  colorThemes: [],
  deploymentPlatforms: [],
}

// Fallback static data for build-time rendering
const staticFallbackData: Partial<PageData> = {
  designFrameworks: [
    { id: '1', name: 'HTML', display_name: 'HTML', description: 'Pure HTML with CSS and JavaScript' },
    { id: '2', name: 'React', display_name: 'React', description: 'React with TypeScript' },
    { id: '3', name: 'Next.js', display_name: 'Next.js', description: 'Full-stack React framework' },
    { id: '4', name: 'Vue', display_name: 'Vue', description: 'Vue.js with Composition API' },
    { id: '5', name: 'Angular', display_name: 'Angular', description: 'Angular with TypeScript' },
  ],
  designStyles: [
    { id: '1', name: 'Modern', display_name: 'Modern', description: 'Clean and contemporary design' },
    { id: '2', name: 'Minimal', display_name: 'Minimal', description: 'Minimalist design approach' },
    { id: '3', name: 'Bold', display_name: 'Bold', description: 'Bold and striking design' },
    { id: '4', name: 'Elegant', display_name: 'Elegant', description: 'Sophisticated and refined' },
    { id: '5', name: 'Glassmorphism', display_name: 'Glassmorphism', description: 'Glass morphism effects' },
  ],
  designModes: [
    { id: '1', name: 'Landing Page', display_name: 'Landing Page', description: 'Marketing landing page' },
    { id: '2', name: 'Dashboard', display_name: 'Dashboard', description: 'Analytics dashboard' },
    { id: '3', name: 'Portfolio', display_name: 'Portfolio', description: 'Personal portfolio' },
    { id: '4', name: 'Blog', display_name: 'Blog', description: 'Blog or publication' },
    { id: '5', name: 'E-commerce', display_name: 'E-commerce', description: 'Online store' },
  ],
  industries: [
    { id: '1', name: 'SaaS', display_name: 'SaaS', description: 'Software as a Service' },
    { id: '2', name: 'E-commerce', display_name: 'E-commerce', description: 'Online retail' },
    { id: '3', name: 'Portfolio', display_name: 'Portfolio', description: 'Personal portfolio' },
    { id: '4', name: 'Blog', display_name: 'Blog', description: 'Blog or publication' },
    { id: '5', name: 'Agency', display_name: 'Agency', description: 'Creative agency' },
  ],
  quickPrompts: [
    { id: '1', text: 'Create a modern landing page', category: 'Landing Page' },
    { id: '2', text: 'Design an analytics dashboard', category: 'Dashboard' },
    { id: '3', text: 'Build a portfolio website', category: 'Portfolio' },
    { id: '4', text: 'Make an e-commerce store', category: 'E-commerce' },
    { id: '5', text: 'Create a SaaS application', category: 'SaaS' },
  ],
}

export function useComprehensiveDataSSR() {
  const { user, isSignedIn } = useUnifiedAuth()
  const { loading: providerLoading, error: providerError, executeOperation } = useDataProviderV2()
  
  // Page data state
  const [data, setData] = useState<PageData>({
    ...initialPageData,
    // Use static fallback data for initial render
    ...staticFallbackData,
  })
  
  const [loading, setLoading] = useState<Record<keyof PageData, boolean>>({
    projects: false,
    aiGenerations: false,
    userApiKeys: false,
    galleryItems: false,
    featuredProjects: false,
    aiProviders: false,
    designFrameworks: false,
    designStyles: false,
    designModes: false,
    industries: false,
    pricingPlans: false,
    testimonials: false,
    faq: false,
    features: false,
    designTools: false,
    devicePresets: false,
    exportOptions: false,
    quickPrompts: false,
    shuffleOptions: false,
    components: false,
    colorThemes: false,
    deploymentPlatforms: false,
  })
  
  const [errors, setErrors] = useState<Record<keyof PageData, string | null>>({
    projects: null,
    aiGenerations: null,
    aiProviders: null,
    designFrameworks: null,
    designStyles: null,
    designModes: null,
    industries: null,
    pricingPlans: null,
    testimonials: null,
    faq: null,
    features: null,
    designTools: null,
    devicePresets: null,
    exportOptions: null,
    quickPrompts: null,
    shuffleOptions: null,
    components: null,
    colorThemes: null,
    deploymentPlatforms: null,
    userApiKeys: null,
    galleryItems: null,
    featuredProjects: null,
  })

  // Generic data loader function with SSR safety
  const loadData = useCallback(async <T>(
    key: keyof PageData,
    loader: () => Promise<T[]>,
    useFallback = true
  ) => {
    // Only load data in browser environment
    // Also prevent loading during build time (when window is undefined and we're in build)
    if (typeof window === 'undefined') {
      if (useFallback && staticFallbackData[key]) {
        setData(prev => ({ ...prev, [key]: staticFallbackData[key]! }))
      }
      return
    }

    setLoading(prev => ({ ...prev, [key]: true }))
    setErrors(prev => ({ ...prev, [key]: null }))
    
    try {
      const result = await executeOperation(loader)
      if (result) {
        setData(prev => ({ ...prev, [key]: result }))
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error'
      setErrors(prev => ({ ...prev, [key]: errorMessage }))
      console.error(`Failed to load ${key}:`, error)
      
      // Use fallback data on error
      if (useFallback && staticFallbackData[key]) {
        setData(prev => ({ ...prev, [key]: staticFallbackData[key]! }))
      }
    } finally {
      setLoading(prev => ({ ...prev, [key]: false }))
    }
  }, [executeOperation])

  // User-specific data loaders
  const loadUserProjects = useCallback(() => {
    if (!isSignedIn || !user) return
    loadData('projects', () => dataProviderV2().getProjects(user.id), false)
  }, [isSignedIn, user, loadData])

  const loadUserAIGenerations = useCallback(() => {
    if (!isSignedIn || !user) return
    loadData('aiGenerations', () => dataProviderV2().getAIGenerations(user.id), false)
  }, [isSignedIn, user, loadData])

  const loadUserApiKeys = useCallback(() => {
    if (!isSignedIn || !user) return
    loadData('userApiKeys', () => dataProviderV2().getApiKeys(user.id), false)
  }, [isSignedIn, user, loadData])

  const loadUserGalleryItems = useCallback(() => {
    if (!isSignedIn || !user) return
    loadData('galleryItems', () => dataProviderV2().getGalleryItems({ user_id: user.id }), false)
  }, [isSignedIn, user, loadData])

  const loadFeaturedProjects = useCallback(() => {
    if (!isSignedIn || !user) return
    loadData('featuredProjects', () => dataProviderV2().getFeaturedProjects(), false)
  }, [isSignedIn, user, loadData])

  // System data loaders (with fallback support)
  const loadAIProviders = useCallback(() => {
    loadData('aiProviders', () => dataProviderV2().getAIProviders(), true)
  }, [loadData])

  const loadDesignFrameworks = useCallback(() => {
    loadData('designFrameworks', () => dataProviderV2().getDesignFrameworks(), true)
  }, [loadData])

  const loadDesignStyles = useCallback(() => {
    loadData('designStyles', () => dataProviderV2().getDesignStyles(), true)
  }, [loadData])

  const loadDesignModes = useCallback(() => {
    loadData('designModes', () => dataProviderV2().getDesignModes(), true)
  }, [loadData])

  const loadIndustries = useCallback(() => {
    loadData('industries', () => dataProviderV2().getIndustries(), true)
  }, [loadData])

  const loadPricingPlans = useCallback(() => {
    loadData('pricingPlans', () => dataProviderV2().getPricingPlans(), true)
  }, [loadData])

  const loadTestimonials = useCallback(() => {
    loadData('testimonials', () => dataProviderV2().getTestimonials(), true)
  }, [loadData])

  const loadFAQ = useCallback(() => {
    loadData('faq', () => dataProviderV2().getFAQ(), true)
  }, [loadData])

  const loadFeatures = useCallback(() => {
    loadData('features', () => dataProviderV2().getFeatures(), true)
  }, [loadData])

  const loadDesignTools = useCallback(() => {
    loadData('designTools', () => dataProviderV2().getDesignTools(), true)
  }, [loadData])

  const loadDevicePresets = useCallback(() => {
    loadData('devicePresets', () => dataProviderV2().getDevicePresets(), true)
  }, [loadData])

  const loadExportOptions = useCallback(() => {
    loadData('exportOptions', () => dataProviderV2().getExportOptions(), true)
  }, [loadData])

  const loadQuickPrompts = useCallback(() => {
    loadData('quickPrompts', () => dataProviderV2().getQuickPrompts(), true)
  }, [loadData])

  const loadShuffleOptions = useCallback(() => {
    loadData('shuffleOptions', () => dataProviderV2().getShuffleOptions(), true)
  }, [loadData])

  const loadComponents = useCallback(() => {
    loadData('components', () => dataProviderV2().getComponents(), true)
  }, [loadData])

  const loadColorThemes = useCallback(() => {
    loadData('colorThemes', () => dataProviderV2().getColorThemes(), true)
  }, [loadData])

  const loadDeploymentPlatforms = useCallback(() => {
    // For now, return empty array as this method doesn't exist yet
    loadData('deploymentPlatforms', () => Promise.resolve([]), true)
  }, [loadData])

  // Load all system data on mount (only in browser)
  useEffect(() => {
    // Only load data in browser environment
    if (typeof window === 'undefined') return

    // Load system data (no authentication required)
    loadAIProviders()
    loadDesignFrameworks()
    loadDesignStyles()
    loadDesignModes()
    loadIndustries()
    loadPricingPlans()
    loadTestimonials()
    loadFAQ()
    loadFeatures()
    loadDesignTools()
    loadDevicePresets()
    loadExportOptions()
    loadQuickPrompts()
    loadShuffleOptions()
    loadComponents()
    loadColorThemes()
    loadDeploymentPlatforms()
  }, [
    loadAIProviders,
    loadDesignFrameworks,
    loadDesignStyles,
    loadDesignModes,
    loadIndustries,
    loadPricingPlans,
    loadTestimonials,
    loadFAQ,
    loadFeatures,
    loadDesignTools,
    loadDevicePresets,
    loadExportOptions,
    loadQuickPrompts,
    loadShuffleOptions,
    loadComponents,
    loadColorThemes,
    loadDeploymentPlatforms,
  ])

  // Load user data when authenticated (only in browser)
  useEffect(() => {
    // Only load data in browser environment
    if (typeof window === 'undefined') return

    if (isSignedIn && user) {
      loadUserProjects()
      loadUserAIGenerations()
      loadUserApiKeys()
      loadUserGalleryItems()
    }
  }, [isSignedIn, user, loadUserProjects, loadUserAIGenerations, loadUserApiKeys, loadUserGalleryItems])

  // Computed values
  const isLoading = Object.values(loading).some(Boolean)
  const hasErrors = Object.values(errors).some(Boolean)
  const isDataLoaded = Object.values(data).some(array => array.length > 0)

  return {
    // Data
    data,
    loading,
    errors,
    isLoading,
    hasErrors,
    isDataLoaded,
    providerLoading,
    providerError,
    
    // User-specific data
    userProjects: data.projects,
    userAIGenerations: data.aiGenerations,
    userApiKeys: data.userApiKeys,
    userGalleryItems: data.galleryItems,
    featuredProjects: data.featuredProjects,
    
    // System data
    aiProviders: data.aiProviders,
    designFrameworks: data.designFrameworks,
    designStyles: data.designStyles,
    designModes: data.designModes,
    industries: data.industries,
    pricingPlans: data.pricingPlans,
    testimonials: data.testimonials,
    faq: data.faq,
    features: data.features,
    designTools: data.designTools,
    devicePresets: data.devicePresets,
    exportOptions: data.exportOptions,
    quickPrompts: data.quickPrompts,
    shuffleOptions: data.shuffleOptions,
    components: data.components,
    colorThemes: data.colorThemes,
    deploymentPlatforms: data.deploymentPlatforms,
    
    // Loaders
    loadUserProjects,
    loadUserAIGenerations,
    loadUserApiKeys,
    loadUserGalleryItems,
    loadAIProviders,
    loadDesignFrameworks,
    loadDesignStyles,
    loadDesignModes,
    loadIndustries,
    loadPricingPlans,
    loadTestimonials,
    loadFAQ,
    loadFeatures,
    loadDesignTools,
    loadDevicePresets,
    loadExportOptions,
    loadQuickPrompts,
    loadShuffleOptions,
    loadComponents,
    loadColorThemes,
    loadDeploymentPlatforms,
    
    // CRUD operations
    createEntity: async <T>(entity: keyof PageData, entityData: any) => {
      if (!isSignedIn || !user) {
        throw new Error('Authentication required')
      }

      return executeOperation(async () => {
        let result
        switch (entity) {
          case 'projects':
            result = await dataProviderV2().createProject(user.id, entityData)
            break
          case 'aiGenerations':
            result = await dataProviderV2().createAIGeneration(user.id, entityData)
            break
          case 'userApiKeys':
            result = await dataProviderV2().createApiKey(user.id, entityData)
            break
          case 'galleryItems':
            result = await dataProviderV2().createGalleryItem(user.id, entityData)
            break
          default:
            throw new Error(`Create operation not supported for ${entity}`)
        }
        
        // Refresh the data after creation
        if (entity === 'projects') loadUserProjects()
        else if (entity === 'aiGenerations') loadUserAIGenerations()
        else if (entity === 'userApiKeys') loadUserApiKeys()
        else if (entity === 'galleryItems') loadUserGalleryItems()
        
        return result
      })
    },
    
    updateEntity: async <T>(entity: keyof PageData, id: string, entityData: any) => {
      if (!isSignedIn || !user) {
        throw new Error('Authentication required')
      }

      return executeOperation(async () => {
        let result
        switch (entity) {
          case 'projects':
            result = await dataProviderV2().updateProject(id, entityData, user.id)
            break
          case 'userApiKeys':
            result = await dataProviderV2().updateApiKey(id, entityData, user.id)
            break
          default:
            throw new Error(`Update operation not supported for ${entity}`)
        }
        
        // Refresh the data after update
        if (entity === 'projects') loadUserProjects()
        else if (entity === 'userApiKeys') loadUserApiKeys()
        
        return result
      })
    },
    
    deleteEntity: async (entity: keyof PageData, id: string) => {
      if (!isSignedIn || !user) {
        throw new Error('Authentication required')
      }

      return executeOperation(async () => {
        switch (entity) {
          case 'projects':
            await dataProviderV2().deleteProject(id, user.id)
            break
          case 'userApiKeys':
            await dataProviderV2().deleteApiKey(id, user.id)
            break
          default:
            throw new Error(`Delete operation not supported for ${entity}`)
        }
        
        // Refresh the data after deletion
        if (entity === 'projects') loadUserProjects()
        else if (entity === 'userApiKeys') loadUserApiKeys()
      })
    },
    
    // Search
    searchProjects: async (query: string) => {
      if (!isSignedIn || !user) return []
      
      return executeOperation(() => dataProviderV2().searchProjects(query, user.id))
    },
    
    getFeaturedProjects: async (limit = 10) => {
      return executeOperation(() => dataProviderV2().getFeaturedProjects(limit))
    },
    
    // Utility
    refreshAllData: () => {
      if (typeof window === 'undefined') return
      
      if (isSignedIn && user) {
        loadUserProjects()
        loadUserAIGenerations()
        loadUserApiKeys()
        loadUserGalleryItems()
      }
      loadAIProviders()
      loadDesignFrameworks()
      loadDesignStyles()
      loadDesignModes()
      loadIndustries()
      loadPricingPlans()
      loadTestimonials()
      loadFAQ()
      loadFeatures()
      loadDesignTools()
      loadDevicePresets()
      loadExportOptions()
      loadQuickPrompts()
      loadShuffleOptions()
      loadComponents()
      loadColorThemes()
      loadDeploymentPlatforms()
    },
  }
}
