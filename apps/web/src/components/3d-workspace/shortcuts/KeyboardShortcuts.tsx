'use client'

import React, { useEffect, useCallback } from 'react'
import { useWorkspaceStore } from '../store/workspace-store'

/**
 * Global keyboard shortcut handler for the 3D workspace.
 * Supports both Object Mode and Edit Mode shortcuts.
 */
export function KeyboardShortcuts() {
  const setTransformMode = useWorkspaceStore(s => s.setTransformMode)
  const setInteractionMode = useWorkspaceStore(s => s.setInteractionMode)
  const interactionMode = useWorkspaceStore(s => s.interactionMode)
  const selectAll = useWorkspaceStore(s => s.selectAll)
  const deselectAll = useWorkspaceStore(s => s.deselectAll)
  const selectedIds = useWorkspaceStore(s => s.selectedIds)
  const objects = useWorkspaceStore(s => s.objects)
  const removeObject = useWorkspaceStore(s => s.removeObject)
  const duplicateObject = useWorkspaceStore(s => s.duplicateObject)
  const activeObjectId = useWorkspaceStore(s => s.activeObjectId)
  const undo = useWorkspaceStore(s => s.undo)
  const redo = useWorkspaceStore(s => s.redo)
  const toggleLeftSidebar = useWorkspaceStore(s => s.toggleLeftSidebar)
  const toggleRightSidebar = useWorkspaceStore(s => s.toggleRightSidebar)
  const toggleSnap = useWorkspaceStore(s => s.toggleSnap)
  const toggleProportionalEditing = useWorkspaceStore(s => s.toggleProportionalEditing)
  const toggleOrthographic = useWorkspaceStore(s => s.toggleOrthographic)
  const setCameraView = useWorkspaceStore(s => s.setCameraView)
  const viewport = useWorkspaceStore(s => s.viewport)
  const setViewport = useWorkspaceStore(s => s.setViewport)
  const setTransformAxis = useWorkspaceStore(s => s.setTransformAxis)
  const transformMode = useWorkspaceStore(s => s.transformMode)
  const selectionMode = useWorkspaceStore(s => s.selectionMode)
  const setSelectionMode = useWorkspaceStore(s => s.setSelectionMode)
  const joinObjects = useWorkspaceStore(s => s.joinObjects)
  const applyTransforms = useWorkspaceStore(s => s.applyTransforms)
  const editOperation = useWorkspaceStore(s => s.editOperation)
  const setEditOperation = useWorkspaceStore(s => s.setEditOperation)
  const hideContextMenu = useWorkspaceStore(s => s.hideContextMenu)
  const updateObject = useWorkspaceStore(s => s.updateObject)

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    const target = e.target as HTMLElement
    if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT') return

    const key = e.key.toLowerCase()
    const ctrl = e.ctrlKey || e.metaKey
    const shift = e.shiftKey
    const alt = e.altKey

    // Always hide context menu on any key press
    hideContextMenu()

    // ─── Universal ───────────────────
    if (ctrl && key === 'z' && !shift) { e.preventDefault(); undo(); return }
    if (ctrl && key === 'z' && shift) { e.preventDefault(); redo(); return }
    if (ctrl && key === 'y') { e.preventDefault(); redo(); return }

    // ─── Transform shortcuts ─────────
    if (key === 'g' && !ctrl && !alt) { e.preventDefault(); setTransformMode('translate'); setTransformAxis(null); return }
    if (key === 'r' && !ctrl && !alt) { e.preventDefault(); setTransformMode('rotate'); setTransformAxis(null); return }
    if (key === 's' && !ctrl && !alt && !shift) { e.preventDefault(); setTransformMode('scale'); setTransformAxis(null); return }

    // ─── Axis constraints ────────────
    if (transformMode !== 'none') {
      if (key === 'x' && !shift && !ctrl) { e.preventDefault(); setTransformAxis('x'); return }
      if (key === 'y' && !shift && !ctrl) { e.preventDefault(); setTransformAxis('y'); return }
      if (key === 'z' && !shift && !ctrl) { e.preventDefault(); setTransformAxis('z'); return }
      if (key === 'x' && shift) { e.preventDefault(); setTransformAxis('yz'); return }
      if (key === 'y' && shift) { e.preventDefault(); setTransformAxis('xz'); return }
      if (key === 'z' && shift) { e.preventDefault(); setTransformAxis('xy'); return }
      if (key === 'escape') { e.preventDefault(); setTransformMode('none'); setTransformAxis(null); return }
    }

    // ─── Selection ───────────────────
    if (key === 'a' && !ctrl && !shift && !alt) {
      e.preventDefault()
      if (selectedIds.length === objects.length) deselectAll()
      else selectAll()
      return
    }
    if (key === 'a' && alt) { e.preventDefault(); deselectAll(); return }

    // ─── Delete ──────────────────────
    if ((key === 'x' || key === 'delete') && !ctrl && !shift && transformMode === 'none') {
      e.preventDefault()
      if (interactionMode === 'edit') {
        // In edit mode, X opens delete menu (handled by edit mode)
        // For now we just log
      } else {
        selectedIds.forEach(id => removeObject(id))
      }
      return
    }

    // ─── Duplicate ───────────────────
    if (key === 'd' && shift && !ctrl) {
      e.preventDefault()
      if (activeObjectId) duplicateObject(activeObjectId)
      return
    }

    // ─── Tab (toggle edit mode) ──────
    if (key === 'tab' && !ctrl && !alt && !shift) {
      e.preventDefault()
      if (interactionMode === 'object') {
        if (activeObjectId) {
          setInteractionMode('edit')
          setEditOperation('none')
        }
      } else {
        setInteractionMode('object')
        setEditOperation('none')
      }
      return
    }

    // ─── Edit Mode Selection Modes (1/2/3) ──
    if (interactionMode === 'edit') {
      if (key === '1' && !ctrl && !alt && !shift) { e.preventDefault(); setSelectionMode('vertex'); return }
      if (key === '2' && !ctrl && !alt && !shift) { e.preventDefault(); setSelectionMode('edge'); return }
      if (key === '3' && !ctrl && !alt && !shift) { e.preventDefault(); setSelectionMode('face'); return }

      // Edit mode operations
      if (key === 'e' && !ctrl && !alt && !shift) { e.preventDefault(); setEditOperation('extrude'); return }
      if (key === 'r' && ctrl && !alt) { e.preventDefault(); setEditOperation('loopcut'); return }
      if (key === 'b' && ctrl && !alt) { e.preventDefault(); setEditOperation('bevel'); return }
      if (key === 'i' && !ctrl && !alt && !shift) { e.preventDefault(); setEditOperation('inset'); return }
      if (key === 'k' && !ctrl && !alt && !shift) { e.preventDefault(); setEditOperation('knife'); return }
      if (key === 'm' && !ctrl && !alt && !shift) { e.preventDefault(); setEditOperation('merge'); return }
      if (key === 'f' && !ctrl && !alt && !shift) { e.preventDefault(); setEditOperation('fill'); return }

      // Recalculate normals
      if (key === 'n' && shift && !ctrl) {
        e.preventDefault()
        // Placeholder for recalculate normals
        return
      }
    }

    // ─── Object Mode operations ──────
    if (interactionMode === 'object') {
      // Join (Ctrl+J)
      if (key === 'j' && ctrl && !alt) { e.preventDefault(); joinObjects(); return }

      // Apply transforms (Ctrl+A)
      if (key === 'a' && ctrl && !alt && !shift) { e.preventDefault(); applyTransforms('all'); return }

      // Shade smooth / flat
      // (handled via context menu)
    }

    // ─── Toggle panels ──────────────
    if (key === 'n' && !ctrl && !shift && interactionMode !== 'edit') { e.preventDefault(); toggleRightSidebar(); return }
    if (key === 't' && !ctrl && !shift) { e.preventDefault(); toggleLeftSidebar(); return }

    // ─── Snap ────────────────────────
    if (key === 'tab' && shift) { e.preventDefault(); toggleSnap(); return }

    // ─── Proportional editing ────────
    if (key === 'o' && !ctrl && !shift) { e.preventDefault(); toggleProportionalEditing(); return }

    // ─── Viewport shading ────────────
    if (key === 'z' && alt) {
      e.preventDefault()
      setViewport({ shadingMode: viewport.shadingMode === 'wireframe' ? 'solid' : 'wireframe' })
      return
    }

    // ─── Numpad camera presets ───────
    if (e.code === 'Numpad1' && !ctrl) { e.preventDefault(); setCameraView('front'); return }
    if (e.code === 'Numpad1' && ctrl) { e.preventDefault(); setCameraView('back'); return }
    if (e.code === 'Numpad3' && !ctrl) { e.preventDefault(); setCameraView('right'); return }
    if (e.code === 'Numpad3' && ctrl) { e.preventDefault(); setCameraView('left'); return }
    if (e.code === 'Numpad7') { e.preventDefault(); setCameraView('top'); return }
    if (e.code === 'Numpad9') { e.preventDefault(); setCameraView('bottom'); return }
    if (e.code === 'Numpad5') { e.preventDefault(); toggleOrthographic(); return }
    if (e.code === 'Numpad0') { e.preventDefault(); setCameraView('camera'); return }

    // ─── Escape ──────────────────────
    if (key === 'escape') {
      e.preventDefault()
      setTransformMode('none')
      setTransformAxis(null)
      setEditOperation('none')
      deselectAll()
      return
    }

    // ─── Hide (H) ────────────────────
    if (key === 'h' && !ctrl && !alt && !shift) {
      e.preventDefault()
      const store = useWorkspaceStore.getState()
      selectedIds.forEach(id => store.updateObject(id, { visible: false }))
      return
    }
    if (key === 'h' && alt) {
      e.preventDefault()
      const store = useWorkspaceStore.getState()
      objects.forEach(obj => { if (!obj.visible) store.updateObject(obj.id, { visible: true }) })
      return
    }

  }, [
    selectedIds, objects, interactionMode, transformMode, viewport, selectionMode,
    activeObjectId, editOperation, setTransformMode, setInteractionMode, selectAll,
    deselectAll, removeObject, duplicateObject, undo, redo,
    toggleLeftSidebar, toggleRightSidebar, toggleSnap,
    toggleProportionalEditing, toggleOrthographic, setCameraView,
    setViewport, setTransformAxis, setSelectionMode, joinObjects,
    applyTransforms, setEditOperation, hideContextMenu, updateObject
  ])

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [handleKeyDown])

  return null
}
