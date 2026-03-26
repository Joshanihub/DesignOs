"use client"

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Plus, Folder, Search, Filter, Grid, List, MoreVertical, Sparkles, Trash2 } from 'lucide-react'
import { useToast } from '@/components/ui/use-toast'
import { SkipLink } from '@/components/accessibility/skip-link'
import { useScreenReader } from '@/hooks/use-accessibility'
import { SkeletonCard, SkeletonProjectCard } from '@/components/loading'

interface Project {
  id: string
  name: string
  description: string
  thumbnail: string
  framework: string
  lastModified: string
  status: 'published' | 'draft'
}

interface ProjectsClientProps {
  user: any
}

export function ProjectsClient({ user }: ProjectsClientProps) {
  const router = useRouter()
  const { toast } = useToast()
  const { announce } = useScreenReader()
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')

  useEffect(() => {
    fetchProjects()
  }, [])

  const fetchProjects = async () => {
    try {
      announce('Loading projects...')
      const response = await fetch('/api/projects')
      if (response.ok) {
        const data = await response.json()
        setProjects(data.projects || [])
        announce(`Loaded ${data.projects?.length || 0} projects`)
      } else {
        throw new Error('Failed to load projects')
      }
    } catch (error) {
      console.error('Failed to fetch projects:', error)
      announce('Failed to load projects')
      toast({
        title: "Error",
        description: "Failed to load projects",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleCreateProject = async () => {
    try {
      announce('Creating new project...')
      const response = await fetch('/api/projects', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: `New Project ${projects.length + 1}`,
          description: 'A new AI-generated design project',
          framework: 'HTML',
        }),
      })

      if (response.ok) {
        const newProject = await response.json()
        announce('Project created successfully')
        toast({
          title: "Success!",
          description: "Project created successfully",
        })
        router.push(`/editor/${newProject.id}`)
      } else {
        throw new Error('Failed to create project')
      }
    } catch (error) {
      console.error('Failed to create project:', error)
      announce('Failed to create project')
      toast({
        title: "Error",
        description: "Failed to create project",
        variant: "destructive",
      })
    }
  }

  const handleOpenProject = (projectId: string) => {
    const project = projects.find(p => p.id === projectId)
    announce(`Opening project: ${project?.name || 'Unknown project'}`)
    router.push(`/editor/${projectId}`)
  }

  const handleDeleteProject = async (projectId: string) => {
    const project = projects.find(p => p.id === projectId)
    if (!confirm(`Are you sure you want to delete "${project?.name || 'this project'}"? This action cannot be undone.`)) {
      return
    }

    try {
      announce(`Deleting project: ${project?.name || 'Unknown project'}`)
      const response = await fetch(`/api/projects/${projectId}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        announce('Project deleted successfully')
        toast({
          title: "Project Deleted",
          description: "Project has been deleted successfully",
        })
        setProjects(projects.filter(p => p.id !== projectId))
      } else {
        throw new Error('Failed to delete project')
      }
    } catch (error) {
      console.error('Failed to delete project:', error)
      announce('Failed to delete project')
      toast({
        title: "Error",
        description: "Failed to delete project",
        variant: "destructive",
      })
    }
  }

  const filteredProjects = projects.filter(project =>
    project.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    project.description.toLowerCase().includes(searchQuery.toLowerCase())
  )

  if (loading) {
    return (
      <>
        <SkipLink />
        <div className="min-h-screen bg-[var(--dark)] text-[var(--text)]" role="main" id="main-content">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            {/* Header Skeleton */}
            <header className="flex justify-between items-center mb-8" role="banner">
              <div>
                <div className="h-8 w-32 bg-gold/10 rounded animate-pulse mb-2"></div>
                <div className="h-4 w-48 bg-gold/10 rounded animate-pulse"></div>
              </div>
              <div className="h-10 w-32 bg-gold/10 rounded animate-pulse"></div>
            </header>

            {/* Search and Filter Skeleton */}
            <div className="flex flex-col sm:flex-row gap-4 mb-8">
              <div className="flex-1 h-10 bg-gold/10 rounded animate-pulse"></div>
              <div className="flex gap-2">
                <div className="h-10 w-20 bg-gold/10 rounded animate-pulse"></div>
                <div className="h-10 w-20 bg-gold/10 rounded animate-pulse"></div>
              </div>
            </div>

            {/* Projects Grid Skeleton */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <SkeletonProjectCard key={i} />
              ))}
            </div>
          </div>
        </div>
      </>
    )
  }

  return (
    <>
      <SkipLink />
      
      {/* Screen reader announcements */}
      <div aria-live="polite" aria-atomic="true" className="sr-only">
        {/* Dynamic announcements will go here */}
      </div>
      
      <div className="min-h-screen bg-[var(--dark)] text-[var(--text)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Header */}
          <header className="flex justify-between items-center mb-8" role="banner">
            <div>
              <h1 className="text-3xl font-bold text-[var(--text)]">My Projects</h1>
              <p className="text-[var(--text-muted)] mt-2">Manage and organize your design projects</p>
            </div>
            <Button 
              onClick={handleCreateProject} 
              className="bg-[var(--gold)] hover:bg-[var(--gold-light)] text-[var(--dark)]"
              aria-label="Create new project"
            >
              <Plus className="w-4 h-4 mr-2" aria-hidden="true" />
              New Project
            </Button>
          </header>

          {/* Search and Filters */}
          <section className="flex flex-col sm:flex-row gap-4 mb-8" aria-label="Search and filter projects">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-[var(--text-muted)] w-4 h-4" aria-hidden="true" />
              <label htmlFor="project-search" className="sr-only">Search projects</label>
              <input
                id="project-search"
                type="text"
                placeholder="Search projects..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-[var(--border)] rounded-lg bg-[var(--dark2)]/50 text-[var(--text)] placeholder-[var(--text-muted)] focus:ring-2 focus:ring-[var(--gold)] focus:border-transparent"
                aria-describedby="search-help"
              />
              <div id="search-help" className="sr-only">
                Search for projects by name or description
              </div>
            </div>
            <div className="flex gap-2">
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => announce('Filter options coming soon')}
                aria-label="Filter projects"
              >
                <Filter className="w-4 h-4 mr-2" aria-hidden="true" />
                Filter
              </Button>
              <Button 
                variant={viewMode === 'grid' ? 'default' : 'outline'} 
                size="sm"
                onClick={() => {
                  setViewMode('grid')
                  announce('Switched to grid view')
                }}
                aria-label="Grid view"
                aria-pressed={viewMode === 'grid'}
              >
                <Grid className="w-4 h-4" aria-hidden="true" />
              </Button>
              <Button 
                variant={viewMode === 'list' ? 'default' : 'outline'} 
                size="sm"
                onClick={() => {
                  setViewMode('list')
                  announce('Switched to list view')
                }}
                aria-label="List view"
                aria-pressed={viewMode === 'list'}
              >
                <List className="w-4 h-4" aria-hidden="true" />
              </Button>
            </div>
          </section>

          {/* Projects Grid/List */}
          <main className="space-y-4" role="main" id="main-content">
            {viewMode === 'grid' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" role="grid">
                {filteredProjects.map((project) => (
                  <ProjectCard
                    key={project.id}
                    project={project}
                    onOpen={handleOpenProject}
                    onDelete={handleDeleteProject}
                  />
                ))}
              </div>
            ) : (
              <div className="space-y-4" role="list">
                {filteredProjects.map((project) => (
                  <ProjectListItem key={project.id} project={project} onOpen={handleOpenProject} />
                ))}
              </div>
            )}

            {/* Empty State */}
            {filteredProjects.length === 0 && (
              <div className="text-center py-12" role="status">
                <div className="mx-auto w-24 h-24 bg-[var(--mid)] rounded-full flex items-center justify-center mb-4" aria-hidden="true">
                  {searchQuery ? (
                    <Search className="w-12 h-12 text-[var(--text-muted)]" />
                  ) : (
                    <Folder className="w-12 h-12 text-[var(--text-muted)]" />
                  )}
                </div>
                <h3 className="text-lg font-medium text-[var(--text)] mb-2">
                  {searchQuery ? 'No projects found' : 'No projects yet'}
                </h3>
                <p className="text-[var(--text-muted)] mb-4">
                  {searchQuery 
                    ? 'Try adjusting your search terms'
                    : 'Create your first design project to get started'
                  }
                </p>
                {!searchQuery && (
                  <Button 
                    onClick={handleCreateProject} 
                    className="bg-[var(--gold)] hover:bg-[var(--gold-light)] text-[var(--dark)]"
                    aria-label="Create your first project"
                  >
                    <Plus className="w-4 h-4 mr-2" aria-hidden="true" />
                    Create Project
                  </Button>
                )}
              </div>
            )}

            {/* Quick Actions */}
            {projects.length > 0 && (
              <section className="mt-12 text-center" aria-label="Quick actions">
                <div className="inline-flex items-center gap-4 bg-[var(--mid)] border border-[var(--border)] rounded-lg p-4">
                  <Sparkles className="w-5 h-5 text-[var(--gold)]" aria-hidden="true" />
                  <span className="text-sm font-medium text-[var(--text)]">
                    Want to create something amazing? Try our AI Generator!
                  </span>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => {
                      announce('Opening AI Generator...')
                      router.push('/ai-generator')
                    }}
                    className="border-[var(--gold)] text-[var(--gold)] hover:bg-[var(--gold)] hover:text-[var(--dark)]"
                    aria-label="Try AI Generator"
                  >
                    Try AI Generator
                  </Button>
                </div>
              </section>
            )}
          </main>
        </div>
      </div>
    </>
  )
}

function ProjectCard({ project, onOpen, onDelete }: { project: Project; onOpen: (id: string) => void; onDelete: (id: string) => void }) {
  return (
    <Card 
      className="group cursor-pointer hover:shadow-lg transition-shadow" 
      onClick={() => onOpen(project.id)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onOpen(project.id)
        }
      }}
      aria-label={`Open project: ${project.name}`}
    >
      <CardHeader className="p-0">
        <div className="relative">
          <img
            src={project.thumbnail}
            alt={`Thumbnail for ${project.name}`}
            className="w-full h-48 object-cover rounded-t-lg"
          />
          <div className="absolute top-2 right-2">
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="h-8 w-8 p-0"
                  onClick={(e) => {
                    e.stopPropagation()
                  }}
                  aria-label={`More options for ${project.name}`}
                >
                  <MoreVertical className="w-4 h-4" aria-hidden="true" />
                </Button>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="h-8 w-8 p-0 text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--mid)]"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(project.id);
                  }}
                  aria-label={`Delete project: ${project.name}`}
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                </Button>
          </div>
          <div className="absolute bottom-2 left-2">
            <span className={`px-2 py-1 text-xs font-medium rounded-full ${
              project.status === 'published' 
                ? 'bg-green-900/30 text-green-400 border border-green-800/50' 
                : 'bg-yellow-900/30 text-yellow-400 border border-yellow-800/50'
            }`} role="status">
              {project.status}
            </span>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-4">
        <CardTitle className="text-lg mb-2 group-hover:text-[var(--gold)] transition-colors">
          {project.name}
        </CardTitle>
        <CardDescription className="text-sm text-[var(--text-muted)] mb-3">
          {project.description}
        </CardDescription>
        <div className="flex justify-between items-center text-xs text-[var(--text-muted)]">
          <span>{project.framework}</span>
          <span>{project.lastModified}</span>
        </div>
        <div className="flex gap-2 mt-4">
          <Button 
            variant="outline" 
            size="sm" 
            className="flex-1"
            onClick={(e) => {
              e.stopPropagation()
              onOpen(project.id)
            }}
            aria-label={`Open ${project.name}`}
          >
            <Folder className="w-4 h-4 mr-2" aria-hidden="true" />
            Open
          </Button>
          <Button 
            size="sm" 
            className="flex-1"
            onClick={(e) => {
              e.stopPropagation()
              onOpen(project.id)
            }}
            aria-label={`Edit ${project.name}`}
          >
            Edit
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

function ProjectListItem({ project, onOpen }: { project: Project; onOpen: (id: string) => void }) {
  return (
    <Card 
      className="group cursor-pointer hover:shadow-md transition-shadow" 
      onClick={() => onOpen(project.id)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onOpen(project.id)
        }
      }}
      aria-label={`Open project: ${project.name}`}
    >
      <CardContent className="p-4">
        <div className="flex items-center gap-4">
          <img
            src={project.thumbnail}
            alt={`Thumbnail for ${project.name}`}
            className="w-16 h-16 object-cover rounded-lg"
          />
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <h3 className="font-semibold group-hover:text-[var(--gold)] transition-colors">
                {project.name}
              </h3>
              <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                project.status === 'published' 
                  ? 'bg-green-900/30 text-green-400 border border-green-800/50' 
                  : 'bg-yellow-900/30 text-yellow-400 border border-yellow-800/50'
              }`} role="status">
                {project.status}
              </span>
            </div>
            <p className="text-sm text-[var(--text-muted)] mb-2">{project.description}</p>
            <div className="flex items-center gap-4 text-xs text-[var(--text-muted)]">
              <span>{project.framework}</span>
              <span>{project.lastModified}</span>
            </div>
          </div>
          <div className="flex gap-2">
            <Button 
              variant="outline" 
              size="sm"
              onClick={(e) => {
                e.stopPropagation()
                onOpen(project.id)
              }}
              aria-label={`Open ${project.name}`}
            >
              <Folder className="w-4 h-4 mr-2" aria-hidden="true" />
              Open
            </Button>
            <Button 
              size="sm"
              onClick={(e) => {
                e.stopPropagation()
                onOpen(project.id)
              }}
              aria-label={`Edit ${project.name}`}
            >
              Edit
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
