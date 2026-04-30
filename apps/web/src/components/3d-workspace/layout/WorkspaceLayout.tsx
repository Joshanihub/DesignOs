'use client'

import '../workspace.css'
import React, { useCallback, useEffect } from 'react'
import { useWorkspaceStore } from '../store/workspace-store'
import { HeaderBar } from './HeaderBar'
import { LeftToolbar } from './LeftToolbar'
import { LeftSidebar } from './LeftSidebar'
import { RightSidebar } from './RightSidebar'
import { TimelinePanel } from './TimelinePanel'
import { StatusBar } from './StatusBar'
import { ViewportCanvas } from '../viewport/ViewportCanvas'
import { KeyboardShortcuts } from '../shortcuts/KeyboardShortcuts'
import { ContextMenu } from './ContextMenu'

export function WorkspaceLayout() {
  const leftSidebarOpen = useWorkspaceStore(s => s.leftSidebarOpen)
  const rightSidebarOpen = useWorkspaceStore(s => s.rightSidebarOpen)
  const timelineOpen = useWorkspaceStore(s => s.timelineOpen)

  return (
    <div className="blender-workspace">
      <KeyboardShortcuts />
      <ContextMenu />
      {/* Header */}
      <HeaderBar />

      {/* Main body: toolbar + sidebar + viewport + sidebar */}
      <div className="blender-body">
        {/* Left Toolbar */}
        <LeftToolbar />

        {/* Left Sidebar */}
        {leftSidebarOpen && <LeftSidebar />}

        {/* 3D Viewport */}
        <div className="blender-viewport-area">
          <ViewportCanvas />
        </div>

        {/* Right Sidebar */}
        {rightSidebarOpen && <RightSidebar />}
      </div>

      {/* Timeline */}
      {timelineOpen && <TimelinePanel />}

      {/* Status Bar */}
      <StatusBar />
    </div>
  )
}
