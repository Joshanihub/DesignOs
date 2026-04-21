"use client"

import { ProjectGridWithFolders } from "@/components/dashboard/ProjectGridWithFolders"
import type { Project } from "@/hooks/use-project-management"

interface ProjectGridProps {
  viewMode: 'grid' | 'list'
  onCreateProject: () => void
  onProjectSelect: (project: Project) => void
}

export function ProjectGrid({ viewMode, onCreateProject, onProjectSelect }: ProjectGridProps) {
  return (
    <ProjectGridWithFolders
      viewMode={viewMode}
      onCreateProject={onCreateProject}
      onProjectSelect={onProjectSelect}
    />
  )
}

