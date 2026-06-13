import SpatialWorkspaceClient from './spatial-workspace-client'
import { headers } from 'next/headers'

export const metadata = {
  title: '3D Spatial Workspace | DesignOS',
  description: 'Professional 3D design workspace with real-time rendering, object manipulation, and spatial design tools',
  keywords: ['3d', 'spatial design', 'three.js', 'webgl', '3d modeling', 'spatial workspace'],
}

export default async function SpatialWorkspacePage({
  searchParams
}: {
  searchParams: Promise<{ id?: string }>
}) {
  const resolvedParams = await searchParams;
  let initialData = null;

  if (resolvedParams.id) {
    try {
      const headersList = await headers();
      const host = headersList.get('host') || 'localhost:3000';
      const protocol = host.includes('localhost') ? 'http' : 'https';
      const cookie = headersList.get('cookie') || '';
      const res = await fetch(`${protocol}://${host}/api/projects/${resolvedParams.id}`, { 
        cache: 'no-store',
        headers: cookie ? { cookie } : undefined
      });
      
      if (res.ok) {
        initialData = await res.json();
      }
    } catch (e) {
      console.error("Failed to load 3D scene Server Side", e);
    }
  }

  return <SpatialWorkspaceClient initialData={initialData} />
}

