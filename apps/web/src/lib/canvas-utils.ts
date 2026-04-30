import { CanvasNode, TextNode, VectorNode, FrameNode } from '@/store/canvas-store';

export function scaleNode(node: CanvasNode, factor: number): Partial<CanvasNode> {
  const updates: any = {
    x: node.x * factor,
    y: node.y * factor,
    width: node.width * factor,
    height: node.height * factor,
  };

  if (node.type === 'text') {
    const textNode = node as TextNode;
    updates.fontSize = textNode.fontSize * factor;
    if (typeof textNode.lineHeight === 'number') {
      updates.lineHeight = textNode.lineHeight * factor;
    }
    if (typeof textNode.letterSpacing === 'number') {
      updates.letterSpacing = textNode.letterSpacing * factor;
    }
  }

  if (node.type === 'rectangle' || node.type === 'frame' || node.type === 'component' || node.type === 'instance') {
    const n = node as FrameNode | VectorNode;
    if (typeof n.cornerRadius === 'number') {
      updates.cornerRadius = n.cornerRadius * factor;
    } else if (n.cornerRadius) {
      updates.cornerRadius = {
        tl: n.cornerRadius.tl * factor,
        tr: n.cornerRadius.tr * factor,
        bl: n.cornerRadius.bl * factor,
        br: n.cornerRadius.br * factor,
      };
    }
  }

  // Scale strokes
  if (node.strokes) {
    updates.strokes = node.strokes.map(s => ({
      ...s,
      width: s.width * factor
    }));
  }

  // Scale effects
  if (node.effects) {
    updates.effects = node.effects.map(e => ({
      ...e,
      radius: e.radius * factor,
      offset: e.offset ? { x: e.offset.x * factor, y: e.offset.y * factor } : undefined
    }));
  }

  // Scale path points
  if (node.type === 'path' && (node as VectorNode).points) {
    const vectorNode = node as VectorNode;
    updates.points = vectorNode.points?.map(p => ({
      ...p,
      x: p.x * factor,
      y: p.y * factor,
      handleIn: p.handleIn ? { x: p.handleIn.x * factor, y: p.handleIn.y * factor } : undefined,
      handleOut: p.handleOut ? { x: p.handleOut.x * factor, y: p.handleOut.y * factor } : undefined,
    }));
  }

  return updates;
}

export function getBoundingBox(nodes: CanvasNode[]): { x: number, y: number, width: number, height: number } {
  if (nodes.length === 0) return { x: 0, y: 0, width: 0, height: 0 };

  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  nodes.forEach(node => {
    minX = Math.min(minX, node.x);
    minY = Math.min(minY, node.y);
    maxX = Math.max(maxX, node.x + node.width);
    maxY = Math.max(maxY, node.y + node.height);
  });

  return {
    x: minX,
    y: minY,
    width: maxX - minX,
    height: maxY - minY
  };
}
