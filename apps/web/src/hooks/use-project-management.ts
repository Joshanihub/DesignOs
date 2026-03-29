"use client"

import React, { useState, useCallback } from 'react'
import { useScreenReader } from '@/hooks/use-accessibility'
import { useSafeFetch } from '@/hooks/use-safe-fetch'

export interface Project {
  id: string
  name: string
  description?: string
  thumbnail?: string
  framework: string
  lastModified: string
  createdAt: string
  isStarred: boolean
  isArchived: boolean
  folder?: string
  folderId?: string
  tags: string[]
  sortOrder: number
  htmlContent?: string
  componentTree?: any
  _count?: {
    versions: number
    comments: number
    aiGenerations: number
  }
}

export interface Folder {
  id: string
  name: string
  slug: string
  color: string
  parentId?: string
  sortOrder: number
  createdAt: string
  _count?: {
    projects: number
    children: number
  }
  parent?: {
    id: string
    name: string
  }
}

export interface UseProjectManagementReturn {
  // Projects
  projects: Project[]
  loading: boolean
  error: string | null
  
  // Folders
  folders: Folder[]
  
  // Actions
  createProject: (data: Partial<Project>) => Promise<Project | null>
  updateProject: (id: string, data: Partial<Project>) => Promise<Project | null>
  deleteProject: (id: string) => Promise<boolean>
  duplicateProject: (id: string) => Promise<Project | null>
  archiveProject: (id: string) => Promise<boolean>
  starProject: (id: string) => Promise<boolean>
  
  // Folder actions
  createFolder: (data: Partial<Folder>) => Promise<Folder | null>
  updateFolder: (id: string, data: Partial<Folder>) => Promise<Folder | null>
  deleteFolder: (id: string) => Promise<boolean>
  
  // Drag and drop
  reorderProjects: (projectIds: string[], folderId?: string) => Promise<boolean>
  reorderFolders: (folderIds: string[], parentId?: string) => Promise<boolean>
  moveProjectToFolder: (projectId: string, folderId?: string) => Promise<boolean>
  
  // Refresh
  refreshProjects: () => Promise<void>
  refreshFolders: () => Promise<void>
}

