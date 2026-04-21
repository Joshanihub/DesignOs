"use client"

import { useState, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { 
  Globe, 
  Eye, 
  EyeOff, 
  Lock, 
  Unlock,
  Copy,
  Download,
  Share2,
  BarChart3,
  Calendar,
  Users,
  Link,
  Code,
  Settings,
  Play,
  ExternalLink,
  Shield,
  TrendingUp,
  Activity,
  Globe2
} from 'lucide-react'
import { usePublishEngine, PublishProject, PublishOptions } from '@/lib/publish-engine'
import { useScreenReader } from '@/hooks/use-accessibility'

interface PublishEngineProps {
  className?: string
}

export function PublishEngine({ 
  className = ""
}: PublishEngineProps) {
  const { announce } = useScreenReader()
  const [selectedProject, setSelectedProject] = useState<PublishProject | null>(null)
  const [showPublishForm, setShowPublishForm] = useState(false)
  const [showEmbedModal, setShowEmbedModal] = useState(false)
  const [embedSettings, setEmbedSettings] = useState<any>({})
  const [publishForm, setPublishForm] = useState({
    title: '',
    description: '',
    customSlug: '',
    visibility: 'public' as 'public' | 'private' | 'unlisted',
    password: '',
    showTitle: true,
    showAuthor: true,
    showControls: true,
    allowFullscreen: true
  })

  const {
    projects,
    publishProject,
    updateProject,
    unpublishProject,
    getProjectBySlug,
    generateEmbedCode,
    updateAnalytics,
    getPublishStats
  } = usePublishEngine()

  const stats = getPublishStats() || {
    totalProjects: 0,
    publicProjects: 0,
    privateProjects: 0,
    totalViews: 0,
    totalEmbeds: 0,
    totalDownloads: 0,
    topProjects: [],
    recentActivity: []
  }

  const handlePublish = useCallback(async () => {
    announce('Publishing project')
    
    // In a real implementation, this would get the actual project data
    const projectData = {
      title: publishForm.title,
      description: publishForm.description,
      author: {
        id: 'user-1',
        name: 'Current User',
        username: 'currentuser',
        avatar: '/avatars/default.jpg',
        verified: false,
        followers: 0,
        designs: 0
      },
      tags: [],
      category: 'Design',
      thumbnail: '/projects/default-thumb.jpg',
      preview: '/projects/default-preview.jpg',
      visibility: publishForm.visibility,
      password: publishForm.password || undefined,
      embedSettings: {
        width: 800,
        height: 600,
        theme: 'dark',
        showTitle: publishForm.showTitle,
        showAuthor: publishForm.showAuthor,
        showControls: publishForm.showControls,
        allowFullscreen: publishForm.allowFullscreen,
        borderRadius: 8,
        padding: 16
      },
      analytics: {
        views: 0,
        uniqueViews: 0,
        embeds: 0,
        downloads: 0,
        shares: 0,
        likes: 0,
        comments: 0,
        averageTime: 0,
        bounceRate: 0,
        referrers: [],
        devices: [],
        locations: [],
        dailyViews: []
      },
      metadata: {
        version: '1.0.0',
        framework: 'React',
        dependencies: [],
        buildTime: 0,
        bundleSize: 0,
        features: [],
        accessibility: true,
        responsive: true,
        seo: true
      }
    }

    const options: PublishOptions = {
      visibility: publishForm.visibility,
      password: publishForm.password || undefined,
      customSlug: publishForm.customSlug || undefined,
      embedSettings: {
        showTitle: publishForm.showTitle,
        showAuthor: publishForm.showAuthor,
        showControls: publishForm.showControls,
        allowFullscreen: publishForm.allowFullscreen
      }
    }

    const project = await publishProject(projectData, options)
    if (project) {
      announce('Project published successfully')
      setShowPublishForm(false)
      setSelectedProject(project)
    }
  }, [publishForm, publishProject, announce])

  const handleCopyEmbedCode = useCallback((project: PublishProject) => {
    const embedCode = generateEmbedCode(project.slug, embedSettings)
    navigator.clipboard.writeText(embedCode)
    announce('Embed code copied to clipboard')
  }, [generateEmbedCode, embedSettings, announce])

  const handleUnpublish = useCallback((projectId: string) => {
    const success = unpublishProject(projectId)
    if (success) {
      announce('Project unpublished successfully')
      setSelectedProject(null)
    }
  }, [unpublishProject, announce])

  const getVisibilityIcon = (visibility: string) => {
    switch (visibility) {
      case 'public':
        return <Globe className="w-4 h-4 text-green-500" />
      case 'private':
        return <Lock className="w-4 h-4 text-red-500" />
      case 'unlisted':
        return <EyeOff className="w-4 h-4 text-yellow-500" />
      default:
        return <Globe className="w-4 h-4" />
    }
  }

  const ProjectCard = ({ project }: { project: PublishProject }) => (
    <Card className="bg-[var(--dark2)] border-[var(--border)]">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <img
              src={project.thumbnail}
              alt={project.title}
              className="w-16 h-16 rounded border border-[var(--border)] object-cover"
            />
            <div className="flex-1">
              <CardTitle className="text-[var(--text)] text-sm line-clamp-1">
                {project.title}
              </CardTitle>
              <div className="text-xs text-[var(--text-muted)] line-clamp-1">
                {project.description}
              </div>
              <div className="flex items-center gap-2 mt-1">
                {getVisibilityIcon(project.visibility)}
                <span className="text-xs text-[var(--text-muted)]">
                  {project.visibility}
                </span>
                {project.password && (
                  <Lock className="w-3 h-3 text-[var(--text-muted)]" />
                )}
              </div>
            </div>
          </div>
          <div className="flex gap-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setSelectedProject(project)
                setShowEmbedModal(true)
              }}
              className="text-[var(--text-muted)] hover:text-[var(--text)]"
              aria-label={`Get embed code for ${project.title}`}
            >
              <Code className="w-3 h-3" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleUnpublish(project.id)}
              className="text-[var(--text-muted)] hover:text-[var(--text)]"
              aria-label={`Unpublish ${project.title}`}
            >
              <EyeOff className="w-3 h-3" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <img
              src={project.author.avatar}
              alt={project.author.name}
              className="w-6 h-6 rounded-full"
            />
            <div className="flex-1">
              <div className="text-xs text-[var(--text)]">{project.author.name}</div>
              <div className="text-xs text-[var(--text-muted)]">@{project.author.username}</div>
            </div>
            {project.author.verified && (
              <Shield className="w-3 h-3 text-[var(--gold)]" />
            )}
          </div>

          <div className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1">
                <Eye className="w-3 h-3" />
                <span>{project.analytics.views}</span>
              </div>
              <div className="flex items-center gap-1">
                <Code className="w-3 h-3" />
                <span>{project.analytics.embeds}</span>
              </div>
              <div className="flex items-center gap-1">
                <Download className="w-3 h-3" />
                <span>{project.analytics.downloads}</span>
              </div>
            </div>
            <Badge variant="outline" className="border-[var(--border)] text-[var(--text-muted)]">
              {project.category}
            </Badge>
          </div>

          <div className="flex flex-wrap gap-1">
            {project.tags.slice(0, 3).map((tag) => (
              <Badge
                key={tag}
                variant="outline"
                className="border-[var(--border)] text-[var(--text-muted)] text-xs"
              >
                #{tag}
              </Badge>
            ))}
          </div>

          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => window.open(project.url, '_blank')}
              className="border-[var(--border)] text-[var(--text)] text-xs"
              aria-label={`View ${project.title}`}
            >
              <ExternalLink className="w-3 h-3 mr-1" />
              View
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleCopyEmbedCode(project)}
              className="border-[var(--border)] text-[var(--text)] text-xs"
              aria-label={`Copy embed code for ${project.title}`}
            >
              <Copy className="w-3 h-3 mr-1" />
              Embed
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <Card className="bg-[var(--dark2)] border-[var(--border)]">
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <CardTitle className="text-[var(--text)] flex items-center gap-2">
              <Globe className="w-5 h-5 text-[var(--gold)]" />
              Publish Engine
            </CardTitle>
            <div className="flex items-center gap-2">
              <Button
                onClick={() => setShowPublishForm(true)}
                className="bg-[var(--gold)] hover:bg-[var(--gold-light)] text-[var(--dark)]"
                aria-label="Publish new project"
              >
                <Globe className="w-4 h-4 mr-1" />
                Publish Project
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="text-[var(--text-muted)] hover:text-[var(--text)]"
                aria-label="Publish settings"
              >
                <Settings className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Stats Overview */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-[var(--gold)]">{stats.totalProjects}</div>
              <div className="text-xs text-[var(--text-muted)]">Total Projects</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-[var(--gold)]">{stats.publicProjects}</div>
              <div className="text-xs text-[var(--text-muted)]">Public</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-[var(--gold)]">{stats.totalViews?.toLocaleString()}</div>
              <div className="text-xs text-[var(--text-muted)]">Total Views</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-[var(--gold)]">{stats.totalEmbeds}</div>
              <div className="text-xs text-[var(--text-muted)]">Embeds</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Published Projects */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-[var(--text)] font-medium">Published Projects</h3>
          <div className="text-sm text-[var(--text-muted)]">
            {projects.length} projects
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {projects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>

        {projects.length === 0 && (
          <Card className="bg-[var(--dark2)] border-[var(--border)]">
            <CardContent className="py-12 text-center">
              <Globe className="w-12 h-12 text-[var(--text-muted)] mx-auto mb-4" />
              <h3 className="text-lg font-medium text-[var(--text)] mb-2">No published projects</h3>
              <p className="text-[var(--text-muted)] mb-4">
                Publish your first design to share it with the world.
              </p>
              <Button
                onClick={() => setShowPublishForm(true)}
                className="bg-[var(--gold)] hover:bg-[var(--gold-light)] text-[var(--dark)]"
              >
                <Globe className="w-4 h-4 mr-1" />
                Publish Project
              </Button>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Publish Form Modal */}
      {showPublishForm && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <Card className="bg-[var(--dark2)] border-[var(--border)] max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-[var(--text)]">Publish Project</h2>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowPublishForm(false)}
                  className="text-[var(--text-muted] hover:text-[var(--text)]"
                >
                  ×
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm text-[var(--text)]">Title *</label>
                  <Input
                    value={publishForm.title}
                    onChange={(e) => setPublishForm({ ...publishForm, title: e.target.value })}
                    className="bg-[var(--dark)] border-[var(--border)] text-[var(--text)]"
                    placeholder="Enter project title"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm text-[var(--text)]">Custom Slug</label>
                  <Input
                    value={publishForm.customSlug}
                    onChange={(e) => setPublishForm({ ...publishForm, customSlug: e.target.value })}
                    className="bg-[var(--dark)] border-[var(--border)] text-[var(--text)]"
                    placeholder="custom-slug"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm text-[var(--text)]">Description *</label>
                <Textarea
                  value={publishForm.description}
                  onChange={(e) => setPublishForm({ ...publishForm, description: e.target.value })}
                  className="bg-[var(--dark)] border-[var(--border)] text-[var(--text)]"
                  placeholder="Describe your project"
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm text-[var(--text)]">Visibility</label>
                <div className="flex gap-2">
                  {['public', 'private', 'unlisted'].map((visibility) => (
                    <Button
                      key={visibility}
                      variant={publishForm.visibility === visibility ? "default" : "outline"}
                      size="sm"
                      className={`${
                        publishForm.visibility === visibility
                          ? 'bg-[var(--gold)] text-[var(--dark)]'
                          : 'border-[var(--border)] text-[var(--text)]'
                      }`}
                      onClick={() => setPublishForm({ ...publishForm, visibility: visibility as any })}
                    >
                      {visibility.charAt(0).toUpperCase() + visibility.slice(1)}
                    </Button>
                  ))}
                </div>
              </div>

              {publishForm.visibility === 'private' && (
                <div className="space-y-2">
                  <label className="text-sm text-[var(--text)]">Password</label>
                  <Input
                    type="password"
                    value={publishForm.password}
                    onChange={(e) => setPublishForm({ ...publishForm, password: e.target.value })}
                    className="bg-[var(--dark)] border-[var(--border)] text-[var(--text)]"
                    placeholder="Enter password (optional)"
                  />
                </div>
              )}

              <div className="space-y-4">
                <h3 className="text-[var(--text)] font-medium">Embed Settings</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="showTitle"
                      checked={publishForm.showTitle}
                      onChange={(e) => setPublishForm({ ...publishForm, showTitle: e.target.checked })}
                      className="rounded"
                    />
                    <label htmlFor="showTitle" className="text-sm text-[var(--text)]">
                      Show Title
                    </label>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="showAuthor"
                      checked={publishForm.showAuthor}
                      onChange={(e) => setPublishForm({ ...publishForm, showAuthor: e.target.checked })}
                      className="rounded"
                    />
                    <label htmlFor="showAuthor" className="text-sm text-[var(--text)]">
                      Show Author
                    </label>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="showControls"
                      checked={publishForm.showControls}
                      onChange={(e) => setPublishForm({ ...publishForm, showControls: e.target.checked })}
                      className="rounded"
                    />
                    <label htmlFor="showControls" className="text-sm text-[var(--text)]">
                      Show Controls
                    </label>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="allowFullscreen"
                      checked={publishForm.allowFullscreen}
                      onChange={(e) => setPublishForm({ ...publishForm, allowFullscreen: e.target.checked })}
                      className="rounded"
                    />
                    <label htmlFor="allowFullscreen" className="text-sm text-[var(--text)]">
                      Allow Fullscreen
                    </label>
                  </div>
                </div>
              </div>

              <div className="flex gap-2">
                <Button
                  onClick={handlePublish}
                  disabled={!publishForm.title || !publishForm.description}
                  className="bg-[var(--gold)] hover:bg-[var(--gold-light)] text-[var(--dark)]"
                >
                  <Globe className="w-4 h-4 mr-1" />
                  Publish Project
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setShowPublishForm(false)}
                  className="border-[var(--border)] text-[var(--text)]"
                >
                  Cancel
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Embed Code Modal */}
      {showEmbedModal && selectedProject && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <Card className="bg-[var(--dark2)] border-[var(--border)] max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-[var(--text)]">Embed Code</h2>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowEmbedModal(false)}
                  className="text-[var(--text-muted] hover:text-[var(--text)]"
                >
                  ×
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h3 className="text-[var(--text)] font-medium mb-2">{selectedProject.title}</h3>
                <p className="text-[var(--text-muted)]">{selectedProject.url}</p>
              </div>

              <div className="space-y-4">
                <h3 className="text-[var(--text)] font-medium">Embed Settings</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm text-[var(--text)]">Width</label>
                    <Input
                      type="number"
                      value={embedSettings.width || selectedProject.embedSettings.width}
                      onChange={(e) => setEmbedSettings({ ...embedSettings, width: parseInt(e.target.value) })}
                      className="bg-[var(--dark)] border-[var(--border)] text-[var(--text)]"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm text-[var(--text)]">Height</label>
                    <Input
                      type="number"
                      value={embedSettings.height || selectedProject.embedSettings.height}
                      onChange={(e) => setEmbedSettings({ ...embedSettings, height: parseInt(e.target.value) })}
                      className="bg-[var(--dark)] border-[var(--border)] text-[var(--text)]"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm text-[var(--text)]">Theme</label>
                    <select
                      value={embedSettings.theme || selectedProject.embedSettings.theme}
                      onChange={(e) => setEmbedSettings({ ...embedSettings, theme: e.target.value })}
                      className="bg-[var(--dark)] border border-[var(--border)] text-[var(--text)] w-full"
                    >
                      <option value="dark">Dark</option>
                      <option value="light">Light</option>
                      <option value="auto">Auto</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm text-[var(--text)]">Border Radius</label>
                    <Input
                      type="number"
                      value={embedSettings.borderRadius || selectedProject.embedSettings.borderRadius}
                      onChange={(e) => setEmbedSettings({ ...embedSettings, borderRadius: parseInt(e.target.value) })}
                      className="bg-[var(--dark)] border-[var(--border)] text-[var(--text)]"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm text-[var(--text)]">Embed Code</label>
                <pre className="bg-[var(--dark)] border border-[var(--border)] rounded p-4 text-xs text-[var(--text)] overflow-x-auto">
                  {generateEmbedCode(selectedProject.slug, embedSettings)}
                </pre>
              </div>

              <div className="flex gap-2">
                <Button
                  onClick={() => handleCopyEmbedCode(selectedProject)}
                  className="bg-[var(--gold)] hover:bg-[var(--gold-light)] text-[var(--dark)]"
                >
                  <Copy className="w-4 h-4 mr-1" />
                  Copy Code
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setShowEmbedModal(false)}
                  className="border-[var(--border)] text-[var(--text)]"
                >
                  Close
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}

