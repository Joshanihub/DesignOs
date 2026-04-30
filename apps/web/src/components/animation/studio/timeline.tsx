'use client';

import React, { useRef } from 'react';
import { useStudioStore } from './store';
import { Eye, EyeOff, Lock, Unlock, Plus, Trash2, Circle } from 'lucide-react';
import GraphEditor from './graph-editor';


export default function TimelinePanel() {
  const {
    project,
    currentFrame,
    setCurrentFrame,
    selectedLayerId,
    setSelectedLayerId,
    addLayer,
    removeLayer,
    updateLayer,
    addKeyframe,
    activeTab,
    aiInbetween
  } = useStudioStore();





  const totalFrames = project.duration * project.fps;
  const timelineRef = useRef<HTMLDivElement>(null);

  const handleTimelineClick = (e: React.MouseEvent) => {
    if (!timelineRef.current) return;
    const rect = timelineRef.current.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const frameWidth = rect.width / totalFrames;
    const clickedFrame = Math.floor(clickX / frameWidth);
    setCurrentFrame(Math.max(0, Math.min(totalFrames, clickedFrame)));
  };

  if (activeTab === 'Graph') return <GraphEditor />;

  return (
    <div className="flex-1 flex flex-col min-h-0 text-xs select-none h-full bg-[#111]">

      {/* Toolbar */}
      <div className="h-8 bg-[#0a0a0a] border-b border-[#222] flex items-center justify-between px-2 flex-shrink-0">
        <div className="flex items-center space-x-2">
          <button
            onClick={() => addLayer('drawing')}
            className="flex items-center space-x-1 bg-[#222] hover:bg-[#333] px-2 py-1 rounded text-[#aaa] hover:text-white"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Layer</span>
          </button>
          <button
            onClick={() => {
              if (selectedLayerId) {
                const layer = project.layers.find(l => l.id === selectedLayerId);
                const value = layer ? layer.opacity : 1;
                addKeyframe(selectedLayerId, 'opacity', currentFrame, value);
              }
            }}
            className="flex items-center space-x-1 bg-[#222] hover:bg-[#333] px-2 py-1 rounded text-[#aaa] hover:text-white"
          >
            <Circle className="w-3.5 h-3.5 text-[var(--gold)]" />
            <span>Keyframe</span>
          </button>
          <button
            onClick={() => {
              if (selectedLayerId) aiInbetween(selectedLayerId);
            }}
            className="flex items-center space-x-1 bg-[#222] hover:bg-[#333] px-2 py-1 rounded text-[var(--gold)] hover:text-white"
            title="AI Inbetween frames between previous and next keyframes"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>AI Inbetween</span>
          </button>
        </div>


        <div className="text-[#666] font-mono">
          {currentFrame} / {totalFrames} frames
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex min-h-0 overflow-hidden">
        {/* Track Headers (Left) */}
        <div className="w-[200px] border-r border-[#222] flex flex-col flex-shrink-0 bg-[#151515] overflow-y-auto">
          {project.layers.map(layer => (
            <div
              key={layer.id}
              onClick={() => setSelectedLayerId(layer.id)}
              className={`h-8 border-b border-[#222] flex items-center justify-between px-2 cursor-pointer transition-colors ${selectedLayerId === layer.id ? 'bg-[var(--gold)]/10 text-[var(--gold)]' : 'hover:bg-[#1a1a1a]'
                }`}
            >
              <div className="flex items-center space-x-2 truncate">
                <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: layer.color }} />
                <span className="truncate">{layer.name}</span>
              </div>
              <div className="flex items-center space-x-1 text-[#666]">
                <button onClick={(e) => { e.stopPropagation(); updateLayer(layer.id, { visible: !layer.visible }); }} className="hover:text-white">
                  {layer.visible ? <Eye className="w-3.5 h-3.5 text-[var(--gold)]" /> : <EyeOff className="w-3.5 h-3.5 text-[#444]" />}
                </button>
                <button onClick={(e) => { e.stopPropagation(); updateLayer(layer.id, { locked: !layer.locked }); }} className="hover:text-white">
                  {layer.locked ? <Lock className="w-3.5 h-3.5 text-red-500" /> : <Unlock className="w-3.5 h-3.5 text-[#444]" />}
                </button>

                <button onClick={(e) => { e.stopPropagation(); removeLayer(layer.id); }} className="hover:text-red-500">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Keyframe Tracks (Right) */}
        <div
          ref={timelineRef}
          onClick={handleTimelineClick}
          className="flex-1 bg-[#0d0d0d] overflow-x-auto overflow-y-auto relative cursor-pointer select-none"
        >
          {/* Time Ruler */}
          <div className="h-6 bg-[#0a0a0a] border-b border-[#222] flex sticky top-0 z-10">
            {Array.from({ length: Math.ceil(totalFrames / 5) }).map((_, i) => (
              <div
                key={i}
                className="border-l border-[#222] h-full text-[8px] text-[#444] pl-1 pt-1 font-mono flex-shrink-0"
                style={{ width: `${(100 / totalFrames) * 5}%`, minWidth: '40px' }}
              >
                {i * 5}
              </div>
            ))}
          </div>

          {/* Tracks */}
          <div className="flex flex-col">
            {project.layers.map(layer => (
              <div key={layer.id} className="h-8 border-b border-[#222] relative flex items-center">
                {/* Keyframes dots would go here */}
                {Object.keys(layer.keyframes).map(prop => (
                  layer.keyframes[prop].map(kf => (
                    <div
                      key={kf.id}
                      className="absolute w-3 h-3 bg-[var(--gold)] rotate-45 border border-black z-10"
                      style={{ left: `${(kf.frame / totalFrames) * 100}%`, transform: 'translate(-50%, -50%)', top: '50%' }}
                      title={`${prop}: ${kf.value}`}
                    />
                  ))
                ))}
              </div>
            ))}
          </div>

          {/* Playhead */}
          <div
            className="absolute top-0 bottom-0 w-px bg-red-500 z-20 pointer-events-none"
            style={{ left: `${(currentFrame / totalFrames) * 100}%` }}
          >
            <div className="w-2 h-2 bg-red-500 rounded-full -translate-x-1/2" />
          </div>
        </div>
      </div>
    </div>
  );
}
