'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useUnifiedAuth } from '@/hooks/use-unified-auth';
import StudioLayout from './studio/layout';
import MenuBar from './studio/menu-bar';
import StatusBar from './studio/status-bar';
import SidebarLeft from './studio/sidebar-left';
import SidebarRight from './studio/sidebar-right';
import TimelinePanel from './studio/timeline';
import CanvasWrapper from './studio/canvas-wrapper';
import { selectActiveScene, useStudioStore } from './studio/store';
import { interpolateKeyframes } from './studio/interpolate';
import { useGlobalShortcuts } from './studio/shortcut-manager';

interface AnimationStudioProps {
  project?: any;
}

export default function AnimationStudio({ project }: AnimationStudioProps) {
  const { isSignedIn, isLoading } = useUnifiedAuth();
  const aiPromptOpen = useStudioStore((s) => s.aiPromptOpen);
  const aiPromptText = useStudioStore((s) => s.aiPromptText);
  const setAiPromptText = useStudioStore((s) => s.setAiPromptText);
  const toggleAiPrompt = useStudioStore((s) => s.toggleAiPrompt);
  const selectedLayerId = useStudioStore((s) => s.selectedLayerId);
  const applyPresetToLayer = useStudioStore((s) => s.applyPresetToLayer);
  const currentFrame = useStudioStore((s) => s.currentFrame);

  useEffect(() => {
    if (project) {
      useStudioStore.setState({ project });
    }
  }, [project]);

  const saveCurrentProject = async (note: string) => {
    const res = await fetch('/api/animation/save', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ project: useStudioStore.getState().project, note }),
    });

    if (!res.ok) return;
    const data = await res.json();
    if (data?.project?.id) {
      useStudioStore.setState({ project: data.project });
      const url = new URL(window.location.href);
      url.searchParams.set('id', data.project.id);
      window.history.replaceState({}, '', url.toString());
    }
  };

  useGlobalShortcuts();

  useEffect(() => {
    let animationId: number;
    let lastTick = performance.now();

    const loop = (now: number) => {
      const state = useStudioStore.getState();
      const scene = selectActiveScene(state);
      const totalFrames = scene.duration * scene.fps;
      const frameDurationMs = 1000 / scene.fps;

      if (state.isPlaying && now - lastTick >= frameDurationMs) {
        const rangeStart = state.playWorkAreaOnly ? state.inPoint : 0;
        const rangeEnd = state.playWorkAreaOnly ? state.outPoint : Math.max(1, totalFrames - 1);
        const nextFrame = state.currentFrame >= rangeEnd ? rangeStart : state.currentFrame + 1;
        const cameraLayer = scene.layers.find((l: any) => l.type === 'camera');
        if (cameraLayer) {
          const camX = interpolateKeyframes(cameraLayer.keyframes?.x, nextFrame, 0);
          const camY = interpolateKeyframes(cameraLayer.keyframes?.y, nextFrame, 0);
          const camZoom = interpolateKeyframes(cameraLayer.keyframes?.zoom, nextFrame, 1);
          const shake = cameraLayer.cameraConfig?.shake ?? 0;
          const sx = shake > 0 ? (Math.sin(nextFrame * 0.73) * 6 + Math.cos(nextFrame * 0.27) * 4) * shake : 0;
          const sy = shake > 0 ? (Math.cos(nextFrame * 0.81) * 6 + Math.sin(nextFrame * 0.33) * 4) * shake : 0;
          useStudioStore.setState({
            currentFrame: nextFrame,
            viewport: { ...state.viewport, x: camX + sx, y: camY + sy, zoom: camZoom },
          });
        } else {
          useStudioStore.setState({ currentFrame: nextFrame });
        }
        lastTick = now;
      }

      animationId = requestAnimationFrame(loop);
    };

    animationId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animationId);
  }, []);

  useEffect(() => {
    if (!isSignedIn) return;

    const interval = window.setInterval(async () => {
      try {
        await saveCurrentProject('Auto-save 60s');
      } catch {
        // local persisted state remains source of truth if API sync fails
      }
    }, 60000);

    return () => window.clearInterval(interval);
  }, [isSignedIn]);

  const aiSuggestions = useMemo(() => {
    const text = aiPromptText.toLowerCase();
    if (text.includes('bounce')) return ['bounceIn', 'pulse'];
    if (text.includes('rotate')) return ['rotateIn', 'floatLoop'];
    if (text.includes('fade')) return ['fadeIn', 'fadeOut'];
    if (text.includes('slide')) return ['slideRight', 'floatLoop'];
    return ['zoomIn', 'fadeIn', 'pulse'];
  }, [aiPromptText]);

  const applyAiPrompt = async () => {
    if (!selectedLayerId) return;
    const [first] = aiSuggestions;
    applyPresetToLayer(selectedLayerId, first, currentFrame);
    try {
      await saveCurrentProject(`AI prompt: ${aiPromptText}`);
    } catch {}
    toggleAiPrompt(false);
    setAiPromptText('');
  };

  if (isLoading) return <div className="h-screen flex items-center justify-center bg-[#111] text-[var(--gold)] font-bold">Loading Studio...</div>;
  if (!isSignedIn) return <div className="h-screen flex items-center justify-center bg-[#111] text-white">Sign in required to access Animation Studio</div>;

  return (
    <>
      <StudioLayout
        menuBar={<MenuBar />}
        statusBar={<StatusBar />}
        leftSidebar={<SidebarLeft />}
        rightSidebar={<SidebarRight />}
        timeline={<TimelinePanel />}
      >
        <CanvasWrapper />
      </StudioLayout>

      {aiPromptOpen && (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-[100] w-[720px] max-w-[92vw] bg-[#0f0f0f] border border-[#2f2f2f] rounded-xl p-3 shadow-2xl">
          <div className="text-[10px] uppercase tracking-wider text-[#888] mb-2">AI Animation Prompt (Ctrl+K)</div>
          <div className="flex gap-2">
            <input
              value={aiPromptText}
              onChange={(e) => setAiPromptText(e.target.value)}
              placeholder="Describe an animation..."
              className="flex-1 bg-[#181818] border border-[#303030] rounded px-3 py-2 text-sm text-white"
            />
            <button onClick={applyAiPrompt} className="px-3 py-2 rounded bg-[var(--gold)] text-black font-bold">Generate</button>
            <button onClick={() => toggleAiPrompt(false)} className="px-3 py-2 rounded bg-[#1e1e1e] text-[#bbb]">Close</button>
          </div>
          <div className="mt-2 text-[11px] text-[#aaa]">Suggestions: {aiSuggestions.join(' · ')}</div>
        </div>
      )}
    </>
  );
}
