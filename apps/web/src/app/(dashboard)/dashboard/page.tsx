"use client"

import { useState, useEffect } from "react"
import { useParams } from "next/navigation"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { useToast } from '@/components/ui/use-toast'
import { SkipLink } from '@/components/accessibility/skip-link'
import { useScreenReader, useKeyboardNavigation } from '@/hooks/use-accessibility'
import { SkeletonCanvas, SkeletonLayerPanel, SkeletonPropertiesPanel } from '@/components/loading'
import { useAutoCancelOnNavigation, useSafeFetch } from '@/hooks/use-safe-fetch'
import { useUnifiedAuth } from '@/hooks/use-unified-auth'
import { DashboardSidebar } from '@/components/dashboard/DashboardSidebar'
import { Navigation } from '@/components/navigation'
import { useFlowManager } from '@/lib/flow-system'
import { ProtectedRoute } from '@/components/auth/protected-route'
import { Footer } from '@/components/footer'
import { ProjectGridWithFolders } from '@/components/dashboard/ProjectGridWithFolders'
import { ShufflePanel } from '@/components/shuffle/ShufflePanel'
import { AnimationTimeline } from '@/components/animation/AnimationTimeline'
import { ShuffleVersion } from '@/lib/shuffle-engine'
import { UnsplashSearchDialog } from '@/components/common/unsplash-search-dialog'
import { getProjectEditorPath } from '@/lib/project-routing'
import {
  Plus,
  Sparkles,
  Layout,
  Shuffle,
  Type,
  Square,
  Circle,
  Frame,
  Eye,
  Lock,
  Search,
  Menu,
  Settings,
  Layers,
  Palette,
  Download,
  Upload,
  Zap,
  Monitor,
  Tablet,
  Smartphone,
  LogOut,
  FolderOpen,
  Clock,
  Star,
  Grid3x3,
  List,
  Image as ImageIcon
} from "lucide-react"

export default function DashboardPage() {
  return (
    <ProtectedRoute requireAuth={true} requireOnboarding={false}>
      <DashboardContent />
    </ProtectedRoute>
  )
}

