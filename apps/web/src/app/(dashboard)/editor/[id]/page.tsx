'use client'

import { useState, useEffect, Suspense } from 'react'
import { useParams } from 'next/navigation'
import { useRouter } from 'next/navigation'
import { AdvancedEditor } from '@/components/editor/advanced-editor'
import { EditorLoading } from '@/components/editor/editor-loading'
import { SkipLink } from '@/components/accessibility/skip-link'
import { RouteGuard } from '@/components/auth/route-guard'
import { getProjectEditorPath } from '@/lib/project-routing'

export default function EditorPage() {
  const params = useParams()
  const router = useRouter()
  const [projectId, setProjectId] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const id = params?.id as string
    if (!id) {
      router.push('/dashboard')
      return
    }

    let cancelled = false

    async function resolveEditorRoute() {
      setIsLoading(true)

      try {
        const response = await fetch(`/api/projects/${id}`, {
          credentials: 'include',
          cache: 'no-store',
        })

        if (!response.ok) {
          throw new Error(`Project lookup failed with status ${response.status}`)
        }

        const project = await response.json()
        const editorPath = getProjectEditorPath(project?.project || project)

        if (editorPath !== `/editor/${id}`) {
          router.replace(editorPath)
          return
        }
      } catch (error) {
        console.warn('[EditorPage] Could not resolve project-specific editor route:', error)
      }

      if (!cancelled) {
        setProjectId(id)
        setIsLoading(false)
      }
    }

    resolveEditorRoute()

    return () => {
      cancelled = true
    }
  }, [params, router])

  if (isLoading || !projectId) {
    return <EditorLoading />
  }

  return (
    <RouteGuard>
      <SkipLink />
      <Suspense fallback={<EditorLoading />}>
        <AdvancedEditor projectId={projectId} />
      </Suspense>
    </RouteGuard>
  )
}
