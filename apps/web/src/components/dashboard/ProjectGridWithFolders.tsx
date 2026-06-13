"use client"

import React, { useState, useRef } from "react"
import { Button } from "@/components/ui/button"
import { useScreenReader } from '@/hooks/use-accessibility'
import { useProjectManagement, type Project, type Folder } from '@/hooks/use-project-management'
import { CreateProjectModal } from './CreateProjectModal'
import { RenameProjectModal } from './RenameProjectModal'
import { CreateFolderModal } from './CreateFolderModal'
import {
  Plus,
  Search,
  Star,
  MoreVertical,
  Copy,
  Trash2,
  Archive,
  Edit,
  Grid,
  List,
  Filter,
  FolderPlus,
  ChevronRight,
  ChevronDown,
  GripVertical,
  Folder as FolderIcon,
  Zap,
  Sparkles,
  ShieldAlert,
  RefreshCcw,
  LogIn
} from "lucide-react"

interface ProjectGridWithFoldersProps {
  viewMode: 'grid' | 'list'
  onCreateProject: () => void
  onProjectSelect: (project: Project) => void
  projectFilter?: 'all' | 'recent' | 'starred'
}

export function ProjectGridWithFolders({
  viewMode,
  onCreateProject,
  onProjectSelect,
  projectFilter = 'all'
}: ProjectGridWithFoldersProps) {
  const { announce } = useScreenReader()
  const {
    projects,
    folders,
    loading,
    error,
    createProject,
    updateProject,
    deleteProject,
    duplicateProject,
    archiveProject,
    starProject,
    createFolder,
    updateFolder,
    deleteFolder,
    moveProjectToFolder,
    refreshProjects
  } = useProjectManagement()

  const [searchQuery, setSearchQuery] = useState("")
  const [selectedFolder, setSelectedFolder] = useState<string | null>(null)
  const [sortBy, setSortBy] = useState("lastModified")
  const [showFilters, setShowFilters] = useState(false)
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set())
  const [draggedItem, setDraggedItem] = useState<{ type: 'project' | 'folder', id: string } | null>(null)
  const [dragOverFolder, setDragOverFolder] = useState<string | null>(null)
  const [showCreateProjectModal, setShowCreateProjectModal] = useState(false)
  const [showCreateFolderModal, setShowCreateFolderModal] = useState(false)
  const [showRenameProjectModal, setShowRenameProjectModal] = useState(false)
  const [selectedProjectForRename, setSelectedProjectForRename] = useState<Project | null>(null)
  const [initialProjectName, setInitialProjectName] = useState("")

  const dragCounter = useRef(0)

  // Filter and sort projects
  const filteredProjects = projects.filter(project => {
    const matchesSearch = project.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         project.description?.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesFolder = !selectedFolder || project.folderId === selectedFolder
    const matchesView = projectFilter !== 'starred' || project.isStarred

    return matchesSearch && matchesFolder && matchesView && !project.isArchived
  })

  const sortedProjects = [...filteredProjects].sort((a, b) => {
    switch (sortBy) {
      case 'name':
        return a.name.localeCompare(b.name)
      case 'createdAt':
        return new Date(b.createdat).getTime() - new Date(a.createdat).getTime()
      case 'lastModified':
      default:
        return new Date(b.lastModified).getTime() - new Date(a.lastModified).getTime()
    }
  })

  // Build folder tree
  const buildFolderTree = (folders: Folder[], parentId: string | null = null): Folder[] => {
    return folders
      .filter(folder => folder.parentId === parentId)
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map(folder => ({
        ...folder,
        children: buildFolderTree(folders, folder.id)
      }))
  }

  const folderTree = buildFolderTree(folders)

  const countProjectsForFolder = (folderId: string): number => {
    const childFolders = folders.filter(folder => folder.parentId === folderId)
    const directProjects = filteredProjects.filter(project => project.folderId === folderId).length

    return directProjects + childFolders.reduce((total, childFolder) => {
      return total + countProjectsForFolder(childFolder.id)
    }, 0)
  }

  // Toggle folder expansion
  const toggleFolder = (folderId: string) => {
    setExpandedFolders(prev => {
      const newSet = new Set(prev)
      if (newSet.has(folderId)) {
        newSet.delete(folderId)
        announce(`Collapsed folder`)
      } else {
        newSet.add(folderId)
        announce(`Expanded folder`)
      }
      return newSet
    })
  }

  // Drag and drop handlers
  const handleDragStart = (e: React.DragEvent, type: 'project' | 'folder', id: string) => {
    setDraggedItem({ type, id })
    e.dataTransfer.effectAllowed = 'move'
    announce(`Started dragging ${type}`)
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
  }

  const handleDragEnter = (e: React.DragEvent, folderId: string) => {
    e.preventDefault()
    dragCounter.current++
    setDragOverFolder(folderId)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    dragCounter.current--
    if (dragCounter.current === 0) {
      setDragOverFolder(null)
    }
  }

  const handleDrop = async (e: React.DragEvent, targetFolderId?: string) => {
    e.preventDefault()
    dragCounter.current = 0
    setDragOverFolder(null)

    if (!draggedItem) return

    try {
      if (draggedItem.type === 'project') {
        await moveProjectToFolder(draggedItem.id, targetFolderId)
      } else if (draggedItem.type === 'folder') {
        // Move folder to parent
        await updateFolder(draggedItem.id, { parentId: targetFolderId })
      }
      announce(`Moved ${draggedItem.type} successfully`)
    } catch (error) {
      announce(`Failed to move ${draggedItem.type}`)
    }

    setDraggedItem(null)
  }

  const handleDragEnd = () => {
    setDraggedItem(null)
    setDragOverFolder(null)
    dragCounter.current = 0
  }

  const handleCreateProject = (name?: string) => {
    onCreateProject()
    if (name) {
      setInitialProjectName(name)
    } else {
      setInitialProjectName("")
    }
    setShowCreateProjectModal(true)
  }

  const handleCreateFolder = () => {
    setShowCreateFolderModal(true)
  }

  const handleRenameProject = (project: Project) => {
    setSelectedProjectForRename(project)
    setShowRenameProjectModal(true)
  }

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="bg-[var(--dark2)] border border-[var(--border)] rounded-lg p-4 animate-pulse">
            <div className="w-full h-32 bg-[var(--mid)] rounded mb-3"></div>
            <div className="h-4 bg-[var(--mid)] rounded mb-2"></div>
            <div className="h-3 bg-[var(--mid)] rounded w-3/4"></div>
          </div>
        ))}
      </div>
    )
  }

  if (error) {
    const sessionExpired = /session|sign in|expired|unauthorized/i.test(error)

    return (
      <div className="mx-auto max-w-lg rounded-xl border border-[var(--gold)]/20 bg-[#0a0a0a] p-8 text-center shadow-2xl">
        <div className="w-12 h-12 bg-[var(--gold)]/10 rounded-full flex items-center justify-center mx-auto mb-4">
          <ShieldAlert className="w-6 h-6 text-[var(--gold)]" />
        </div>
        <h3 className="text-lg font-semibold text-[var(--text)] mb-2">
          {sessionExpired ? 'Session refresh needed' : 'Projects could not load'}
        </h3>
        <p className="text-sm text-[var(--text-muted)] mb-6">
          {sessionExpired
            ? 'Your secure session has expired. Sign in again to reload your projects, folders, and recent work.'
            : error}
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Button onClick={refreshProjects} variant="outline" className="border-[var(--border)]">
            <RefreshCcw className="w-4 h-4 mr-2" />
            Try Again
          </Button>
          {sessionExpired && (
            <Button asChild className="bg-[var(--gold)] text-black hover:bg-[var(--gold-light)]">
              <a href="/sign-in">
                <LogIn className="w-4 h-4 mr-2" />
                Sign In
              </a>
            </Button>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="flex flex-col sm:flex-row gap-3 flex-1">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" aria-hidden="true" />
            <input
              type="text"
              placeholder="Search projects..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 pr-4 py-2 bg-[var(--dark2)] border border-[var(--border)] rounded-lg text-[var(--text)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--gold)] w-full sm:w-64"
              aria-label="Search projects"
            />
          </div>

          {/* View Toggle */}
          <div className="flex gap-1" role="tablist" aria-label="View mode">
            <Button
              variant={viewMode === 'grid' ? 'default' : 'ghost'}
              size="sm"
              className={viewMode === 'grid' ? 'bg-[var(--gold)] text-[var(--dark)]' : 'text-[var(--text-muted)]'}
              onClick={() => announce('Switched to grid view')}
              aria-label="Grid view"
              aria-selected={viewMode === 'grid'}
            >
              <Grid className="w-4 h-4" />
            </Button>
            <Button
              variant={viewMode === 'list' ? 'default' : 'ghost'}
              size="sm"
              className={viewMode === 'list' ? 'bg-[var(--gold)] text-[var(--dark)]' : 'text-[var(--text-muted)]'}
              onClick={() => announce('Switched to list view')}
              aria-label="List view"
              aria-selected={viewMode === 'list'}
            >
              <List className="w-4 h-4" />
            </Button>
          </div>
        </div>

        <div className="flex gap-2">
          <Button
            variant="ghost"
            size="sm"
            className="text-[var(--text-muted)] hover:text-[var(--text)]"
            onClick={() => setShowFilters(!showFilters)}
            aria-label="Toggle filters"
          >
            <Filter className="w-4 h-4 mr-1" />
            Filters
          </Button>
          <Button
            className="bg-[var(--gold)] hover:bg-[var(--gold-light)] text-[var(--dark)]"
            onClick={() => handleCreateProject()}
            aria-label="Create new project"
          >
            <Plus className="w-4 h-4 mr-1" />
            New Project
          </Button>
        </div>
      </div>

      {/* Filters */}
      {showFilters && (
        <div className="bg-[var(--dark2)] border border-[var(--border)] rounded-lg p-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-[var(--text-muted)] mb-2">Folder</label>
              <select
                value={selectedFolder || ''}
                onChange={(e) => setSelectedFolder(e.target.value || null)}
                className="w-full bg-[var(--dark)] border border-[var(--border)] rounded px-3 py-2 text-[var(--text)] focus:outline-none focus:border-[var(--gold)]"
                aria-label="Filter by folder"
              >
                <option value="">All Folders</option>
                {folders.map(folder => (
                  <option key={folder.id} value={folder.id}>{folder.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--text-muted)] mb-2">Sort by</label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full bg-[var(--dark)] border border-[var(--border)] rounded px-3 py-2 text-[var(--text)] focus:outline-none focus:border-[var(--gold)]"
                aria-label="Sort projects"
              >
                <option value="lastModified">Last Modified</option>
                <option value="name">Name</option>
                <option value="createdAt">Date Created</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {/* Folder Tree and Projects */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Folders Sidebar */}
        <div className="lg:col-span-1">
          <div className="bg-[var(--dark2)] border border-[var(--border)] rounded-lg p-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-medium text-[var(--text)]">Folders</h3>
              <Button
                variant="ghost"
                size="sm"
                className="text-[var(--text-muted)] hover:text-[var(--text)]"
                onClick={handleCreateFolder}
                aria-label="Create new folder"
              >
                <FolderPlus className="w-4 h-4" />
              </Button>
            </div>

            <div className="space-y-1">
              {/* Root folder */}
              <button
                onClick={() => setSelectedFolder(null)}
                className={`w-full flex items-center gap-2 px-3 py-2 text-sm rounded transition-colors ${
                  !selectedFolder ? 'bg-[var(--mid)] text-[var(--text)]' : 'text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--dark)]'
                }`}
              >
                <FolderIcon className="w-4 h-4" />
                <span>{projectFilter === 'starred' ? 'All Starred' : projectFilter === 'recent' ? 'All Recent' : 'All Projects'}</span>
                <span className="ml-auto text-xs">{filteredProjects.filter(p => !p.folderId).length}</span>
              </button>

              {/* Folder tree */}
              {folderTree.map(folder => (
                <FolderItem
                  key={folder.id}
                  folder={folder}
                  level={0}
                  selectedFolder={selectedFolder}
                  expandedFolders={expandedFolders}
                  onToggle={toggleFolder}
                  onSelect={setSelectedFolder}
                  onDelete={deleteFolder}
                  onUpdate={updateFolder}
                  projectsCount={countProjectsForFolder(folder.id)}
                  dragOverFolder={dragOverFolder}
                  onDragOver={handleDragOver}
                  onDragEnter={handleDragEnter}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  onDragStart={handleDragStart}
                  onDragEnd={handleDragEnd}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Projects Grid/List */}
        <div className="lg:col-span-3">
          {sortedProjects.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-[var(--gold)]/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <FolderIcon className="w-8 h-8 text-[var(--gold)]" />
              </div>
              <h3 className="text-lg font-medium text-[var(--text)] mb-2">
                {searchQuery
                  ? 'No projects found'
                  : projectFilter === 'starred'
                    ? 'No starred projects yet'
                    : projectFilter === 'recent'
                      ? 'No recent projects yet'
                      : 'No projects yet'}
              </h3>
              <p className="text-[var(--text-muted)] mb-6">
                {searchQuery
                  ? 'Try adjusting your search terms'
                  : projectFilter === 'starred'
                    ? 'Star projects to keep your most important work within reach.'
                    : projectFilter === 'recent'
                      ? 'Projects you work on will appear here automatically.'
                      : 'Create your first project to get started'}
              </p>
              {!searchQuery && (
                <Button
                  className="bg-[var(--gold)] hover:bg-[var(--gold-light)] text-[var(--dark)]"
                  onClick={() => handleCreateProject()}
                >
                  <Plus className="w-4 h-4 mr-1" />
                  Create Project
                </Button>
              )}
            </div>
          ) : (
            <>
              {viewMode === 'grid' ? (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                  {sortedProjects.map((project) => (
                    <ProjectCard
                      key={project.id}
                      project={project}
                      onSelect={() => onProjectSelect(project)}
                      onAction={(action) => {
                        switch (action) {
                          case 'duplicate':
                            duplicateProject(project.id)
                            break
                          case 'archive':
                            archiveProject(project.id)
                            break
                          case 'delete':
                            if (confirm(`Are you sure you want to delete "${project.name}"?`)) {
                              deleteProject(project.id)
                            }
                            break
                          case 'star':
                            starProject(project.id)
                            break
                          case 'rename':
                            handleRenameProject(project)
                            break
                        }
                      }}
                      onDragStart={handleDragStart}
                      onDragEnd={handleDragEnd}
                    />
                  ))}
                </div>
              ) : (
                <div className="bg-[var(--dark2)] border border-[var(--border)] rounded-lg overflow-hidden">
                  {sortedProjects.map((project, index) => (
                    <ProjectListItem
                      key={project.id}
                      project={project}
                      onSelect={() => onProjectSelect(project)}
                      onAction={(action) => {
                        switch (action) {
                          case 'duplicate':
                            duplicateProject(project.id)
                            break
                          case 'archive':
                            archiveProject(project.id)
                            break
                          case 'delete':
                            if (confirm(`Are you sure you want to delete "${project.name}"?`)) {
                              deleteProject(project.id)
                            }
                            break
                          case 'star':
                            starProject(project.id)
                            break
                          case 'rename':
                            handleRenameProject(project)
                            break
                        }
                      }}
                      isLast={index === sortedProjects.length - 1}
                      onDragStart={handleDragStart}
                      onDragEnd={handleDragEnd}
                    />
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Create Project Modal */}
      <CreateProjectModal
        isOpen={showCreateProjectModal}
        onClose={() => setShowCreateProjectModal(false)}
        onCreateProject={async (name, description) => {
          const project = await createProject({ name, description })
          if (project) {
            // Navigate to editor with the new project
            onProjectSelect(project)
          }
        }}
        initialName={initialProjectName}
      />

      {/* Create Folder Modal */}
      <CreateFolderModal
        isOpen={showCreateFolderModal}
        onClose={() => setShowCreateFolderModal(false)}
        onCreateFolder={async (name) => {
          await createFolder({ name })
        }}
      />

      {/* Rename Project Modal */}
      {selectedProjectForRename && (
        <RenameProjectModal
          isOpen={showRenameProjectModal}
          onClose={() => {
            setShowRenameProjectModal(false)
            setSelectedProjectForRename(null)
          }}
          onRenameProject={async (newName, newDescription) => {
            await updateProject(selectedProjectForRename.id, { name: newName, description: newDescription })
          }}
          currentName={selectedProjectForRename.name}
          currentDescription={selectedProjectForRename.description}
        />
      )}
    </div>
  )
}

// Folder Item Component
function FolderItem({
  folder,
  level,
  selectedFolder,
  expandedFolders,
  onToggle,
  onSelect,
  onDelete,
  onUpdate,
  projectsCount,
  dragOverFolder,
  onDragOver,
  onDragEnter,
  onDragLeave,
  onDrop,
  onDragStart,
  onDragEnd
}: {
  folder: Folder & { children?: Folder[] }
  level: number
  selectedFolder: string | null
  expandedFolders: Set<string>
  onToggle: (id: string) => void
  onSelect: (id: string) => void
  onDelete: (id: string) => Promise<boolean>
  onUpdate: (id: string, data: Partial<Folder>) => Promise<Folder | null>
  projectsCount: number
  dragOverFolder: string | null
  onDragOver: (e: React.DragEvent) => void
  onDragEnter: (e: React.DragEvent, folderId: string) => void
  onDragLeave: (e: React.DragEvent) => void
  onDrop: (e: React.DragEvent, folderId?: string) => void
  onDragStart: (e: React.DragEvent, type: 'project' | 'folder', id: string) => void
  onDragEnd: (e: React.DragEvent) => void
}) {
  const [showActions, setShowActions] = useState(false)
  const isExpanded = expandedFolders.has(folder.id)
  const hasChildren = folder.children && folder.children.length > 0
  const isDragOver = dragOverFolder === folder.id

  return (
    <div className="space-y-1">
      <div
        className={`
          group relative flex items-center gap-2 px-3 py-2 text-sm rounded transition-colors cursor-move
          ${selectedFolder === folder.id ? 'bg-[var(--mid)] text-[var(--text)]' : 'text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--dark)]'}
          ${isDragOver ? 'border border-[var(--gold)]' : ''}
        `}
        style={{ paddingLeft: `${level * 16 + 12}px` }}
        draggable
        onDragStart={(e) => onDragStart(e, 'folder', folder.id)}
        onDragEnd={onDragEnd}
        onDragOver={onDragOver}
        onDragEnter={(e) => onDragEnter(e, folder.id)}
        onDragLeave={onDragLeave}
        onDrop={(e) => onDrop(e, folder.id)}
        onClick={() => onSelect(folder.id)}
      >
        <GripVertical className="w-3 h-3 opacity-0 group-hover:opacity-100" />
        <button
          onClick={(e) => {
            e.stopPropagation()
            onToggle(folder.id)
          }}
          className="p-0.5 hover:bg-[var(--mid)] rounded"
        >
          {hasChildren ? (
            isExpanded ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />
          ) : (
            <div className="w-3 h-3" />
          )}
        </button>
        
        <div
          className="w-3 h-3 rounded-full"
          style={{ backgroundColor: folder.color }}
        />
        
        <span className="flex-1 truncate">{folder.name}</span>
        
        <span className="text-xs text-[var(--text-muted)]">{projectsCount}</span>
        
        <button
          className="p-1 hover:bg-[var(--mid)] rounded opacity-0 group-hover:opacity-100"
          onClick={(e) => {
            e.stopPropagation()
            setShowActions(!showActions)
          }}
        >
          <MoreVertical className="w-3 h-3" />
        </button>

        {showActions && (
          <div className="absolute top-full left-0 mt-1 bg-[var(--dark)] border border-[var(--border)] rounded-lg shadow-lg z-10 min-w-32">
            <button
              className="w-full text-left px-3 py-2 text-sm text-[var(--text)] hover:bg-[var(--mid)] rounded-t"
              onClick={(e) => {
                e.stopPropagation()
                const name = prompt('New name:', folder.name)
                if (name && name !== folder.name) {
                  onUpdate(folder.id, { name })
                }
                setShowActions(false)
              }}
            >
              <Edit className="w-3 h-3 inline mr-2" />
              Rename
            </button>
            <button
              className="w-full text-left px-3 py-2 text-sm text-red-400 hover:bg-red-400/10 rounded-b"
              onClick={(e) => {
                e.stopPropagation()
                if (confirm(`Delete folder "${folder.name}"?`)) {
                  onDelete(folder.id)
                }
                setShowActions(false)
              }}
            >
              <Trash2 className="w-3 h-3 inline mr-2" />
              Delete
            </button>
          </div>
        )}
      </div>

      {isExpanded && hasChildren && folder.children?.map(child => (
        <FolderItem
          key={child.id}
          folder={child}
          level={level + 1}
          selectedFolder={selectedFolder}
          expandedFolders={expandedFolders}
          onToggle={onToggle}
          onSelect={onSelect}
          onDelete={onDelete}
          onUpdate={onUpdate}
          projectsCount={projectsCount}
          dragOverFolder={dragOverFolder}
          onDragOver={onDragOver}
          onDragEnter={onDragEnter}
          onDragLeave={onDragLeave}
          onDrop={onDrop}
          onDragStart={onDragStart}
          onDragEnd={onDragEnd}
        />
      ))}
    </div>
  )
}

// Project Card Component
function ProjectCard({
  project,
  onSelect,
  onAction,
  onDragStart,
  onDragEnd
}: {
  project: Project
  onSelect: () => void
  onAction: (action: string) => void
  onDragStart: (e: React.DragEvent, type: 'project' | 'folder', id: string) => void
  onDragEnd: (e: React.DragEvent) => void
}) {
  const [showActions, setShowActions] = useState(false)

  return (
    <div
      className="group relative bg-[var(--dark2)] border border-[var(--border)] rounded-lg overflow-hidden hover:border-[var(--gold)] transition-all cursor-move"
      draggable
      onDragStart={(e) => onDragStart(e, 'project', project.id)}
      onDragEnd={onDragEnd}
    >
      <div className="relative">
        {/* Thumbnail */}
        <div
          className={`aspect-video bg-[var(--dark)] cursor-pointer relative overflow-hidden ${
            (
              project.name.includes('AI Design') || 
              project.name.includes('Social Media') || 
              project.name.includes('Email Template') || 
              project.name.includes('Mood Board') ||
              project.name.includes('Hero Builder') ||
              project.name.includes('Multi Screen') ||
              project.description?.includes('AI-generated')
            ) 
              ? 'ring-2 ring-[var(--gold)]/20 ring-offset-2 ring-offset-[var(--dark)]' 
              : ''
          }`}
          onClick={onSelect}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault()
              onSelect()
            }
          }}
          aria-label={`Open project: ${project.name}`}
        >
          {/* AI Generated Gradient Overlay */}
          {(
            project.name.includes('AI Design') || 
            project.name.includes('Social Media') || 
            project.name.includes('Email Template') || 
            project.name.includes('Mood Board') ||
            project.name.includes('Hero Builder') ||
            project.name.includes('Multi Screen') ||
            project.description?.includes('AI-generated')
          ) && (
            <div className="absolute inset-0 bg-gradient-to-br from-[var(--gold)]/10 via-transparent to-[var(--gold-light)]/5 pointer-events-none" />
          )}
          
          {project.thumbnail ? (
            <img
              src={project.thumbnail}
              alt={project.name}
              className={`w-full h-full object-cover ${
                (
                  project.name.includes('AI Design') || 
                  project.name.includes('Social Media') || 
                  project.name.includes('Email Template') || 
                  project.name.includes('Mood Board') ||
                  project.name.includes('Hero Builder') ||
                  project.name.includes('Multi Screen') ||
                  project.description?.includes('AI-generated')
                )
                  ? 'opacity-90'
                  : ''
              }`}
            />
          ) : (
            <div className={`w-full h-full flex items-center justify-center ${
              (
                project.name.includes('AI Design') || 
                project.name.includes('Social Media') || 
                project.name.includes('Email Template') || 
                project.name.includes('Mood Board') ||
                project.name.includes('Hero Builder') ||
                project.name.includes('Multi Screen') ||
                project.description?.includes('AI-generated')
              )
                ? 'bg-gradient-to-br from-[var(--gold)]/10 to-[var(--gold-light)]/5'
                : ''
            }`}>
              <div className={`w-12 h-12 rounded flex items-center justify-center ${
                (
                  project.name.includes('AI Design') || 
                  project.name.includes('Social Media') || 
                  project.name.includes('Email Template') || 
                  project.name.includes('Mood Board') ||
                  project.name.includes('Hero Builder') ||
                  project.name.includes('Multi Screen') ||
                  project.description?.includes('AI-generated')
                )
                  ? 'bg-[var(--gold)]/30'
                  : 'bg-[var(--gold)]/20'
              }`}>
                <FolderIcon className={`w-6 h-6 ${
                  (project.name.includes('AI Design') || project.description?.includes('AI-generated'))
                    ? 'text-[var(--gold)]'
                    : 'text-[var(--gold)]'
                }`} />
              </div>
            </div>
          )}
        </div>

        {/* AI Generated Badge */}
        {(
          project.name.includes('AI Design') || 
          project.name.includes('Social Media') || 
          project.name.includes('Email Template') || 
          project.name.includes('Mood Board') ||
          project.name.includes('Hero Builder') ||
          project.name.includes('Multi Screen') ||
          project.description?.includes('AI-generated') ||
          project.description?.includes('AI-generated') ||
          project.description?.includes('AI-generated')
        ) && (
          <div className="absolute top-2 left-2 flex items-center gap-1 px-2 py-1 bg-gradient-to-r from-[var(--gold)]/20 to-[var(--gold-light)]/20 border border-[var(--gold)]/30 rounded-full backdrop-blur-sm">
            <Sparkles className="w-3 h-3 text-[var(--gold)]" />
            <span className="text-[10px] font-bold text-[var(--gold)] uppercase tracking-wider">AI</span>
          </div>
        )}

        {/* Star button */}
        <button
          className="absolute top-2 right-2 p-1.5 bg-[var(--dark2)]/80 backdrop-blur-sm rounded opacity-0 group-hover:opacity-100 transition-opacity"
          onClick={() => onAction('star')}
          aria-label={project.isStarred ? 'Unstar project' : 'Star project'}
        >
          <Star className={`w-4 h-4 ${project.isStarred ? 'text-[var(--gold)] fill-current' : 'text-[var(--text-muted)]'}`} />
        </button>

        {/* Actions dropdown */}
        <div className="absolute top-2 left-2">
          <button
            className="p-1.5 bg-[var(--dark2)]/80 backdrop-blur-sm rounded opacity-0 group-hover:opacity-100 transition-opacity"
            onClick={() => setShowActions(!showActions)}
            aria-label="Project actions"
          >
            <MoreVertical className="w-4 h-4 text-[var(--text)]" />
          </button>

          {showActions && (
            <div className="absolute top-full left-0 mt-1 bg-[var(--dark)] border border-[var(--border)] rounded-lg shadow-lg z-10 min-w-40">
              <button
                className="w-full text-left px-3 py-2 text-sm text-[var(--text)] hover:bg-[var(--mid)]"
                onClick={() => {
                  onAction('rename')
                  setShowActions(false)
                }}
              >
                <Edit className="w-3 h-3 inline mr-2" />
                Rename
              </button>
              <button
                className="w-full text-left px-3 py-2 text-sm text-[var(--text)] hover:bg-[var(--mid)]"
                onClick={() => {
                  onAction('duplicate')
                  setShowActions(false)
                }}
              >
                <Copy className="w-3 h-3 inline mr-2" />
                Duplicate
              </button>
              <button
                className="w-full text-left px-3 py-2 text-sm text-[var(--text)] hover:bg-[var(--mid)]"
                onClick={() => {
                  onAction('archive')
                  setShowActions(false)
                }}
              >
                <Archive className="w-3 h-3 inline mr-2" />
                Archive
              </button>
              <button
                className="w-full text-left px-3 py-2 text-sm text-red-400 hover:bg-red-400/10 rounded-b"
                onClick={() => {
                  onAction('delete')
                  setShowActions(false)
                }}
              >
                <Trash2 className="w-3 h-3 inline mr-2" />
                Delete
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="p-4">
        <h3 className="font-medium text-[var(--text)] mb-1 truncate">{project.name}</h3>
        {project.description && (
          <p className="text-sm text-[var(--text-muted)] mb-3 line-clamp-2">{project.description}</p>
        )}
        <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
          <span>{new Date(project.lastModified).toLocaleDateString()}</span>
          <span className="bg-[var(--mid)] px-2 py-1 rounded">{project.framework}</span>
        </div>
      </div>
    </div>
  )
}

// Project List Item Component
function ProjectListItem({
  project,
  onSelect,
  onAction,
  isLast,
  onDragStart,
  onDragEnd
}: {
  project: Project
  onSelect: () => void
  onAction: (action: string) => void
  isLast: boolean
  onDragStart: (e: React.DragEvent, type: 'project' | 'folder', id: string) => void
  onDragEnd: (e: React.DragEvent) => void
}) {
  return (
    <div
      className={`flex items-center gap-4 p-4 hover:bg-[var(--dark)] transition-colors cursor-move ${!isLast ? 'border-b border-[var(--border)]' : ''}`}
      draggable
      onDragStart={(e) => onDragStart(e, 'project', project.id)}
      onDragEnd={onDragEnd}
    >
      <div className="w-16 h-12 bg-[var(--dark)] rounded overflow-hidden flex-shrink-0">
        {project.thumbnail ? (
          <img src={project.thumbnail} alt={project.name} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <FolderIcon className="w-6 h-6 text-[var(--gold)]" />
          </div>
        )}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <h3 className="font-medium text-[var(--text)] truncate">{project.name}</h3>
          {project.isStarred && <Star className="w-3 h-3 text-[var(--gold)] fill-current" />}
        </div>
        {project.description && (
          <p className="text-sm text-[var(--text-muted)] truncate">{project.description}</p>
        )}
        <div className="flex items-center gap-4 text-xs text-[var(--text-muted)] mt-1">
          <span>Modified {new Date(project.lastModified).toLocaleDateString()}</span>
          <span className="bg-[var(--mid)] px-2 py-1 rounded">{project.framework}</span>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Button
          variant="ghost"
          size="sm"
          className="text-[var(--text-muted)] hover:text-[var(--text)]"
          onClick={() => onAction('star')}
          aria-label={project.isStarred ? 'Unstar project' : 'Star project'}
        >
          <Star className={`w-4 h-4 ${project.isStarred ? 'text-[var(--gold)] fill-current' : ''}`} />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className="text-[var(--text-muted)] hover:text-[var(--text)]"
          onClick={() => onAction('duplicate')}
          aria-label="Duplicate project"
        >
          <Copy className="w-4 h-4" />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className="text-[var(--text-muted)] hover:text-[var(--text)]"
          onClick={() => onAction('archive')}
          aria-label="Archive project"
        >
          <Archive className="w-4 h-4" />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className="text-[var(--text-muted)] hover:text-[var(--text)]"
          onClick={() => onAction('delete')}
          aria-label="Delete project"
        >
          <Trash2 className="w-4 h-4" />
        </Button>
      </div>
    </div>
  )
}