function DashboardContent() {
  const params = useParams()
  const router = useRouter()
  const { announce } = useScreenReader()
  const { toast } = useToast()

  // Use unified auth system - no hardcoded fallbacks
  const { user, isSignedIn, isLoading } = useUnifiedAuth()

  // Add cancellation hooks
  useAutoCancelOnNavigation('dashboard')
  const { safeFetch } = useSafeFetch('dashboard')

  // Dashboard state
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [activeView, setActiveView] = useState<'projects' | 'recent' | 'starred'>('projects')
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [selectedProject, setSelectedProject] = useState<any>(null)
  const [showCreateDialog, setShowCreateDialog] = useState(false)

  // Editor state (when project is selected)
  const [selectedLayer, setSelectedLayer] = useState("")
  const [activeTab, setActiveTab] = useState("layers")
  const [propsTab, setPropsTab] = useState("design")
  const [aiPrompt, setAiPrompt] = useState("")
  const [zoom, setZoom] = useState("100%")
  const [layers, setLayers] = useState<any[]>([])
  const [projectData, setProjectData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [currentSnapshot, setCurrentSnapshot] = useState<any>(null)
  const [animatableElements, setAnimatableElements] = useState<Array<{ id: string; name: string; type: string }>>([])
  const [showUnsplashDialog, setShowUnsplashDialog] = useState(false)

  const handleAddUnsplashAsset = (image: { url: string; author: string }) => {
    // In a real app, we would save this to the user's asset library
    announce(`Asset by ${image.author} added to library`)
    toast({
      title: 'Asset Added',
      description: `Image by ${image.author} added to your library.`,
    })
    setShowUnsplashDialog(false)
  }

  // Extract animatable elements from layers
  useEffect(() => {
    const extractElements = (layerList: any[]): Array<{ id: string; name: string; type: string }> => {
      const elements: Array<{ id: string; name: string; type: string }> = []

      const processLayer = (layer: any) => {
        if (layer.id && layer.name && layer.type) {
          elements.push({
            id: layer.id,
            name: layer.name,
            type: layer.type
          })
        }

        if (layer.children) {
          layer.children.forEach(processLayer)
        }
      }

      layerList.forEach(processLayer)
      return elements
    }

    if (layers.length > 0) {
      setAnimatableElements(extractElements(layers))
    }
  }, [layers])


  useEffect(() => {
    if (params.id) {
      fetchProjectData(Array.isArray(params.id) ? params.id[0] : params.id)
    }
  }, [params.id])

  const handleCreateProject = async () => {
    announce('Creating new project...')
    try {
      const response = await safeFetch('/api/projects', {
        method: 'POST',
        body: JSON.stringify({
          name: `New Project ${new Date().toLocaleDateString()}`,
          description: 'Created from dashboard',
          framework: 'HTML'
        }),
        operationId: `create-project-${Date.now()}`,
        timeout: 10000
      })

      toast({
        title: 'Project Created',
        description: 'New project has been created successfully.',
      })

      // Refresh projects list
      window.location.reload()
    } catch (error) {
      announce('Failed to create project')
      toast({
        title: 'Creation Failed',
        description: 'Failed to create new project. Please try again.',
      })
    }
  }

  const handleProjectSelect = (project: any) => {
    announce(`Opening project: ${project.name}`)
    setSelectedProject(project)
    router.push(getProjectEditorPath(project))
  }

  const checkAndCreateProject = async () => {
    try {
      announce('Checking for existing projects...')
      const data = await safeFetch('/api/projects', {
        operationId: 'check-projects',
        timeout: 10000
      })

      const projects = data.projects || []

      if (projects.length > 0) {
        // User has projects, redirect to AI Generator to create new designs
        announce('You have existing projects. Redirecting to AI Generator...')
        router.push('/ai-generator')
      } else {
        // User has no projects, redirect to AI Generator to start creating
        announce('No projects found. Redirecting to AI Generator...')
        router.push('/ai-generator')
      }
    } catch (error) {
      // Log error securely in production monitoring

      // Check if request was cancelled
      if (error instanceof Error && error.message.includes('cancelled')) {
        return
      }

      announce('Error checking projects, redirecting to AI Generator...')
      router.push('/ai-generator')
    }
  }

  const fetchProjectData = async (projectId: string) => {
    try {
      announce('Loading project data...')
      const data = await safeFetch(`/api/projects/${projectId}`, {
        operationId: `fetch-project-${projectId}`,
        timeout: 15000
      })

      setProjectData(data)
      setLayers(data.componenttree?.layers || [])

      // Create current snapshot for shuffle engine
      const snapshot = {
        htmlcontent: data.htmlcontent || '',
        cssStyles: data.cssStyles || {},
        componenttree: data.componenttree?.layers || [],
        globalStyles: data.globalStyles || {},
        animations: data.animations || []
      }
      setCurrentSnapshot(snapshot)

      announce(`Project "${data.name || 'Untitled'}" loaded successfully`)
    } catch (error) {
      // Log error securely in production monitoring

      // Check if request was cancelled
      if (error instanceof Error && error.message.includes('cancelled')) {
        return
      }

      announce('Failed to load project data')
    } finally {
      setLoading(false)
    }
  }

  const handleShuffleComplete = (version: ShuffleVersion) => {
    // Update project data with shuffled version
    if (version.snapshot) {
      const updatedProjectData = {
        ...projectData,
        htmlcontent: version.snapshot.htmlcontent,
        cssStyles: version.snapshot.cssStyles,
        componenttree: { layers: version.snapshot.componenttree },
        globalStyles: version.snapshot.globalStyles,
        animations: version.snapshot.animations
      }

      setProjectData(updatedProjectData)
      setLayers(version.snapshot.componenttree)
      setCurrentSnapshot(version.snapshot)

      announce('Design updated with shuffle results')
    }
  }

  // Check authentication and loading state - use unified auth
  if (isLoading) {
    return (
      <div className="min-h-screen bg-[var(--dark)] text-[var(--text)] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[var(--gold)] mx-auto mb-4"></div>
          <p>Loading authentication...</p>
        </div>
      </div>
    )
  }

  // Show editor if project data is loaded
  if (projectData && params.id) {
    return (
      <>
        <SkipLink />

        {/* Screen reader announcements */}
        <div aria-live="polite" aria-atomic="true" className="sr-only">
          {/* Dynamic announcements will go here */}
        </div>

        <div className="min-h-screen bg-[var(--dark)] text-[var(--text)] flex flex-col" data-page="dashboard" data-dashboard="true">
          {/* Header */}
          <header className="border-b border-[var(--border)] bg-[var(--dark2)]/50 backdrop-blur-sm" role="banner">
            <div className="flex items-center justify-between h-12 px-4">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 bg-gradient-to-br from-[var(--gold)] to-[var(--gold-light)] rounded flex items-center justify-center" aria-hidden="true">
                    <Sparkles className="w-4 h-4 text-[var(--dark)]" />
                  </div>
                  <h1 className="font-semibold text-[var(--text)]">{projectData.name || 'Untitled Project'}</h1>
                </div>
                <div className="h-6 w-px bg-[var(--border)]" aria-hidden="true"></div>
                <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]" role="status" aria-live="polite">
                  <div className="w-2 h-2 bg-green-500 rounded-full" aria-hidden="true"></div>
                  Ready
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-[var(--text-muted)] hover:text-[var(--text)]"
                  onClick={() => router.push('/dashboard')}
                  aria-label="Back to dashboard"
                >
                  Back to Dashboard
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-[var(--text-muted)] hover:text-[var(--text)]"
                  onClick={() => {
                    const input = document.createElement('input')
                    input.type = 'file'
                    input.multiple = true
                    input.accept = '.json,.html,.css,.js'
                    input.onchange = (e) => {
                      const target = e.target as HTMLInputElement
                      const files = target.files
                      if (files && files.length > 0) {
                        announce(`Importing ${files.length} file(s)...`)
                        toast({
                          title: 'Import Started',
                          description: `Importing ${files.length} project file(s)`,
                        })
                        // TODO: Implement actual import logic
                      }
                    }
                    input.click()
                  }}
                  aria-label="Import project files"
                >
                  <Upload className="w-4 h-4 mr-1" aria-hidden="true" />
                  Import
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-[var(--text-muted)] hover:text-[var(--text)]"
                  onClick={() => {
                    announce('Opening export options...')
                    router.push('/export')
                  }}
                  aria-label="Export projects"
                >
                  <Download className="w-4 h-4 mr-1" aria-hidden="true" />
                  Export
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-[var(--text-muted)] hover:text-[var(--text)]"
                  onClick={() => {
                    announce('Opening project settings...')
                    if (projectData && projectData.id) {
                      router.push(`/editor/${projectData.id}/settings`)
                    } else {
                      toast({
                        title: 'No Project Selected',
                        description: 'Please select a project to view its settings.',
                      })
                    }
                  }}
                  aria-label="Project settings"
                >
                  <Settings className="w-4 h-4" aria-hidden="true" />
                </Button>
                <div className="h-6 w-px bg-[var(--border)]" aria-hidden="true"></div>
                <div className="flex items-center gap-2">
                  <div className="text-xs text-[var(--text-muted)]">
                    {user?.name || user?.email || 'User'}
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-[var(--text-muted)] hover:text-red-400"
                    onClick={() => {
                      announce('Signing out...')
                      router.push('/sign-in')
                    }}
                    aria-label="Sign out of DesignOS"
                  >
                    <LogOut className="w-4 h-4" aria-hidden="true" />
                  </Button>
                </div>
              </div>
            </div>
          </header>

          <div className="flex flex-1 overflow-hidden">
            {/* Left Sidebar - Layers */}
            <aside className="w-64 bg-[var(--dark2)] border-r border-[var(--border)] flex flex-col" role="complementary" aria-label="Layers and tools">
              {/* Tools */}
              <section className="p-3 border-b border-[var(--border)]" aria-label="Design tools">
                <h2 className="sr-only">Design Tools</h2>
                <div className="grid grid-cols-4 gap-1" role="toolbar">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0 text-[var(--text-muted)] hover:text-[var(--text)]"
                    onClick={() => {
                      announce('Search tool activated')
                      // TODO: Implement search functionality
                    }}
                    aria-label="Search tool"
                  >
                    <Search className="w-4 h-4" aria-hidden="true" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0 text-[var(--text-muted)] hover:text-[var(--text)]"
                    onClick={() => {
                      announce('Text tool activated')
                      // TODO: Implement text tool
                    }}
                    aria-label="Text tool"
                  >
                    <Type className="w-4 h-4" aria-hidden="true" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0 text-[var(--text-muted)] hover:text-[var(--text)]"
                    onClick={() => {
                      announce('Rectangle tool activated')
                      // TODO: Implement rectangle tool
                    }}
                    aria-label="Rectangle tool"
                  >
                    <Square className="w-4 h-4" aria-hidden="true" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0 text-[var(--text-muted)] hover:text-[var(--text)]"
                    onClick={() => {
                      announce('Circle tool activated')
                      // TODO: Implement circle tool
                    }}
                    aria-label="Circle tool"
                  >
                    <Circle className="w-4 h-4" aria-hidden="true" />
                  </Button>
                </div>
              </section>

              {/* Tabs */}
              <nav className="flex border-b border-[var(--border)]" role="tablist" aria-label="Panel navigation">
                <button
                  onClick={() => {
                    setActiveTab("layers")
                    announce('Layers panel selected')
                  }}
                  className={`flex-1 px-3 py-2 text-xs font-medium transition-colors ${activeTab === "layers"
                      ? "text-[var(--text)] bg-[var(--mid)]"
                      : "text-[var(--text-muted)] hover:text-[var(--text)]"
                    }`}
                  role="tab"
                  aria-selected={activeTab === "layers"}
                  aria-controls="layers-panel"
                  id="layers-tab"
                >
                  Layers
                </button>
                <button
                  onClick={() => {
                    setActiveTab("components")
                    announce('Components panel selected')
                  }}
                  className={`flex-1 px-3 py-2 text-xs font-medium transition-colors ${activeTab === "components"
                      ? "text-[var(--text)] bg-[var(--mid)]"
                      : "text-[var(--text-muted)] hover:text-[var(--text)]"
                    }`}
                  role="tab"
                  aria-selected={activeTab === "components"}
                  aria-controls="components-panel"
                  id="components-tab"
                >
                  Components
                </button>
                <button
                  onClick={() => {
                    setActiveTab("assets")
                    announce('Assets panel selected')
                  }}
                  className={`flex-1 px-3 py-2 text-xs font-medium transition-colors ${activeTab === "assets"
                      ? "text-[var(--text)] bg-[var(--mid)]"
                      : "text-[var(--text-muted)] hover:text-[var(--text)]"
                    }`}
                  role="tab"
                  aria-selected={activeTab === "assets"}
                  aria-controls="assets-panel"
                  id="assets-tab"
                >
                  Assets
                </button>
              </nav>

              {/* Layers List */}
              <div className="flex-1 overflow-y-auto p-2">
                {activeTab === "layers" && (
                  <div className="space-y-1" role="tabpanel" id="layers-panel" aria-labelledby="layers-tab">
                    {loading ? (
                      <SkeletonLayerPanel />
                    ) : layers.length === 0 ? (
                      <div className="text-center py-8 text-[var(--text-muted)] text-sm">
                        No layers yet. Start designing!
                      </div>
                    ) : (
                      layers.map((layer: any) => (
                        <div
                          key={layer.id}
                          onClick={() => {
                            setSelectedLayer(layer.id)
                            announce(`Selected layer: ${layer.name}`)
                          }}
                          className={`flex items-center gap-2 p-2 rounded cursor-pointer transition-colors ${selectedLayer === layer.id
                              ? "bg-[var(--mid)] text-[var(--text)]"
                              : "hover:bg-[var(--dark2)] text-[var(--text-muted)]"
                            }`}
                          role="button"
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault()
                              setSelectedLayer(layer.id)
                              announce(`Selected layer: ${layer.name}`)
                            }
                          }}
                          aria-pressed={selectedLayer === layer.id}
                        >
                          <div className={`w-4 h-4 flex items-center justify-center text-xs ${layer.type === "component" ? "text-[var(--gold)]" :
                              layer.type === "text" ? "text-blue-400" :
                                layer.type === "shape" ? "text-green-400" :
                                  "text-[var(--text-muted)]"
                            }`} aria-hidden="true">
                            {layer.type === "component" ? "❖" :
                              layer.type === "text" ? "T" :
                                layer.type === "shape" ? "◉" :
                                  layer.type === "frame" ? "▤" : "□"}
                          </div>
                          <span className="flex-1 text-sm">{layer.name}</span>
                          <div className="flex gap-1">
                            <button
                              className="p-1 hover:bg-[var(--mid)] rounded"
                              onClick={(e) => {
                                e.stopPropagation()
                                announce(`Toggle visibility for ${layer.name}`)
                              }}
                              aria-label={`Toggle visibility for ${layer.name}`}
                            >
                              <Eye className="w-3 h-3 text-[var(--text-muted)]" aria-hidden="true" />
                            </button>
                            {layer.locked && (
                              <button
                                className="p-1 hover:bg-[var(--mid)] rounded"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  announce(`Toggle lock for ${layer.name}`)
                                }}
                                aria-label={`Toggle lock for ${layer.name}`}
                              >
                                <Lock className="w-3 h-3 text-[var(--text-muted)]" aria-hidden="true" />
                              </button>
                            )}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}

                {activeTab === "components" && (
                  <div className="space-y-3" role="tabpanel" id="components-panel" aria-labelledby="components-tab">
                    <div className="text-xs font-semibold text-[var(--text-muted)] mb-2">COMPONENTS</div>
                    <div className="text-center py-8 text-[var(--text-muted)] text-sm">
                      Components will be loaded from your library
                    </div>
                  </div>
                )}

                {activeTab === "assets" && (
                  <div className="p-4 space-y-4" role="tabpanel" id="assets-panel" aria-labelledby="assets-tab">
                    <Button
                      variant="outline"
                      className="w-full border-dashed border-[var(--border)] hover:border-[var(--gold)] hover:bg-[var(--gold)]/5 flex flex-col items-center justify-center py-8 gap-2"
                      onClick={() => setShowUnsplashDialog(true)}
                    >
                      <ImageIcon className="w-8 h-8 text-[var(--gold)]" />
                      <div className="text-sm font-medium">Search Unsplash</div>
                      <div className="text-[10px] text-[var(--text-muted)]">Browse millions of free photos</div>
                    </Button>

                    <div className="text-center py-4 text-[var(--text-muted)] text-[10px] border-t border-[var(--border)]">
                      Drop images, videos, fonts here
                    </div>

                    <UnsplashSearchDialog
                      isOpen={showUnsplashDialog}
                      onClose={() => setShowUnsplashDialog(false)}
                      onSelect={handleAddUnsplashAsset}
                    />
                  </div>
                )}
              </div>
            </aside>

            {/* Main Canvas Area */}
            <main className="flex-1 flex flex-col bg-[var(--dark)]" role="main" id="main-content">
              {/* Canvas Toolbar */}
              <div className="h-12 border-b border-[var(--border)] bg-[var(--dark2)]/50 flex items-center justify-between px-4" role="toolbar">
                <div className="flex items-center gap-3">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      const newZoom = zoom === "100%" ? "72%" : "100%"
                      setZoom(newZoom)
                      announce(`Zoom changed to ${newZoom}`)
                    }}
                    className="text-[var(--text-muted)] border-[var(--border)]"
                    aria-label={`Current zoom: ${zoom}. Click to toggle zoom`}
                  >
                    {zoom} ⌄
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-[var(--text-muted)] border-[var(--border)]"
                    onClick={() => {
                      setZoom("100%")
                      announce('Canvas fitted to screen')
                    }}
                    aria-label="Fit screen to canvas"
                  >
                    Fit Screen
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-[var(--text-muted)] border-[var(--border)]"
                    onClick={() => {
                      setZoom("100%")
                      announce('Zoom reset to 100%')
                    }}
                    aria-label="Reset zoom to 100%"
                  >
                    100%
                  </Button>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex gap-1" role="tablist" aria-label="View modes">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-xs text-[var(--text-muted)] hover:text-[var(--text)]"
                      onClick={() => {
                        announce('Switched to design view')
                        // TODO: Implement view mode switching
                      }}
                      aria-label="Design view"
                    >
                      Design
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-xs text-[var(--text-muted)] hover:text-[var(--text)]"
                      onClick={() => {
                        announce('Switched to code view')
                        // TODO: Implement code view
                      }}
                      aria-label="Code view"
                    >
                      Code
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-xs text-[var(--text-muted)] hover:text-[var(--text)]"
                      onClick={() => {
                        announce('Switched to preview view')
                        // TODO: Implement preview mode
                      }}
                      aria-label="Preview view"
                    >
                      Preview
                    </Button>
                  </div>
                </div>
              </div>

              {/* Canvas */}
              <div className="flex-1 relative overflow-hidden bg-[var(--dark)]" role="region" aria-label="Design canvas">
                {loading ? (
                  <SkeletonCanvas />
                ) : (
                  <div className="absolute inset-4 rounded-lg border border-[var(--border)] bg-[var(--dark2)]">
                    {/* Project Canvas Content */}
                    <div
                      className="w-full h-full"
                      dangerouslySetInnerHTML={{ __html: projectData.htmlcontent || '<div class="p-8 text-center text-[var(--text-muted)]">Start designing your project</div>' }}
                      role="img"
                      aria-label="Design canvas preview"
                    />
                  </div>
                )}
              </div>

              {/* AI Panel */}
              <section className="h-32 border-t border-[var(--border)] bg-[var(--dark2)]/50 p-4" aria-label="AI Assistant">
                <div className="flex items-center gap-3 mb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-[var(--text)]">AI Assistant</span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <label htmlFor="ai-prompt" className="sr-only">AI prompt input</label>
                  <textarea
                    id="ai-prompt"
                    value={aiPrompt}
                    onChange={(e) => setAiPrompt(e.target.value)}
                    placeholder="Describe what you want to create or modify..."
                    className="flex-1 bg-[var(--dark2)] border border-[var(--border)] rounded-lg px-3 py-2 text-sm text-[var(--text)] placeholder-[var(--text-muted)] resize-none focus:outline-none focus:border-[var(--gold)]"
                    rows={2}
                    aria-describedby="ai-prompt-help"
                  />
                  <div id="ai-prompt-help" className="sr-only">
                    Enter a description of what you want the AI to create or modify in your design
                  </div>
                  <Button
                    className="bg-[var(--gold)] hover:bg-[var(--gold-light)] text-[var(--dark)] px-4"
                    onClick={async () => {
                      if (!aiPrompt.trim()) {
                        announce('Please enter a prompt for the AI')
                        toast({
                          title: 'Empty Prompt',
                          description: 'Please describe what you want to create or modify.',
                        })
                        return
                      }

                      announce('Generating AI response...')
                      try {
                        const response = await safeFetch('/api/ai/generate', {
                          method: 'POST',
                          body: JSON.stringify({
                            prompt: aiPrompt,
                            projectId: projectData?.id,
                            context: 'editor'
                          }),
                          operationId: `ai-generate-${Date.now()}`,
                          timeout: 30000
                        })

                        toast({
                          title: 'AI Generation Complete',
                          description: 'Your design has been updated with AI assistance.',
                        })
                        setAiPrompt('')
                      } catch (error) {
                        announce('AI generation failed')
                        toast({
                          title: 'Generation Failed',
                          description: 'Failed to generate AI response. Please try again.',
                        })
                      }
                    }}
                    aria-label="Generate AI response"
                  >
                    Generate
                  </Button>
                </div>
              </section>
            </main>

            {/* Right Sidebar - Properties */}
            <aside className="w-80 bg-[var(--dark2)] border-l border-[var(--border)] flex flex-col" role="complementary" aria-label="Properties panel">
              {/* Properties Tabs */}
              <nav className="flex border-b border-[var(--border)]" role="tablist" aria-label="Properties tabs">
                <button
                  onClick={() => {
                    setPropsTab("design")
                    announce('Design properties selected')
                  }}
                  className={`flex-1 px-3 py-2 text-xs font-medium transition-colors ${propsTab === "design"
                      ? "text-[var(--text)] bg-[var(--mid)]"
                      : "text-[var(--text-muted)] hover:text-[var(--text)]"
                    }`}
                  role="tab"
                  aria-selected={propsTab === "design"}
                  aria-controls="design-properties"
                  id="design-tab"
                >
                  Design
                </button>
                <button
                  onClick={() => {
                    setPropsTab("shuffle")
                    announce('Shuffle panel selected')
                  }}
                  className={`flex-1 px-3 py-2 text-xs font-medium transition-colors ${propsTab === "shuffle"
                      ? "text-[var(--text)] bg-[var(--mid)]"
                      : "text-[var(--text-muted)] hover:text-[var(--text)]"
                    }`}
                  role="tab"
                  aria-selected={propsTab === "shuffle"}
                  aria-controls="shuffle-panel"
                  id="shuffle-tab"
                >
                  Shuffle
                </button>
                <button
                  onClick={() => {
                    setPropsTab("animation")
                    announce('Animation timeline selected')
                  }}
                  className={`flex-1 px-3 py-2 text-xs font-medium transition-colors ${propsTab === "animation"
                      ? "text-[var(--text)] bg-[var(--mid)]"
                      : "text-[var(--text-muted)] hover:text-[var(--text)]"
                    }`}
                  role="tab"
                  aria-selected={propsTab === "animation"}
                  aria-controls="animation-panel"
                  id="animation-tab"
                >
                  Animation
                </button>
                <button
                  onClick={() => {
                    setPropsTab("export")
                    announce('Export properties selected')
                  }}
                  className={`flex-1 px-3 py-2 text-xs font-medium transition-colors ${propsTab === "export"
                      ? "text-[var(--text)] bg-[var(--mid)]"
                      : "text-[var(--text-muted)] hover:text-[var(--text)]"
                    }`}
                  role="tab"
                  aria-selected={propsTab === "export"}
                  aria-controls="export-properties"
                  id="export-tab"
                >
                  Export
                </button>
              </nav>

              {/* Properties Content */}
              <div className="flex-1 overflow-y-auto p-4">
                {loading ? (
                  <SkeletonPropertiesPanel />
                ) : (
                  <>
                    {propsTab === "design" && (
                      <div className="space-y-6" role="tabpanel" id="design-properties" aria-labelledby="design-tab">
                        {selectedLayer ? (
                          <div className="space-y-4">
                            <div className="text-xs font-semibold text-[var(--text-muted)]">SELECTED ELEMENT</div>
                            <div className="text-sm text-[var(--text)]">
                              {layers.find((l: any) => l.id === selectedLayer)?.name || 'Unknown'}
                            </div>
                          </div>
                        ) : (
                          <div className="text-center py-8 text-[var(--text-muted)] text-sm">
                            Select an element to edit properties
                          </div>
                        )}
                      </div>
                    )}

                    {propsTab === "shuffle" && (
                      <div className="space-y-4" role="tabpanel" id="shuffle-panel" aria-labelledby="shuffle-tab">
                        <ShufflePanel
                          currentSnapshot={currentSnapshot}
                          onShuffleComplete={handleShuffleComplete}
                        />
                      </div>
                    )}

                    {propsTab === "animation" && (
                      <div className="space-y-4" role="tabpanel" id="animation-panel" aria-labelledby="animation-tab">
                        <AnimationTimeline
                          elements={animatableElements}
                          onTimelineUpdate={(timeline) => {
                            announce('Animation timeline updated')
                          }}
                        />
                      </div>
                    )}

                    {propsTab === "export" && (
                      <div className="space-y-4" role="tabpanel" id="export-properties" aria-labelledby="export-tab">
                        <div className="text-xs font-semibold text-[var(--text-muted)]">EXPORT OPTIONS</div>
                        <div className="grid grid-cols-2 gap-2" role="group" aria-label="Export format options">
                          <Button
                            variant="outline"
                            className="border-[var(--border)] text-[var(--text)] hover:bg-[var(--mid)]"
                            onClick={async () => {
                              announce('Exporting as HTML...')
                              try {
                                const response = await safeFetch('/api/export/html', {
                                  method: 'POST',
                                  body: JSON.stringify({ projectId: projectData?.id }),
                                  operationId: `export-html-${Date.now()}`,
                                  timeout: 15000
                                })

                                // Create download link
                                const blob = new Blob([response.html], { type: 'text/html' })
                                const url = URL.createObjectURL(blob)
                                const a = document.createElement('a')
                                a.href = url
                                a.download = `${projectData?.name || 'project'}.html`
                                a.click()
                                URL.revokeObjectURL(url)

                                toast({
                                  title: 'Export Successful',
                                  description: 'Project exported as HTML successfully.',
                                })
                              } catch (error) {
                                announce('HTML export failed')
                                toast({
                                  title: 'Export Failed',
                                  description: 'Failed to export as HTML. Please try again.',
                                })
                              }
                            }}
                            aria-label="Export as HTML"
                          >
                            HTML
                          </Button>
                          <Button
                            variant="outline"
                            className="border-[var(--border)] text-[var(--text)] hover:bg-[var(--mid)]"
                            onClick={async () => {
                              announce('Exporting as React...')
                              try {
                                const response = await safeFetch('/api/export/react', {
                                  method: 'POST',
                                  body: JSON.stringify({ projectId: projectData?.id }),
                                  operationId: `export-react-${Date.now()}`,
                                  timeout: 15000
                                })

                                // Create download link
                                const blob = new Blob([response.reactCode], { type: 'application/zip' })
                                const url = URL.createObjectURL(blob)
                                const a = document.createElement('a')
                                a.href = url
                                a.download = `${projectData?.name || 'project'}.zip`
                                a.click()
                                URL.revokeObjectURL(url)

                                toast({
                                  title: 'Export Successful',
                                  description: 'Project exported as React successfully.',
                                })
                              } catch (error) {
                                announce('React export failed')
                                toast({
                                  title: 'Export Failed',
                                  description: 'Failed to export as React. Please try again.',
                                })
                              }
                            }}
                            aria-label="Export as React"
                          >
                            React
                          </Button>
                          <Button
                            variant="outline"
                            className="border-[var(--border)] text-[var(--text)] hover:bg-[var(--mid)]"
                            onClick={async () => {
                              announce('Exporting as Next.js...')
                              try {
                                const response = await safeFetch('/api/export/nextjs', {
                                  method: 'POST',
                                  body: JSON.stringify({ projectId: projectData?.id }),
                                  operationId: `export-nextjs-${Date.now()}`,
                                  timeout: 15000
                                })

                                // Create download link
                                const blob = new Blob([response.nextjsCode], { type: 'application/zip' })
                                const url = URL.createObjectURL(blob)
                                const a = document.createElement('a')
                                a.href = url
                                a.download = `${projectData?.name || 'project'}.zip`
                                a.click()
                                URL.revokeObjectURL(url)

                                toast({
                                  title: 'Export Successful',
                                  description: 'Project exported as Next.js successfully.',
                                })
                              } catch (error) {
                                announce('Next.js export failed')
                                toast({
                                  title: 'Export Failed',
                                  description: 'Failed to export as Next.js. Please try again.',
                                })
                              }
                            }}
                            aria-label="Export as Next.js"
                          >
                            Next.js
                          </Button>
                          <Button
                            variant="outline"
                            className="border-[var(--border)] text-[var(--text)] hover:bg-[var(--mid)]"
                            onClick={async () => {
                              announce('Exporting as Vue...')
                              try {
                                const response = await safeFetch('/api/export/vue', {
                                  method: 'POST',
                                  body: JSON.stringify({ projectId: projectData?.id }),
                                  operationId: `export-vue-${Date.now()}`,
                                  timeout: 15000
                                })

                                // Create download link
                                const blob = new Blob([response.vueCode], { type: 'application/zip' })
                                const url = URL.createObjectURL(blob)
                                const a = document.createElement('a')
                                a.href = url
                                a.download = `${projectData?.name || 'project'}.zip`
                                a.click()
                                URL.revokeObjectURL(url)

                                toast({
                                  title: 'Export Successful',
                                  description: 'Project exported as Vue successfully.',
                                })
                              } catch (error) {
                                announce('Vue export failed')
                                toast({
                                  title: 'Export Failed',
                                  description: 'Failed to export as Vue. Please try again.',
                                })
                              }
                            }}
                            aria-label="Export as Vue"
                          >
                            Vue
                          </Button>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            </aside>
          </div>
        </div>
      </>
    )
  }

  // Show main dashboard
  return (
    <>
      <SkipLink />

      {/* Custom Navbar - Sticky */}
      <div className="fixed top-0 left-0 right-0 z-50 bg-[var(--dark)]/95 backdrop-blur-md border-b border-[var(--border)]">
        <Navigation />
      </div>

      {/* Mobile menu button */}
      <div className="lg:hidden fixed top-20 left-4 z-40">
        <Button
          variant="ghost"
          size="sm"
          className="bg-[var(--dark2)] border border-[var(--border)] text-[var(--text)]"
          onClick={() => setSidebarOpen(!sidebarOpen)}
          aria-label="Toggle sidebar"
        >
          <Menu className="w-4 h-4" />
        </Button>
      </div>

      <div className="pt-20 min-h-screen bg-[var(--dark)] text-[var(--text)]">
        <div className="flex h-[calc(100vh-120px)]">
          <DashboardSidebar
            isOpen={sidebarOpen}
            onToggle={() => setSidebarOpen(!sidebarOpen)}
          />

          <main className="flex-1 flex flex-col overflow-hidden">
            <Navigation />

            <header className="border-b border-[var(--border)] bg-[var(--dark2)]/50 backdrop-blur-sm">
              <div className="flex items-center justify-between h-16 px-6">
                <div className="flex items-center gap-4">
                  <h1 className="text-xl font-semibold text-[var(--text)]">Dashboard</h1>
                  <div className="hidden md:flex items-center gap-2 text-sm text-[var(--text-muted)]">
                    <div className="w-2 h-2 bg-green-500 rounded-full" aria-hidden="true"></div>
                    Ready to design
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Button
                    variant="outline"
                    size="sm"
                    className="hidden md:flex items-center gap-2 text-[var(--text-muted)] border-[var(--border)]"
                    onClick={() => router.push('/build-spec')}
                    aria-label="Open build specification"
                  >
                    <Sparkles className="w-4 h-4" />
                    Build Spec
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="hidden md:flex items-center gap-2 text-[var(--text-muted)] border-[var(--border)]"
                    onClick={() => router.push('/notifications')}
                    aria-label="View notifications"
                  >
                    <div className="w-2 h-2 bg-[var(--gold)] rounded-full" aria-hidden="true"></div>
                    Notifications
                  </Button>

                  <div className="flex items-center gap-3">
                    {/* AI Generator Quick Access */}
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex items-center gap-2 bg-gradient-to-r from-[var(--gold)]/10 to-[var(--gold-light)]/10 border-[var(--gold)]/30 text-[var(--gold)] hover:from-[var(--gold)]/20 hover:to-[var(--gold-light)]/20 hover:border-[var(--gold)]/50 transition-all duration-300"
                      onClick={() => router.push('/ai-generator')}
                      aria-label="Open AI Generator"
                    >
                      <Sparkles className="w-4 h-4" />
                      <span className="hidden md:inline">AI Generator</span>
                    </Button>

                    <div className="flex items-center gap-1 bg-[var(--dark)] border border-[var(--border)] rounded-lg p-1">
                      <Button
                        variant={viewMode === 'grid' ? 'default' : 'ghost'}
                        size="sm"
                        className={viewMode === 'grid' ? 'bg-[var(--gold)] text-[var(--dark)]' : 'text-[var(--text-muted)]'}
                        onClick={() => {
                          setViewMode('grid')
                          announce('Switched to grid view')
                        }}
                        aria-label="Grid view"
                      >
                        <Grid3x3 className="w-4 h-4" />
                      </Button>
                      <Button
                        variant={viewMode === 'list' ? 'default' : 'ghost'}
                        size="sm"
                        className={viewMode === 'list' ? 'bg-[var(--gold)] text-[var(--dark)]' : 'text-[var(--text-muted)]'}
                        onClick={() => {
                          setViewMode('list')
                          announce('Switched to list view')
                        }}
                        aria-label="List view"
                      >
                        <List className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </header>

            {/* Main Content Area */}
            <div className="flex-1 overflow-auto">
              <div className="container mx-auto px-6 py-8 max-w-7xl">
                {/* View Tabs */}
                <div className="flex gap-1 mb-8 border-b border-[var(--border)]">
                  <button
                    onClick={() => setActiveView('projects')}
                    className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${activeView === 'projects'
                        ? 'text-[var(--text)] border-[var(--gold)]'
                        : 'text-[var(--text-muted)] border-transparent hover:text-[var(--text)]'
                      }`}
                    role="tab"
                    aria-selected={activeView === 'projects'}
                  >
                    <FolderOpen className="w-4 h-4 inline mr-2" />
                    All Projects
                  </button>
                  <button
                    onClick={() => setActiveView('recent')}
                    className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${activeView === 'recent'
                        ? 'text-[var(--text)] border-[var(--gold)]'
                        : 'text-[var(--text-muted)] border-transparent hover:text-[var(--text)]'
                      }`}
                    role="tab"
                    aria-selected={activeView === 'recent'}
                  >
                    <Clock className="w-4 h-4 inline mr-2" />
                    Recent
                  </button>
                  <button
                    onClick={() => setActiveView('starred')}
                    className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${activeView === 'starred'
                        ? 'text-[var(--text)] border-[var(--gold)]'
                        : 'text-[var(--text-muted)] border-transparent hover:text-[var(--text)]'
                      }`}
                    role="tab"
                    aria-selected={activeView === 'starred'}
                  >
                    <Star className="w-4 h-4 inline mr-2" />
                    Starred
                  </button>
                </div>

                {/* Content based on active view */}
                {activeView === 'projects' && (
                  <ProjectGridWithFolders
                    viewMode={viewMode}
                    onCreateProject={() => announce('Opening create project modal')}
                    onProjectSelect={handleProjectSelect}
                    projectFilter="all"
                  />
                )}

                {activeView === 'recent' && (
                  <ProjectGridWithFolders
                    viewMode={viewMode}
                    onCreateProject={() => announce('Opening create project modal')}
                    onProjectSelect={handleProjectSelect}
                    projectFilter="recent"
                  />
                )}

                {activeView === 'starred' && (
                  <ProjectGridWithFolders
                    viewMode={viewMode}
                    onCreateProject={() => announce('Opening create project modal')}
                    onProjectSelect={handleProjectSelect}
                    projectFilter="starred"
                  />
                )}
              </div>
            </div>
          </main>
        </div>
      </div>
      <Footer />
    </>
  )
}


