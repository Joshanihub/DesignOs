'use client'

import React from 'react'
import { useWorkspaceStore, WorkspaceTab, InteractionMode, ShadingMode } from '../store/workspace-store'
import {
  Box, Layers, PenTool, Image, Paintbrush, Workflow, Play, MonitorPlay, Combine, Hexagon,
  MousePointer2, Move, RotateCw, Maximize, Eye, Grid3x3, Magnet, ChevronDown, Zap, Camera
} from 'lucide-react'

const WORKSPACE_TABS: { id: WorkspaceTab; label: string }[] = [
  { id: 'layout', label: 'Layout' },
  { id: 'modeling', label: 'Modeling' },
  { id: 'sculpting', label: 'Sculpting' },
  { id: 'uv-editing', label: 'UV Editing' },
  { id: 'texture-paint', label: 'Texture Paint' },
  { id: 'shading', label: 'Shading' },
  { id: 'animation', label: 'Animation' },
  { id: 'rendering', label: 'Rendering' },
  { id: 'compositing', label: 'Compositing' },
  { id: 'geometry-nodes', label: 'Geometry Nodes' },
]

const MODE_OPTIONS: { id: InteractionMode; label: string }[] = [
  { id: 'object', label: 'Object Mode' },
  { id: 'edit', label: 'Edit Mode' },
  { id: 'sculpt', label: 'Sculpt Mode' },
  { id: 'vertex-paint', label: 'Vertex Paint' },
  { id: 'weight-paint', label: 'Weight Paint' },
  { id: 'texture-paint', label: 'Texture Paint' },
]

const SHADING_BUTTONS: { id: ShadingMode; label: string; shortcut: string }[] = [
  { id: 'wireframe', label: 'Wireframe', shortcut: 'Alt+Z' },
  { id: 'solid', label: 'Solid', shortcut: '' },
  { id: 'material', label: 'Material Preview', shortcut: '' },
  { id: 'rendered', label: 'Rendered', shortcut: '' },
]

