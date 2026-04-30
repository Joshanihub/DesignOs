'use client';

import React from 'react';
import { useStudioStore } from './store';

export default function StatusBar() {
  const { project, currentFrame } = useStudioStore();

  return (
    <div className="h-6 bg-[#0a0a0a] border-t border-[#222] flex items-center justify-between px-4 text-[10px] text-[#666] select-none z-50">
      <div className="flex items-center space-x-4">
        <span>FPS: <span className="text-[#888]">{project.fps}</span></span>
        <span>Frame: <span className="text-[#888]">{currentFrame}</span></span>
        <span>Time: <span className="text-[#888]">{(currentFrame / project.fps).toFixed(2)}s</span></span>
      </div>
      <div className="flex items-center space-x-4">
        <span>V: Select</span>
        <span>B: Brush</span>
        <span>P: Pen</span>
        <span>E: Eraser</span>
        <span>Space: Play/Pause</span>
      </div>
    </div>
  );
}
