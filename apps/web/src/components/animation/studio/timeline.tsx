'use client';

import React, { useMemo, useRef } from 'react';
import { useStudioStore, selectActiveScene } from './store';
import { Eye, EyeOff, Lock, Unlock, Plus, Trash2, Circle, Scissors, Copy, ClipboardPaste, Flag } from 'lucide-react';
import GraphEditor from './graph-editor';

export default function TimelinePanel() {
  const scene = useStudioStore(selectActiveScene);
  const currentFrame = useStudioStore((s) => s.currentFrame);
  const setCurrentFrame = useStudioStore((s) => s.setCurrentFrame);
  const selectedLayerId = useStudioStore((s) => s.selectedLayerId);
  const setSelectedLayerId = useStudioStore((s) => s.setSelectedLayerId);
  const addLayer = useStudioStore((s) => s.addLayer);
  const removeLayer = useStudioStore((s) => s.removeLayer);
  const updateLayer = useStudioStore((s) => s.updateLayer);
  const addKeyframe = useStudioStore((s) => s.addKeyframe);
  const activeTab = useStudioStore((s) => s.activeTab);
  const aiInbetween = useStudioStore((s) => s.aiInbetween);
  const inPoint = useStudioStore((s) => s.inPoint);
  const outPoint = useStudioStore((s) => s.outPoint);
  const setInPoint = useStudioStore((s) => s.setInPoint);
  const setOutPoint = useStudioStore((s) => s.setOutPoint);
  const playWorkAreaOnly = useStudioStore((s) => s.playWorkAreaOnly);
  const togglePlayWorkAreaOnly = useStudioStore((s) => s.togglePlayWorkAreaOnly);
  const markers = useStudioStore((s) => s.markers);
  const addMarker = useStudioStore((s) => s.addMarker);
  const selectedKeyframes = useStudioStore((s) => s.selectedKeyframes);
  const setSelectedKeyframes = useStudioStore((s) => s.setSelectedKeyframes);
  const moveSelectedKeyframes = useStudioStore((s) => s.moveSelectedKeyframes);
  const deleteSelectedKeyframes = useStudioStore((s) => s.deleteSelectedKeyframes);
  const copySelectedKeyframes = useStudioStore((s) => s.copySelectedKeyframes);
  const pasteKeyframesAt = useStudioStore((s) => s.pasteKeyframesAt);
  const frameComments = useStudioStore((s) => s.frameComments);

  const totalFrames = scene.duration * scene.fps;
  const timelineRef = useRef<HTMLDivElement>(null);
  const marks = useMemo(() => Array.from({ length: Math.ceil(totalFrames / 5) }).map((_, i) => i * 5), [totalFrames]);

  const handleTimelineClick = (e: React.MouseEvent) => {
    if (!timelineRef.current) return;
    const rect = timelineRef.current.getBoundingClientRect();
    const clickedFrame = Math.floor(((e.clientX - rect.left) / rect.width) * totalFrames);
    setCurrentFrame(Math.max(0, Math.min(totalFrames, clickedFrame)));
  };

  if (activeTab === 'Graph') return <GraphEditor />;

  return (
    <div className="flex-1 flex flex-col min-h-0 text-xs select-none h-full bg-[#111]">
      <div className="h-9 bg-[#0a0a0a] border-b border-[#222] flex items-center justify-between px-2 flex-shrink-0 gap-2">
        <div className="flex items-center space-x-2">
          <button onClick={() => addLayer('drawing')} className="flex items-center space-x-1 bg-[#222] hover:bg-[#333] px-2 py-1 rounded text-[#aaa] hover:text-white"><Plus className="w-3.5 h-3.5" /><span>Layer</span></button>
          <button onClick={() => selectedLayerId && addKeyframe(selectedLayerId, 'opacity', currentFrame, scene.layers.find((l) => l.id === selectedLayerId)?.opacity ?? 1)} className="flex items-center space-x-1 bg-[#222] hover:bg-[#333] px-2 py-1 rounded text-[#aaa] hover:text-white"><Circle className="w-3.5 h-3.5 text-[var(--gold)]" /><span>Keyframe</span></button>
          <button onClick={() => selectedLayerId && aiInbetween(selectedLayerId)} className="flex items-center space-x-1 bg-[#222] hover:bg-[#333] px-2 py-1 rounded text-[var(--gold)] hover:text-white"><Plus className="w-3.5 h-3.5" /><span>AI Inbetween</span></button>
          <button onClick={() => addMarker(currentFrame)} className="flex items-center space-x-1 bg-[#222] hover:bg-[#333] px-2 py-1 rounded text-[#aaa]"><Flag className="w-3.5 h-3.5" /><span>Marker</span></button>
        </div>

        <div className="flex items-center gap-2 text-[#888]">
          <button onClick={() => setInPoint(currentFrame)} className="px-2 py-1 rounded bg-[#1b1b1b] border border-[#333]">I: {inPoint}</button>
          <button onClick={() => setOutPoint(currentFrame)} className="px-2 py-1 rounded bg-[#1b1b1b] border border-[#333]">O: {outPoint}</button>
          <button onClick={togglePlayWorkAreaOnly} className={`px-2 py-1 rounded border ${playWorkAreaOnly ? 'bg-[var(--gold)] text-black border-[var(--gold)]' : 'bg-[#1b1b1b] border-[#333]'}`}>Work Area</button>
        </div>

        <div className="flex items-center gap-1">
          <button onClick={() => moveSelectedKeyframes(-1)} className="p-1 rounded bg-[#1b1b1b] border border-[#333] text-[#bbb]"><Scissors className="w-3.5 h-3.5" /></button>
          <button onClick={copySelectedKeyframes} className="p-1 rounded bg-[#1b1b1b] border border-[#333] text-[#bbb]"><Copy className="w-3.5 h-3.5" /></button>
          <button onClick={() => pasteKeyframesAt(currentFrame)} className="p-1 rounded bg-[#1b1b1b] border border-[#333] text-[#bbb]"><ClipboardPaste className="w-3.5 h-3.5" /></button>
          <button onClick={deleteSelectedKeyframes} className="p-1 rounded bg-[#1b1b1b] border border-[#333] text-red-400"><Trash2 className="w-3.5 h-3.5" /></button>
          <div className="text-[#666] font-mono ml-2">{currentFrame} / {totalFrames}</div>
        </div>
      </div>

      <div className="flex-1 flex min-h-0 overflow-hidden">
        <div className="w-[220px] border-r border-[#222] flex flex-col flex-shrink-0 bg-[#151515] overflow-y-auto">
          {scene.layers.map((layer) => (
            <div key={layer.id} onClick={() => setSelectedLayerId(layer.id)} className={`h-8 border-b border-[#222] flex items-center justify-between px-2 cursor-pointer transition-colors ${selectedLayerId === layer.id ? 'bg-[var(--gold)]/10 text-[var(--gold)]' : 'hover:bg-[#1a1a1a]'}`}>
              <div className="flex items-center space-x-2 truncate"><div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: layer.color }} /><span className="truncate">{layer.name}</span></div>
              <div className="flex items-center space-x-1 text-[#666]">
                <button onClick={(e) => (e.stopPropagation(), updateLayer(layer.id, { visible: !layer.visible }))} className="hover:text-white">{layer.visible ? <Eye className="w-3.5 h-3.5 text-[var(--gold)]" /> : <EyeOff className="w-3.5 h-3.5 text-[#444]" />}</button>
                <button onClick={(e) => (e.stopPropagation(), updateLayer(layer.id, { locked: !layer.locked }))} className="hover:text-white">{layer.locked ? <Lock className="w-3.5 h-3.5 text-red-500" /> : <Unlock className="w-3.5 h-3.5 text-[#444]" />}</button>
                <button onClick={(e) => (e.stopPropagation(), removeLayer(layer.id))} className="hover:text-red-500"><Trash2 className="w-3.5 h-3.5" /></button>
              </div>
            </div>
          ))}
        </div>

        <div ref={timelineRef} onClick={handleTimelineClick} className="flex-1 bg-[#0d0d0d] overflow-x-auto overflow-y-auto relative cursor-pointer select-none">
          <div className="h-6 bg-[#0a0a0a] border-b border-[#222] flex sticky top-0 z-20">
            {marks.map((mark) => (
              <div key={mark} className="border-l border-[#222] h-full text-[8px] text-[#444] pl-1 pt-1 font-mono flex-shrink-0" style={{ width: `${(100 / totalFrames) * 5}%`, minWidth: '40px' }}>{mark}</div>
            ))}
            {markers.map((m) => <div key={m.id} className="absolute top-0 h-6 w-[2px]" style={{ left: `${(m.frame / totalFrames) * 100}%`, background: m.color }} title={m.name} />)}
            {frameComments.map((c) => (
              <button
                key={c.id}
                onClick={(e) => {
                  e.stopPropagation();
                  setCurrentFrame(c.frame);
                }}
                className="absolute top-0 h-6 w-2 -translate-x-1/2 text-[#ffd700]"
                style={{ left: `${(c.frame / totalFrames) * 100}%` }}
                title={`Frame ${c.frame}: ${c.message}`}
              >
                <Flag className="w-2.5 h-2.5 mt-[1px]" />
              </button>
            ))}
          </div>

          <div className="absolute top-6 bottom-0 bg-[var(--gold)]/10 pointer-events-none" style={{ left: `${(inPoint / totalFrames) * 100}%`, width: `${((outPoint - inPoint) / totalFrames) * 100}%` }} />

          <div className="flex flex-col relative z-10">
            {scene.layers.map((layer) => (
              <div key={layer.id} className="h-8 border-b border-[#222] relative flex items-center">
                <div className="absolute top-1/2 -translate-y-1/2 h-2 bg-[#333] rounded" style={{ left: `${(layer.startFrame / totalFrames) * 100}%`, width: `${((layer.endFrame - layer.startFrame) / totalFrames) * 100}%` }} />
                {Object.entries(layer.keyframes).flatMap(([prop, kfs]) =>
                  kfs.map((kf) => {
                    const selected = selectedKeyframes.some((s) => s.keyframeId === kf.id);
                    return (
                      <button
                        key={kf.id}
                        onClick={(e) => {
                          e.stopPropagation();
                          if (e.shiftKey) {
                            const exists = selectedKeyframes.some((s) => s.keyframeId === kf.id);
                            if (exists) setSelectedKeyframes(selectedKeyframes.filter((s) => s.keyframeId !== kf.id));
                            else setSelectedKeyframes([...selectedKeyframes, { layerId: layer.id, property: prop, keyframeId: kf.id }]);
                          } else {
                            setSelectedKeyframes([{ layerId: layer.id, property: prop, keyframeId: kf.id }]);
                          }
                        }}
                        className={`absolute w-3 h-3 rotate-45 border z-10 ${selected ? 'bg-white border-[var(--gold)]' : 'bg-[var(--gold)] border-black'}`}
                        style={{ left: `${(kf.frame / totalFrames) * 100}%`, transform: 'translate(-50%, -50%)', top: '50%' }}
                        title={`${prop}: ${kf.value}`}
                      />
                    );
                  }),
                )}
              </div>
            ))}
          </div>

          <div className="absolute top-0 bottom-0 w-px bg-red-500 z-30 pointer-events-none" style={{ left: `${(currentFrame / totalFrames) * 100}%` }}><div className="w-2 h-2 bg-red-500 rounded-full -translate-x-1/2" /></div>
        </div>
      </div>
    </div>
  );
}
