'use client';

import React from 'react';
import { selectActiveScene, useStudioStore } from './store';

export default function StatusBar() {
  const scene = useStudioStore(selectActiveScene);
  const currentFrame = useStudioStore((s) => s.currentFrame);

  return (
    <div className="h-6 bg-[#0a0a0a] border-t border-[#222] flex items-center justify-between px-4 text-[10px] text-[#666] select-none z-50">
      <div className="flex items-center space-x-4">
        <span>
          FPS: <span className="text-[#888]">{scene.fps}</span>
        </span>
        <span>
          Frame: <span className="text-[#888]">{currentFrame}</span>
        </span>
        <span>
          Time: <span className="text-[#888]">{(currentFrame / scene.fps).toFixed(2)}s</span>
        </span>
      </div>
      <div className="flex items-center space-x-4">
        <span>Space: Play/Pause</span>
        <span>Shift+1: Fit</span>
        <span>Ctrl+': Grid</span>
        <span>Ctrl+R: Rulers</span>
      </div>
    </div>
  );
}
