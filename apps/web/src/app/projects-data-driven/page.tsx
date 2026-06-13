'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useUnifiedAuth } from '@/hooks/use-unified-auth'
import { useComprehensiveData } from '@/hooks/use-comprehensive-data'
import { Navigation } from '@/components/navigation'
import { SkipLink } from '@/components/accessibility/skip-link'
import { useScreenReader, useFocusManagement } from '@/hooks/use-accessibility'
import { 
  Plus, 
  Search, 
  Filter, 
  Grid, 
  List, 
  MoreVertical, 
  Edit, 
  Trash2, 
  Eye, 
  Copy, 
  Download,
  Calendar,
  Tag,
  Star
} from 'lucide-react'
import { getProjectEditorPath } from '@/lib/project-routing'

// Project card component
function ProjectCard({ project, onView, onEdit, onDelete, onDuplicate }: any) {
  const [showActions, setShowActions] = useState(false)
  const { announce } = useScreenReader()

  const handleAction = (action: string, callback: () => void) => {
    announce(`Performing ${action} on project: ${project.name}`)
    callback()
  }

  return (
    <div className="bg-[var(--dark2)] border border-[var(--border)] rounded-lg overflow-hidden hover:border-[var(--gold)]/50 transition-all duration-300 group">
      {/* Project thumbnail */}
      <div className="h-48 bg-gradient-to-br from-[var(--gold)]/20 to-[var(--mid)] relative overflow-hidden">
        {project.thumbnail ? (
          <img 
            src={project.thumbnail} 
            alt={project.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <div className="text-4xl text-[var(--gold)]/30">
              {project.framework?.charAt(0) || 'D'}
            </div>
          </div>
        )}
        
        {/* Status badge */}
        <div className={`absolute top-2 right-2 px-2 py-1 rounded text-xs font-medium ${
          project.status === 'published' 
            ? 'bg-green-500/20 text-green-400 border border-green-500/30'
            : project.status === 'draft'
            ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30'
            : 'bg-gray-500/20 text-gray-400 border border-gray-500/30'
        }`}>
          {project.status}
        </div>

        {/* Featured badge */}
        {project.featured && (
          <div className="absolute top-2 left-2">
            <Star className="w-4 h-4 text-[var(--gold)] fill-current" />
          </div>
        )}
      </div>

      {/* Project info */}
      <div className="p-4">
        <h3 className="text-lg font-semibold text-[var(--text)] mb-2 truncate">
          {project.name}
        </h3>
        <p className="text-[var(--text-muted)] text-sm mb-3 line-clamp-2">
          {project.description || 'No description provided'}
        </p>

        {/* Metadata */}
        <div className="flex items-center gap-4 text-xs text-[var(--text-muted)] mb-3">
          <span className="flex items-center gap-1">
            <Tag className="w-3 h-3" />
            {project.framework}
          </span>
          <span className="flex items-center gap-1">
            <Calendar className="w-3 h-3" />
            {new Date(project.created_at).toLocaleDateString()}
          </span>
        </div>

        {/* Tags */}
        {project.tags && project.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-3">
            {project.tags.slice(0, 3).map((tag: string, index: number) => (
              <span
                key={index}
                className="px-2 py-1 bg-[var(--gold)]/10 text-[var(--gold)] text-xs rounded"
              >
                {tag}
              </span>
            ))}
            {project.tags.length > 3 && (
              <span className="px-2 py-1 bg-[var(--border)] text-[var(--text-muted)] text-xs rounded">
                +{project.tags.length - 3}
              </span>
            )}
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => handleAction('view', () => onView(project))}
            className="px-3 py-1 bg-[var(--gold)] text-[var(--dark)] text-sm font-medium rounded hover:bg-[var(--gold-light)] transition-colors"
          >
            View
          </button>

          <div className="relative">
            <button
              onClick={() => setShowActions(!showActions)}
              className="p-1 text-[var(--text-muted)] hover:text-[var(--text)] transition-colors"
              aria-label="More actions"
            >
              <MoreVertical className="w-4 h-4" />
            </button>

            {showActions && (
              <div className="absolute right-0 top-full mt-1 w-48 bg-[var(--dark)] border border-[var(--border)] rounded-lg shadow-lg z-10">
                <button
                  onClick={() => handleAction('edit', () => onEdit(project))}
                  className="w-full px-3 py-2 text-left text-sm text-[var(--text)] hover:bg-[var(--dark2)] flex items-center gap-2"
                >
                  <Edit className="w-4 h-4" />
                  Edit
                </button>
                <button
                  onClick={() => handleAction('duplicate', () => onDuplicate(project))}
                  className="w-full px-3 py-2 text-left text-sm text-[var(--text)] hover:bg-[var(--dark2)] flex items-center gap-2"
                >
                  <Copy className="w-4 h-4" />
                  Duplicate
                </button>
                <button
                  onClick={() => handleAction('delete', () => onDelete(project))}
                  className="w-full px-3 py-2 text-left text-sm text-red-400 hover:bg-red-500/10 flex items-center gap-2"
                >
                  <Trash2 className="w-4 h-4" />
                  Delete
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

// Main projects page
export default function DataDrivenProjectsPage() {
  const router = useRouter()
  const { isSignedIn, user, isLoading: authLoading } = useUnifiedAuth()
  const { 
    userProjects, 
    loading, 
    createEntity, 
    updateEntity, 
    deleteEntity, 
    searchProjects,
    refreshAllData 
  } = useComprehensiveData()
  
  const { announce } = useScreenReader()
  const { containerRef } = useFocusManagement(false) as any

  // State
  const [searchQuery, setSearchQuery] = useState('')
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [filterStatus, setFilterStatus] = useState<'all' | 'draft' | 'published' | 'archived'>('all')
  const [sortBy, setSortBy] = useState<'name' | 'created' | 'updated'>('updated')
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [selectedProject, setSelectedProject] = useState<any>(null)

  // Filter and sort projects
  const filteredProjects = userProjects
    .filter(project => {
      // Search filter
      if (searchQuery) {
        const query = searchQuery.toLowerCase()
        return (
          project.name.toLowerCase().includes(query) ||
          project.description?.toLowerCase().includes(query) ||
          project.tags?.some((tag: string) => tag.toLowerCase().includes(query))
        )
      }
      return true
    })
    .filter(project => {
      // Status filter
      if (filterStatus === 'all') return true
      return project.status === filterStatus
    })
    .sort((a, b) => {
      // Sort
      switch (sortBy) {
        case 'name':
          return a.name.localeCompare(b.name)
        case 'created':
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        case 'updated':
          return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
        default:
          return 0
      }
    })

  // Handlers
  const handleCreateProject = async (projectData: any) => {
    try {
      await createEntity('projects', projectData)
      announce('Project created successfully')
      setShowCreateModal(false)
    } catch (error) {
      announce('Failed to create project')
      console.error('Create project error:', error)
    }
  }

  const handleEditProject = async (project: any) => {
    try {
      await updateEntity('projects', project.id, project)
      announce('Project updated successfully')
    } catch (error) {
      announce('Failed to update project')
      console.error('Update project error:', error)
    }
  }

  const handleDeleteProject = async (project: any) => {
    if (!confirm(`Are you sure you want to delete "${project.name}"?`)) return
    
    try {
      await deleteEntity('projects', project.id)
      announce('Project deleted successfully')
    } catch (error) {
      announce('Failed to delete project')
      console.error('Delete project error:', error)
    }
  }

  const handleDuplicateProject = async (project: any) => {
    try {
      const duplicatedData = {
        name: `${project.name} (Copy)`,
        description: project.description,
        framework: project.framework,
        category: project.category,
        tags: project.tags,
        status: 'draft',
        featured: false,
      }
      await createEntity('projects', duplicatedData)
      announce('Project duplicated successfully')
    } catch (error) {
      announce('Failed to duplicate project')
      console.error('Duplicate project error:', error)
    }
  }

  const handleViewProject = (project: any) => {
    router.push(getProjectEditorPath(project))
  }

  const handleSearch = async (query: string) => {
    setSearchQuery(query)
    if (query.trim()) {
      // You could implement server-side search here
      // const results = await searchProjects(query)
    }
  }

  // Loading state
  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--dark)]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[var(--gold)] mx-auto mb-4" />
          <p className="text-[var(--text)]">Loading...</p>
        </div>
      </div>
    )
  }

  if (!isSignedIn) {
    router.push('/sign-in')
    return null
  }

  return (
    <div className="pt-20 min-h-screen bg-[var(--dark)] text-[var(--text)]">
      <SkipLink />
      <Navigation />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8" ref={containerRef}>
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold text-[var(--text)] mb-2">
                Projects
              </h1>
              <p className="text-[var(--text-muted)]">
                Manage and organize your design projects
              </p>
            </div>
            
            <button
              onClick={() => setShowCreateModal(true)}
              className="px-4 py-2 bg-[var(--gold)] text-[var(--dark)] font-medium rounded-lg hover:bg-[var(--gold-light)] transition-colors flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              New Project
            </button>
          </div>

          {/* Search and filters */}
          <div className="flex flex-col sm:flex-row gap-4 items-center">
            {/* Search */}
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
              <input
                type="text"
                placeholder="Search projects..."
                value={searchQuery}
                onChange={(e) => handleSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-[var(--dark2)] border border-[var(--border)] rounded-lg text-[var(--text)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--gold)]"
              />
            </div>

            {/* Filters */}
            <div className="flex items-center gap-2">
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value as any)}
                className="px-3 py-2 bg-[var(--dark2)] border border-[var(--border)] rounded-lg text-[var(--text)] focus:outline-none focus:border-[var(--gold)]"
              >
                <option value="all">All Status</option>
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="archived">Archived</option>
              </select>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="px-3 py-2 bg-[var(--dark2)] border border-[var(--border)] rounded-lg text-[var(--text)] focus:outline-none focus:border-[var(--gold)]"
              >
                <option value="updated">Last Updated</option>
                <option value="created">Date Created</option>
                <option value="name">Name</option>
              </select>

              <div className="flex items-center border border-[var(--border)] rounded-lg">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-2 ${
                    viewMode === 'grid' 
                      ? 'bg-[var(--gold)] text-[var(--dark)]' 
                      : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                  }`}
                  aria-label="Grid view"
                >
                  <Grid className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-2 ${
                    viewMode === 'list' 
                      ? 'bg-[var(--gold)] text-[var(--dark)]' 
                      : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                  }`}
                  aria-label="List view"
                >
                  <List className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Projects grid/list */}
        {loading.projects ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-[var(--dark2)] border border-[var(--border)] rounded-lg overflow-hidden">
                <div className="h-48 bg-[var(--gold)]/10 animate-pulse" />
                <div className="p-4">
                  <div className="h-6 bg-[var(--border)] rounded mb-2 animate-pulse" />
                  <div className="h-4 bg-[var(--border)] rounded mb-3 animate-pulse" />
                  <div className="h-4 bg-[var(--border)] rounded w-20 animate-pulse" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredProjects.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-[var(--gold)]/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <Plus className="w-8 h-8 text-[var(--gold)]" />
            </div>
            <h3 className="text-xl font-semibold text-[var(--text)] mb-2">
              No projects found
            </h3>
            <p className="text-[var(--text-muted)] mb-4">
              {searchQuery 
                ? 'Try adjusting your search terms'
                : 'Create your first project to get started'
              }
            </p>
            {!searchQuery && (
              <button
                onClick={() => setShowCreateModal(true)}
                className="px-4 py-2 bg-[var(--gold)] text-[var(--dark)] font-medium rounded-lg hover:bg-[var(--gold-light)] transition-colors"
              >
                Create Project
              </button>
            )}
          </div>
        ) : (
          <div className={
            viewMode === 'grid' 
              ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'
              : 'space-y-4'
          }>
            {filteredProjects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                onView={handleViewProject}
                onEdit={handleEditProject}
                onDelete={handleDeleteProject}
                onDuplicate={handleDuplicateProject}
              />
            ))}
          </div>
        )}

        {/* Results count */}
        {filteredProjects.length > 0 && (
          <div className="mt-8 text-center text-[var(--text-muted)]">
            Showing {filteredProjects.length} of {userProjects.length} projects
          </div>
        )}
      </div>

      {/* Create Project Modal - Simplified for demo */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-[var(--dark)] border border-[var(--border)] rounded-lg p-6 max-w-md w-full mx-4">
            <h2 className="text-xl font-semibold text-[var(--text)] mb-4">
              Create New Project
            </h2>
            <form
              onSubmit={(e) => {
                e.preventDefault()
                const formData = new FormData(e.currentTarget)
                handleCreateProject({
                  name: formData.get('name') as string,
                  description: formData.get('description') as string,
                  framework: formData.get('framework') as string,
                  category: 'general',
                  tags: [],
                })
              }}
            >
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-[var(--text)] mb-1">
                    Project Name
                  </label>
                  <input
                    type="text"
                    name="name"
                    required
                    className="w-full px-3 py-2 bg-[var(--dark2)] border border-[var(--border)] rounded-lg text-[var(--text)] focus:outline-none focus:border-[var(--gold)]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[var(--text)] mb-1">
                    Description
                  </label>
                  <textarea
                    name="description"
                    rows={3}
                    className="w-full px-3 py-2 bg-[var(--dark2)] border border-[var(--border)] rounded-lg text-[var(--text)] focus:outline-none focus:border-[var(--gold)]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[var(--text)] mb-1">
                    Framework
                  </label>
                  <select
                    name="framework"
                    required
                    className="w-full px-3 py-2 bg-[var(--dark2)] border border-[var(--border)] rounded-lg text-[var(--text)] focus:outline-none focus:border-[var(--gold)]"
                  >
                    <option value="HTML">HTML</option>
                    <option value="REACT">React</option>
                    <option value="NEXTJS">Next.js</option>
                    <option value="VUE">Vue</option>
                    <option value="ANGULAR">Angular</option>
                  </select>
                </div>
              </div>
              <div className="flex gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 px-4 py-2 border border-[var(--border)] text-[var(--text)] rounded-lg hover:bg-[var(--dark2)] transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-[var(--gold)] text-[var(--dark)] rounded-lg hover:bg-[var(--gold-light)] transition-colors"
                >
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

