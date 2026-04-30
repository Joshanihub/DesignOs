'use client'

import dynamic from 'next/dynamic'
import { Skeleton } from '@/components/ui/skeleton'

import { useSearchParams } from 'next/navigation'
import { useEffect } from 'react'
import { useCanvasStore } from '@/store/canvas-store'

const InfiniteCanvas = dynamic(() => import('./infinite-canvas'), {
  ssr: false,
  loading: () => <Skeleton className="w-full h-screen" />
})

export default function ClientInfiniteCanvas() {
  const searchParams = useSearchParams();
  const projectId = searchParams.get('id');
  const loadProject = useCanvasStore(state => state.loadProject);

  useEffect(() => {
    if (projectId) {
      loadProject(projectId);
    }
  }, [projectId, loadProject]);

  return <InfiniteCanvas />
}
