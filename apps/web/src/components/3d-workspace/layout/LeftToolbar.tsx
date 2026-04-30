'use client'

import React from 'react'
import { useWorkspaceStore, createSceneObject, SceneObject } from '../store/workspace-store'
import {
  MousePointer2, Move, RotateCw, Maximize, Circle, Combine, Hexagon, Layers,
  Box, Camera, Lightbulb, Zap, MinusSquare, AlignCenter, Pointer, Edit3, 
  Waves, Paintbrush, Droplet, Fingerprint, Sun, Sparkles, Crosshair, Scissors,
  Check, Square
} from 'lucide-react'

const OBJECT_MODE_TOOLS = [
  { id: 'select', icon: <MousePointer2 className="w-4 h-4" />, action: 'none', title: 'Select Box (W)' },
  { id: 'move', icon: <Move className="w-4 h-4" />, action: 'translate', title: 'Move (G)' },
  { id: 'rotate', icon: <RotateCw className="w-4 h-4" />, action: 'rotate', title: 'Rotate (R)' },
  { id: 'scale', icon: <Maximize className="w-4 h-4" />, action: 'scale', title: 'Scale (S)' },
]

const EDIT_MODE_TOOLS = [
  { id: 'extrude', icon: <Hexagon className="w-4 h-4" />, action: 'extrude', title: 'Extrude Region (E)' },
  { id: 'loopcut', icon: <Scissors className="w-4 h-4" />, action: 'loopcut', title: 'Loop Cut (Ctrl+R)' },
  { id: 'bevel', icon: <Combine className="w-4 h-4" />, action: 'bevel', title: 'Bevel (Ctrl+B)' },
  { id: 'inset', icon: <MinusSquare className="w-4 h-4" />, action: 'inset', title: 'Inset Faces (I)' },
  { id: 'knife', icon: <Zap className="w-4 h-4" />, action: 'knife', title: 'Knife (K)' },
  { id: 'merge', icon: <AlignCenter className="w-4 h-4" />, action: 'merge', title: 'Merge (M)' },
  { id: 'subdivide', icon: <Layers className="w-4 h-4" />, action: 'subdivide', title: 'Subdivide' },
  { id: 'fill', icon: <Check className="w-4 h-4" />, action: 'fill', title: 'Fill (F)' },
]

const SCULPT_MODE_TOOLS = [
  { id: 'draw', icon: <Edit3 className="w-4 h-4" />, action: 'draw', title: 'Draw' },
  { id: 'smooth', icon: <Waves className="w-4 h-4" />, action: 'smooth', title: 'Smooth' },
  { id: 'inflate', icon: <Circle className="w-4 h-4" />, action: 'inflate', title: 'Inflate' },
  { id: 'flatten', icon: <MinusSquare className="w-4 h-4" />, action: 'flatten', title: 'Flatten' },
  { id: 'grab', icon: <Pointer className="w-4 h-4" />, action: 'grab', title: 'Grab' },
]

const PAINT_MODE_TOOLS = [
  { id: 'draw', icon: <Paintbrush className="w-4 h-4" />, action: 'draw', title: 'Draw' },
  { id: 'blur', icon: <Droplet className="w-4 h-4" />, action: 'blur', title: 'Blur' },
  { id: 'smear', icon: <Fingerprint className="w-4 h-4" />, action: 'smear', title: 'Smear' },
]

// All mesh primitives
const MESH_PRIMITIVES: { label: string; meshType: SceneObject['meshType']; heightOffset: number }[] = [
  { label: 'Plane', meshType: 'plane', heightOffset: 0 },
  { label: 'Cube', meshType: 'cube', heightOffset: 0.5 },
  { label: 'Circle', meshType: 'circle', heightOffset: 0 },
  { label: 'UV Sphere', meshType: 'uvsphere', heightOffset: 0.5 },
  { label: 'Ico Sphere', meshType: 'icosphere', heightOffset: 0.5 },
  { label: 'Cylinder', meshType: 'cylinder', heightOffset: 0.5 },
  { label: 'Cone', meshType: 'cone', heightOffset: 0.5 },
  { label: 'Torus', meshType: 'torus', heightOffset: 0.3 },
  { label: 'Grid', meshType: 'grid', heightOffset: 0 },
  { label: 'Monkey', meshType: 'monkey', heightOffset: 0.5 },
]

