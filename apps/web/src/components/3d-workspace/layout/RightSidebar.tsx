'use client'

import React, { useState } from 'react'
import { useWorkspaceStore, ModifierType, ConstraintType, ModifierData, ConstraintData, SceneObject } from '../store/workspace-store'
import { Settings, Box, Palette, Wrench, Link as LinkIcon, Plus, Trash2, Eye, EyeOff, ChevronDown, ChevronRight, Layers } from 'lucide-react'

type RightTab = 'item' | 'modifiers' | 'constraints' | 'material' | 'physics' | 'scene'

function KeyframeToggle({ obj, property, value }: { obj: SceneObject, property: string, value: any }) {
  const currentFrame = useWorkspaceStore(s => s.currentFrame)
  const addKeyframe = useWorkspaceStore(s => s.addKeyframe)
  const removeKeyframe = useWorkspaceStore(s => s.removeKeyframe)

  const track = obj.animationTracks?.find(t => t.property === property)
  const hasKeyframe = track?.keyframes.some(k => k.frame === currentFrame)

  const toggle = () => {
    if (hasKeyframe) removeKeyframe(obj.id, property, currentFrame)
    else addKeyframe(obj.id, property, value)
  }

  return (
    <button className={`blender-keyframe-toggle ${hasKeyframe ? 'active' : ''}`} onClick={toggle} title={hasKeyframe ? 'Remove Keyframe' : 'Add Keyframe'}>
      <div className="blender-diamond" />
    </button>
  )
}

