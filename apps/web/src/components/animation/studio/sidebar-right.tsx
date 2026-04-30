'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useStudioStore, selectActiveScene } from './store';
import { Move, Eye, Sparkles, Wand2, Download, Plus, Trash2, MessageSquare } from 'lucide-react';
import { saveAs } from 'file-saver';
import JSZip from 'jszip';
import WaveSurfer from 'wavesurfer.js';

export default function SidebarRight() {
  const [activeTab, setActiveTab] = useState<'Transform' | 'Appearance' | 'Animation' | 'Effects' | 'Export' | 'Collab'>('Transform');
  const [exportFormat, setExportFormat] = useState<'mp4' | 'webm' | 'gif' | 'lottie' | 'css' | 'gsap' | 'react' | 'spritesheet' | 'image-sequence'>('mp4');
  const [versionNote, setVersionNote] = useState('');
  const [commentText, setCommentText] = useState('');
  const scene = useStudioStore(selectActiveScene);
  const selectedLayerId = useStudioStore((s) => s.selectedLayerId);
  const updateLayer = useStudioStore((s) => s.updateLayer);
  const ensureLayerSystems = useStudioStore((s) => s.ensureLayerSystems);
  const addKeyframe = useStudioStore((s) => s.addKeyframe);
  const currentFrame = useStudioStore((s) => s.currentFrame);
  const stageRef = useStudioStore((s) => s.stageRef);
  const setProjectFps = useStudioStore((s) => s.setProjectFps);
  const project = useStudioStore((s) => s.project);
  const compositorNodes = useStudioStore((s) => s.compositorNodes);
  const addCompositorNode = useStudioStore((s) => s.addCompositorNode);
  const removeCompositorNode = useStudioStore((s) => s.removeCompositorNode);
  const exportQueue = useStudioStore((s) => s.exportQueue);
  const enqueueExport = useStudioStore((s) => s.enqueueExport);
  const setExportJobStatus = useStudioStore((s) => s.setExportJobStatus);
  const clearCompletedExports = useStudioStore((s) => s.clearCompletedExports);
  const versionHistory = useStudioStore((s) => s.versionHistory);
  const setVersionHistory = useStudioStore((s) => s.setVersionHistory);
  const frameComments = useStudioStore((s) => s.frameComments);
  const setFrameComments = useStudioStore((s) => s.setFrameComments);
  const addFrameCommentLocal = useStudioStore((s) => s.addFrameCommentLocal);
  const restoreProjectSnapshot = useStudioStore((s) => s.restoreProjectSnapshot);

  const selectedLayer = scene.layers.find((l) => l.id === selectedLayerId);
  const waveformRef = useRef<HTMLDivElement>(null);
  const wavesurferRef = useRef<WaveSurfer | null>(null);

  useEffect(() => {
    if (selectedLayerId) ensureLayerSystems(selectedLayerId);
  }, [selectedLayerId, ensureLayerSystems]);

  useEffect(() => {
    if (!waveformRef.current || !selectedLayer || selectedLayer.type !== 'audio') return;
    if (wavesurferRef.current) {
      wavesurferRef.current.destroy();
      wavesurferRef.current = null;
    }

    const ws = WaveSurfer.create({
      container: waveformRef.current,
      waveColor: '#8a8a8a',
      progressColor: '#ffd700',
      cursorColor: '#ffd700',
      height: 64,
      normalize: true,
      barWidth: 2,
      barGap: 1,
    });

    if (selectedLayer.audioUrl) ws.load(selectedLayer.audioUrl);
    wavesurferRef.current = ws;

    return () => {
      ws.destroy();
      wavesurferRef.current = null;
    };
  }, [selectedLayer?.id, selectedLayer?.audioUrl, selectedLayer?.type]);

  useEffect(() => {
    let cancelled = false;
    const loadCollab = async () => {
      if (!project?.id) return;
      try {
        const [versionsRes, commentsRes] = await Promise.all([
          fetch(`/api/animation/versions?projectId=${encodeURIComponent(project.id)}`),
          fetch(`/api/animation/comments?projectId=${encodeURIComponent(project.id)}`),
        ]);
        const versionsJson = await versionsRes.json();
        const commentsJson = await commentsRes.json();
        if (cancelled) return;
        if (versionsJson?.success) setVersionHistory(versionsJson.versions || []);
        if (commentsJson?.success) setFrameComments(commentsJson.comments || []);
      } catch {
        // keep local persisted collaboration state
      }
    };
    loadCollab();
    return () => {
      cancelled = true;
    };
  }, [project?.id, setFrameComments, setVersionHistory]);

  const tabs = [
    { id: 'Transform', icon: Move },
    { id: 'Appearance', icon: Eye },
    { id: 'Animation', icon: Sparkles },
    { id: 'Effects', icon: Wand2 },
    { id: 'Export', icon: Download },
    { id: 'Collab', icon: MessageSquare },
  ] as const;

  return (
    <div className="flex-1 flex flex-col min-h-0 select-none text-xs">
      <div className="flex border-b border-[#222] bg-[#0a0a0a] flex-shrink-0">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)} title={tab.id} className={`flex-1 py-2 flex justify-center items-center transition-colors ${activeTab === tab.id ? 'text-[var(--gold)] border-b border-[var(--gold)] bg-[#151515]' : 'text-[#666] hover:text-[#aaa] hover:bg-[#111]'}`}>
              <Icon className="w-4 h-4" />
            </button>
          );
        })}
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-4">
        {selectedLayer || activeTab === 'Collab' || activeTab === 'Export' ? (
          <>
            {selectedLayer ? (
              <div className="border-b border-[#222] pb-2 mb-2">
                <span className="text-[10px] font-bold text-[#666] uppercase tracking-wider">Selected:</span>
                <span className="text-[var(--gold)] font-bold ml-2">{selectedLayer.name}</span>
                <span className="ml-2 text-[#666] uppercase">{selectedLayer.type}</span>
              </div>
            ) : null}

            {activeTab === 'Transform' && selectedLayer && (
              <div className="space-y-4">
                <h4 className="text-[10px] font-bold text-[#888] uppercase tracking-wider">Transform</h4>
                <div className="grid grid-cols-2 gap-2">
                  {['x', 'y', 'rotation', 'scale', 'opacity'].map((prop) => (
                    <div className="space-y-1" key={prop}>
                      <div className="flex justify-between items-center">
                        <label className="text-[#666] text-[10px] uppercase">{prop}</label>
                        <button onClick={() => addKeyframe(selectedLayer.id, prop, currentFrame, prop === 'opacity' ? selectedLayer.opacity : 0)} className="text-[#444] hover:text-[var(--gold)] text-[10px]" title="Keyframe">⏱️</button>
                      </div>
                      <input type="number" defaultValue={prop === 'opacity' ? selectedLayer.opacity : 0} className="w-full bg-[#0d0d0d] border border-[#222] rounded px-2 py-1 text-white font-mono" />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'Appearance' && selectedLayer && (
              <div className="space-y-2">
                <label className="text-[#666] text-[10px] block mb-1">Blend Mode</label>
                <select value={selectedLayer.blendMode} onChange={(e) => updateLayer(selectedLayer.id, { blendMode: e.target.value })} className="w-full bg-[#0d0d0d] border border-[#222] rounded px-1 py-1 text-white">
                  {['normal', 'multiply', 'screen', 'overlay', 'darken', 'lighten', 'difference', 'exclusion'].map((mode) => <option key={mode} value={mode}>{mode}</option>)}
                </select>
                <label className="text-[#666] text-[10px] block">Layer Opacity</label>
                <input type="range" min="0" max="1" step="0.01" value={selectedLayer.opacity} onChange={(e) => updateLayer(selectedLayer.id, { opacity: parseFloat(e.target.value) })} className="w-full accent-[var(--gold)]" />
              </div>
            )}

            {activeTab === 'Animation' && selectedLayer && (
              <div className="space-y-3">
                <label className="text-[#666] text-[10px]">Scene FPS</label>
                <select value={scene.fps} onChange={(e) => setProjectFps(parseInt(e.target.value, 10))} className="w-full bg-[#0d0d0d] border border-[#222] rounded px-2 py-1 text-white">
                  {[24, 25, 30, 60].map((fps) => <option key={fps} value={fps}>{fps}</option>)}
                </select>

                {selectedLayer.type === 'audio' && selectedLayer.audioConfig && (
                  <div className="space-y-2 border-t border-[#222] pt-2">
                    <h5 className="text-[10px] font-bold text-[#888] uppercase tracking-wider">Audio Controls</h5>
                    <div ref={waveformRef} className="w-full rounded border border-[#333] bg-[#0d0d0d]" />
                    <label className="text-[#666] text-[10px]">Volume ({Math.round(selectedLayer.audioConfig.volume * 100)}%)</label>
                    <input type="range" min="0" max="2" step="0.01" value={selectedLayer.audioConfig.volume} onChange={(e) => updateLayer(selectedLayer.id, { audioConfig: { ...selectedLayer.audioConfig!, volume: parseFloat(e.target.value) } })} className="w-full accent-[var(--gold)]" />
                    <label className="text-[#666] text-[10px]">Pan ({selectedLayer.audioConfig.pan.toFixed(2)})</label>
                    <input type="range" min="-1" max="1" step="0.01" value={selectedLayer.audioConfig.pan} onChange={(e) => updateLayer(selectedLayer.id, { audioConfig: { ...selectedLayer.audioConfig!, pan: parseFloat(e.target.value) } })} className="w-full accent-[var(--gold)]" />
                    <div className="grid grid-cols-3 gap-2">
                      <label className="text-[10px] text-[#aaa]"><input type="checkbox" checked={selectedLayer.audioConfig.mute} onChange={(e) => updateLayer(selectedLayer.id, { audioConfig: { ...selectedLayer.audioConfig!, mute: e.target.checked } })} /> Mute</label>
                      <label className="text-[10px] text-[#aaa]"><input type="checkbox" checked={selectedLayer.audioConfig.solo} onChange={(e) => updateLayer(selectedLayer.id, { audioConfig: { ...selectedLayer.audioConfig!, solo: e.target.checked } })} /> Solo</label>
                      <label className="text-[10px] text-[#aaa]"><input type="checkbox" checked={selectedLayer.audioConfig.loop} onChange={(e) => updateLayer(selectedLayer.id, { audioConfig: { ...selectedLayer.audioConfig!, loop: e.target.checked } })} /> Loop</label>
                    </div>
                  </div>
                )}

                {selectedLayer.type === 'lottie' && selectedLayer.lottieConfig && (
                  <div className="space-y-2 border-t border-[#222] pt-2">
                    <h5 className="text-[10px] font-bold text-[#888] uppercase tracking-wider">Lottie Controls</h5>
                    <label className="text-[10px] text-[#aaa]">Loop <input type="checkbox" checked={selectedLayer.lottieConfig.loop} onChange={(e) => updateLayer(selectedLayer.id, { lottieConfig: { ...selectedLayer.lottieConfig!, loop: e.target.checked } })} /></label>
                    <label className="text-[10px] text-[#aaa]">Bounce <input type="checkbox" checked={selectedLayer.lottieConfig.bounce} onChange={(e) => updateLayer(selectedLayer.id, { lottieConfig: { ...selectedLayer.lottieConfig!, bounce: e.target.checked } })} /></label>
                    <label className="text-[#666] text-[10px]">Speed ({selectedLayer.lottieConfig.speed.toFixed(2)}x)</label>
                    <input type="range" min="0.1" max="5" step="0.1" value={selectedLayer.lottieConfig.speed} onChange={(e) => updateLayer(selectedLayer.id, { lottieConfig: { ...selectedLayer.lottieConfig!, speed: parseFloat(e.target.value) } })} className="w-full accent-[var(--gold)]" />
                  </div>
                )}
              </div>
            )}

            {activeTab === 'Effects' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h5 className="text-[10px] font-bold text-[#888] uppercase tracking-wider">Compositor Nodes</h5>
                  <div className="flex gap-1">
                    <button onClick={() => addCompositorNode('blur')} className="p-1 rounded bg-[#1b1b1b] border border-[#333] text-[#bbb]"><Plus className="w-3 h-3" /></button>
                    <button onClick={() => addCompositorNode('colorBalance')} className="px-2 py-1 rounded bg-[#1b1b1b] border border-[#333] text-[#bbb] text-[10px]">Color</button>
                    <button onClick={() => addCompositorNode('noise')} className="px-2 py-1 rounded bg-[#1b1b1b] border border-[#333] text-[#bbb] text-[10px]">Noise</button>
                  </div>
                </div>

                <div className="space-y-2">
                  {compositorNodes.map((node) => (
                    <div key={node.id} className="flex items-center justify-between bg-[#121212] border border-[#2c2c2c] rounded px-2 py-1">
                      <div>
                        <div className="text-[10px] text-white">{node.label}</div>
                        <div className="text-[9px] text-[#666]">{node.type}</div>
                      </div>
                      {node.type !== 'composition' && node.type !== 'output' && (
                        <button onClick={() => removeCompositorNode(node.id)} className="text-red-400"><Trash2 className="w-3 h-3" /></button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'Export' && (
              <div className="space-y-3">
                <h4 className="text-[10px] font-bold text-[#888] uppercase tracking-wider">Export Queue</h4>

                <div className="grid grid-cols-2 gap-2">
                  <select value={exportFormat} onChange={(e) => setExportFormat(e.target.value as any)} className="bg-[#0d0d0d] border border-[#222] rounded px-2 py-1 text-white">
                    <option value="mp4">MP4</option><option value="webm">WebM</option><option value="gif">GIF</option><option value="lottie">Lottie</option><option value="css">CSS</option><option value="gsap">GSAP</option><option value="react">React</option><option value="spritesheet">Spritesheet</option><option value="image-sequence">Image Sequence</option>
                  </select>
                  <button
                    onClick={async () => {
                      const id = enqueueExport({ format: exportFormat, settings: { frame: currentFrame, fps: scene.fps, width: scene.width, height: scene.height } });
                      setExportJobStatus(id, 'processing', 20);
                      try {
                        const res = await fetch('/api/animation/export', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ format: exportFormat, projectId: project.id, frame: currentFrame, scene: { fps: scene.fps, width: scene.width, height: scene.height } }),
                        });
                        if (!res.ok) throw new Error('Export request failed');
                        setExportJobStatus(id, 'completed', 100);
                      } catch {
                        setExportJobStatus(id, 'failed', 100);
                      }
                    }}
                    className="bg-[var(--gold)] text-black font-bold rounded px-2 py-1"
                  >
                    Add Job
                  </button>
                </div>

                <button onClick={clearCompletedExports} className="w-full py-1 rounded bg-[#1b1b1b] border border-[#333] text-[#bbb]">Clear Completed</button>

                <div className="space-y-2 max-h-44 overflow-y-auto">
                  {exportQueue.map((job) => (
                    <div key={job.id} className="border border-[#2a2a2a] rounded p-2 bg-[#111]">
                      <div className="flex justify-between text-[10px]"><span className="text-white uppercase">{job.format}</span><span className={`${job.status === 'completed' ? 'text-green-400' : job.status === 'failed' ? 'text-red-400' : 'text-[#bbb]'}`}>{job.status}</span></div>
                      <div className="mt-1 h-1 bg-[#222] rounded"><div className="h-1 bg-[var(--gold)] rounded" style={{ width: `${job.progress}%` }} /></div>
                    </div>
                  ))}
                </div>

                <button onClick={() => { const blob = new Blob([JSON.stringify(project, null, 2)], { type: 'application/json' }); saveAs(blob, `${project.name || 'animation'}.json`); }} className="w-full py-2 bg-[#222] hover:bg-[#333] text-[var(--gold)] font-bold rounded">Export Project (.json)</button>
                <button onClick={async () => { if (!stageRef) return; const zip = new JSZip(); const dataUrl = stageRef.toDataURL({ pixelRatio: 1 }); const base64Data = dataUrl.replace(/^data:image\/\w+;base64,/, ''); zip.file(`frame_${String(currentFrame).padStart(3, '0')}.png`, base64Data, { base64: true }); const content = await zip.generateAsync({ type: 'blob' }); saveAs(content, `${project.name || 'animation'}_sequence.zip`); }} className="w-full py-2 bg-[#0d0d0d] border border-[#222] hover:border-[var(--gold)] text-white rounded">Export PNG Sequence (.zip)</button>
              </div>
            )}

            {activeTab === 'Collab' && (
              <div className="space-y-4">
                <div className="space-y-2 border border-[#222] rounded p-2 bg-[#101010]">
                  <h5 className="text-[10px] font-bold text-[#888] uppercase tracking-wider">Versions</h5>
                  <div className="flex gap-2">
                    <input value={versionNote} onChange={(e) => setVersionNote(e.target.value)} placeholder="Version note" className="flex-1 bg-[#0d0d0d] border border-[#2a2a2a] rounded px-2 py-1 text-white" />
                    <button
                      onClick={async () => {
                        try {
                          const res = await fetch('/api/animation/versions', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ projectId: project.id, snapshot: project, note: versionNote || undefined }),
                          });
                          const json = await res.json();
                          if (json?.success && json.version) {
                            setVersionHistory([json.version, ...versionHistory]);
                            setVersionNote('');
                          }
                        } catch {}
                      }}
                      className="px-2 py-1 rounded bg-[var(--gold)] text-black font-bold"
                    >
                      Save
                    </button>
                  </div>
                  <div className="max-h-32 overflow-y-auto space-y-1">
                    {versionHistory.map((v: any) => (
                      <div key={v.id} className="border border-[#2a2a2a] rounded p-2 bg-[#141414]">
                        <div className="text-[10px] text-white">{v.name}</div>
                        <div className="text-[9px] text-[#777]">{new Date(v.createdAt).toLocaleString()}</div>
                        {v.note ? <div className="text-[10px] text-[#bbb] mt-1">{v.note}</div> : null}
                        <button
                          onClick={async () => {
                            try {
                              const res = await fetch(`/api/animation/versions?projectId=${encodeURIComponent(project.id)}`);
                              const json = await res.json();
                              const full = (json?.versions || []).find((x: any) => x.id === v.id);
                              if (full?.snapshot) restoreProjectSnapshot(full.snapshot);
                            } catch {}
                          }}
                          className="mt-1 text-[10px] text-[var(--gold)] hover:underline"
                        >
                          Restore Snapshot
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-2 border border-[#222] rounded p-2 bg-[#101010]">
                  <h5 className="text-[10px] font-bold text-[#888] uppercase tracking-wider">Frame Comments</h5>
                  <div className="flex gap-2">
                    <input value={commentText} onChange={(e) => setCommentText(e.target.value)} placeholder={`Comment @ frame ${currentFrame}`} className="flex-1 bg-[#0d0d0d] border border-[#2a2a2a] rounded px-2 py-1 text-white" />
                    <button
                      onClick={async () => {
                        if (!commentText.trim()) return;
                        let posted = false;
                        try {
                          const res = await fetch('/api/animation/comments', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ projectId: project.id, frame: currentFrame, message: commentText.trim() }),
                          });
                          const json = await res.json();
                          if (json?.success && json?.comment) {
                            setFrameComments([...frameComments, json.comment]);
                            posted = true;
                          }
                        } catch {}
                        if (!posted) addFrameCommentLocal({ frame: currentFrame, message: commentText.trim() });
                        setCommentText('');
                      }}
                      className="px-2 py-1 rounded bg-[var(--gold)] text-black font-bold"
                    >
                      Add
                    </button>
                  </div>
                  <div className="max-h-40 overflow-y-auto space-y-1">
                    {frameComments
                      .slice()
                      .sort((a, b) => a.frame - b.frame)
                      .map((c) => (
                        <div key={c.id} className="border border-[#2a2a2a] rounded p-2 bg-[#141414]">
                          <div className="text-[10px] text-[var(--gold)]">Frame {c.frame}</div>
                          <div className="text-[10px] text-white">{c.message}</div>
                        </div>
                      ))}
                  </div>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="text-center text-[#444] mt-10">No Layer Selected</div>
        )}
      </div>
    </div>
  );
}
