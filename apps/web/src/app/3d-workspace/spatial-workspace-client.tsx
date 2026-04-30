'use client'

import dynamic from 'next/dynamic'
import React from 'react'

// R3F accesses React internals at module level, must be client-only
const BlenderWorkspace = dynamic(
  () => import('@/components/3d-workspace/layout/WorkspaceLayout').then(m => ({ default: m.WorkspaceLayout })),
  {
    ssr: false,
    loading: () => (
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100vh',
        background: '#0a0806',
        color: '#c9a96e',
        flexDirection: 'column',
        gap: '16px',
        fontFamily: 'system-ui, -apple-system, sans-serif'
      }}>
        <div style={{
          width: 48,
          height: 48,
          border: '3px solid #c9a96e',
          borderTopColor: 'transparent',
          borderRadius: '50%',
          animation: 'spin 0.8s linear infinite'
        }} />
        <p style={{ margin: 0, fontSize: 12, fontWeight: 500, letterSpacing: '0.1em', textTransform: 'uppercase' }}>
          Initializing 3D Workspace…
        </p>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    )
  }
)

export default function SpatialWorkspaceClient({ initialData }: { initialData?: any }) {
  if (typeof window === 'undefined') return null

  return <BlenderWorkspace />
}
