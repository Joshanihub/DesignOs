'use client'

import React, { useRef, useState } from 'react'
import { StudioCanvasEngine } from './studio-canvas-engine'
import type { CanvasStateJSON } from '@/lib/photo-studio/supabase-client'

const INITIAL_STATE: CanvasStateJSON = {
  version: '1.0',
  documentSize: { width: 320, height: 240, dpi: 72 },
  layers: [{
    id: 'layer-bg',
    name: 'Background Layer',
    type: 'raster',
    visible: true,
    locked: false,
    opacity: 100,
    blendMode: 'normal',
  }],
  activeLayerId: 'layer-bg',
}

export function PhotoStudioSmokeHarness() {
  const engineRef = useRef<any>(null)
  const [lastState, setLastState] = useState<CanvasStateJSON>(INITIAL_STATE)
  const [exportSize, setExportSize] = useState(0)

  const setTool = (tool: string) => {
    engineRef.current?.setActiveTool(tool)
  }

  const addLayer = () => {
    engineRef.current?.addRasterLayer()
  }

  const exportPng = async () => {
    const blob = await engineRef.current?.exportToBlob?.('png')
    setExportSize(blob?.size || 0)
  }

  return (
    <main className="h-screen bg-[#050505] text-white flex flex-col">
      <div className="h-12 border-b border-white/10 flex items-center gap-2 px-3 bg-[#0a0a0a]">
        <button data-testid="smoke-brush" className="px-3 py-1 rounded bg-white/10" onClick={() => setTool('brush')}>Brush</button>
        <button data-testid="smoke-marquee" className="px-3 py-1 rounded bg-white/10" onClick={() => setTool('marquee')}>Marquee</button>
        <button data-testid="smoke-layer" className="px-3 py-1 rounded bg-white/10" onClick={addLayer}>Layer</button>
        <button data-testid="smoke-export" className="px-3 py-1 rounded bg-[var(--gold)] text-black" onClick={exportPng}>Export</button>
        <span data-testid="smoke-layer-count" className="ml-auto text-xs text-gray-400">{lastState.layers.length}</span>
        <span data-testid="smoke-export-size" className="text-xs text-gray-400">{exportSize}</span>
      </div>

      <div data-testid="smoke-canvas-host" className="flex-1 flex items-center justify-center">
        <StudioCanvasEngine
          ref={engineRef}
          width={720}
          height={520}
          canvasWidth={320}
          canvasHeight={240}
          initialState={INITIAL_STATE}
          onStateChange={setLastState}
        />
      </div>
    </main>
  )
}
