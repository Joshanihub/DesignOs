'use client'

import { create } from 'zustand'
import * as THREE from 'three'

// ─── Types ───────────────────────────────────────────────────────────────

export type InteractionMode = 'object' | 'edit' | 'sculpt' | 'vertex-paint' | 'weight-paint' | 'texture-paint'
export type TransformMode = 'translate' | 'rotate' | 'scale' | 'none'
export type ShadingMode = 'wireframe' | 'solid' | 'material' | 'rendered'
export type WorkspaceTab = 'layout' | 'modeling' | 'sculpting' | 'uv-editing' | 'texture-paint' | 'shading' | 'animation' | 'rendering' | 'compositing' | 'geometry-nodes'
export type SelectionMode = 'vertex' | 'edge' | 'face'
export type SnapTarget = 'increment' | 'vertex' | 'edge' | 'face' | 'volume'
export type PivotPoint = 'median' | 'cursor' | 'individual' | 'active' | 'bounding-box'
export type CameraView = 'perspective' | 'front' | 'back' | 'right' | 'left' | 'top' | 'bottom' | 'camera'

export interface SceneObject {
  id: string
  name: string
  type: 'mesh' | 'light' | 'camera' | 'empty' | 'armature' | 'curve' | 'text'
  meshType?: 'cube' | 'sphere' | 'cylinder' | 'cone' | 'torus' | 'plane' | 'circle' | 'icosphere' | 'uvsphere' | 'grid' | 'monkey' | 'custom'
  lightType?: 'point' | 'sun' | 'spot' | 'area'
  emptyType?: 'axes' | 'arrows' | 'single-arrow' | 'circle' | 'cube' | 'sphere'
  position: [number, number, number]
  rotation: [number, number, number]
  scale: [number, number, number]
  color: string
  visible: boolean
  renderVisible: boolean
  locked: boolean
  selected: boolean
  parentId: string | null
  collectionId: string
  material: MaterialSlot
  wireframe: boolean
  castShadow: boolean
  receiveShadow: boolean
  opacity: number
  shadeSmooth: boolean
  lightPower: number
  lightColor: string
  spotAngle: number
  spotBlend: number
  cameraFov: number
  modifiers: ModifierData[]
  constraints: ConstraintData[]
  customData?: {
    positions?: Float32Array
    colors?: Float32Array
  }
  animationTracks: AnimationTrack[]
  physics?: PhysicsSettings
}

export interface Keyframe {
  frame: number
  value: any
  easing: 'linear' | 'ease' | 'constant'
}

export interface AnimationTrack {
  property: string
  keyframes: Keyframe[]
}

export interface PhysicsSettings {
  enabled: boolean
  type: 'dynamic' | 'fixed' | 'kinematic'
  mass: number
  friction: number
  restitution: number
}

export interface BrushSettings {
  tool: 'draw' | 'smooth' | 'inflate' | 'flatten' | 'grab' | 'blur' | 'smear' | 'mask'
  radius: number
  strength: number
  falloff: 'smooth' | 'sharp' | 'constant'
  color: string
}

export type ModifierType = 'array' | 'boolean' | 'mirror' | 'solidify' | 'subdivision'

export interface ModifierData {
  id: string
  type: ModifierType
  name: string
  enabled: boolean
  // Array
  count?: number
  relativeOffset?: [number, number, number]
  constantOffset?: [number, number, number]
  // Boolean
  operation?: 'union' | 'difference' | 'intersect'
  targetId?: string | null
  // Mirror
  axis?: 'x' | 'y' | 'z'
  // Solidify
  thickness?: number
  // Subdivision
  levels?: number
}

export type ConstraintType = 'copy-location' | 'copy-rotation' | 'track-to' | 'limit-location'

export interface ConstraintData {
  id: string
  type: ConstraintType
  name: string
  enabled: boolean
  influence: number
  targetId?: string | null
  // Copy
  useX?: boolean
  useY?: boolean
  useZ?: boolean
  // Limit
  minX?: number; maxX?: number; useMinX?: boolean; useMaxX?: boolean
  minY?: number; maxY?: number; useMinY?: boolean; useMaxY?: boolean
  minZ?: number; maxZ?: number; useMinZ?: boolean; useMaxZ?: boolean
}

