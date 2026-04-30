'use client'

import React from 'react'
import { useWorkspaceStore } from '../store/workspace-store'
import {
  Copy, Trash2, Eye, EyeOff, Lock, Unlock, CornerDownRight, Unlink,
  Layers, ArrowDownRight, ArrowUpRight, Sun
} from 'lucide-react'

export function ContextMenu() {
  const contextMenu = useWorkspaceStore(s => s.contextMenu)
  const hideContextMenu = useWorkspaceStore(s => s.hideContextMenu)
  const selectedIds = useWorkspaceStore(s => s.selectedIds)
  const activeObjectId = useWorkspaceStore(s => s.activeObjectId)
  const objects = useWorkspaceStore(s => s.objects)
  const removeObject = useWorkspaceStore(s => s.removeObject)
  const duplicateObject = useWorkspaceStore(s => s.duplicateObject)
  const updateObject = useWorkspaceStore(s => s.updateObject)
  const joinObjects = useWorkspaceStore(s => s.joinObjects)
  const applyTransforms = useWorkspaceStore(s => s.applyTransforms)
  const interactionMode = useWorkspaceStore(s => s.interactionMode)
  const setEditOperation = useWorkspaceStore(s => s.setEditOperation)
  const [showApplyMenu, setShowApplyMenu] = React.useState(false)

  if (!contextMenu.visible) return null

  const activeObj = objects.find(o => o.id === activeObjectId)
  const hasSelection = selectedIds.length > 0

  const handleAction = (action: () => void) => {
    action()
    hideContextMenu()
  }

  return (
    <>
      {/* Backdrop */}
      <div className="blender-context-backdrop" onClick={hideContextMenu} onContextMenu={e => { e.preventDefault(); hideContextMenu() }} />

      {/* Menu */}
      <div
        className="blender-context-menu"
        style={{ left: contextMenu.x, top: contextMenu.y }}
      >
        {interactionMode === 'object' ? (
          <>
            {/* Object Mode Context Menu */}
            {hasSelection && (
              <>
                <button className="blender-ctx-item" onClick={() => handleAction(() => selectedIds.forEach(id => duplicateObject(id)))}>
                  <Copy className="w-3 h-3" /><span>Duplicate</span><span className="blender-ctx-shortcut">Shift+D</span>
                </button>
                <button className="blender-ctx-item danger" onClick={() => handleAction(() => selectedIds.forEach(id => removeObject(id)))}>
                  <Trash2 className="w-3 h-3" /><span>Delete</span><span className="blender-ctx-shortcut">X</span>
                </button>
                <div className="blender-ctx-separator" />
              </>
            )}

            {activeObj && (
              <>
                <button className="blender-ctx-item" onClick={() => handleAction(() => updateObject(activeObj.id, { shadeSmooth: true }))}>
                  <Sun className="w-3 h-3" /><span>Shade Smooth</span>
                </button>
                <button className="blender-ctx-item" onClick={() => handleAction(() => updateObject(activeObj.id, { shadeSmooth: false }))}>
                  <Layers className="w-3 h-3" /><span>Shade Flat</span>
                </button>
                <div className="blender-ctx-separator" />
              </>
            )}

            {selectedIds.length >= 2 && (
              <button className="blender-ctx-item" onClick={() => handleAction(joinObjects)}>
                <CornerDownRight className="w-3 h-3" /><span>Join</span><span className="blender-ctx-shortcut">Ctrl+J</span>
              </button>
            )}

            {hasSelection && (
              <>
                <div className="blender-ctx-submenu-wrapper">
                  <button className="blender-ctx-item" onClick={() => setShowApplyMenu(!showApplyMenu)}>
                    <ArrowDownRight className="w-3 h-3" /><span>Apply</span><span className="blender-ctx-shortcut">Ctrl+A ▸</span>
                  </button>
                  {showApplyMenu && (
                    <div className="blender-ctx-submenu">
                      <button className="blender-ctx-item" onClick={() => handleAction(() => applyTransforms('location'))}>
                        <span>Location</span>
                      </button>
                      <button className="blender-ctx-item" onClick={() => handleAction(() => applyTransforms('rotation'))}>
                        <span>Rotation</span>
                      </button>
                      <button className="blender-ctx-item" onClick={() => handleAction(() => applyTransforms('scale'))}>
                        <span>Scale</span>
                      </button>
                      <button className="blender-ctx-item" onClick={() => handleAction(() => applyTransforms('all'))}>
                        <span>All Transforms</span>
                      </button>
                    </div>
                  )}
                </div>
                <div className="blender-ctx-separator" />
              </>
            )}

            {activeObj && (
              <>
                <button className="blender-ctx-item" onClick={() => handleAction(() => updateObject(activeObj.id, { visible: !activeObj.visible }))}>
                  {activeObj.visible ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                  <span>{activeObj.visible ? 'Hide' : 'Show'}</span>
                  <span className="blender-ctx-shortcut">H</span>
                </button>
                <button className="blender-ctx-item" onClick={() => handleAction(() => updateObject(activeObj.id, { locked: !activeObj.locked }))}>
                  {activeObj.locked ? <Unlock className="w-3 h-3" /> : <Lock className="w-3 h-3" />}
                  <span>{activeObj.locked ? 'Unlock' : 'Lock'}</span>
                </button>
              </>
            )}
          </>
        ) : (
          <>
            {/* Edit Mode Context Menu */}
            <button className="blender-ctx-item" onClick={() => handleAction(() => setEditOperation('extrude'))}>
              <ArrowUpRight className="w-3 h-3" /><span>Extrude</span><span className="blender-ctx-shortcut">E</span>
            </button>
            <button className="blender-ctx-item" onClick={() => handleAction(() => setEditOperation('bevel'))}>
              <Layers className="w-3 h-3" /><span>Bevel</span><span className="blender-ctx-shortcut">Ctrl+B</span>
            </button>
            <button className="blender-ctx-item" onClick={() => handleAction(() => setEditOperation('loopcut'))}>
              <Layers className="w-3 h-3" /><span>Loop Cut</span><span className="blender-ctx-shortcut">Ctrl+R</span>
            </button>
            <button className="blender-ctx-item" onClick={() => handleAction(() => setEditOperation('inset'))}>
              <Layers className="w-3 h-3" /><span>Inset Faces</span><span className="blender-ctx-shortcut">I</span>
            </button>
            <div className="blender-ctx-separator" />
            <button className="blender-ctx-item" onClick={() => handleAction(() => setEditOperation('subdivide'))}>
              <Layers className="w-3 h-3" /><span>Subdivide</span>
            </button>
            <button className="blender-ctx-item" onClick={() => handleAction(() => setEditOperation('merge'))}>
              <Layers className="w-3 h-3" /><span>Merge</span><span className="blender-ctx-shortcut">M</span>
            </button>
            <button className="blender-ctx-item" onClick={() => handleAction(() => setEditOperation('fill'))}>
              <Layers className="w-3 h-3" /><span>Fill</span><span className="blender-ctx-shortcut">F</span>
            </button>
          </>
        )}
      </div>
    </>
  )
}
