'use client'

import React, { useImperativeHandle, useState } from 'react'
import { Navigation } from '@/components/navigation'
import { SkipLink } from '@/components/accessibility/skip-link'
import { FigmaCanvas } from '../canvas-engine/FigmaCanvas'
import { FigmaToolbar } from '../canvas-engine/FigmaToolbar'
import { PropertiesPanel } from '../canvas-engine/PropertiesPanel'
import { FigmaLayerPanel } from '../canvas-engine/FigmaLayerPanel'
import { PrototypePlayer } from '../canvas-engine/PrototypePlayer'
import { usePerceptionStore } from '@/lib/ai/perception-store'

export interface InfiniteCanvasHandle {
  captureVisualState: () => Promise<string | null>
}

const InfiniteCanvas = React.forwardRef<InfiniteCanvasHandle>((props, ref) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const { setCanvasHandle } = usePerceptionStore();

  useImperativeHandle(ref, () => ({
    captureVisualState: async () => {
      // In the new architecture, we'd use Konva's toDataURL.
      // For now, return a placeholder as the agent perception relies on this.
      return null;
    }
  }));

  React.useEffect(() => {
    setCanvasHandle({
      captureVisualState: async () => null
    });
    return () => setCanvasHandle(null);
  }, [setCanvasHandle]);
  
  return (
    <div className="w-full h-screen bg-[#0d0d0d] overflow-hidden relative">
      <SkipLink />
      <Navigation variant="studio" />
      
      <FigmaToolbar onPlay={() => setIsPlaying(true)} />
      <PropertiesPanel />
      <FigmaLayerPanel />
      
      <div className="absolute inset-0 pt-12">
        <FigmaCanvas />
      </div>

      {isPlaying && (
        <PrototypePlayer onClose={() => setIsPlaying(false)} />
      )}
    </div>
  )
})

InfiniteCanvas.displayName = 'InfiniteCanvas'
export default InfiniteCanvas


