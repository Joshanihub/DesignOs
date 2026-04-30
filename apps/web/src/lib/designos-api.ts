import { useCanvasStore, CanvasNode } from '@/store/canvas-store';

/**
 * DesignOS Plugin API (Figma-Compatible Surface)
 * Allows third-party scripts to interact with the canvas state.
 */
export const designos = {
  get currentPage() {
    const { selection, pages, currentPageId } = useCanvasStore.getState();
    const nodes = pages[currentPageId]?.nodes || {};
    return {
      selection: selection.selectedIds.map(id => nodes[id]).filter(Boolean),
      findAll: (callback: (node: CanvasNode) => boolean) => {
         return (Object.values(nodes) as CanvasNode[]).filter(callback);
      },
      findOne: (callback: (node: CanvasNode) => boolean) => {
         return (Object.values(nodes) as CanvasNode[]).find(callback);
      },
      appendChild: (node: CanvasNode) => {
         useCanvasStore.getState().addNode(node);
      }
    };
  },
  
  createRectangle: () => {
    const id = `node-${Date.now()}`;
    return {
       id,
       type: 'rectangle',
       x: 0,
       y: 0,
       width: 100,
       height: 100,
       fills: [{ id: 'f1', type: 'solid', color: '#cccccc', opacity: 1, visible: true, blendMode: 'normal' }],
       strokes: [],
       effects: []
    };
  },

  notify: (message: string) => {
    console.log(`[DesignOS Plugin]: ${message}`);
    // In a real implementation, this would show a toast in the UI
  },

  closePlugin: () => {
     console.log('[DesignOS Plugin]: Closed');
  }
};

// Global registration
if (typeof window !== 'undefined') {
  (window as any).designos = designos;
  (window as any).figma = designos; // Alias for compatibility
}
