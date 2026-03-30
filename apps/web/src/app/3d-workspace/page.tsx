import SpatialWorkspace from '@/components/3d/spatial-workspace'
import { Metadata } from 'next'

export const metadata: Metadata = {
  title: '3D Spatial Workspace | DesignOS',
  description: 'Professional 3D design workspace with real-time rendering, object manipulation, and spatial design tools',
  keywords: ['3d', 'spatial design', 'three.js', 'webgl', '3d modeling', 'spatial workspace'],
}

export default function SpatialWorkspacePage() {
  return <SpatialWorkspace />
}
