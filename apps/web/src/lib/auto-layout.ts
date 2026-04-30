import { CanvasNode, FrameNode } from '@/store/canvas-store';

export function calculateAutoLayout(nodes: Record<string, CanvasNode>, rootIds: string[]) {
  const updatedNodes: Record<string, CanvasNode> = {};

  function getNode(id: string): CanvasNode | undefined {
    return updatedNodes[id] || nodes[id];
  }

  // Phase 1: Determine effective dimensions (Bottom-Up)
  function resolveDimensions(nodeId: string): { width: number, height: number } {
    const node = getNode(nodeId);
    if (!node) return { width: 0, height: 0 };

    if (node.type !== 'frame' && node.type !== 'component' && node.type !== 'instance') {
      return { width: node.width, height: node.height };
    }

    const frame = node as FrameNode;
    if (frame.layoutMode === 'none') {
      frame.children.forEach(childId => resolveDimensions(childId));
      return { width: frame.width, height: frame.height };
    }

    // Filter children for layout (skip absolute)
    const layoutChildren = frame.children.filter(id => {
      const child = nodes[id];
      return child && child.layoutPositioning !== 'absolute';
    });

    const childrenDims = layoutChildren.map(childId => resolveDimensions(childId));
    
    const spacing = frame.itemSpacing || 0;
    const pl = frame.paddingLeft || 0;
    const pr = frame.paddingRight || 0;
    const pt = frame.paddingTop || 0;
    const pb = frame.paddingBottom || 0;

    let contentWidth = 0;
    let contentHeight = 0;

    if (frame.layoutMode === 'horizontal') {
      if (frame.layoutWrap === 'wrap') {
        // Complex wrapping calculation
        let currentLineWidth = 0;
        let currentLineHeight = 0;
        let totalHeight = 0;
        let maxLineWidth = 0;

        childrenDims.forEach((dim, i) => {
          if (currentLineWidth + dim.width > (frame.width - pl - pr) && i > 0) {
            totalHeight += currentLineHeight + spacing;
            maxLineWidth = Math.max(maxLineWidth, currentLineWidth);
            currentLineWidth = dim.width;
            currentLineHeight = dim.height;
          } else {
            currentLineWidth += dim.width + (i === 0 ? 0 : spacing);
            currentLineHeight = Math.max(currentLineHeight, dim.height);
          }
        });
        totalHeight += currentLineHeight;
        maxLineWidth = Math.max(maxLineWidth, currentLineWidth);
        
        contentWidth = maxLineWidth;
        contentHeight = totalHeight;
      } else {
        contentWidth = childrenDims.reduce((sum, d, i) => sum + d.width + (i === 0 ? 0 : spacing), 0);
        contentHeight = Math.max(0, ...childrenDims.map(d => d.height));
      }
    } else {
      // Vertical
      contentHeight = childrenDims.reduce((sum, d, i) => sum + d.height + (i === 0 ? 0 : spacing), 0);
      contentWidth = Math.max(0, ...childrenDims.map(d => d.width));
    }

    let finalWidth = frame.width;
    let finalHeight = frame.height;

    if (frame.primaryAxisSizingMode === 'auto') {
      if (frame.layoutMode === 'horizontal') finalWidth = contentWidth + pl + pr;
      else finalHeight = contentHeight + pt + pb;
    }
    if (frame.counterAxisSizingMode === 'auto') {
      if (frame.layoutMode === 'horizontal') finalHeight = contentHeight + pt + pb;
      else finalWidth = contentWidth + pl + pr;
    }

    // Apply min/max constraints
    if (frame.minWidth !== undefined) finalWidth = Math.max(finalWidth, frame.minWidth);
    if (frame.maxWidth !== undefined) finalWidth = Math.min(finalWidth, frame.maxWidth);
    if (frame.minHeight !== undefined) finalHeight = Math.max(finalHeight, frame.minHeight);
    if (frame.maxHeight !== undefined) finalHeight = Math.min(finalHeight, frame.maxHeight);

    if (finalWidth !== frame.width || finalHeight !== frame.height) {
      updatedNodes[node.id] = { ...frame, width: finalWidth, height: finalHeight } as CanvasNode;
    }

    return { width: finalWidth, height: finalHeight };
  }

  // Phase 2: Position elements (Top-Down)
  function resolvePositions(nodeId: string) {
    const node = getNode(nodeId);
    if (!node || node.type !== 'frame' && node.type !== 'component' && node.type !== 'instance') return;

    const frame = node as FrameNode;
    if (frame.layoutMode === 'none') {
      frame.children.forEach(childId => resolvePositions(childId));
      return;
    }

    const layoutChildren = frame.children.filter(id => {
      const child = nodes[id];
      return child && child.layoutPositioning !== 'absolute';
    });

    const spacing = frame.itemSpacing || 0;
    const pl = frame.paddingLeft || 0;
    const pt = frame.paddingTop || 0;

    let currentX = pl;
    let currentY = pt;

    if (frame.layoutMode === 'horizontal') {
      if (frame.layoutWrap === 'wrap') {
        let currentLineHeight = 0;
        layoutChildren.forEach((childId, i) => {
          const child = getNode(childId)!;
          if (currentX + child.width > (frame.width - (frame.paddingRight || 0)) && i > 0) {
            currentX = pl;
            currentY += currentLineHeight + spacing;
            currentLineHeight = child.height;
          } else {
            currentLineHeight = Math.max(currentLineHeight, child.height);
          }

          if (child.x !== currentX || child.y !== currentY) {
            updatedNodes[childId] = { ...child, x: currentX, y: currentY };
          }
          currentX += child.width + spacing;
          resolvePositions(childId);
        });
      } else {
        // Standard horizontal alignment
        layoutChildren.forEach(childId => {
          const child = getNode(childId)!;
          // Simplified alignment (Top-Left)
          if (child.x !== currentX || child.y !== currentY) {
            updatedNodes[childId] = { ...child, x: currentX, y: currentY };
          }
          currentX += child.width + spacing;
          resolvePositions(childId);
        });
      }
    } else {
      // Vertical
      layoutChildren.forEach(childId => {
        const child = getNode(childId)!;
        if (child.x !== currentX || child.y !== currentY) {
          updatedNodes[childId] = { ...child, x: currentX, y: currentY };
        }
        currentY += child.height + spacing;
        resolvePositions(childId);
      });
    }

    // Absolute children - just recurse
    frame.children.filter(id => nodes[id]?.layoutPositioning === 'absolute').forEach(id => resolvePositions(id));
  }

  rootIds.forEach(id => {
    resolveDimensions(id);
    resolvePositions(id);
  });

  return updatedNodes;
}
