/**
 * Updated Comprehensive Data Hook for DesignOS
 * Provides data-driven functionality for all pages with database integration
 */

import { useState, useEffect, useCallback } from 'react'

// Type definitions for design system data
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
  description: string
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
  features: any[]
  defaultInputs: any
  pricing: any
  tags: string[]
}

export interface ShuffleOption {
  id: string
  option_id: string
  label: string
  description: string
  icon: string
}

export interface ExportOption {
  id: string
  option_id: string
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

export interface NavigationItem {
  id: string
  item_id: string
  label: string
  href: string
  icon: string
  requiresAuth: boolean
  requiresOnboarding: boolean
  minRole: string
  external: boolean
}

// Comprehensive data interface
export interface ComprehensiveData {
  designFrameworks: DesignFramework[]
  designStyles: DesignStyle[]
  designModes: DesignMode[]
  industries: Industry[]
  colorThemes: ColorTheme[]
  devicePresets: DevicePreset[]
  quickPrompts: QuickPrompt[]
  aiModels: AIModel[]
  shuffleOptions: ShuffleOption[]
  exportOptions: ExportOption[]
  deploymentPlatforms: DeploymentPlatform[]
  navigationItems: NavigationItem[]
}

// Initial empty state
const initialData: ComprehensiveData = {
  designFrameworks: [],
  designStyles: [],
  designModes: [],
  industries: [],
  colorThemes: [],
  devicePresets: [],
  quickPrompts: [],
  aiModels: [],
  shuffleOptions: [],
  exportOptions: [],
  deploymentPlatforms: [],
  navigationItems: []
}

// API fetch functions
const fetchDesignFrameworks = async (): Promise<DesignFramework[]> => {
  try {
    const response = await fetch('/api/config/frameworks', {
      cache: 'force-cache',
      next: { revalidate: 3600 } // Cache for 1 hour
    })
    
    if (!response.ok) {
      console.warn('Failed to fetch design frameworks from API:', response.status)
      return []
    }
    
    const data = await response.json()
    return data.frameworks || []
  } catch (error) {
    console.error('Failed to fetch design frameworks:', error)
    return []
  }
}

const fetchDesignStyles = async (): Promise<DesignStyle[]> => {
  try {
    const response = await fetch('/api/config/styles', {
      cache: 'force-cache',
      next: { revalidate: 3600 }
    })
    
    if (!response.ok) {
      console.warn('Failed to fetch design styles from API:', response.status)
      return []
    }
    
    const data = await response.json()
    return data.styles || []
  } catch (error) {
    console.error('Failed to fetch design styles:', error)
    return []
  }
}

const fetchDesignModes = async (): Promise<DesignMode[]> => {
  try {
    const response = await fetch('/api/config/modes', {
      cache: 'force-cache',
      next: { revalidate: 3600 }
    })
    
    if (!response.ok) {
      console.warn('Failed to fetch design modes from API:', response.status)
      return []
    }
    
    const data = await response.json()
    return data.modes || []
  } catch (error) {
    console.error('Failed to fetch design modes:', error)
    return []
  }
}

const fetchIndustries = async (): Promise<Industry[]> => {
  try {
    const response = await fetch('/api/config/industries', {
      cache: 'force-cache',
      next: { revalidate: 3600 }
    })
    
    if (!response.ok) {
      console.warn('Failed to fetch industries from API:', response.status)
      return []
    }
    
    const data = await response.json()
    return data.industries || []
  } catch (error) {
    console.error('Failed to fetch industries:', error)
    return []
  }
}

const fetchColorThemes = async (): Promise<ColorTheme[]> => {
  try {
    const response = await fetch('/api/config/color-themes', {
      cache: 'force-cache',
      next: { revalidate: 3600 }
    })
    
    if (!response.ok) {
      console.warn('Failed to fetch color themes from API:', response.status)
      return []
    }
    
    const data = await response.json()
    return data.themes || []
  } catch (error) {
    console.error('Failed to fetch color themes:', error)
    return []
  }
}

const fetchDevicePresets = async (): Promise<DevicePreset[]> => {
  try {
    const response = await fetch('/api/config/device-presets', {
      cache: 'force-cache',
      next: { revalidate: 3600 }
    })
    
    if (!response.ok) {
      console.warn('Failed to fetch device presets from API:', response.status)
      return []
    }
    
    const data = await response.json()
    return data.presets || []
  } catch (error) {
    console.error('Failed to fetch device presets:', error)
    return []
  }
}

const fetchQuickPrompts = async (): Promise<QuickPrompt[]> => {
  try {
    const response = await fetch('/api/config/quick-prompts', {
      cache: 'force-cache',
      next: { revalidate: 3600 }
    })
    
    if (!response.ok) {
      console.warn('Failed to fetch quick prompts from API:', response.status)
      return []
    }
    
    const data = await response.json()
    return data.prompts || []
  } catch (error) {
    console.error('Failed to fetch quick prompts:', error)
    return []
  }
}

const fetchAIModels = async (): Promise<AIModel[]> => {
  try {
    const response = await fetch('/api/config/ai-models', {
      cache: 'force-cache',
      next: { revalidate: 3600 }
    })
    
    if (!response.ok) {
      console.warn('Failed to fetch AI models from API:', response.status)
      return []
    }
    
    const data = await response.json()
    return data.models || []
  } catch (error) {
    console.error('Failed to fetch AI models:', error)
    return []
  }
}

const fetchShuffleOptions = async (): Promise<ShuffleOption[]> => {
  try {
    const response = await fetch('/api/config/shuffle-options', {
      cache: 'force-cache',
      next: { revalidate: 3600 }
    })
    
    if (!response.ok) {
      console.warn('Failed to fetch shuffle options from API:', response.status)
      return []
    }
    
    const data = await response.json()
    return data.options || []
  } catch (error) {
    console.error('Failed to fetch shuffle options:', error)
    return []
  }
}

const fetchExportOptions = async (): Promise<ExportOption[]> => {
  try {
    const response = await fetch('/api/config/export-options', {
      cache: 'force-cache',
      next: { revalidate: 3600 }
    })
    
    if (!response.ok) {
      console.warn('Failed to fetch export options from API:', response.status)
      return []
    }
    
    const data = await response.json()
    return data.options || []
  } catch (error) {
    console.error('Failed to fetch export options:', error)
    return []
  }
}

const fetchDeploymentPlatforms = async (): Promise<DeploymentPlatform[]> => {
  try {
    const response = await fetch('/api/config/deployment-platforms', {
      cache: 'force-cache',
      next: { revalidate: 3600 }
    })
    
    if (!response.ok) {
      console.warn('Failed to fetch deployment platforms from API:', response.status)
      return []
    }
    
    const data = await response.json()
    return data.platforms || []
  } catch (error) {
    console.error('Failed to fetch deployment platforms:', error)
    return []
  }
}

const fetchNavigationItems = async (): Promise<NavigationItem[]> => {
  try {
    const response = await fetch('/api/config/navigation-items', {
      cache: 'force-cache',
      next: { revalidate: 3600 }
    })
    
    if (!response.ok) {
      console.warn('Failed to fetch navigation items from API:', response.status)
      return []
    }
    
    const data = await response.json()
    return data.items || []
  } catch (error) {
    console.error('Failed to fetch navigation items:', error)
    return []
  }
}

// Main hook
export function useComprehensiveData() {
  const [data, setData] = useState<ComprehensiveData>(initialData)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Load all data on mount
  useEffect(() => {
    const loadAllData = async () => {
      try {
        setLoading(true)
        setError(null)

        const [
          designFrameworks,
          designStyles,
          designModes,
          industries,
          colorThemes,
          devicePresets,
          quickPrompts,
          aiModels,
          shuffleOptions,
          exportOptions,
          deploymentPlatforms,
          navigationItems
        ] = await Promise.all([
          fetchDesignFrameworks(),
          fetchDesignStyles(),
          fetchDesignModes(),
          fetchIndustries(),
          fetchColorThemes(),
          fetchDevicePresets(),
          fetchQuickPrompts(),
          fetchAIModels(),
          fetchShuffleOptions(),
          fetchExportOptions(),
          fetchDeploymentPlatforms(),
          fetchNavigationItems()
        ])

        setData({
          designFrameworks,
          designStyles,
          designModes,
          industries,
          colorThemes,
          devicePresets,
          quickPrompts,
          aiModels,
          shuffleOptions,
          exportOptions,
          deploymentPlatforms,
          navigationItems
        })

      } catch (err) {
        console.error('Failed to load comprehensive data:', err)
        setError('Failed to load configuration data')
      } finally {
        setLoading(false)
      }
    }

    loadAllData()
  }, [])

  // Utility functions to get specific data
  const getFrameworkByValue = useCallback((value: string) => {
    return data.designFrameworks.find(framework => framework.value === value)
  }, [data.designFrameworks])

  const getStyleByValue = useCallback((value: string) => {
    return data.designStyles.find(style => style.value === value)
  }, [data.designStyles])

  const getModeByValue = useCallback((value: string) => {
    return data.designModes.find(mode => mode.value === value)
  }, [data.designModes])

  const getIndustryByValue = useCallback((value: string) => {
    return data.industries.find(industry => industry.value === value)
  }, [data.industries])

  const getColorThemeByValue = useCallback((value: string) => {
    return data.colorThemes.find(theme => theme.value === value)
  }, [data.colorThemes])

  const getDevicePresetByName = useCallback((name: string) => {
    return data.devicePresets.find(preset => preset.name === name)
  }, [data.devicePresets])

  // Refresh function
  const refreshData = useCallback(async () => {
    setLoading(true)
    try {
      const [
        designFrameworks,
        designStyles,
        designModes,
        industries,
        colorThemes,
        devicePresets,
        quickPrompts,
        aiModels,
        shuffleOptions,
        exportOptions,
        deploymentPlatforms,
        navigationItems
      ] = await Promise.all([
        fetchDesignFrameworks(),
        fetchDesignStyles(),
        fetchDesignModes(),
        fetchIndustries(),
        fetchColorThemes(),
        fetchDevicePresets(),
        fetchQuickPrompts(),
        fetchAIModels(),
        fetchShuffleOptions(),
        fetchExportOptions(),
        fetchDeploymentPlatforms(),
        fetchNavigationItems()
      ])

      setData({
        designFrameworks,
        designStyles,
        designModes,
        industries,
        colorThemes,
        devicePresets,
        quickPrompts,
        aiModels,
        shuffleOptions,
        exportOptions,
        deploymentPlatforms,
        navigationItems
      })
    } catch (err) {
      console.error('Failed to refresh data:', err)
      setError('Failed to refresh configuration data')
    } finally {
      setLoading(false)
    }
  }, [])

  return {
    // All data
    ...data,
    
    // State
    loading,
    error,
    
    // Utility functions
    getFrameworkByValue,
    getStyleByValue,
    getModeByValue,
    getIndustryByValue,
    getColorThemeByValue,
    getDevicePresetByName,
    
    // Actions
    refreshData
  }
}