export function useProjectManagement(): UseProjectManagementReturn {
  const { announce } = useScreenReader()
  const { safeFetch } = useSafeFetch('project-management')
  
  const [projects, setProjects] = useState<Project[]>([])
  const [folders, setFolders] = useState<Folder[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Load projects
  const loadProjects = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      
      const data = await safeFetch('/api/projects', {
        operationId: 'load-projects',
        timeout: 10000
      })
      
      setProjects(data.projects || [])
      announce(`Loaded ${data.projects?.length || 0} projects`)
    } catch (err) {
      console.error('Failed to load projects:', err)
      setError('Failed to load projects')
      announce('Failed to load projects')
    } finally {
      setLoading(false)
    }
  }, [safeFetch, announce])

  // Load folders
  const loadFolders = useCallback(async () => {
    try {
      const data = await safeFetch('/api/folders', {
        operationId: 'load-folders',
        timeout: 5000
      })
      
      setFolders(data.folders || [])
    } catch (err) {
      console.error('Failed to load folders:', err)
      // Don't set error for folders as it's not critical
    }
  }, [safeFetch])

  // Create project
  const createProject = useCallback(async (data: Partial<Project>): Promise<Project | null> => {
    try {
      announce('Creating project...')
      
      const project = await safeFetch('/api/projects', {
        method: 'POST',
        body: JSON.stringify({
          name: data.name,
          description: data.description,
          framework: data.framework || 'HTML'
        }),
        operationId: 'create-project',
        timeout: 10000
      })
      
      setProjects(prev => [project, ...prev])
      announce(`Project "${project.name}" created successfully`)
      return project
    } catch (err) {
      console.error('Failed to create project:', err)
      announce('Failed to create project')
      return null
    }
  }, [safeFetch, announce])

  // Update project
  const updateProject = useCallback(async (id: string, data: Partial<Project>): Promise<Project | null> => {
    try {
      announce('Updating project...')
      
      const project = await safeFetch(`/api/projects/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
        operationId: `update-project-${id}`,
        timeout: 10000
      })
      
      setProjects(prev => prev.map(p => p.id === id ? { ...p, ...project } : p))
      announce(`Project "${project.name}" updated successfully`)
      return project
    } catch (err) {
      console.error('Failed to update project:', err)
      announce('Failed to update project')
      return null
    }
  }, [safeFetch, announce])

  // Delete project
  const deleteProject = useCallback(async (id: string): Promise<boolean> => {
    try {
      const project = projects.find(p => p.id === id)
      announce(`Deleting project: ${project?.name || 'Unknown'}`)
      
      await safeFetch(`/api/projects/${id}`, {
        method: 'DELETE',
        operationId: `delete-project-${id}`,
        timeout: 5000
      })
      
      setProjects(prev => prev.filter(p => p.id !== id))
      announce(`Project "${project?.name}" deleted successfully`)
      return true
    } catch (err) {
      console.error('Failed to delete project:', err)
      announce('Failed to delete project')
      return false
    }
  }, [safeFetch, projects, announce])

  // Duplicate project
  const duplicateProject = useCallback(async (id: string): Promise<Project | null> => {
    try {
      const originalProject = projects.find(p => p.id === id)
      if (!originalProject) return null
      
      announce(`Duplicating project: ${originalProject.name}`)
      
      const project = await safeFetch('/api/projects', {
        method: 'POST',
        body: JSON.stringify({
          name: `${originalProject.name} (Copy)`,
          description: originalProject.description,
          framework: originalProject.framework,
          htmlContent: originalProject.htmlContent,
          componentTree: originalProject.componentTree
        }),
        operationId: `duplicate-project-${id}`,
        timeout: 15000
      })
      
      setProjects(prev => [project, ...prev])
      announce(`Project "${project.name}" duplicated successfully`)
      return project
    } catch (err) {
      console.error('Failed to duplicate project:', err)
      announce('Failed to duplicate project')
      return null
    }
  }, [safeFetch, projects, announce])

  // Archive project
  const archiveProject = useCallback(async (id: string): Promise<boolean> => {
    try {
      const project = projects.find(p => p.id === id)
      announce(`Archiving project: ${project?.name || 'Unknown'}`)
      
      const updated = await updateProject(id, { isArchived: true })
      if (updated) {
        announce(`Project "${project?.name}" archived successfully`)
        return true
      }
      return false
    } catch (err) {
      console.error('Failed to archive project:', err)
      announce('Failed to archive project')
      return false
    }
  }, [projects, updateProject, announce])

  // Star project
  const starProject = useCallback(async (id: string): Promise<boolean> => {
    try {
      const project = projects.find(p => p.id === id)
      if (!project) return false
      
      const updated = await updateProject(id, { isStarred: !project.isStarred })
      if (updated) {
        announce(`Project "${project.name}" ${project.isStarred ? 'unstarred' : 'starred'} successfully`)
        return true
      }
      return false
    } catch (err) {
      console.error('Failed to star project:', err)
      announce('Failed to update project star status')
      return false
    }
  }, [projects, updateProject, announce])

  // Create folder
  const createFolder = useCallback(async (data: Partial<Folder>): Promise<Folder | null> => {
    try {
      announce('Creating folder...')
      
      const folder = await safeFetch('/api/folders', {
        method: 'POST',
        body: JSON.stringify({
          name: data.name,
          color: data.color || '#6366f1',
          parentId: data.parentId
        }),
        operationId: 'create-folder',
        timeout: 5000
      })
      
      setFolders(prev => [...prev, folder])
      announce(`Folder "${folder.name}" created successfully`)
      return folder
    } catch (err) {
      console.error('Failed to create folder:', err)
      announce('Failed to create folder')
      return null
    }
  }, [safeFetch, announce])

  // Update folder
  const updateFolder = useCallback(async (id: string, data: Partial<Folder>): Promise<Folder | null> => {
    try {
      announce('Updating folder...')
      
      const folder = await safeFetch(`/api/folders/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
        operationId: `update-folder-${id}`,
        timeout: 5000
      })
      
      setFolders(prev => prev.map(f => f.id === id ? { ...f, ...folder } : f))
      announce(`Folder "${folder.name}" updated successfully`)
      return folder
    } catch (err) {
      console.error('Failed to update folder:', err)
      announce('Failed to update folder')
      return null
    }
  }, [safeFetch, announce])

  // Delete folder
  const deleteFolder = useCallback(async (id: string): Promise<boolean> => {
    try {
      const folder = folders.find(f => f.id === id)
      announce(`Deleting folder: ${folder?.name || 'Unknown'}`)
      
      await safeFetch(`/api/folders/${id}`, {
        method: 'DELETE',
        operationId: `delete-folder-${id}`,
        timeout: 5000
      })
      
      setFolders(prev => prev.filter(f => f.id !== id))
      announce(`Folder "${folder?.name}" deleted successfully`)
      return true
    } catch (err) {
      console.error('Failed to delete folder:', err)
      announce('Failed to delete folder')
      return false
    }
  }, [safeFetch, folders, announce])

  // Reorder projects
  const reorderProjects = useCallback(async (projectIds: string[], folderId?: string): Promise<boolean> => {
    try {
      announce('Reordering projects...')
      
      await safeFetch('/api/projects/reorder', {
        method: 'POST',
        body: JSON.stringify({ projectIds, folderId }),
        operationId: 'reorder-projects',
        timeout: 5000
      })
      
      // Update local state
      setProjects(prev => {
        const updated = [...prev]
        projectIds.forEach((id, index) => {
          const projectIndex = updated.findIndex(p => p.id === id)
          if (projectIndex !== -1) {
            updated[projectIndex] = { ...updated[projectIndex], sortOrder: index }
          }
        })
        return updated.sort((a, b) => a.sortOrder - b.sortOrder)
      })
      
      announce('Projects reordered successfully')
      return true
    } catch (err) {
      console.error('Failed to reorder projects:', err)
      announce('Failed to reorder projects')
      return false
    }
  }, [safeFetch, announce])

  // Reorder folders
  const reorderFolders = useCallback(async (folderIds: string[], parentId?: string): Promise<boolean> => {
    try {
      announce('Reordering folders...')
      
      await safeFetch('/api/folders/reorder', {
        method: 'POST',
        body: JSON.stringify({ folderIds, parentId }),
        operationId: 'reorder-folders',
        timeout: 5000
      })
      
      // Update local state
      setFolders(prev => {
        const updated = [...prev]
        folderIds.forEach((id, index) => {
          const folderIndex = updated.findIndex(f => f.id === id)
          if (folderIndex !== -1) {
            updated[folderIndex] = { ...updated[folderIndex], sortOrder: index }
          }
        })
        return updated.sort((a, b) => a.sortOrder - b.sortOrder)
      })
      
      announce('Folders reordered successfully')
      return true
    } catch (err) {
      console.error('Failed to reorder folders:', err)
      announce('Failed to reorder folders')
      return false
    }
  }, [safeFetch, announce])

  // Move project to folder
  const moveProjectToFolder = useCallback(async (projectId: string, folderId?: string): Promise<boolean> => {
    try {
      const project = projects.find(p => p.id === projectId)
      const folder = folderId ? folders.find(f => f.id === folderId) : null
      announce(`Moving project "${project?.name}" to ${folder ? `folder "${folder.name}"` : 'root'}`)
      
      const updated = await updateProject(projectId, { folderId })
      if (updated) {
        announce(`Project moved successfully`)
        return true
      }
      return false
    } catch (err) {
      console.error('Failed to move project:', err)
      announce('Failed to move project')
      return false
    }
  }, [projects, folders, updateProject, announce])

  // Refresh functions
  const refreshProjects = useCallback(async () => {
    await loadProjects()
  }, [loadProjects])

  const refreshFolders = useCallback(async () => {
    await loadFolders()
  }, [loadFolders])

  // Initial load
  React.useEffect(() => {
    loadProjects()
    loadFolders()
  }, [loadProjects, loadFolders])

  return {
    projects,
    loading,
    error,
    folders,
    createProject,
    updateProject,
    deleteProject,
    duplicateProject,
    archiveProject,
    starProject,
    createFolder,
    updateFolder,
    deleteFolder,
    reorderProjects,
    reorderFolders,
    moveProjectToFolder,
    refreshProjects,
    refreshFolders
  }
}
