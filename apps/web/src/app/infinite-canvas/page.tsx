import InfiniteCanvas from '@/components/editor/infinite-canvas/infinite-canvas'
import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Infinite Canvas | DesignOS',
  description: 'Unlimited design space with zoom, pan, and spatial organization',
  keywords: ['infinite canvas', 'spatial design', 'zoom canvas', 'design workspace'],
}

export default function InfiniteCanvasPage() {
  return <InfiniteCanvas />
}
