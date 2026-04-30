'use client'

import React from 'react'
import { useWorkspaceStore } from '../store/workspace-store'

export function StatusBar() {
  const interactionMode = useWorkspaceStore(s => s.interactionMode)
  const transformMode = useWorkspaceStore(s => s.transformMode)
  const selectedIds = useWorkspaceStore(s => s.selectedIds)
  const objects = useWorkspaceStore(s => s.objects)
  const stats = useWorkspaceStore(s => s.stats)
  const snap = useWorkspaceStore(s => s.snap)
  const viewport = useWorkspaceStore(s => s.viewport)

  const modeLabels: Record<string, string> = {
    object: 'Object Mode',
    edit: 'Edit Mode',
    sculpt: 'Sculpt Mode',
    'vertex-paint': 'Vertex Paint',
    'weight-paint': 'Weight Paint',
    'texture-paint': 'Texture Paint',
  }

  return (
    <div className="blender-statusbar">
      <div className="blender-statusbar-left">
        <span className="blender-status-mode">{modeLabels[interactionMode]}</span>
        <span className="blender-status-sep">│</span>
        <span className="blender-status-hint">
          {transformMode === 'none' && 'G Move  R Rotate  S Scale  Shift+A Add  X Delete  Tab Toggle Edit Mode'}
          {transformMode === 'translate' && 'X/Y/Z Constrain  Shift+X/Y/Z Plane  Enter Confirm  Esc Cancel'}
          {transformMode === 'rotate' && 'X/Y/Z Constrain  Type° Exact  Enter Confirm  Esc Cancel'}
          {transformMode === 'scale' && 'X/Y/Z Constrain  Type Factor  Enter Confirm  Esc Cancel'}
        </span>
      </div>
      <div className="blender-statusbar-right">
        {snap.enabled && <span className="blender-status-badge">SNAP</span>}
        <span className="blender-status-stat">Objs: {objects.length}</span>
        <span className="blender-status-stat">Sel: {selectedIds.length}</span>
        <span className="blender-status-stat">Verts: {stats.verts}</span>
        <span className="blender-status-stat">Faces: {stats.faces}</span>
        <span className="blender-status-stat">{stats.fps} FPS</span>
        <span className="blender-status-shading">{viewport.shadingMode}</span>
      </div>
    </div>
  )
}