export function RightSidebar() {
  const [activeTab, setActiveTab] = React.useState<RightTab>('item')
  const activeObjectId = useWorkspaceStore(s => s.activeObjectId)
  const objects = useWorkspaceStore(s => s.objects)
  const updateObject = useWorkspaceStore(s => s.updateObject)

  const activeObj = objects.find(o => o.id === activeObjectId)

  const tabs: { id: RightTab; label: string; icon: React.ReactNode }[] = [
    { id: 'item', label: 'Item', icon: <Box className="w-3 h-3" /> },
    { id: 'modifiers', label: 'Modifiers', icon: <Wrench className="w-3 h-3" /> },
    { id: 'constraints', label: 'Constraints', icon: <LinkIcon className="w-3 h-3" /> },
    { id: 'material', label: 'Material', icon: <Palette className="w-3 h-3" /> },
    { id: 'physics', label: 'Physics', icon: <Layers className="w-3 h-3" /> },
    { id: 'scene', label: 'Scene', icon: <Settings className="w-3 h-3" /> },
  ]

  return (
    <div className="blender-right-sidebar">
      {/* Tab bar */}
      <div className="blender-sidebar-tabs">
        {tabs.map(tab => (
          <button
            key={tab.id}
            className={`blender-sidebar-tab ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
            title={tab.label}
          >
            {tab.icon}
          </button>
        ))}
      </div>

      <div className="blender-sidebar-content">
        {activeTab === 'item' && <ItemPanel obj={activeObj} updateObject={updateObject} />}
        {activeTab === 'modifiers' && <ModifiersPanel obj={activeObj} />}
        {activeTab === 'constraints' && <ConstraintsPanel obj={activeObj} />}
        {activeTab === 'material' && <MaterialPanel obj={activeObj} updateObject={updateObject} />}
        {activeTab === 'physics' && <PhysicsPanel obj={activeObj} />}
        {activeTab === 'scene' && <ScenePanel />}
      </div>
    </div>
  )
}

function ItemPanel({ obj, updateObject }: { obj: any; updateObject: any }) {
  if (!obj) return <div className="blender-panel-empty">Select an object</div>

  const updatePosition = (axis: number, value: number) => {
    const pos: [number, number, number] = [...obj.position] as [number, number, number]
    pos[axis] = value
    updateObject(obj.id, { position: pos })
  }

  const updateRotation = (axis: number, value: number) => {
    const rot: [number, number, number] = [...obj.rotation] as [number, number, number]
    rot[axis] = (value * Math.PI) / 180
    updateObject(obj.id, { rotation: rot })
  }

  const updateScale = (axis: number, value: number) => {
    const scl: [number, number, number] = [...obj.scale] as [number, number, number]
    scl[axis] = value
    updateObject(obj.id, { scale: scl })
  }

  return (
    <div className="blender-properties">
      <div className="blender-prop-section">
        <div className="blender-prop-section-title">Object</div>
        <div className="blender-prop-row">
          <label className="blender-prop-label">Name</label>
          <input
            type="text"
            value={obj.name}
            onChange={e => updateObject(obj.id, { name: e.target.value })}
            className="blender-input"
          />
        </div>
      </div>

      <div className="blender-prop-section">
        <div className="blender-prop-section-title">Transform</div>
        <div className="blender-prop-row">
          <label className="blender-prop-label">Location</label>
          <div className="blender-prop-xyz">
            {['X', 'Y', 'Z'].map((axis, i) => (
              <div key={axis} className="blender-prop-xyz-field" style={{display:'flex', alignItems:'center', gap:4}}>
                <span className={`blender-axis-label axis-${axis.toLowerCase()}`}>{axis}</span>
                <input
                  type="number" step={0.1}
                  value={Number(obj.position[i]).toFixed(3)}
                  onChange={e => updatePosition(i, parseFloat(e.target.value) || 0)}
                  className="blender-input-num"
                />
                <KeyframeToggle obj={obj} property={`position.${i}`} value={obj.position[i]} />
              </div>
            ))}
          </div>
        </div>
        <div className="blender-prop-row">
          <label className="blender-prop-label">Rotation</label>
          <div className="blender-prop-xyz">
            {['X', 'Y', 'Z'].map((axis, i) => (
              <div key={axis} className="blender-prop-xyz-field" style={{display:'flex', alignItems:'center', gap:4}}>
                <span className={`blender-axis-label axis-${axis.toLowerCase()}`}>{axis}</span>
                <input
                  type="number" step={1}
                  value={Number((obj.rotation[i] * 180) / Math.PI).toFixed(1)}
                  onChange={e => updateRotation(i, parseFloat(e.target.value) || 0)}
                  className="blender-input-num"
                />
                <KeyframeToggle obj={obj} property={`rotation.${i}`} value={obj.rotation[i]} />
              </div>
            ))}
          </div>
        </div>
        <div className="blender-prop-row">
          <label className="blender-prop-label">Scale</label>
          <div className="blender-prop-xyz">
            {['X', 'Y', 'Z'].map((axis, i) => (
              <div key={axis} className="blender-prop-xyz-field" style={{display:'flex', alignItems:'center', gap:4}}>
                <span className={`blender-axis-label axis-${axis.toLowerCase()}`}>{axis}</span>
                <input
                  type="number" step={0.1}
                  value={Number(obj.scale[i]).toFixed(3)}
                  onChange={e => updateScale(i, parseFloat(e.target.value) || 0)}
                  className="blender-input-num"
                />
                <KeyframeToggle obj={obj} property={`scale.${i}`} value={obj.scale[i]} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

function ModifiersPanel({ obj }: { obj?: SceneObject }) {
  const addModifier = useWorkspaceStore(s => s.addModifier)
  const removeModifier = useWorkspaceStore(s => s.removeModifier)
  const updateModifier = useWorkspaceStore(s => s.updateModifier)
  const objects = useWorkspaceStore(s => s.objects)
  const [showAdd, setShowAdd] = useState(false)

  if (!obj || obj.type !== 'mesh') {
    return <div className="blender-panel-empty">Select a mesh object</div>
  }

  const modifiers = obj.modifiers || []
  const availableModifiers: { type: ModifierType; label: string }[] = [
    { type: 'array', label: 'Array' },
    { type: 'boolean', label: 'Boolean' },
    { type: 'mirror', label: 'Mirror' },
    { type: 'solidify', label: 'Solidify' },
    { type: 'subdivision', label: 'Subdivision Surface' }
  ]

  return (
    <div className="blender-properties">
      {/* Add Modifier Dropdown */}
      <div className="blender-prop-section">
        <div className="blender-add-dropdown-wrapper">
          <button className="blender-full-btn" onClick={() => setShowAdd(!showAdd)}>
            <span style={{flex: 1, textAlign: 'left'}}>Add Modifier</span>
            <ChevronDown className="w-3 h-3" />
          </button>
          {showAdd && (
            <div className="blender-add-dropdown-menu" onMouseLeave={() => setShowAdd(false)}>
              {availableModifiers.map(m => (
                <button
                  key={m.type}
                  className="blender-dropdown-item"
                  onClick={() => { addModifier(obj.id, m.type); setShowAdd(false) }}
                >
                  <Wrench className="w-3.5 h-3.5" />
                  <span>{m.label}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Modifiers List */}
      <div className="blender-card-list">
        {modifiers.length === 0 && <div className="blender-panel-empty" style={{height: 100}}>No modifiers</div>}
        {modifiers.map((mod, index) => {
          const [expanded, setExpanded] = useState(true)
          
          return (
            <div key={mod.id} className="blender-card">
              {/* Card Header */}
              <div className="blender-card-header" onClick={() => setExpanded(!expanded)}>
                <button className="blender-card-icon-btn">
                  {expanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                </button>
                <Wrench className="w-3.5 h-3.5" style={{marginRight: 4, color: '#c9a96e'}} />
                <span className="blender-card-title">{mod.name}</span>
                <div style={{flex: 1}} />
                <button 
                  className={`blender-card-icon-btn ${mod.enabled ? 'active' : ''}`}
                  onClick={(e) => { e.stopPropagation(); updateModifier(obj.id, mod.id, { enabled: !mod.enabled }) }}
                >
                  {mod.enabled ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                </button>
                <button 
                  className="blender-card-icon-btn danger"
                  onClick={(e) => { e.stopPropagation(); removeModifier(obj.id, mod.id) }}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Card Body */}
              {expanded && (
                <div className="blender-card-body">
                  {mod.type === 'array' && (
                    <>
                      <div className="blender-prop-row">
                        <label className="blender-prop-label">Count</label>
                        <div style={{display:'flex', alignItems:'center', gap:4}}>
                          <input
                            type="number" step={1} min={1} value={mod.count || 2}
                            onChange={e => updateModifier(obj.id, mod.id, { count: parseInt(e.target.value) || 1 })}
                            className="blender-input-num"
                          />
                          <KeyframeToggle obj={obj} property={`modifiers.${index}.count`} value={mod.count || 2} />
                        </div>
                      </div>
                      <div className="blender-prop-row">
                        <label className="blender-prop-label">Relative Offset</label>
                        <div className="blender-prop-xyz">
                          {['X', 'Y', 'Z'].map((axis, i) => (
                            <div key={axis} className="blender-prop-xyz-field" style={{display:'flex', alignItems:'center', gap:4}}>
                              <span className={`blender-axis-label axis-${axis.toLowerCase()}`}>{axis}</span>
                              <input
                                type="number" step={0.1}
                                value={mod.relativeOffset?.[i] || 0}
                                onChange={e => {
                                  const off: [number,number,number] = [...(mod.relativeOffset || [0,0,0])] as [number,number,number]
                                  off[i] = parseFloat(e.target.value) || 0
                                  updateModifier(obj.id, mod.id, { relativeOffset: off })
                                }}
                                className="blender-input-num"
                              />
                              <KeyframeToggle obj={obj} property={`modifiers.${index}.relativeOffset.${i}`} value={mod.relativeOffset?.[i] || 0} />
                            </div>
                          ))}
                        </div>
                      </div>
                    </>
                  )}
                  {mod.type === 'boolean' && (
                    <>
                      <div className="blender-prop-row">
                        <label className="blender-prop-label">Operation</label>
                        <select 
                          value={mod.operation || 'difference'}
                          onChange={e => updateModifier(obj.id, mod.id, { operation: e.target.value as any })}
                          className="blender-select" style={{flex: 1}}
                        >
                          <option value="intersect">Intersect</option>
                          <option value="union">Union</option>
                          <option value="difference">Difference</option>
                        </select>
                      </div>
                      <div className="blender-prop-row">
                        <label className="blender-prop-label">Object</label>
                        <select 
                          value={mod.targetId || ''}
                          onChange={e => updateModifier(obj.id, mod.id, { targetId: e.target.value })}
                          className="blender-select" style={{flex: 1}}
                        >
                          <option value="">None</option>
                          {objects.filter(o => o.id !== obj.id && o.type === 'mesh').map(o => (
                            <option key={o.id} value={o.id}>{o.name}</option>
                          ))}
                        </select>
                      </div>
                    </>
                  )}
                  {mod.type === 'mirror' && (
                    <div className="blender-prop-row">
                      <label className="blender-prop-label">Axis</label>
                      <div className="blender-btn-group" style={{flex: 1}}>
                        {['x', 'y', 'z'].map(axis => (
                          <button
                            key={axis}
                            className={`blender-icon-btn ${mod.axis === axis ? 'active' : ''}`}
                            onClick={() => updateModifier(obj.id, mod.id, { axis: axis as any })}
                            style={{flex: 1, width: 'auto'}}
                          >
                            {axis.toUpperCase()}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                  {mod.type === 'solidify' && (
                    <div className="blender-prop-row">
                      <label className="blender-prop-label">Thickness</label>
                      <div style={{display:'flex', alignItems:'center', gap:4}}>
                        <input
                          type="number" step={0.01} value={mod.thickness || 0.1}
                          onChange={e => updateModifier(obj.id, mod.id, { thickness: parseFloat(e.target.value) || 0 })}
                          className="blender-input-num"
                        />
                        <KeyframeToggle obj={obj} property={`modifiers.${index}.thickness`} value={mod.thickness || 0.1} />
                      </div>
                    </div>
                  )}
                  {mod.type === 'subdivision' && (
                    <div className="blender-prop-row">
                      <label className="blender-prop-label">Levels</label>
                      <div style={{display:'flex', alignItems:'center', gap:4}}>
                        <input
                          type="number" step={1} min={1} max={6} value={mod.levels || 1}
                          onChange={e => updateModifier(obj.id, mod.id, { levels: parseInt(e.target.value) || 1 })}
                          className="blender-input-num"
                        />
                        <KeyframeToggle obj={obj} property={`modifiers.${index}.levels`} value={mod.levels || 1} />
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

function ConstraintsPanel({ obj }: { obj?: SceneObject }) {
  const addConstraint = useWorkspaceStore(s => s.addConstraint)
  const removeConstraint = useWorkspaceStore(s => s.removeConstraint)
  const updateConstraint = useWorkspaceStore(s => s.updateConstraint)
  const objects = useWorkspaceStore(s => s.objects)
  const [showAdd, setShowAdd] = useState(false)

  if (!obj) {
    return <div className="blender-panel-empty">Select an object</div>
  }

  const constraints = obj.constraints || []
  const availableConstraints: { type: ConstraintType; label: string }[] = [
    { type: 'copy-location', label: 'Copy Location' },
    { type: 'copy-rotation', label: 'Copy Rotation' },
    { type: 'track-to', label: 'Track To' },
    { type: 'limit-location', label: 'Limit Location' },
  ]

  return (
    <div className="blender-properties">
      {/* Add Constraint Dropdown */}
      <div className="blender-prop-section">
        <div className="blender-add-dropdown-wrapper">
          <button className="blender-full-btn" onClick={() => setShowAdd(!showAdd)}>
            <span style={{flex: 1, textAlign: 'left'}}>Add Object Constraint</span>
            <ChevronDown className="w-3 h-3" />
          </button>
          {showAdd && (
            <div className="blender-add-dropdown-menu" onMouseLeave={() => setShowAdd(false)}>
              {availableConstraints.map(c => (
                <button
                  key={c.type}
                  className="blender-dropdown-item"
                  onClick={() => { addConstraint(obj.id, c.type); setShowAdd(false) }}
                >
                  <LinkIcon className="w-3.5 h-3.5" />
                  <span>{c.label}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Constraints List */}
      <div className="blender-card-list">
        {constraints.length === 0 && <div className="blender-panel-empty" style={{height: 100}}>No constraints</div>}
        {constraints.map((cons, index) => {
          const [expanded, setExpanded] = useState(true)
          
          return (
            <div key={cons.id} className="blender-card">
              <div className="blender-card-header" onClick={() => setExpanded(!expanded)}>
                <button className="blender-card-icon-btn">
                  {expanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                </button>
                <LinkIcon className="w-3.5 h-3.5" style={{marginRight: 4, color: '#c9a96e'}} />
                <span className="blender-card-title">{cons.name}</span>
                <div style={{flex: 1}} />
                <button 
                  className={`blender-card-icon-btn ${cons.enabled ? 'active' : ''}`}
                  onClick={(e) => { e.stopPropagation(); updateConstraint(obj.id, cons.id, { enabled: !cons.enabled }) }}
                >
                  {cons.enabled ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                </button>
                <button 
                  className="blender-card-icon-btn danger"
                  onClick={(e) => { e.stopPropagation(); removeConstraint(obj.id, cons.id) }}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>

              {expanded && (
                <div className="blender-card-body">
                  {/* Target Object for constraints that need it */}
                  {['copy-location', 'copy-rotation', 'track-to'].includes(cons.type) && (
                    <div className="blender-prop-row">
                      <label className="blender-prop-label">Target</label>
                      <select 
                        value={cons.targetId || ''}
                        onChange={e => updateConstraint(obj.id, cons.id, { targetId: e.target.value })}
                        className="blender-select" style={{flex: 1}}
                      >
                        <option value="">None</option>
                        {objects.filter(o => o.id !== obj.id).map(o => (
                          <option key={o.id} value={o.id}>{o.name}</option>
                        ))}
                      </select>
                    </div>
                  )}
                  
                  {/* Copy Constraint Axes */}
                  {['copy-location', 'copy-rotation'].includes(cons.type) && (
                    <div className="blender-prop-row">
                      <label className="blender-prop-label">Axis</label>
                      <div className="blender-btn-group" style={{flex: 1}}>
                        <button className={`blender-icon-btn ${cons.useX ? 'active' : ''}`} style={{flex: 1, width: 'auto'}} onClick={() => updateConstraint(obj.id, cons.id, { useX: !cons.useX })}>X</button>
                        <button className={`blender-icon-btn ${cons.useY ? 'active' : ''}`} style={{flex: 1, width: 'auto'}} onClick={() => updateConstraint(obj.id, cons.id, { useY: !cons.useY })}>Y</button>
                        <button className={`blender-icon-btn ${cons.useZ ? 'active' : ''}`} style={{flex: 1, width: 'auto'}} onClick={() => updateConstraint(obj.id, cons.id, { useZ: !cons.useZ })}>Z</button>
                      </div>
                    </div>
                  )}

                  <div className="blender-prop-row">
                    <label className="blender-prop-label">Influence</label>
                    <input
                      type="range" min={0} max={1} step={0.01} value={cons.influence}
                      onChange={e => updateConstraint(obj.id, cons.id, { influence: parseFloat(e.target.value) })}
                      className="blender-slider"
                    />
                    <span className="blender-prop-value">{cons.influence.toFixed(2)}</span>
                    <KeyframeToggle obj={obj} property={`constraints.${index}.influence`} value={cons.influence} />
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

function MaterialPanel({ obj, updateObject }: { obj: any; updateObject: any }) {
  if (!obj || !obj.material) return <div className="blender-panel-empty">Select a mesh object</div>

  const mat = obj.material

  return (
    <div className="blender-properties">
      <div className="blender-prop-section">
        <div className="blender-prop-section-title">Material</div>
        <div className="blender-prop-row">
          <label className="blender-prop-label">Color</label>
          <input
            type="color"
            value={mat.color}
            onChange={e => updateObject(obj.id, { material: { ...mat, color: e.target.value }, color: e.target.value })}
            className="blender-color-input"
          />
        </div>
        <div className="blender-prop-row">
          <label className="blender-prop-label">Metalness</label>
          <input
            type="range" min={0} max={1} step={0.01}
            value={mat.metalness}
            onChange={e => updateObject(obj.id, { material: { ...mat, metalness: parseFloat(e.target.value) } })}
            className="blender-slider"
          />
          <span className="blender-prop-value">{mat.metalness.toFixed(2)}</span>
        </div>
        <div className="blender-prop-row">
          <label className="blender-prop-label">Roughness</label>
          <input
            type="range" min={0} max={1} step={0.01}
            value={mat.roughness}
            onChange={e => updateObject(obj.id, { material: { ...mat, roughness: parseFloat(e.target.value) } })}
            className="blender-slider"
          />
          <span className="blender-prop-value">{mat.roughness.toFixed(2)}</span>
        </div>
        <div className="blender-prop-row">
          <label className="blender-prop-label">Opacity</label>
          <input
            type="range" min={0} max={1} step={0.01}
            value={mat.opacity}
            onChange={e => updateObject(obj.id, { material: { ...mat, opacity: parseFloat(e.target.value), transparent: parseFloat(e.target.value) < 1 }, opacity: parseFloat(e.target.value) })}
            className="blender-slider"
          />
          <span className="blender-prop-value">{mat.opacity.toFixed(2)}</span>
        </div>
      </div>
    </div>
  )
}

function ScenePanel() {
  const viewport = useWorkspaceStore(s => s.viewport)
  const setViewport = useWorkspaceStore(s => s.setViewport)
  const overlays = useWorkspaceStore(s => s.overlays)
  const toggleOverlay = useWorkspaceStore(s => s.toggleOverlay)

  return (
    <div className="blender-properties">
      <div className="blender-prop-section">
        <div className="blender-prop-section-title">Viewport</div>
        <div className="blender-prop-row">
          <label className="blender-prop-label">Exposure</label>
          <input
            type="range" min={0} max={3} step={0.1}
            value={viewport.exposure}
            onChange={e => setViewport({ exposure: parseFloat(e.target.value) })}
            className="blender-slider"
          />
          <span className="blender-prop-value">{viewport.exposure.toFixed(1)}</span>
        </div>
        <div className="blender-prop-row">
          <label className="blender-prop-label">Bloom</label>
          <input
            type="checkbox"
            checked={viewport.bloomEnabled}
            onChange={() => setViewport({ bloomEnabled: !viewport.bloomEnabled })}
            className="blender-checkbox"
          />
        </div>
      </div>
      <div className="blender-prop-section">
        <div className="blender-prop-section-title">Overlays</div>
        <div className="blender-prop-row">
          <label className="blender-prop-label">Grid</label>
          <input type="checkbox" checked={overlays.grid} onChange={() => toggleOverlay('grid')} className="blender-checkbox" />
        </div>
        <div className="blender-prop-row">
          <label className="blender-prop-label">Axes</label>
          <input type="checkbox" checked={overlays.axes} onChange={() => toggleOverlay('axes')} className="blender-checkbox" />
        </div>
        <div className="blender-prop-row">
          <label className="blender-prop-label">Stats</label>
          <input type="checkbox" checked={overlays.stats} onChange={() => toggleOverlay('stats')} className="blender-checkbox" />
        </div>
      </div>
      <div className="blender-prop-section">
        <div className="blender-prop-section-title">Persistence</div>
        <button 
          className="blender-full-btn"
          onClick={() => {
             const event = new CustomEvent('export-gltf')
             window.dispatchEvent(event)
          }}
        >
          Export GLTF
        </button>
      </div>
    </div>
  )
}
function PhysicsPanel({ obj }: { obj?: SceneObject }) {
  const updatePhysics = useWorkspaceStore(s => s.updatePhysics)
  const physicsPlaying = useWorkspaceStore(s => s.physicsPlaying)
  const togglePhysicsPlayback = useWorkspaceStore(s => s.togglePhysicsPlayback)

  if (!obj || obj.type !== 'mesh') return <div className="blender-panel-empty">Select a mesh object</div>

  const phys = obj.physics || { enabled: false, type: 'dynamic', mass: 1, friction: 0.5, restitution: 0.5 }

  return (
    <div className="blender-properties">
      <div className="blender-prop-section">
        <div className="blender-prop-section-title">Rigid Body</div>
        <div className="blender-prop-row">
          <label className="blender-prop-label">Enabled</label>
          <input
            type="checkbox"
            checked={phys.enabled}
            onChange={e => updatePhysics(obj.id, { enabled: e.target.checked })}
            className="blender-checkbox"
          />
        </div>

        {phys.enabled && (
          <>
            <div className="blender-prop-row">
              <label className="blender-prop-label">Type</label>
              <select
                value={phys.type}
                onChange={e => updatePhysics(obj.id, { type: e.target.value as any })}
                className="blender-select" style={{ flex: 1 }}
              >
                <option value="dynamic">Dynamic (Active)</option>
                <option value="fixed">Fixed (Passive Ground)</option>
                <option value="kinematic">Kinematic (Controlled)</option>
              </select>
            </div>
            
            {phys.type === 'dynamic' && (
              <div className="blender-prop-row">
                <label className="blender-prop-label">Mass</label>
                <input
                  type="number" step={0.1} min={0.1} value={phys.mass}
                  onChange={e => updatePhysics(obj.id, { mass: parseFloat(e.target.value) || 1 })}
                  className="blender-input-num"
                />
              </div>
            )}

            <div className="blender-prop-row">
              <label className="blender-prop-label">Friction</label>
              <input
                type="range" min={0} max={1} step={0.01} value={phys.friction}
                onChange={e => updatePhysics(obj.id, { friction: parseFloat(e.target.value) })}
                className="blender-slider"
              />
              <span className="blender-prop-value">{phys.friction.toFixed(2)}</span>
            </div>

            <div className="blender-prop-row">
              <label className="blender-prop-label">Bounciness</label>
              <input
                type="range" min={0} max={1} step={0.01} value={phys.restitution}
                onChange={e => updatePhysics(obj.id, { restitution: parseFloat(e.target.value) })}
                className="blender-slider"
              />
              <span className="blender-prop-value">{phys.restitution.toFixed(2)}</span>
            </div>
          </>
        )}
      </div>

      <div className="blender-prop-section">
        <div className="blender-prop-section-title">Simulation</div>
        <button 
          className={`blender-full-btn ${physicsPlaying ? 'active' : ''}`}
          onClick={togglePhysicsPlayback}
          style={{ color: physicsPlaying ? '#c9a96e' : '#888' }}
        >
          {physicsPlaying ? 'Pause Simulation' : 'Run Simulation'}
        </button>
      </div>
    </div>
  )
}