const LIGHT_TYPES: { label: string; lightType: SceneObject['lightType']; icon: typeof Sun }[] = [
  { label: 'Point Light', lightType: 'point', icon: Lightbulb },
  { label: 'Sun Light', lightType: 'sun', icon: Sun },
  { label: 'Spot Light', lightType: 'spot', icon: Sparkles },
  { label: 'Area Light', lightType: 'area', icon: Square },
]

const EMPTY_TYPES: { label: string; emptyType: SceneObject['emptyType'] }[] = [
  { label: 'Axes', emptyType: 'axes' },
  { label: 'Arrows', emptyType: 'arrows' },
  { label: 'Single Arrow', emptyType: 'single-arrow' },
  { label: 'Circle', emptyType: 'circle' },
  { label: 'Cube', emptyType: 'cube' },
  { label: 'Sphere', emptyType: 'sphere' },
]

type AddMenuCategory = 'mesh' | 'light' | 'camera' | 'empty' | null

export function LeftToolbar() {
  const transformMode = useWorkspaceStore(s => s.transformMode)
  const setTransformMode = useWorkspaceStore(s => s.setTransformMode)
  const interactionMode = useWorkspaceStore(s => s.interactionMode)
  const addObject = useWorkspaceStore(s => s.addObject)
  const editOperation = useWorkspaceStore(s => s.editOperation)
  const setEditOperation = useWorkspaceStore(s => s.setEditOperation)
  const brush = useWorkspaceStore(s => s.brush)
  const setBrush = useWorkspaceStore(s => s.setBrush)
  const [showAddMenu, setShowAddMenu] = React.useState(false)
  const [addCategory, setAddCategory] = React.useState<AddMenuCategory>(null)

  let tools = OBJECT_MODE_TOOLS
  if (interactionMode === 'edit') tools = EDIT_MODE_TOOLS
  if (interactionMode === 'sculpt') tools = SCULPT_MODE_TOOLS
  if (interactionMode === 'vertex-paint') tools = PAINT_MODE_TOOLS

  const handleAddMesh = (meshType: SceneObject['meshType'], heightOffset: number) => {
    const names: Record<string, string> = {
      cube: 'Cube', sphere: 'Sphere', cylinder: 'Cylinder', cone: 'Cone',
      torus: 'Torus', plane: 'Plane', icosphere: 'Ico Sphere', circle: 'Circle',
      uvsphere: 'UV Sphere', grid: 'Grid', monkey: 'Monkey',
    }
    addObject(createSceneObject({
      name: names[meshType || 'cube'] || 'Mesh',
      type: 'mesh',
      meshType,
      position: [0, heightOffset, 0],
    }))
    setShowAddMenu(false)
    setAddCategory(null)
  }

  const handleAddLight = (lightType: SceneObject['lightType']) => {
    const names: Record<string, string> = {
      point: 'Point Light', sun: 'Sun Light', spot: 'Spot Light', area: 'Area Light',
    }
    addObject(createSceneObject({
      name: names[lightType || 'point'] || 'Light',
      type: 'light',
      lightType,
      position: [0, 3, 0],
      color: '#ffffff',
      castShadow: true,
    }))
    setShowAddMenu(false)
    setAddCategory(null)
  }

  const handleAddCamera = () => {
    addObject(createSceneObject({
      name: 'Camera',
      type: 'camera',
      position: [7, 5, 7],
      rotation: [-0.6, 0.8, 0],
    }))
    setShowAddMenu(false)
    setAddCategory(null)
  }

  const handleAddEmpty = (emptyType: SceneObject['emptyType']) => {
    addObject(createSceneObject({
      name: `Empty (${emptyType})`,
      type: 'empty',
      emptyType,
      position: [0, 0, 0],
    }))
    setShowAddMenu(false)
    setAddCategory(null)
  }

  const handleToolClick = (action: string) => {
    if (interactionMode === 'edit') {
      if (['extrude','loopcut','bevel','inset','knife','merge','subdivide','fill'].includes(action)) {
        setEditOperation(action as any)
        return
      }
    } else if (interactionMode === 'sculpt' || interactionMode === 'vertex-paint') {
      setBrush({ tool: action as any })
      return
    }
    setTransformMode(action as any)
  }

  return (
    <div className="blender-left-toolbar">
      {tools.map(tool => {
        let isActive = false
        if (interactionMode === 'edit') isActive = editOperation === tool.action
        else if (interactionMode === 'sculpt' || interactionMode === 'vertex-paint') isActive = brush.tool === tool.action
        else isActive = transformMode === tool.action && tool.action !== 'none'
        
        if (tool.action === 'none' && transformMode === 'none') isActive = true

        return (
          <button
            key={tool.id}
            className={`blender-toolbar-btn ${isActive ? 'active' : ''}`}
            onClick={() => handleToolClick(tool.action)}
            title={tool.title}
          >
            {tool.icon}
          </button>
        )
      })}

      {interactionMode === 'object' && (
        <>
          <div className="blender-toolbar-divider" />
          <div className="blender-toolbar-add-wrapper">
            <button
              className={`blender-toolbar-btn add-btn ${showAddMenu ? 'active' : ''}`}
              onClick={() => setShowAddMenu(!showAddMenu)}
              title="Add (Shift+A)"
            >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
              <line x1="8" y1="3" x2="8" y2="13" />
              <line x1="3" y1="8" x2="13" y2="8" />
            </svg>
          </button>
          {showAddMenu && (
            <div className="blender-add-menu" onMouseLeave={() => { setShowAddMenu(false); setAddCategory(null) }}>
              {addCategory === null && (
                <>
                  <div className="blender-add-menu-title">Add</div>
                  <button className="blender-add-menu-item blender-add-menu-category" onClick={() => setAddCategory('mesh')}>
                    <Box className="w-3.5 h-3.5" /><span>Mesh</span><span className="blender-add-menu-arrow">▸</span>
                  </button>
                  <button className="blender-add-menu-item blender-add-menu-category" onClick={() => setAddCategory('light')}>
                    <Lightbulb className="w-3.5 h-3.5" /><span>Light</span><span className="blender-add-menu-arrow">▸</span>
                  </button>
                  <button className="blender-add-menu-item" onClick={handleAddCamera}>
                    <Camera className="w-3.5 h-3.5" /><span>Camera</span>
                  </button>
                  <button className="blender-add-menu-item blender-add-menu-category" onClick={() => setAddCategory('empty')}>
                    <Crosshair className="w-3.5 h-3.5" /><span>Empty</span><span className="blender-add-menu-arrow">▸</span>
                  </button>
                </>
              )}
              {addCategory === 'mesh' && (
                <>
                  <button className="blender-add-menu-back" onClick={() => setAddCategory(null)}>◂ Back</button>
                  <div className="blender-add-menu-title">Mesh</div>
                  {MESH_PRIMITIVES.map(p => (
                    <button key={p.meshType} className="blender-add-menu-item" onClick={() => handleAddMesh(p.meshType, p.heightOffset)}>
                      <Box className="w-3.5 h-3.5" /><span>{p.label}</span>
                    </button>
                  ))}
                </>
              )}
              {addCategory === 'light' && (
                <>
                  <button className="blender-add-menu-back" onClick={() => setAddCategory(null)}>◂ Back</button>
                  <div className="blender-add-menu-title">Light</div>
                  {LIGHT_TYPES.map(l => (
                    <button key={l.lightType} className="blender-add-menu-item" onClick={() => handleAddLight(l.lightType)}>
                      <l.icon className="w-3.5 h-3.5" /><span>{l.label}</span>
                    </button>
                  ))}
                </>
              )}
              {addCategory === 'empty' && (
                <>
                  <button className="blender-add-menu-back" onClick={() => setAddCategory(null)}>◂ Back</button>
                  <div className="blender-add-menu-title">Empty</div>
                  {EMPTY_TYPES.map(e => (
                    <button key={e.emptyType} className="blender-add-menu-item" onClick={() => handleAddEmpty(e.emptyType)}>
                      <Crosshair className="w-3.5 h-3.5" /><span>{e.label}</span>
                    </button>
                  ))}
                </>
              )}
            </div>
          )}
        </div>
        </>
      )}
    </div>
  )
}
