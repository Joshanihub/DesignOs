import { create } from 'zustand';
import type { InfiniteCanvasHandle } from '@/components/editor/infinite-canvas/infinite-canvas';

interface PerceptionState {
  canvasHandle: InfiniteCanvasHandle | null;
  setCanvasHandle: (handle: InfiniteCanvasHandle | null) => void;
  requestCapture: () => Promise<string | null>;
}

/**
 * Perception Store
 * 
 * Bridges the gap between the GlobalAgentOverlay (which receives agent instructions)
 * and the InfiniteCanvas (which can take visual snapshots).
 */
export const usePerceptionStore = create<PerceptionState>((set, get) => ({
  canvasHandle: null,
  setCanvasHandle: (handle) => set({ canvasHandle: handle }),
  requestCapture: async () => {
    const handle = get().canvasHandle;
    if (!handle) {
      console.warn('Perception Store: No canvas handle registered.');
      return null;
    }
    return await handle.captureVisualState();
  }
}));
