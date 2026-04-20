'use client'

import { useState, useEffect, Suspense } from 'react'
import { useParams } from 'next/navigation'
import { useUnifiedAuth } from '@/hooks/use-unified-auth'
import { useRouter } from 'next/navigation'
import { AdvancedEditor } from '@/components/editor/advanced-editor'
import { EditorLoading } from '@/components/editor/editor-loading'
import { SkipLink } from '@/components/accessibility/skip-link'
import { RouteGuard } from '@/components/auth/route-guard'

export default function EditorPage() {
  const params = useParams()
  const { isSignedIn } = useUnifiedAuth()
  const router = useRouter()
  const [projectId, setProjectId] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Extract project ID from params
    const id = params?.id as string
    if (id) {
      setProjectId(id)
      setIsLoading(false)
    } else {
      router.push('/dashboard')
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
