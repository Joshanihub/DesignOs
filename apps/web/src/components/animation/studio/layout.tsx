'use client';

import React, { useState } from 'react';
import { Panel, PanelGroup, PanelResizeHandle } from 'react-resizable-panels';

interface LayoutProps {
  menuBar: React.ReactNode;
  statusBar: React.ReactNode;
  leftSidebar: React.ReactNode;
  rightSidebar: React.ReactNode;
  timeline: React.ReactNode;
  children: React.ReactNode;
}

export default function StudioLayout({
  menuBar,
  statusBar,
  leftSidebar,
  rightSidebar,
  timeline,
  children
}: LayoutProps) {
  const [leftCollapsed, setLeftCollapsed] = useState(false);
  const [rightCollapsed, setRightCollapsed] = useState(false);
  const [timelineCollapsed, setTimelineCollapsed] = useState(false);

  return (
    <div className="h-screen w-screen bg-[#111] text-white flex flex-col select-none overflow-hidden font-sans">
      {/* Menu Bar */}
      <div className="h-8 flex-shrink-0">{menuBar}</div>

      {/* Main Workspace */}
      <div className="flex-1 flex min-h-0 relative">
        <PanelGroup direction="horizontal" autoSaveId="studio-layout-horizontal">
          {/* Left Sidebar */}
          <Panel 
            defaultSize={15} 
            minSize={10} 
            maxSize={40}
            collapsible
            collapsedSize={0}
            onCollapse={() => setLeftCollapsed(true)}
            onExpand={() => setLeftCollapsed(false)}
            className={`bg-[#151515] border-[#222] relative flex flex-col overflow-hidden ${leftCollapsed ? 'border-none' : 'border-r'}`}
          >
            {!leftCollapsed && leftSidebar}
          </Panel>

          {!leftCollapsed && <PanelResizeHandle className="w-1 bg-[#222] hover:bg-[var(--gold)]/80 transition-colors z-20 cursor-col-resize" />}

          {/* Center Content (Canvas + Timeline) */}
          <Panel>
            <PanelGroup direction="vertical" autoSaveId="studio-layout-vertical">
              {/* Canvas */}
              <Panel className="bg-[#1a1a1a] relative flex flex-col">
                <div className="flex-1 min-h-0 relative">{children}</div>
              </Panel>

              {!timelineCollapsed && <PanelResizeHandle className="h-1 bg-[#222] hover:bg-[var(--gold)]/80 transition-colors z-20 cursor-row-resize" />}

              {/* Timeline */}
              <Panel 
                defaultSize={30} 
                minSize={15} 
                maxSize={60}
                collapsible
                collapsedSize={0}
                onCollapse={() => setTimelineCollapsed(true)}
                onExpand={() => setTimelineCollapsed(false)}
                className={`bg-[#151515] border-[#222] relative flex flex-col overflow-hidden ${timelineCollapsed ? 'border-none' : 'border-t'}`}
              >
                {!timelineCollapsed && timeline}
              </Panel>
            </PanelGroup>
          </Panel>

          {!rightCollapsed && <PanelResizeHandle className="w-1 bg-[#222] hover:bg-[var(--gold)]/80 transition-colors z-20 cursor-col-resize" />}

          {/* Right Sidebar */}
          <Panel 
            defaultSize={15} 
            minSize={10} 
            maxSize={40}
            collapsible
            collapsedSize={0}
            onCollapse={() => setRightCollapsed(true)}
            onExpand={() => setRightCollapsed(false)}
            className={`bg-[#151515] border-[#222] relative flex flex-col overflow-hidden ${rightCollapsed ? 'border-none' : 'border-l'}`}
          >
            {!rightCollapsed && rightSidebar}
          </Panel>
        </PanelGroup>
      </div>

      {/* Status Bar */}
      <div className="h-6 flex-shrink-0">{statusBar}</div>
    </div>
  );
}
