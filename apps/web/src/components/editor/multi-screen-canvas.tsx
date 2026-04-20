'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { CanvasEngine, ScreenState, ViewportState } from '@/lib/canvas/canvas-engine';
import { CanvasScreenCard } from './canvas-screen-card';
import { ZoomIn, ZoomOut, Maximize, Plus, Navigation } from 'lucide-react';
import { useSafeFetch } from '@/hooks/use-safe-fetch';

interface ProjectScreen {
  id: string;
  name: string;
  htmlContent: string;
  canvasPosition: any;
}

export const MultiScreenCanvas = ({ projectId }: { projectId?: string }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const { safeFetch } = useSafeFetch('MultiScreenCanvas');

  const [engine] = useState(() => new CanvasEngine());
  const [viewport, setViewport] = useState<ViewportState>({ x: 0, y: 0, zoom: 0.5 });
  const [screens, setScreens] = useState<ScreenState[]>([]);
  const [screenContents, setScreenContents] = useState<Record<string, string>>({});
  const [selectedScreenId, setSelectedScreenId] = useState<string | null>(null);

  // Initialize and load screens
  useEffect(() => {
    if (projectId) {
      loadScreens(projectId);
    } else {
      // Mock data for demo if no projectId
      const mockScreens: ScreenState[] = [
        { id: 's1', x: 0, y: 0, width: 1440, height: 900 },
        { id: 's2', x: 1600, y: 0, width: 375, height: 812 },
        { id: 's3', x: 0, y: 1000, width: 1440, height: 900 },
      ];
      mockScreens.forEach(s => engine.addScreen(s));
      setScreens(engine.getScreens());
      setScreenContents({
        s1: '<div style="background:#040302;color:#c9a96e;height:100vh;display:flex;align-items:center;justify-content:center;font-family:sans-serif;font-size:4rem;">Homepage</div>',
        s2: '<div style="background:#1a120a;color:#c9a96e;height:100vh;display:flex;align-items:center;justify-content:center;font-family:sans-serif;font-size:2rem;">Mobile</div>',
        s3: '<div style="background:#0a0806;color:#c9a96e;height:100vh;display:flex;align-items:center;justify-content:center;font-family:sans-serif;font-size:4rem;">About</div>',
      });
      engine.setViewport({ x: window.innerWidth / 2 - 500, y: window.innerHeight / 2 - 300, zoom: 0.25 });
      setViewport(engine.getViewport());
    }
  }, [projectId]);

  const loadScreens = async (pid: string) => {
    try {
      const res = await safeFetch(`/api/projects/${pid}/screens`);
      if (res.ok) {
        const data = await res.json();
        const loadedScreens = data.screens as ProjectScreen[];
        const contents: Record<string, string> = {};
        
        loadedScreens.forEach((s, idx) => {
          const pos = s.canvasPosition || { x: idx * 1600, y: 0, width: 1440, height: 900 };
          const screenState = { id: s.id, x: pos.x, y: pos.y, width: pos.width, height: pos.height, name: s.name };
          engine.addScreen(screenState);
          contents[s.id] = s.htmlContent || '';
        });
        
        setScreens(engine.getScreens());
        setScreenContents(contents);
        
        if (data.project?.canvasState) {
          engine.setViewport(data.project.canvasState);
        } else {
          engine.setViewport({ x: window.innerWidth / 2, y: window.innerHeight / 2, zoom: 0.5 });
        }
        setViewport(engine.getViewport());
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Canvas interaction hooks for Wheel Pan & Zoom
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      if (e.ctrlKey || e.metaKey) {
        // Zoom
        const zoomFactor = e.deltaY > 0 ? 0.9 : 1.1;
        setViewport(engine.zoom(zoomFactor, e.clientX, e.clientY));
      } else {
        // Pan
        setViewport(engine.pan(-e.deltaX, -e.deltaY));
      }
    };

    el.addEventListener('wheel', handleWheel, { passive: false });
    return () => el.removeEventListener('wheel', handleWheel);
  }, [engine]);

  // Canvas Mouse Pan (middle click or spacebar drag)
  const isDraggingCanvas = useRef(false);
  const lastMousePos = useRef({ x: 0, y: 0 });

  const handlePointerDown = (e: React.PointerEvent) => {
    if (e.button === 1 || e.shiftKey) {
      isDraggingCanvas.current = true;
      lastMousePos.current = { x: e.clientX, y: e.clientY };
      e.currentTarget.setPointerCapture(e.pointerId);
    } else {
      setSelectedScreenId(null);
    }
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (isDraggingCanvas.current) {
      const dx = e.clientX - lastMousePos.current.x;
      const dy = e.clientY - lastMousePos.current.y;
      setViewport(engine.pan(dx, dy));
      lastMousePos.current = { x: e.clientX, y: e.clientY };
    }
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    isDraggingCanvas.current = false;
    e.currentTarget.releasePointerCapture(e.pointerId);
  };

  const updateScreen = useCallback((id: string, updates: Partial<ScreenState>) => {
    engine.updateScreen(id, updates);
    setScreens(engine.getScreens());
  }, [engine]);

  const addScreen = useCallback(() => {
    const id = `s${Date.now()}`;
    const newScreen = {
      id,
      x: (-viewport.x + window.innerWidth / 2) / viewport.zoom,
      y: (-viewport.y + window.innerHeight / 2) / viewport.zoom,
      width: 1440,
      height: 900
    };
    engine.addScreen(newScreen);
    setScreens(engine.getScreens());
    setScreenContents(prev => ({ ...prev, [id]: '<div style="background:#fff;width:100%;height:100%;">New Screen</div>' }));
    setSelectedScreenId(id);
  }, [engine, viewport]);

  const handleEditScreen = useCallback((id: string) => {
    if (projectId) {
      router.push(`/editor/${projectId}?screen=${id}`);
    } else {
      router.push(`/editor/demo?screen=${id}`);
    }
  }, [projectId, router]);

  const handleDeleteScreen = useCallback((id: string) => {
    // In real app, call API. Here we just update local state
    setScreens(prev => prev.filter(s => s.id !== id));
  }, []);

  return (
    <div className="w-full h-screen overflow-hidden bg-[var(--dark2)] relative" id="infinite-canvas-root">
      
      {/* Background Grid Pattern */}
      <div 
        className="absolute inset-0 pointer-events-none opacity-20"
        style={{
          backgroundSize: `${100 * viewport.zoom}px ${100 * viewport.zoom}px`,
          backgroundImage: `linear-gradient(to right, var(--border) 1px, transparent 1px), linear-gradient(to bottom, var(--border) 1px, transparent 1px)`,
          backgroundPosition: `${viewport.x}px ${viewport.y}px`
        }}
      />

      <div 
        ref={containerRef}
        className="w-full h-full relative cursor-grab active:cursor-grabbing touch-none select-none"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
      >
        {screens.map(s => (
          <CanvasScreenCard
            key={s.id}
            screen={s}
            htmlContent={screenContents[s.id] || ''}
            isSelected={selectedScreenId === s.id}
            onSelect={setSelectedScreenId}
            onUpdate={updateScreen}
            onEdit={handleEditScreen}
            onDelete={handleDeleteScreen}
            panX={viewport.x}
            panY={viewport.y}
            zoom={viewport.zoom}
          />
        ))}
      </div>

      {/* Floating Toolbar */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-2 p-2 bg-[#0a0806]/90 backdrop-blur border border-[#2a1f15] rounded-full shadow-2xl z-50">
        <button className="p-3 text-[var(--gold)] hover:bg-[var(--border)] rounded-full transition-colors" title="Zoom Out" onClick={() => setViewport(engine.zoom(0.8, window.innerWidth/2, window.innerHeight/2))}>
          <ZoomOut size={20} />
        </button>
        <div className="w-16 text-center text-xs font-mono text-[var(--text)]">
          {Math.round(viewport.zoom * 100)}%
        </div>
        <button className="p-3 text-[var(--gold)] hover:bg-[var(--border)] rounded-full transition-colors" title="Zoom In" onClick={() => setViewport(engine.zoom(1.2, window.innerWidth/2, window.innerHeight/2))}>
          <ZoomIn size={20} />
        </button>
        <div className="h-6 w-px bg-[var(--border)] mx-1" />
        <button className="p-3 text-[var(--text)] hover:text-[var(--gold)] hover:bg-[var(--border)] rounded-full transition-colors flex gap-2 items-center" title="Add Screen" onClick={addScreen}>
          <Plus size={20} />
          <span className="text-xs font-medium uppercase tracking-wider pr-2">Add Screen</span>
        </button>
      </div>
      
    </div>
  );
};