export function HeaderBar() {
  const workspaceTab = useWorkspaceStore(s => s.workspaceTab)
  const setWorkspaceTab = useWorkspaceStore(s => s.setWorkspaceTab)
  const interactionMode = useWorkspaceStore(s => s.interactionMode)
  const setInteractionMode = useWorkspaceStore(s => s.setInteractionMode)
  const transformMode = useWorkspaceStore(s => s.transformMode)
  const setTransformMode = useWorkspaceStore(s => s.setTransformMode)
  const viewport = useWorkspaceStore(s => s.viewport)
  const setViewport = useWorkspaceStore(s => s.setViewport)
  const renderEngine = useWorkspaceStore(s => s.renderEngine)
  const setRenderEngine = useWorkspaceStore(s => s.setRenderEngine)
  const viewportQuality = useWorkspaceStore(s => s.viewportQuality)
  const setViewportQuality = useWorkspaceStore(s => s.setViewportQuality)
  const snap = useWorkspaceStore(s => s.snap)
  const toggleSnap = useWorkspaceStore(s => s.toggleSnap)
  const overlays = useWorkspaceStore(s => s.overlays)
  const toggleOverlay = useWorkspaceStore(s => s.toggleOverlay)
  const selectionMode = useWorkspaceStore(s => s.selectionMode)
  const setSelectionMode = useWorkspaceStore(s => s.setSelectionMode)
  const editOperation = useWorkspaceStore(s => s.editOperation)
  const setEditOperation = useWorkspaceStore(s => s.setEditOperation)
  
  const brush = useWorkspaceStore(s => s.brush)
  const setBrush = useWorkspaceStore(s => s.setBrush)

  const [showOverlayMenu, setShowOverlayMenu] = React.useState(false)

  return (
    <div className="blender-header">
      {/* Row 1: workspace tabs */}
      <div className="blender-header-tabs">
        <a href="/" className="blender-logo" title="Back to Dashboard">
          <span className="blender-logo-text">DesignOS</span>
        </a>
        <div className="blender-tabs-scroll">
          {WORKSPACE_TABS.map(tab => (
            <button
              key={tab.id}
              className={`blender-tab ${workspaceTab === tab.id ? 'active' : ''}`}
              onClick={() => setWorkspaceTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <div className="blender-header-right-section">
          <select
            className="blender-select"
            value={renderEngine}
            onChange={e => setRenderEngine(e.target.value as any)}
          >
            <option value="eevee">EEVEE</option>
            <option value="cycles">Cycles</option>
          </select>
          <select
            className="blender-select"
            value={viewportQuality}
            onChange={e => setViewportQuality(e.target.value as any)}
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="ultra">Ultra</option>
          </select>
          <button className="blender-render-btn" title="Render (F12)">
            <Camera className="w-3.5 h-3.5" />
            <span>Render</span>
          </button>
        </div>
      </div>

      {/* Row 2: viewport controls */}
      <div className="blender-header-controls">
        {/* Mode selector */}
        <select
          className="blender-select blender-mode-select"
          value={interactionMode}
          onChange={e => setInteractionMode(e.target.value as InteractionMode)}
        >
          {MODE_OPTIONS.map(m => (
            <option key={m.id} value={m.id}>{m.label}</option>
          ))}
        </select>

        {interactionMode === 'edit' && (
          <>
            <div className="blender-separator" />
            <div className="blender-btn-group">
              <button
                className={`blender-icon-btn ${selectionMode === 'vertex' ? 'active' : ''}`}
                onClick={() => setSelectionMode('vertex')}
                title="Vertex Select (1)"
              >
                <div style={{ width: 14, height: 14, border: '1.5px solid currentColor', borderRadius: '50%' }} />
              </button>
              <button
                className={`blender-icon-btn ${selectionMode === 'edge' ? 'active' : ''}`}
                onClick={() => setSelectionMode('edge')}
                title="Edge Select (2)"
              >
                <div style={{ width: 14, height: 14, borderLeft: '1.5px solid currentColor', marginLeft: 6 }} />
              </button>
              <button
                className={`blender-icon-btn ${selectionMode === 'face' ? 'active' : ''}`}
                onClick={() => setSelectionMode('face')}
                title="Face Select (3)"
              >
                <div style={{ width: 14, height: 14, background: 'currentColor', opacity: 0.5 }} />
              </button>
            </div>
            {editOperation !== 'none' && (
              <>
                <div className="blender-separator" />
                <div style={{ display: 'flex', alignItems: 'center', fontSize: 11, color: '#c9a96e', gap: 6, padding: '0 8px' }}>
                  <Zap className="w-3.5 h-3.5" />
                  <span style={{ textTransform: 'capitalize' }}>{editOperation} Active</span>
                </div>
              </>
            )}
          </>
        )}

        {(interactionMode === 'sculpt' || interactionMode === 'vertex-paint') && (
          <>
            <div className="blender-separator" />
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '0 4px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <span style={{ fontSize: 9, color: '#888' }}>Radius</span>
                <input 
                  type="range" min={1} max={200} step={1} 
                  value={brush.radius} 
                  onChange={e => setBrush({ radius: parseInt(e.target.value) })}
                  className="blender-slider" style={{ width: 60 }}
                />
                <span style={{ fontSize: 9, color: '#ccc', width: 24 }}>{brush.radius}px</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <span style={{ fontSize: 9, color: '#888' }}>Strength</span>
                <input 
                  type="range" min={0} max={1} step={0.01} 
                  value={brush.strength} 
                  onChange={e => setBrush({ strength: parseFloat(e.target.value) })}
                  className="blender-slider" style={{ width: 60 }}
                />
                <span style={{ fontSize: 9, color: '#ccc', width: 24 }}>{brush.strength.toFixed(2)}</span>
              </div>
              {interactionMode === 'vertex-paint' && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginLeft: 4 }}>
                  <span style={{ fontSize: 9, color: '#888' }}>Color</span>
                  <input 
                    type="color" 
                    value={brush.color} 
                    onChange={e => setBrush({ color: e.target.value })}
                    className="blender-color-input" style={{ width: 24, height: 16 }}
                  />
                </div>
              )}
            </div>
          </>
        )}

        <div className="blender-separator" />

        {/* Transform tools */}
        <div className="blender-btn-group">
          <button
            className={`blender-icon-btn ${transformMode === 'none' ? 'active' : ''}`}
            onClick={() => setTransformMode('none')}
            title="Select (W)"
          >
            <MousePointer2 className="w-3.5 h-3.5" />
          </button>
          <button
            className={`blender-icon-btn ${transformMode === 'translate' ? 'active' : ''}`}
            onClick={() => setTransformMode('translate')}
            title="Move (G)"
          >
            <Move className="w-3.5 h-3.5" />
          </button>
          <button
            className={`blender-icon-btn ${transformMode === 'rotate' ? 'active' : ''}`}
            onClick={() => setTransformMode('rotate')}
            title="Rotate (R)"
          >
            <RotateCw className="w-3.5 h-3.5" />
          </button>
          <button
            className={`blender-icon-btn ${transformMode === 'scale' ? 'active' : ''}`}
            onClick={() => setTransformMode('scale')}
            title="Scale (S)"
          >
            <Maximize className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="blender-separator" />

        {/* Viewport shading */}
        <div className="blender-btn-group">
          {SHADING_BUTTONS.map(s => (
            <button
              key={s.id}
              className={`blender-icon-btn shading-btn ${viewport.shadingMode === s.id ? 'active' : ''}`}
              onClick={() => setViewport({ shadingMode: s.id })}
              title={`${s.label}${s.shortcut ? ` (${s.shortcut})` : ''}`}
            >
              <ShadingIcon mode={s.id} />
            </button>
          ))}
        </div>

        <div className="blender-separator" />

        {/* Overlays */}
        <div className="blender-overlay-toggle">
          <button
            className={`blender-icon-btn ${Object.values(overlays).some(v => v) ? 'active' : ''}`}
            onClick={() => setShowOverlayMenu(!showOverlayMenu)}
            title="Overlays"
          >
            <Eye className="w-3.5 h-3.5" />
            <ChevronDown className="w-2.5 h-2.5" />
          </button>
          {showOverlayMenu && (
            <div className="blender-dropdown-menu" onMouseLeave={() => setShowOverlayMenu(false)}>
              {(Object.keys(overlays) as (keyof typeof overlays)[]).map(key => (
                <label key={key} className="blender-dropdown-item">
                  <input
                    type="checkbox"
                    checked={overlays[key]}
                    onChange={() => toggleOverlay(key)}
                  />
                  <span>{key.replace(/([A-Z])/g, ' $1').replace(/^./, s => s.toUpperCase())}</span>
                </label>
              ))}
            </div>
          )}
        </div>

        {/* Snap */}
        <button
          className={`blender-icon-btn ${snap.enabled ? 'active' : ''}`}
          onClick={toggleSnap}
          title="Snapping (Shift+Tab)"
        >
          <Magnet className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  )
}

function ShadingIcon({ mode }: { mode: ShadingMode }) {
  switch (mode) {
    case 'wireframe':
      return (
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.2">
          <circle cx="7" cy="7" r="5" strokeDasharray="2 1.5" />
        </svg>
      )
    case 'solid':
      return (
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.2">
          <circle cx="7" cy="7" r="5" fill="currentColor" fillOpacity="0.3" />
        </svg>
      )
    case 'material':
      return (
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.2">
          <circle cx="7" cy="7" r="5" fill="currentColor" fillOpacity="0.5" />
          <circle cx="5" cy="5.5" r="2" fill="white" fillOpacity="0.3" />
        </svg>
      )
    case 'rendered':
      return (
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.2">
          <circle cx="7" cy="7" r="5" fill="currentColor" fillOpacity="0.7" />
          <circle cx="5" cy="5" r="1.5" fill="white" fillOpacity="0.5" />
        </svg>
      )
  }
}
