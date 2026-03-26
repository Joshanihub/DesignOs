"use client"

import { useState, useEffect } from "react"
import { useParams } from "next/navigation"
import { useUser, SignOutButton } from "@clerk/nextjs"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { SkipLink } from '@/components/accessibility/skip-link'
import { useScreenReader, useKeyboardNavigation } from '@/hooks/use-accessibility'
import { SkeletonCanvas, SkeletonLayerPanel, SkeletonPropertiesPanel } from '@/components/loading'
import { useFlowManager } from '@/lib/flow-system'
import { useAutoCancelOnNavigation, useSafeFetch } from '@/hooks/use-safe-fetch'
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
  LogOut
} from "lucide-react"

export default function DashboardPage() {
  const params = useParams()
  const { user, isSignedIn } = useUser()
  const router = useRouter()
  const { announce } = useScreenReader()
  const { hasCompletedOnboarding, isOnboardingLoading } = useFlowManager()
  
  // Add cancellation hooks
  useAutoCancelOnNavigation('dashboard')
  const { safeFetch } = useSafeFetch('dashboard')
  const [selectedLayer, setSelectedLayer] = useState("")
  const [activeTab, setActiveTab] = useState("layers")
  const [propsTab, setPropsTab] = useState("design")
  const [aiPrompt, setAiPrompt] = useState("")
  const [zoom, setZoom] = useState("100%")
  const [layers, setLayers] = useState<any[]>([])
  const [projectData, setProjectData] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  // Check authentication and onboarding
  useEffect(() => {
    if (!isSignedIn) {
      router.push('/sign-in')
      return
    }
    
    // Wait for onboarding status to load
    if (isOnboardingLoading()) {
      return
    }
    
    if (!hasCompletedOnboarding()) {
      router.push('/onboarding')
      return
    }
  }, [isSignedIn, hasCompletedOnboarding, isOnboardingLoading, router])

  useEffect(() => {
    if (params.id) {
      fetchProjectData(Array.isArray(params.id) ? params.id[0] : params.id)
    } else {
      // No project ID provided, check if user has projects and create one if needed
      checkAndCreateProject()
    }
  }, [params.id])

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
      console.error('Failed to check projects:', error)
      
      // Check if request was cancelled
      if (error instanceof Error && error.message.includes('cancelled')) {
        console.log('Project check cancelled due to navigation')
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
      setLayers(data.componentTree?.layers || [])
      announce(`Project "${data.name || 'Untitled'}" loaded successfully`)
    } catch (error) {
      console.error('Failed to fetch project data:', error)
      
      // Check if request was cancelled
      if (error instanceof Error && error.message.includes('cancelled')) {
        console.log('Project fetch cancelled due to navigation')
        return
      }
      
      announce('Failed to load project data')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <>
        <SkipLink />
        <div className="min-h-screen bg-[var(--dark)] text-[var(--text)] flex items-center justify-center" role="main" id="main-content">
          <div className="text-center">
            <div className="w-8 h-8 border-2 border-[var(--gold)] border-t-transparent rounded-full animate-spin mx-auto mb-4" aria-hidden="true"></div>
            <p className="text-[var(--text-muted)]">Loading project...</p>
          </div>
        </div>
      </>
    )
  }

  if (!projectData) {
    return (
      <>
        <SkipLink />
        <div className="min-h-screen bg-[var(--dark)] text-[var(--text)] flex items-center justify-center" role="main" id="main-content">
          <div className="text-center">
            <p className="text-[var(--text-muted)]">Project not found</p>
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
              onClick={() => announce('Opening import dialog...')}
              aria-label="Import project files"
            >
              <Upload className="w-4 h-4 mr-1" aria-hidden="true" />
              Import
            </Button>
            <Button 
              variant="ghost" 
              size="sm" 
              className="text-[var(--text-muted)] hover:text-[var(--text)]"
              onClick={() => announce('Opening export dialog...')}
              aria-label="Export project"
            >
              <Download className="w-4 h-4 mr-1" aria-hidden="true" />
              Export
            </Button>
            <Button 
              variant="ghost" 
              size="sm" 
              className="text-[var(--text-muted)] hover:text-[var(--text)]"
              onClick={() => announce('Opening project settings...')}
              aria-label="Project settings"
            >
              <Settings className="w-4 h-4" aria-hidden="true" />
            </Button>
            <div className="h-6 w-px bg-[var(--border)]" aria-hidden="true"></div>
            <div className="flex items-center gap-2">
              <div className="text-xs text-[var(--text-muted)]">
                {user?.firstName || user?.emailAddresses?.[0]?.emailAddress || 'User'}
              </div>
              <SignOutButton>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="text-[var(--text-muted)] hover:text-red-400"
                  onClick={() => announce('Signing out...')}
                  aria-label="Sign out of DesignOS"
                >
                  <LogOut className="w-4 h-4" aria-hidden="true" />
                </Button>
              </SignOutButton>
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
                  onClick={() => announce('Search tool selected')}
                  aria-label="Search tool"
                >
                  <Search className="w-4 h-4" aria-hidden="true" />
                </Button>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="h-8 w-8 p-0 text-[var(--text-muted)] hover:text-[var(--text)]"
                  onClick={() => announce('Text tool selected')}
                  aria-label="Text tool"
                >
                  <Type className="w-4 h-4" aria-hidden="true" />
                </Button>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="h-8 w-8 p-0 text-[var(--text-muted)] hover:text-[var(--text)]"
                  onClick={() => announce('Rectangle tool selected')}
                  aria-label="Rectangle tool"
                >
                  <Square className="w-4 h-4" aria-hidden="true" />
                </Button>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="h-8 w-8 p-0 text-[var(--text-muted)] hover:text-[var(--text)]"
                  onClick={() => announce('Circle tool selected')}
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
                className={`flex-1 px-3 py-2 text-xs font-medium transition-colors ${
                  activeTab === "layers" 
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
                className={`flex-1 px-3 py-2 text-xs font-medium transition-colors ${
                  activeTab === "components" 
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
                className={`flex-1 px-3 py-2 text-xs font-medium transition-colors ${
                  activeTab === "assets" 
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
                        className={`flex items-center gap-2 p-2 rounded cursor-pointer transition-colors ${
                          selectedLayer === layer.id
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
                        <div className={`w-4 h-4 flex items-center justify-center text-xs ${
                          layer.type === "component" ? "text-[var(--gold)]" :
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
                <div className="text-center py-8 text-[var(--text-muted)] text-sm" role="tabpanel" id="assets-panel" aria-labelledby="assets-tab">
                  Drop images, videos, fonts here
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
                  setZoom(zoom === "100%" ? "72%" : "100%")
                  announce(`Zoom changed to ${zoom === "100%" ? "72%" : "100%"}`)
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
                onClick={() => announce('Fitting screen to canvas')}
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
                  onClick={() => announce('Switched to design view')}
                  aria-label="Design view"
                >
                  Design
                </Button>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="text-xs text-[var(--text-muted)] hover:text-[var(--text)]"
                  onClick={() => announce('Switched to code view')}
                  aria-label="Code view"
                >
                  Code
                </Button>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="text-xs text-[var(--text-muted)] hover:text-[var(--text)]"
                  onClick={() => announce('Switched to preview view')}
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
              <div className="absolute inset-4 rounded-lg border border-[var(--border)] bg-white">
                {/* Project Canvas Content */}
                <div 
                  className="w-full h-full"
                  dangerouslySetInnerHTML={{ __html: projectData.htmlContent || '<div class="p-8 text-center text-gray-500">Start designing your project</div>' }}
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
                onClick={() => announce('Generating AI response...')}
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
              className={`flex-1 px-3 py-2 text-xs font-medium transition-colors ${
                propsTab === "design" 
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
                setPropsTab("export")
                announce('Export properties selected')
              }}
              className={`flex-1 px-3 py-2 text-xs font-medium transition-colors ${
                propsTab === "export" 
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

                {propsTab === "export" && (
                  <div className="space-y-4" role="tabpanel" id="export-properties" aria-labelledby="export-tab">
                <div className="text-xs font-semibold text-[var(--text-muted)]">EXPORT OPTIONS</div>
                <div className="grid grid-cols-2 gap-2" role="group" aria-label="Export format options">
                  <Button 
                    variant="outline" 
                    className="border-[var(--border)] text-[var(--text)] hover:bg-[var(--mid)]"
                    onClick={() => announce('Exporting as HTML...')}
                    aria-label="Export as HTML"
                  >
                    HTML
                  </Button>
                  <Button 
                    variant="outline" 
                    className="border-[var(--border)] text-[var(--text)] hover:bg-[var(--mid)]"
                    onClick={() => announce('Exporting as React...')}
                    aria-label="Export as React"
                  >
                    React
                  </Button>
                  <Button 
                    variant="outline" 
                    className="border-[var(--border)] text-[var(--text)] hover:bg-[var(--mid)]"
                    onClick={() => announce('Exporting as Next.js...')}
                    aria-label="Export as Next.js"
                  >
                    Next.js
                  </Button>
                  <Button 
                    variant="outline" 
                    className="border-[var(--border)] text-[var(--text)] hover:bg-[var(--mid)]"
                    onClick={() => announce('Exporting as Vue...')}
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