export interface MaterialSlot {
  type: 'principled' | 'basic' | 'standard' | 'physical' | 'toon'
  color: string
  metalness: number
  roughness: number
  emissive: string
  emissiveIntensity: number
  opacity: number
  transparent: boolean
  ior: number
  transmission: number
  clearcoat: number
  clearcoatRoughness: number
}

export interface Collection {
  id: string
  name: string
  visible: boolean
  locked: boolean
  parentId: string | null
  color: string
}

export interface OverlayState {
  grid: boolean
  axes: boolean
  stats: boolean
  faceOrientation: boolean
  relationshipLines: boolean
  outlineSelected: boolean
  motionPaths: boolean
  origins: boolean
  wireframe: boolean
  normals: boolean
  textInfo: boolean
}

export interface SnapSettings {
  enabled: boolean
  target: SnapTarget
  affectLocation: boolean
  affectRotation: boolean
  affectScale: boolean
  increment: number
  rotationIncrement: number
}

export interface ViewportSettings {
  shadingMode: ShadingMode
  matcap: string
  environmentPreset: string
  showXray: boolean
  exposure: number
  bloomEnabled: boolean
  bloomIntensity: number
}

export interface UndoEntry {
  objects: SceneObject[]
  selectedIds: string[]
  timestamp: number
}

interface WorkspaceState {
  // ─── Workspace ─────────────────
  workspaceTab: WorkspaceTab
  setWorkspaceTab: (tab: WorkspaceTab) => void

  // ─── Interaction ───────────────
  interactionMode: InteractionMode
  setInteractionMode: (mode: InteractionMode) => void
  transformMode: TransformMode
  setTransformMode: (mode: TransformMode) => void
  selectionMode: SelectionMode
  setSelectionMode: (mode: SelectionMode) => void
  pivotPoint: PivotPoint
  setPivotPoint: (pivot: PivotPoint) => void

  // ─── Scene Objects ─────────────
  objects: SceneObject[]
  collections: Collection[]
  addObject: (obj: SceneObject) => void
  removeObject: (id: string) => void
  updateObject: (id: string, updates: Partial<SceneObject>) => void
  duplicateObject: (id: string) => void
  joinObjects: () => void
  applyTransforms: (type: 'location' | 'rotation' | 'scale' | 'all') => void
  setParent: (childId: string, parentId: string | null) => void

  // ─── Modifiers & Constraints ───
  addModifier: (objectId: string, type: ModifierType) => void
  removeModifier: (objectId: string, modifierId: string) => void
  updateModifier: (objectId: string, modifierId: string, updates: Partial<ModifierData>) => void
  addConstraint: (objectId: string, type: ConstraintType) => void
  removeConstraint: (objectId: string, constraintId: string) => void
  updateConstraint: (objectId: string, constraintId: string, updates: Partial<ConstraintData>) => void

  // ─── Selection ─────────────────
  selectedIds: string[]
  activeObjectId: string | null
  selectObject: (id: string, additive?: boolean) => void
  deselectAll: () => void
  selectAll: () => void
  setActiveObject: (id: string | null) => void

  // ─── Camera ────────────────────
  cameraView: CameraView
  isOrthographic: boolean
  cameraFov: number
  setCameraView: (view: CameraView) => void
  toggleOrthographic: () => void
  setCameraFov: (fov: number) => void

  // ─── Viewport ──────────────────
  viewport: ViewportSettings
  setViewport: (updates: Partial<ViewportSettings>) => void

  // ─── Overlays ──────────────────
  overlays: OverlayState
  toggleOverlay: (key: keyof OverlayState) => void

  // ─── Snap ──────────────────────
  snap: SnapSettings
  setSnap: (updates: Partial<SnapSettings>) => void
  toggleSnap: () => void

