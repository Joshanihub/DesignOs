'use client';

import React, { useEffect } from 'react';
import { useUnifiedAuth } from '@/hooks/use-unified-auth';
import StudioLayout from './studio/layout';
import MenuBar from './studio/menu-bar';
import StatusBar from './studio/status-bar';
import SidebarLeft from './studio/sidebar-left';
import SidebarRight from './studio/sidebar-right';
import TimelinePanel from './studio/timeline';
import CanvasWrapper from './studio/canvas-wrapper';
import { useStudioStore } from './studio/store';
import { interpolateKeyframes } from './studio/interpolate';
import { useGlobalShortcuts } from './studio/shortcut-manager';

interface AnimationStudioProps {
  project?: any;
}

export default function AnimationStudio({ project }: AnimationStudioProps) {
  const { isSignedIn, isLoading } = useUnifiedAuth();

  useEffect(() => {
    if (project) {
      useStudioStore.setState({ project });
    }
  }, [project]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedTab = localStorage.getItem('studio_activeTab');
      if (savedTab) {
        useStudioStore.setState({ activeTab: savedTab as any });
      }
    }
  }, []);

  useGlobalShortcuts();


  // Playback loop using requestAnimationFrame
  useEffect(() => {
    let animationId: number;

    const loop = () => {
      const state = useStudioStore.getState();
      const { fps, duration } = state.project;
      const totalFrames = duration * fps;

      if (state.isPlaying) {
        const nextFrame = (state.currentFrame + 1) % totalFrames;
        
        const cameraLayer = state.project.layers.find((l: any) => l.type === 'camera');
        if (cameraLayer) {
          const camX = interpolateKeyframes(cameraLayer.keyframes?.x, nextFrame, 0);
          const camY = interpolateKeyframes(cameraLayer.keyframes?.y, nextFrame, 0);
          const camZoom = interpolateKeyframes(cameraLayer.keyframes?.zoom, nextFrame, 1);
          
          useStudioStore.setState({ 
            currentFrame: nextFrame,
            viewport: { x: camX, y: camY, zoom: camZoom }
          });
        } else {
          useStudioStore.setState({ currentFrame: nextFrame });
        }
      }
      animationId = requestAnimationFrame(loop);
    };

    animationId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animationId);
  }, []);


  if (isLoading) return <div className="h-screen flex items-center justify-center bg-[#111] text-[var(--gold)] font-bold">Loading Studio...</div>;
  if (!isSignedIn) return <div className="h-screen flex items-center justify-center bg-[#111] text-white">Sign in required to access Animation Studio</div>;

  return (
    <StudioLayout
      menuBar={<MenuBar />}
      statusBar={<StatusBar />}
      leftSidebar={<SidebarLeft />}
      rightSidebar={<SidebarRight />}
      timeline={<TimelinePanel />}
    >
      <CanvasWrapper />
    </StudioLayout>
  );
}
