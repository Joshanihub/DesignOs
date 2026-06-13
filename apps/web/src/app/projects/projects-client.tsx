"use client"

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { RouteGuard } from '@/components/auth/route-guard'
import { Button } from '@/components/ui/button'
import { SkipLink } from '@/components/accessibility/skip-link'
import { Navigation } from '@/components/navigation'
import { Footer } from '@/components/footer'
import { useScreenReader } from '@/hooks/use-accessibility'
import { ProjectGridWithFolders } from '@/components/dashboard/ProjectGridWithFolders'
import type { Project } from '@/hooks/use-project-management'
import { getProjectEditorPath } from '@/lib/project-routing'
import { Grid3x3, List, Sparkles } from 'lucide-react'

export function ProjectsClient() {
  const router = useRouter()
  const { announce } = useScreenReader()
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')

  const handleCreateProject = () => {
    announce('Opening create project modal')
    // This will be handled by the ProjectGridWithFolders component
  }

  const handleProjectSelect = (project: Project) => {
    announce(`Opening project: ${project.name}`)
    router.push(getProjectEditorPath(project))
  }

  return (
    <RouteGuard>
      <SkipLink />
      <Navigation />

      <div aria-live="polite" aria-atomic="true" className="sr-only" />

      <div className="pt-24 min-h-screen bg-[var(--dark)] text-[var(--text)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <header className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between mb-8" role="banner">
            <div>
              <h1 className="text-3xl font-bold text-[var(--text)]">My Projects</h1>
              <p className="text-[var(--text-muted)] mt-2">Manage and organize your design projects in one place.</p>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1 bg-[var(--dark2)] border border-[var(--border)] rounded-lg p-1">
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

              <Button
                variant="outline"
                size="sm"
                className="hidden md:flex items-center gap-2 text-[var(--text-muted)] border-[var(--border)]"
                onClick={() => {
                  announce('Opening AI Generator')
                  router.push('/ai-generator')
                }}
                aria-label="Open AI Generator"
              >
                <Sparkles className="w-4 h-4" />
                AI Generator
              </Button>
            </div>
          </header>

          <ProjectGridWithFolders
            viewMode={viewMode}
            onCreateProject={handleCreateProject}
            onProjectSelect={handleProjectSelect}
            projectFilter="all"
          />
        </div>
      </div>
      <Footer />
    </RouteGuard>
  )
}

