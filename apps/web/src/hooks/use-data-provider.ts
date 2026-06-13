"use client"

import { useState, useEffect, useCallback } from 'react'
// Using custom useAuth hook
import { useUnifiedAuth } from '@/hooks/use-unified-auth'
import { toast } from '@/components/ui/use-toast'
import { useSafeFetch } from '@/hooks/use-safe-fetch'
import { 
  getDynamicContent, 
  filterContent, 
  sortContent,
  getFeaturedProjects,
  getGalleryItems
} from '@/lib/dynamic-data'
import type { ProjectData, DesignData } from '@/lib/flow-system'

const normalizeProjectResponse = (response: any) => {
  const project = response?.project || response?.data?.project || response?.data || response
  if (!project) return null

  return {
    ...project,
    htmlContent: project.htmlContent || project.html_content,
    componentTree: project.componentTree || project.component_tree,
    canvasState: project.canvasState || project.canvas_state,
    lastModified: project.lastModified || project.updated_at || project.updatedAt,
    createdat: project.createdat || project.created_at || project.createdAt,
    isStarred: project.isStarred ?? project.is_starred ?? project.metadata?.isStarred ?? false,
    isArchived: project.isArchived ?? project.is_archived ?? project.metadata?.isArchived ?? false,
    folderId: project.folderId || project.folder_id || project.metadata?.folderId,
    sortOrder: project.sortOrder ?? project.sort_order ?? project.metadata?.sortOrder ?? 0,
    tags: project.tags || project.metadata?.tags || [],
    thumbnail: project.thumbnail || project.thumbnail_url || project.metadata?.thumbnail,
    metadata: project.metadata || {},
    projectType: project.projectType || project.metadata?.projectType || project.metadata?.type,
    designType: project.designType || project.metadata?.designType || project.metadata?.type,
    tool: project.tool || project.metadata?.tool || project.metadata?.editor || project.metadata?.type,
    assets: project.assets || project.metadata?.assets || [],
    resources: project.resources || project.metadata?.resources || project.assets || [],
  }
}

// Data Provider Hook
export const useDataProvider = () => {
  const { isSignedIn, user } = useUnifiedAuth()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const { safeFetch } = useSafeFetch('data-provider')

  // Generic data fetcher with error handling
  const fetchData = useCallback(async <T,>(
    dataFn: () => Promise<T> | T,
    errorMessage: string
  ): Promise<T | null> => {
    try {
      setLoading(true)
      setError(null)
      const result = await dataFn()
      return result
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : errorMessage
      setError(errorMsg)
      toast({
        title: "Error",
        description: errorMsg,
        variant: "destructive",
      })
      return null
    } finally {
      setLoading(false)
    }
  }, [toast])

  // Design-specific data operations
  const saveDesign = useCallback(async (design: Partial<DesignData>) => {
    if (!isSignedIn || !user?.id) {
      throw new Error('You must be signed in to save designs')
    }

    return fetchData(async () => {
      const response = await safeFetch('/api/designs', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...design,
          user_id: user.id,
          createdat: new Date().toISOString(),
        }),
        operationId: 'save-design',
        timeout: 15000
      })
      
      // Extract the project data from the API response
      return normalizeProjectResponse(response)
    }, 'Failed to save design')
  }, [isSignedIn, user?.id, fetchData, safeFetch])

  const loadDesigns = useCallback(async (filters?: {
    search?: string
    category?: string
    tags?: string[]
    limit?: number
  }) => {
    if (!isSignedIn || !user?.id) {
      return []
    }

    return fetchData(async () => {
      const params = new URLSearchParams()
      if (filters?.search) params.append('search', filters.search)
      if (filters?.category) params.append('category', filters.category)
      if (filters?.limit) params.append('limit', filters.limit.toString())

      const response = await safeFetch(`/api/designs?${params.toString()}`, {
        operationId: 'load-designs',
        timeout: 20000
      })
      
      return response?.data?.designs || []
    }, 'Failed to load designs')
  }, [isSignedIn, user?.id, fetchData, safeFetch])

  const deleteDesign = useCallback(async (designId: string) => {
    if (!isSignedIn || !user?.id) {
      throw new Error('You must be signed in to delete designs')
    }

    return fetchData(async () => {
      const response = await safeFetch(`/api/designs/${designId}`, {
        method: 'DELETE',
        operationId: 'delete-design',
        timeout: 10000
      })
      
      // Extract success status from the API response
      return response?.success || false
    }, 'Failed to delete design')
  }, [isSignedIn, user?.id, fetchData, safeFetch])

  const updateDesign = useCallback(async (designId: string, updates: Partial<DesignData>) => {
    if (!isSignedIn || !user?.id) {
      throw new Error('You must be signed in to update designs')
    }

    return fetchData(async () => {
      const response = await safeFetch(`/api/designs/${designId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updates),
        operationId: 'update-design',
        timeout: 15000
      })
      
      return normalizeProjectResponse(response)
    }, 'Failed to update design')
  }, [isSignedIn, user?.id, fetchData, safeFetch])

  // Project operations
  const saveProject = useCallback(async (project: Partial<ProjectData>) => {
    if (!isSignedIn || !user?.id) {
      throw new Error('You must be signed in to save projects')
    }

    return fetchData(async () => {
      const projectId = (project as any).id
      const response = await safeFetch(projectId ? `/api/projects/${projectId}` : '/api/projects', {
        method: projectId ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...project,
          user_id: user.id,
          createdat: new Date().toISOString(),
        }),
        operationId: 'save-project',
        timeout: 15000
      })
      
      return normalizeProjectResponse(response)
    }, 'Failed to save project')
  }, [isSignedIn, user?.id, fetchData, safeFetch])

  const loadProject = useCallback(async (projectId: string) => {
    if (!isSignedIn || !user?.id) {
      throw new Error('User must be authenticated to load projects')
    }

    return fetchData(async () => {
      const response = await safeFetch(`/api/projects/${projectId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        operationId: 'load-project',
        timeout: 15000
      })
      
      return normalizeProjectResponse(response)
    }, 'Failed to load project')
  }, [isSignedIn, user?.id, fetchData, safeFetch])

  // Gallery and featured content
  const getGalleryData = useCallback(async () => {
    return getGalleryItems()
  }, [])

  const getFeaturedData = useCallback(async () => {
    return getFeaturedProjects()
  }, [])

  // Dynamic content getters
  const getContent = useCallback((key: keyof typeof getDynamicContent) => {
    const contentFn = getDynamicContent[key]
    return typeof contentFn === 'function' ? contentFn() : contentFn
  }, [])

  // Filter and sort utilities
  const filterDesigns = useCallback((designs: DesignData[], filters: Parameters<typeof filterContent>[1]) => {
    return filterContent(designs, filters)
  }, [])

  const sortDesigns = useCallback((designs: DesignData[], sortBy: Parameters<typeof sortContent>[1], order?: Parameters<typeof sortContent>[2]) => {
    return sortContent(designs, sortBy, order)
  }, [])

  return {
    // State
    loading,
    error,
    
    // Design operations
    saveDesign,
    loadDesigns,
    deleteDesign,
    updateDesign,
    
    // Project operations
    saveProject,
    loadProject,
    
    // Content operations
    getGalleryData,
    getFeaturedData,
    getContent,
    
    // Utilities
    filterDesigns,
    sortDesigns,
    fetchData,
  }
}

export type UseDataProviderReturn = ReturnType<typeof useDataProvider>
