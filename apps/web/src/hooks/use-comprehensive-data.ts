/**
 * Comprehensive Data Hook for DesignOS
 * Provides data-driven functionality for all pages with unified state management
 */

import { useState, useEffect, useCallback } from 'react'
import { dataProviderV2, useDataProviderV2 } from '@/lib/comprehensive-data-provider-v2'
import { useUnifiedAuth } from '@/hooks/use-unified-auth'

// Type definitions for page data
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

export function useComprehensiveData() {
  const { user, isSignedIn } = useUnifiedAuth()
  const { loading: providerLoading, error: providerError, executeOperation } = useDataProviderV2()
  
  // Page data state
  const [data, setData] = useState<PageData>(initialPageData)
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

  // Generic data loader function
  const loadData = useCallback(async <T>(
    key: keyof PageData,
    loader: () => Promise<T[]>
  ) => {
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
    } finally {
      setLoading(prev => ({ ...prev, [key]: false }))
    }
  }, [executeOperation])

  // User-specific data loaders
  const loadUserProjects = useCallback(() => {
    if (!isSignedIn || !user) return
    loadData('projects', () => dataProviderV2().getProjects(user.id))
  }, [isSignedIn, user, loadData])

  const loadUserAIGenerations = useCallback(() => {
    if (!isSignedIn || !user) return
    loadData('aiGenerations', () => dataProviderV2().getAIGenerations(user.id))
  }, [isSignedIn, user, loadData])

  const loadUserApiKeys = useCallback(() => {
    if (!isSignedIn || !user) return
    loadData('userApiKeys', () => dataProviderV2().getApiKeys(user.id))
  }, [isSignedIn, user, loadData])

  const loadUserGalleryItems = useCallback(() => {
    if (!isSignedIn || !user) return
    loadData('galleryItems', () => dataProviderV2().getGalleryItems({ user_id: user.id }))
  }, [isSignedIn, user, loadData])

  const loadFeaturedProjects = useCallback(() => {
    if (!isSignedIn || !user) return
    loadData('featuredProjects', () => dataProviderV2().getFeaturedProjects())
  }, [isSignedIn, user, loadData])

  // System data loaders (no authentication required)
  const loadAIProviders = useCallback(() => {
    loadData('aiProviders', () => dataProviderV2().getAIProviders())
  }, [loadData])

  const loadDesignFrameworks = useCallback(() => {
    loadData('designFrameworks', () => dataProviderV2().getDesignFrameworks())
  }, [loadData])

  const loadDesignStyles = useCallback(() => {
    loadData('designStyles', () => dataProviderV2().getDesignStyles())
  }, [loadData])

  const loadDesignModes = useCallback(() => {
    loadData('designModes', () => dataProviderV2().getDesignModes())
  }, [loadData])

  const loadIndustries = useCallback(() => {
    loadData('industries', () => dataProviderV2().getIndustries())
  }, [loadData])

  const loadPricingPlans = useCallback(() => {
    loadData('pricingPlans', () => dataProviderV2().getPricingPlans())
  }, [loadData])

  const loadTestimonials = useCallback(() => {
    loadData('testimonials', () => dataProviderV2().getTestimonials())
  }, [loadData])

  const loadFAQ = useCallback(() => {
    loadData('faq', () => dataProviderV2().getFAQ())
  }, [loadData])

  const loadFeatures = useCallback(() => {
    loadData('features', () => dataProviderV2().getFeatures())
  }, [loadData])

  const loadDesignTools = useCallback(() => {
    loadData('designTools', () => dataProviderV2().getDesignTools())
  }, [loadData])

  const loadDevicePresets = useCallback(() => {
    loadData('devicePresets', () => dataProviderV2().getDevicePresets())
  }, [loadData])

  const loadExportOptions = useCallback(() => {
    loadData('exportOptions', () => dataProviderV2().getExportOptions())
  }, [loadData])

  const loadQuickPrompts = useCallback(() => {
    loadData('quickPrompts', () => dataProviderV2().getQuickPrompts())
  }, [loadData])

  const loadShuffleOptions = useCallback(() => {
    loadData('shuffleOptions', () => dataProviderV2().getShuffleOptions())
  }, [loadData])

  const loadComponents = useCallback(() => {
    loadData('components', () => dataProviderV2().getComponents())
  }, [loadData])

  const loadColorThemes = useCallback(() => {
    loadData('colorThemes', () => dataProviderV2().getColorThemes())
  }, [loadData])

  const loadDeploymentPlatforms = useCallback(() => {
    // For now, return empty array as this method doesn't exist yet
    loadData('deploymentPlatforms', () => Promise.resolve([]))
  }, [loadData])

  // CRUD operations
  const createEntity = useCallback(async <T>(
    entity: keyof PageData,
    entityData: any
  ) => {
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
  }, [isSignedIn, user, executeOperation, loadUserProjects, loadUserAIGenerations, loadUserApiKeys, loadUserGalleryItems])

  const updateEntity = useCallback(async <T>(
    entity: keyof PageData,
    id: string,
    entityData: any
  ) => {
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
  }, [isSignedIn, user, executeOperation, loadUserProjects, loadUserApiKeys])

  const deleteEntity = useCallback(async (
    entity: keyof PageData,
    id: string
  ) => {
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
  }, [isSignedIn, user, executeOperation, loadUserProjects, loadUserApiKeys])

  // Search functionality
  const searchProjects = useCallback(async (query: string) => {
    if (!isSignedIn || !user) return []
    
    return executeOperation(() => dataProviderV2().searchProjects(query, user.id))
  }, [isSignedIn, user, executeOperation])

  const getFeaturedProjects = useCallback(async (limit = 10) => {
    return executeOperation(() => dataProviderV2().getFeaturedProjects(limit))
  }, [executeOperation])

  // Load all system data on mount
  useEffect(() => {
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

  // Load user data when authenticated
  useEffect(() => {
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
    createEntity,
    updateEntity,
    deleteEntity,
    
    // Search
    searchProjects,
    getFeaturedProjects,
    
    // Utility
    refreshAllData: () => {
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