  // ─── Proportional Editing ──────
  proportionalEditing: boolean
  proportionalSize: number
  proportionalFalloff: 'smooth' | 'sphere' | 'root' | 'sharp' | 'linear' | 'constant' | 'random'
  toggleProportionalEditing: () => void
  setProportionalSize: (size: number) => void

  // ─── UI Panels ─────────────────
  leftSidebarOpen: boolean
  rightSidebarOpen: boolean
  timelineOpen: boolean
  leftToolbarOpen: boolean
  toggleLeftSidebar: () => void
  toggleRightSidebar: () => void
  toggleTimeline: () => void

  // ─── Undo/Redo ─────────────────
  undoStack: UndoEntry[]
  redoStack: UndoEntry[]
  pushUndo: () => void
  undo: () => void
  redo: () => void

  // ─── Gizmo ─────────────────────
  showNavigateGizmo: boolean
  showTransformGizmo: boolean
  toggleNavigateGizmo: () => void

  // ─── Render ────────────────────
  renderEngine: 'eevee' | 'cycles'
  setRenderEngine: (engine: 'eevee' | 'cycles') => void
  viewportQuality: 'low' | 'medium' | 'high' | 'ultra'
  setViewportQuality: (q: 'low' | 'medium' | 'high' | 'ultra') => void

  // ─── Brushes ───────────────────
  brush: BrushSettings
  setBrush: (updates: Partial<BrushSettings>) => void

  // ─── Timeline / Animation ──────
  isPlaying: boolean
  currentFrame: number
  startFrame: number
  endFrame: number
  fps: number
  setTimelineState: (updates: Partial<{ isPlaying: boolean, currentFrame: number, startFrame: number, endFrame: number, fps: number }>) => void
  addKeyframe: (objectId: string, property: string, value: any, easing?: 'linear' | 'ease' | 'constant') => void
  removeKeyframe: (objectId: string, property: string, frame?: number) => void

  // ─── Physics ───────────────────
  physicsPlaying: boolean
  togglePhysicsPlayback: () => void
  updatePhysics: (objectId: string, updates: Partial<PhysicsSettings>) => void

  // ─── Transform State ───────────
  isTransforming: boolean
  transformAxis: 'x' | 'y' | 'z' | 'xy' | 'xz' | 'yz' | 'free' | null
  setIsTransforming: (v: boolean) => void
  setTransformAxis: (axis: 'x' | 'y' | 'z' | 'xy' | 'xz' | 'yz' | 'free' | null) => void

  // ─── Stats ─────────────────────
  stats: { verts: number; edges: number; faces: number; tris: number; objects: number; fps: number }
  setStats: (s: Partial<WorkspaceState['stats']>) => void

  // ─── Context Menu ──────────────
  contextMenu: { x: number; y: number; visible: boolean }
  showContextMenu: (x: number, y: number) => void
  hideContextMenu: () => void

  // ─── Edit Mode State ───────────
  editModeObjectId: string | null
  editOperation: 'none' | 'extrude' | 'loopcut' | 'bevel' | 'inset' | 'knife' | 'merge' | 'subdivide' | 'fill'
  setEditOperation: (op: WorkspaceState['editOperation']) => void
  editSubdivisions: number
  setEditSubdivisions: (n: number) => void
}

const defaultMaterial: MaterialSlot = {
  type: 'standard',
  color: '#c9a96e',
  metalness: 0.1,
  roughness: 0.5,
  emissive: '#000000',
  emissiveIntensity: 0,
  opacity: 1,
  transparent: false,
  ior: 1.45,
  transmission: 0,
  clearcoat: 0,
  clearcoatRoughness: 0,
}

