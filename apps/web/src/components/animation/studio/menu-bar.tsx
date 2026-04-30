'use client';

import React from 'react';
import { useStudioStore, WorkspaceTab } from './store';
import { Play, Pause, SkipBack, SkipForward, Video, Share2, Settings, Home } from 'lucide-react';

export default function MenuBar() {
  const { 
    activeTab, 
    setActiveTab, 
    project, 
    currentFrame, 
    isPlaying, 
    setIsPlaying,
    setCurrentFrame
  } = useStudioStore();

  const tabs: WorkspaceTab[] = ['Draw', 'Rig', 'Animate', 'Graph', 'Motion', 'Effects', 'Render', 'Sound'];

  return (
    <div className="h-8 bg-[#111] border-b border-[#222] flex items-center justify-between px-2 text-xs select-none z-50">
      {/* Left: Logo & Project Name */}
      <div className="flex items-center space-x-4 w-[260px]">
        <div className="flex items-center space-x-1 text-[var(--gold)] font-bold">
          <Home className="w-3.5 h-3.5 cursor-pointer hover:text-white transition-colors" onClick={() => window.location.href = '/dashboard'} />
          <span className="hidden sm:inline">DesignOS</span>
        </div>
        <input 
          type="text" 
          value={project.name} 
          onChange={(e) => useStudioStore.setState(state => ({ project: { ...state.project, name: e.target.value } }))}

          className="bg-transparent border-none outline-none text-white font-medium focus:bg-[#222] px-1 py-0.5 rounded w-32 truncate"
        />
      </div>

      {/* Center: Workspace Tabs & Playback */}
      <div className="flex items-center space-x-6 flex-1 justify-center">
        <div className="flex items-center bg-[#000] rounded-md border border-[#222] p-0.5">
          {tabs.map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-3 py-1 rounded-sm text-[10px] font-bold uppercase tracking-wider transition-all ${
                activeTab === tab 
                  ? 'bg-[var(--gold)] text-black' 
                  : 'text-[#888] hover:text-white hover:bg-[#1a1a1a]'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="flex items-center space-x-2 bg-[#000] px-2 py-1 rounded border border-[#222]">
          <button onClick={() => setCurrentFrame(0)} className="text-[#888] hover:text-white"><SkipBack className="w-3.5 h-3.5" /></button>
          <button onClick={() => setIsPlaying(!isPlaying)} className="text-[var(--gold)] hover:scale-110 transition-transform">
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          </button>
          <button onClick={() => setCurrentFrame(Math.min(project.duration * project.fps, currentFrame + 1))} className="text-[#888] hover:text-white"><SkipForward className="w-3.5 h-3.5" /></button>
          <span className="font-mono text-[10px] text-[var(--gold)] w-12 text-center">
            {String(currentFrame).padStart(4, '0')}
          </span>
        </div>
      </div>

      {/* Right: FPS & Actions */}
      <div className="flex items-center space-x-3 justify-end w-[280px]">
        <div className="text-[10px] font-mono text-[#888] bg-[#000] px-1.5 py-0.5 rounded border border-[#222]">
          {project.fps} FPS
        </div>
        <button className="flex items-center space-x-1 bg-[var(--gold)] text-black px-2 py-1 rounded font-bold hover:bg-[#cca300] transition-colors">
          <Video className="w-3.5 h-3.5" />
          <span>Render</span>
        </button>
        <button className="text-[#888] hover:text-white"><Share2 className="w-4 h-4" /></button>
        <button className="text-[#888] hover:text-white"><Settings className="w-4 h-4" /></button>
      </div>
    </div>
  );
}
