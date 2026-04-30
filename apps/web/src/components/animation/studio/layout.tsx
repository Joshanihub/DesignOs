'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useStudioStore } from './store';

interface LayoutProps {
  menuBar: React.ReactNode;
  statusBar: React.ReactNode;
  leftSidebar: React.ReactNode;
  rightSidebar: React.ReactNode;
  timeline: React.ReactNode;
  children: React.ReactNode;
}

type DragTarget = 'left' | 'right' | 'timeline' | null;

export default function StudioLayout({ menuBar, statusBar, leftSidebar, rightSidebar, timeline, children }: LayoutProps) {
  const activeTab = useStudioStore((s) => s.activeTab);
  const panelState = useStudioStore((s) => s.panelStates[s.activeTab]);
  const setPanelState = useStudioStore((s) => s.setPanelState);

  const containerRef = useRef<HTMLDivElement>(null);
  const [leftWidth, setLeftWidth] = useState(260);
  const [rightWidth, setRightWidth] = useState(280);
  const [timelineHeight, setTimelineHeight] = useState(280);
  const [dragging, setDragging] = useState<DragTarget>(null);

  useEffect(() => {
    if (!dragging) return;

    const onMove = (e: MouseEvent) => {
      const root = containerRef.current;
      if (!root) return;
      const rect = root.getBoundingClientRect();

      if (dragging === 'left') {
        const next = Math.max(200, Math.min(460, e.clientX - rect.left));
        setLeftWidth(next);
      }

      if (dragging === 'right') {
        const next = Math.max(220, Math.min(520, rect.right - e.clientX));
        setRightWidth(next);
      }

      if (dragging === 'timeline') {
        const next = Math.max(180, Math.min(520, rect.bottom - e.clientY));
        setTimelineHeight(next);
      }
    };

    const onUp = () => setDragging(null);

    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
  }, [dragging]);

  return (
    <div ref={containerRef} className="h-screen w-screen bg-[#0f0f0f] text-white flex flex-col select-none overflow-hidden">
      <div className="h-8 flex-shrink-0">{menuBar}</div>

      <div className="flex-1 min-h-0 flex">
        {!panelState.leftCollapsed && (
          <div className="h-full border-r border-[#2a2a2a] bg-[#141414] overflow-hidden" style={{ width: leftWidth }}>
            {leftSidebar}
          </div>
        )}

        {!panelState.leftCollapsed && (
          <div className="w-1 cursor-col-resize bg-[#232323] hover:bg-[var(--gold)]/80" onMouseDown={() => setDragging('left')} />
        )}

        <div className="flex-1 min-w-0 h-full flex flex-col bg-[#181818]">
          <div className="flex-1 min-h-0 relative">{children}</div>

          {!panelState.timelineCollapsed && (
            <div className="h-1 cursor-row-resize bg-[#232323] hover:bg-[var(--gold)]/80" onMouseDown={() => setDragging('timeline')} />
          )}

          {!panelState.timelineCollapsed && (
            <div className="border-t border-[#2a2a2a] bg-[#121212] overflow-hidden" style={{ height: timelineHeight }}>
              {timeline}
            </div>
          )}
        </div>

        {!panelState.rightCollapsed && (
          <div className="w-1 cursor-col-resize bg-[#232323] hover:bg-[var(--gold)]/80" onMouseDown={() => setDragging('right')} />
        )}

        {!panelState.rightCollapsed && (
          <div className="h-full border-l border-[#2a2a2a] bg-[#141414] overflow-hidden" style={{ width: rightWidth }}>
            {rightSidebar}
          </div>
        )}
      </div>

      <div className="h-6 flex-shrink-0">{statusBar}</div>

      <div className="absolute top-9 left-2 z-40 flex gap-2">
        <button onClick={() => setPanelState(activeTab, { leftCollapsed: !panelState.leftCollapsed })} className="text-[10px] px-2 py-1 rounded bg-[#1f1f1f] border border-[#333] text-[#bbb] hover:text-white">
          {panelState.leftCollapsed ? 'Show Left' : 'Hide Left'}
        </button>
        <button onClick={() => setPanelState(activeTab, { timelineCollapsed: !panelState.timelineCollapsed })} className="text-[10px] px-2 py-1 rounded bg-[#1f1f1f] border border-[#333] text-[#bbb] hover:text-white">
          {panelState.timelineCollapsed ? 'Show Timeline' : 'Hide Timeline'}
        </button>
        <button onClick={() => setPanelState(activeTab, { rightCollapsed: !panelState.rightCollapsed })} className="text-[10px] px-2 py-1 rounded bg-[#1f1f1f] border border-[#333] text-[#bbb] hover:text-white">
          {panelState.rightCollapsed ? 'Show Right' : 'Hide Right'}
        </button>
      </div>
    </div>
  );
}