export const createSceneObject = (overrides: Partial<SceneObject> = {}): SceneObject => ({
  id: `obj-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
  name: 'Object',
  type: 'mesh',
  meshType: 'cube',
  position: [0, 0.5, 0],
  rotation: [0, 0, 0],
  scale: [1, 1, 1],
  color: '#c9a96e',
  visible: true,
  renderVisible: true,
  locked: false,
  selected: false,
  parentId: null,
  collectionId: 'default',
  material: { ...defaultMaterial },
  wireframe: false,
  castShadow: true,
  receiveShadow: true,
  opacity: 1,
  shadeSmooth: false,
  lightPower: 10,
  lightColor: '#ffffff',
  spotAngle: 45,
  spotBlend: 0.15,
  cameraFov: 50,
  modifiers: [],
  constraints: [],
  animationTracks: [],
  customData: {},
  ...overrides,
})

export const createDefaultCube = (): SceneObject => createSceneObject({ name: 'Cube', meshType: 'cube' })

export const useWorkspaceStore = create<WorkspaceState>((set, get) => ({
  // ─── Workspace ─────────────────
  workspaceTab: 'layout',
  setWorkspaceTab: (tab) => set({ workspaceTab: tab }),

  // ─── Interaction ───────────────
  interactionMode: 'object',
  setInteractionMode: (mode) => set({ interactionMode: mode }),
  transformMode: 'none',
  setTransformMode: (mode) => set({ transformMode: mode }),
  selectionMode: 'vertex',
  setSelectionMode: (mode) => set({ selectionMode: mode }),
  pivotPoint: 'median',
  setPivotPoint: (pivot) => set({ pivotPoint: pivot }),

  // ─── Scene Objects ─────────────
  objects: [createDefaultCube()],
  collections: [{ id: 'default', name: 'Scene Collection', visible: true, locked: false, parentId: null, color: '#c9a96e' }],

  addObject: (obj) => {
    const state = get()
    state.pushUndo()
    // Deselect all, select new object
    const deselected = state.objects.map(o => ({ ...o, selected: false }))
    set({
      objects: [...deselected, { ...obj, selected: true }],
      selectedIds: [obj.id],
      activeObjectId: obj.id,
    })
  },

  removeObject: (id) => {
    const state = get()
    state.pushUndo()
    set({
      objects: state.objects.filter(o => o.id !== id),
      selectedIds: state.selectedIds.filter(sid => sid !== id),
      activeObjectId: state.activeObjectId === id ? null : state.activeObjectId,
    })
  },

  updateObject: (id, updates) => {
    set({ objects: get().objects.map(o => o.id === id ? { ...o, ...updates } : o) })
  },

  duplicateObject: (id) => {
    const state = get()
    const source = state.objects.find(o => o.id === id)
    if (!source) return
    state.pushUndo()
    const dup: SceneObject = {
      ...source,
      id: `obj-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: `${source.name}.001`,
      position: [source.position[0] + 1, source.position[1], source.position[2]],
      selected: true,
    }
    set({
      objects: [...state.objects.map(o => ({ ...o, selected: false })), dup],
      selectedIds: [dup.id],
      activeObjectId: dup.id,
    })
  },

  joinObjects: () => {
    const state = get()
    if (state.selectedIds.length < 2) return
    state.pushUndo()
    // Keep the active object, remove others from selection
    const activeId = state.activeObjectId || state.selectedIds[0]
    const active = state.objects.find(o => o.id === activeId)
    if (!active) return
    const joined = { ...active, name: `${active.name} (Joined)` }
    const remaining = state.objects.filter(o => !state.selectedIds.includes(o.id) || o.id === activeId)
    set({
      objects: remaining.map(o => o.id === activeId ? joined : o),
      selectedIds: [activeId],
    })
  },

  applyTransforms: (type) => {
    const state = get()
    state.pushUndo()
    const updates: Partial<SceneObject> = {}
    if (type === 'location' || type === 'all') updates.position = [0, 0, 0]
    if (type === 'rotation' || type === 'all') updates.rotation = [0, 0, 0]
    if (type === 'scale' || type === 'all') updates.scale = [1, 1, 1]
    set({
      objects: state.objects.map(o =>
        state.selectedIds.includes(o.id) ? { ...o, ...updates } : o
      ),
    })
  },

  setParent: (childId, parentId) => {
    const state = get()
    state.pushUndo()
    set({
      objects: state.objects.map(o => o.id === childId ? { ...o, parentId } : o),
    })
  },

  // ─── Modifiers & Constraints ───
  addModifier: (objectId, type) => {
    const state = get()
    state.pushUndo()
    const id = `mod-${Date.now()}`
    let newMod: ModifierData = { id, type, name: type.charAt(0).toUpperCase() + type.slice(1), enabled: true }
    if (type === 'array') newMod = { ...newMod, count: 2, relativeOffset: [1, 0, 0] }
    if (type === 'boolean') newMod = { ...newMod, operation: 'difference', targetId: null }
    if (type === 'mirror') newMod = { ...newMod, axis: 'x' }
    if (type === 'solidify') newMod = { ...newMod, thickness: 0.1 }
    if (type === 'subdivision') newMod = { ...newMod, levels: 1 }

    set({
      objects: state.objects.map(o => o.id === objectId ? { ...o, modifiers: [...(o.modifiers || []), newMod] } : o)
    })
  },

  removeModifier: (objectId, modifierId) => {
    const state = get()
    state.pushUndo()
    set({
      objects: state.objects.map(o => o.id === objectId ? { ...o, modifiers: o.modifiers.filter(m => m.id !== modifierId) } : o)
    })
  },

  updateModifier: (objectId, modifierId, updates) => {
    set({
      objects: get().objects.map(o => o.id === objectId ? {
        ...o, modifiers: o.modifiers.map(m => m.id === modifierId ? { ...m, ...updates } : m)
      } : o)
    })
  },

  addConstraint: (objectId, type) => {
    const state = get()
    state.pushUndo()
    const id = `cons-${Date.now()}`
    let newCons: ConstraintData = { id, type, name: type.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' '), enabled: true, influence: 1, targetId: null }
    if (type === 'copy-location' || type === 'copy-rotation') newCons = { ...newCons, useX: true, useY: true, useZ: true }
    
    set({
      objects: state.objects.map(o => o.id === objectId ? { ...o, constraints: [...(o.constraints || []), newCons] } : o)
    })
  },

  removeConstraint: (objectId, constraintId) => {
    const state = get()
    state.pushUndo()
    set({
      objects: state.objects.map(o => o.id === objectId ? { ...o, constraints: o.constraints.filter(c => c.id !== constraintId) } : o)
    })
  },

  updateConstraint: (objectId, constraintId, updates) => {
    set({
      objects: get().objects.map(o => o.id === objectId ? {
        ...o, constraints: o.constraints.map(c => c.id === constraintId ? { ...c, ...updates } : c)
      } : o)
    })
  },

  // ─── Selection ─────────────────
  selectedIds: [],
  activeObjectId: null,

  selectObject: (id, additive = false) => {
    const state = get()
    let newIds: string[]
    if (additive) {
      newIds = state.selectedIds.includes(id)
        ? state.selectedIds.filter(sid => sid !== id)
        : [...state.selectedIds, id]
    } else {
      newIds = [id]
    }
    set({
      selectedIds: newIds,
      activeObjectId: newIds.length > 0 ? id : null,
      objects: state.objects.map(o => ({ ...o, selected: newIds.includes(o.id) })),
    })
  },

  deselectAll: () => set({
    selectedIds: [],
    activeObjectId: null,
    objects: get().objects.map(o => ({ ...o, selected: false })),
  }),

  selectAll: () => {
    const allIds = get().objects.map(o => o.id)
    set({
      selectedIds: allIds,
      activeObjectId: allIds[allIds.length - 1] || null,
      objects: get().objects.map(o => ({ ...o, selected: true })),
    })
  },

  setActiveObject: (id) => set({ activeObjectId: id }),

  // ─── Camera ────────────────────
  cameraView: 'perspective',
  isOrthographic: false,
  cameraFov: 50,
  setCameraView: (view) => set({ cameraView: view, isOrthographic: view !== 'perspective' && view !== 'camera' }),
  toggleOrthographic: () => set(s => ({ isOrthographic: !s.isOrthographic })),
  setCameraFov: (fov) => set({ cameraFov: fov }),

  // ─── Viewport ──────────────────
  viewport: {
    shadingMode: 'solid',
    matcap: 'clay',
    environmentPreset: 'studio',
    showXray: false,
    exposure: 1.0,
    bloomEnabled: true,
    bloomIntensity: 1.0,
  },
  setViewport: (updates) => set(s => ({ viewport: { ...s.viewport, ...updates } })),

  // ─── Overlays ──────────────────
  overlays: {
    grid: true,
    axes: true,
    stats: false,
    faceOrientation: false,
    relationshipLines: false,
    outlineSelected: true,
    motionPaths: false,
    origins: false,
    wireframe: false,
    normals: false,
    textInfo: false,
  },
  toggleOverlay: (key) => set(s => ({ overlays: { ...s.overlays, [key]: !s.overlays[key] } })),

  // ─── Snap ──────────────────────
  snap: {
    enabled: false,
    target: 'increment',
    affectLocation: true,
    affectRotation: true,
    affectScale: true,
    increment: 1,
    rotationIncrement: 15,
  },
  setSnap: (updates) => set(s => ({ snap: { ...s.snap, ...updates } })),
  toggleSnap: () => set(s => ({ snap: { ...s.snap, enabled: !s.snap.enabled } })),

  // ─── Proportional Editing ──────
  proportionalEditing: false,
  proportionalSize: 1,
  proportionalFalloff: 'smooth',
  toggleProportionalEditing: () => set(s => ({ proportionalEditing: !s.proportionalEditing })),
  setProportionalSize: (size) => set({ proportionalSize: size }),

  // ─── UI Panels ─────────────────
  leftSidebarOpen: true,
  rightSidebarOpen: true,
  timelineOpen: false,
  leftToolbarOpen: true,
  toggleLeftSidebar: () => set(s => ({ leftSidebarOpen: !s.leftSidebarOpen })),
  toggleRightSidebar: () => set(s => ({ rightSidebarOpen: !s.rightSidebarOpen })),
  toggleTimeline: () => set(s => ({ timelineOpen: !s.timelineOpen })),

  // ─── Undo/Redo ─────────────────
  undoStack: [],
  redoStack: [],
  pushUndo: () => {
    const s = get()
    const entry: UndoEntry = {
      objects: JSON.parse(JSON.stringify(s.objects)),
      selectedIds: [...s.selectedIds],
      timestamp: Date.now(),
    }
    set({ undoStack: [...s.undoStack.slice(-63), entry], redoStack: [] })
  },
  undo: () => {
    const s = get()
    if (s.undoStack.length === 0) return
    const entry = s.undoStack[s.undoStack.length - 1]
    const redoEntry: UndoEntry = {
      objects: JSON.parse(JSON.stringify(s.objects)),
      selectedIds: [...s.selectedIds],
      timestamp: Date.now(),
    }
    set({
      objects: entry.objects,
      selectedIds: entry.selectedIds,
      activeObjectId: entry.selectedIds[entry.selectedIds.length - 1] || null,
      undoStack: s.undoStack.slice(0, -1),
      redoStack: [...s.redoStack, redoEntry],
    })
  },
  redo: () => {
    const s = get()
    if (s.redoStack.length === 0) return
    const entry = s.redoStack[s.redoStack.length - 1]
    const undoEntry: UndoEntry = {
      objects: JSON.parse(JSON.stringify(s.objects)),
      selectedIds: [...s.selectedIds],
      timestamp: Date.now(),
    }
    set({
      objects: entry.objects,
      selectedIds: entry.selectedIds,
      activeObjectId: entry.selectedIds[entry.selectedIds.length - 1] || null,
      redoStack: s.redoStack.slice(0, -1),
      undoStack: [...s.undoStack, undoEntry],
    })
  },

  // ─── Gizmo ─────────────────────
  showNavigateGizmo: true,
  showTransformGizmo: true,
  toggleNavigateGizmo: () => set(s => ({ showNavigateGizmo: !s.showNavigateGizmo })),

  // ─── Render ────────────────────
  renderEngine: 'eevee',
  setRenderEngine: (engine) => set({ renderEngine: engine }),
  viewportQuality: 'high',
  setViewportQuality: q => set({ viewportQuality: q }),

  // ─── Brushes ───────────────────
  brush: { tool: 'draw', radius: 50, strength: 0.5, falloff: 'smooth', color: '#ffffff' },
  setBrush: updates => set(s => ({ brush: { ...s.brush, ...updates } })),

  // ─── Timeline / Animation ──────
  isPlaying: false,
  currentFrame: 1,
  startFrame: 1,
  endFrame: 250,
  fps: 24,
  setTimelineState: updates => set(updates),
  addKeyframe: (objectId, property, value, easing = 'linear') => set(state => {
    const objIndex = state.objects.findIndex(o => o.id === objectId)
    if (objIndex === -1) return state
    
    const obj = state.objects[objIndex]
    const tracks = [...(obj.animationTracks || [])]
    const trackIndex = tracks.findIndex(t => t.property === property)
    
    const newKf: Keyframe = { frame: state.currentFrame, value, easing }
    
    if (trackIndex === -1) {
      tracks.push({ property, keyframes: [newKf] })
    } else {
      const track = { ...tracks[trackIndex] }
      const keyframes = [...track.keyframes]
      const existingIdx = keyframes.findIndex(k => k.frame === state.currentFrame)
      if (existingIdx > -1) keyframes[existingIdx] = newKf
      else keyframes.push(newKf)
      
      keyframes.sort((a, b) => a.frame - b.frame)
      track.keyframes = keyframes
      tracks[trackIndex] = track
    }
    
    const newObjs = [...state.objects]
    newObjs[objIndex] = { ...obj, animationTracks: tracks }
    return { objects: newObjs }
  }),
  removeKeyframe: (objectId, property, frame) => set(state => {
    const objIndex = state.objects.findIndex(o => o.id === objectId)
    if (objIndex === -1) return state
    
    const obj = state.objects[objIndex]
    const targetFrame = frame ?? state.currentFrame
    const tracks = obj.animationTracks.map(t => {
      if (t.property === property) {
        return { ...t, keyframes: t.keyframes.filter(k => k.frame !== targetFrame) }
      }
      return t
    }).filter(t => t.keyframes.length > 0)
    
    const newObjs = [...state.objects]
    newObjs[objIndex] = { ...obj, animationTracks: tracks }
    return { objects: newObjs }
  }),

  physicsPlaying: false,
  togglePhysicsPlayback: () => set(state => ({ physicsPlaying: !state.physicsPlaying })),
  updatePhysics: (objectId, updates) => set(state => {
    const objIndex = state.objects.findIndex(o => o.id === objectId)
    if (objIndex === -1) return state
    const obj = state.objects[objIndex]
    const newPhysics = { ...(obj.physics || { enabled: false, type: 'dynamic', mass: 1, friction: 0.5, restitution: 0.5 }), ...updates }
    const newObjs = [...state.objects]
    newObjs[objIndex] = { ...obj, physics: newPhysics }
    return { objects: newObjs }
  }),

  // ─── Transform State ───────────
  isTransforming: false,
  transformAxis: null,
  setIsTransforming: (v) => set({ isTransforming: v }),
  setTransformAxis: (axis) => set({ transformAxis: axis }),

  // ─── Stats ─────────────────────
  stats: { verts: 0, edges: 0, faces: 0, tris: 0, objects: 0, fps: 60 },
  setStats: (s) => set(prev => ({ stats: { ...prev.stats, ...s } })),

  // ─── Context Menu ──────────────
  contextMenu: { x: 0, y: 0, visible: false },
  showContextMenu: (x, y) => set({ contextMenu: { x, y, visible: true } }),
  hideContextMenu: () => set({ contextMenu: { x: 0, y: 0, visible: false } }),

  // ─── Edit Mode State ───────────
  editModeObjectId: null,
  editOperation: 'none',
  setEditOperation: (op) => set({ editOperation: op }),
  editSubdivisions: 1,
  setEditSubdivisions: (n) => set({ editSubdivisions: n }),
}))
