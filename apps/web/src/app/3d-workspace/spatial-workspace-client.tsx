'use client'

import dynamic from 'next/dynamic'
import React from 'react'

// @react-three/fiber accesses React internals (ReactCurrentOwner) at module level,
// which crashes during SSR. Must be loaded client-side only via dynamic import.
const SpatialWorkspace = dynamic(
  () => import('@/components/3d/spatial-workspace'),
  {
    ssr: false,
    loading: () => (
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100vh',
        background: '#0a0a0a',
        color: '#c9a84c',
        flexDirection: 'column',
        gap: '16px',
        fontFamily: 'system-ui, -apple-system, sans-serif'
      }}>
        <div style={{
          width: 48,
          height: 48,
          border: '3px solid #c9a84c',
          borderTopColor: 'transparent',
          borderRadius: '50%',
          animation: 'spin 0.8s linear infinite'
        }} />
        <p style={{ margin: 0, fontSize: 14, fontWeight: 500, letterSpacing: '0.05em' }}>INITIALIZING SPATIAL WORKSPACE…</p>
        <style>{`
          @keyframes spin { to { transform: rotate(360deg); } }
        `}</style>
      </div>
    )
  }
)

export default function SpatialWorkspaceClient({ initialData }: { initialData?: any }) {
  // Defensive check for initialization
  if (typeof window === 'undefined') return null;
  
  try {
    return <SpatialWorkspace initialData={initialData} />
  } catch (err) {
    console.error('[SpatialWorkspace] Runtime error:', err);
    return (
      <div className="flex items-center justify-center h-screen bg-black text-red-500 font-mono text-sm p-4">
        CRITICAL: Spatial Workspace Initialization Failed. Check console for details.
      </div>
    );
  }
}

