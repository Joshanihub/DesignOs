'use client';

import React, { useState } from 'react';
import { useStudioStore } from './store';
import { Move, Eye, Sparkles, Wand2, Download } from 'lucide-react';
import { saveAs } from 'file-saver';
import JSZip from 'jszip';


export default function SidebarRight() {
  const [activeTab, setActiveTab] = useState<'Transform' | 'Appearance' | 'Animation' | 'Effects' | 'Export'>('Transform');
  const { selectedLayerId, project, updateLayer, addKeyframe, currentFrame, stageRef } = useStudioStore();



  const selectedLayer = project.layers.find(l => l.id === selectedLayerId);

  const tabs = [
    { id: 'Transform', icon: Move },
    { id: 'Appearance', icon: Eye },
    { id: 'Animation', icon: Sparkles },
    { id: 'Effects', icon: Wand2 },
    { id: 'Export', icon: Download },
  ] as const;

  return (
    <div className="flex-1 flex flex-col min-h-0 select-none text-xs">
      {/* Tabs */}
      <div className="flex border-b border-[#222] bg-[#0a0a0a] flex-shrink-0">
        {tabs.map(tab => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              title={tab.id}
              className={`flex-1 py-2 flex justify-center items-center transition-colors ${
                activeTab === tab.id 
                  ? 'text-[var(--gold)] border-b border-[var(--gold)] bg-[#151515]' 
                  : 'text-[#666] hover:text-[#aaa] hover:bg-[#111]'
              }`}
            >
              <Icon className="w-4 h-4" />
            </button>
          );
        })}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-3 space-y-4">
        {selectedLayer ? (
          <>
            <div className="border-b border-[#222] pb-2 mb-2">
              <span className="text-[10px] font-bold text-[#666] uppercase tracking-wider">Selected:</span>
              <span className="text-[var(--gold)] font-bold ml-2">{selectedLayer.name}</span>
            </div>

            {activeTab === 'Transform' && (
              <div className="space-y-4">
                <h4 className="text-[10px] font-bold text-[#888] uppercase tracking-wider">Transform</h4>
                
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <div className="flex justify-between items-center">
                      <label className="text-[#666] text-[10px]">X</label>
                      <button 
                        onClick={() => addKeyframe(selectedLayer.id, 'x', currentFrame, 0)}
                        className="text-[#444] hover:text-[var(--gold)] text-[10px]"
                        title="Keyframe"
                      >
                        ⏱️
                      </button>
                    </div>
                    <input 
                      type="number"
                      value={0}
                      onChange={() => {}}
                      className="w-full bg-[#0d0d0d] border border-[#222] rounded px-2 py-1 text-white font-mono"
                    />
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between items-center">
                      <label className="text-[#666] text-[10px]">Y</label>
                      <button 
                        onClick={() => addKeyframe(selectedLayer.id, 'y', currentFrame, 0)}
                        className="text-[#444] hover:text-[var(--gold)] text-[10px]"
                        title="Keyframe"
                      >
                        ⏱️
                      </button>
                    </div>
                    <input 
                      type="number"
                      value={0}
                      onChange={() => {}}
                      className="w-full bg-[#0d0d0d] border border-[#222] rounded px-2 py-1 text-white font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <div className="flex justify-between items-center">
                      <label className="text-[#666] text-[10px]">Opacity</label>
                      <button 
                        onClick={() => addKeyframe(selectedLayer.id, 'opacity', currentFrame, selectedLayer.opacity)}
                        className="text-[#444] hover:text-[var(--gold)] text-[10px]"
                        title="Keyframe"
                      >
                        ⏱️
                      </button>
                    </div>
                    <input 
                      type="number" min="0" max="1" step="0.1"
                      value={selectedLayer.opacity}
                      onChange={(e) => updateLayer(selectedLayer.id, { opacity: parseFloat(e.target.value) })}
                      className="w-full bg-[#0d0d0d] border border-[#222] rounded px-2 py-1 text-white font-mono"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[#666] text-[10px] block mb-1">Blend Mode</label>
                    <select
                      value={selectedLayer.blendMode}
                      onChange={(e) => updateLayer(selectedLayer.id, { blendMode: e.target.value })}
                      className="w-full bg-[#0d0d0d] border border-[#222] rounded px-1 py-1 text-white"
                    >
                      <option value="normal">Normal</option>
                      <option value="multiply">Multiply</option>
                      <option value="screen">Screen</option>
                      <option value="overlay">Overlay</option>
                    </select>
                  </div>
                </div>
              </div>
            )}


            {activeTab === 'Appearance' && (
              <div className="text-[#444] text-center mt-4">Appearance Settings</div>
            )}

            {activeTab === 'Animation' && (
              <div className="text-[#444] text-center mt-4">Animation Settings</div>
            )}

            {activeTab === 'Effects' && (
              <div className="text-[#444] text-center mt-4">Layer Effects</div>
            )}

            {activeTab === 'Export' && (
              <div className="space-y-3">
                <h4 className="text-[10px] font-bold text-[#888] uppercase tracking-wider">Export</h4>
                
                <button
                  onClick={() => {
                    const blob = new Blob([JSON.stringify(project, null, 2)], { type: 'application/json' });
                    saveAs(blob, `${project.name || 'animation'}.json`);
                  }}
                  className="w-full py-2 bg-[#222] hover:bg-[#333] text-[var(--gold)] font-bold rounded flex items-center justify-center space-x-2"
                >
                  <span>Export Project (.json)</span>
                </button>

                <button
                  onClick={async () => {
                    if (!stageRef) return alert('Stage not ready');
                    try {
                      const zip = new JSZip();
                      const dataUrl = stageRef.toDataURL();
                      const base64Data = dataUrl.replace(/^data:image\/\w+;base64,/, "");
                      zip.file(`frame_${currentFrame}.png`, base64Data, { base64: true });
                      
                      const content = await zip.generateAsync({ type: 'blob' });
                      saveAs(content, `${project.name || 'animation'}_sequence.zip`);
                    } catch (err) {
                      console.error('Export failed:', err);
                    }
                  }}
                  className="w-full py-2 bg-[#0d0d0d] border border-[#222] hover:border-[var(--gold)] text-white rounded flex items-center justify-center space-x-2"
                >
                  <span>Export PNG Sequence (.zip)</span>
                </button>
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
