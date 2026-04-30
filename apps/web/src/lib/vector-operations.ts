import paper from 'paper';
import { VectorNode, PathPoint, useCanvasStore } from '@/store/canvas-store';

export type BooleanOperation = 'union' | 'subtract' | 'intersect' | 'exclude';

// Initialize paper exactly once
if (typeof window !== 'undefined') {
  const canvas = document.createElement('canvas');
  paper.setup(canvas);
}

function convertNodeToPaperPath(node: VectorNode): paper.Path {
  const path = new paper.Path();
  
  if (node.points && node.points.length > 0) {
    node.points.forEach((pt, i) => {
      const seg = new paper.Segment(new paper.Point(pt.x, pt.y));
      if (pt.handleIn) {
        seg.handleIn = new paper.Point(pt.handleIn.x - pt.x, pt.handleIn.y - pt.y);
      }
      if (pt.handleOut) {
        seg.handleOut = new paper.Point(pt.handleOut.x - pt.x, pt.handleOut.y - pt.y);
      }
      path.add(seg);
    });
    if (node.closed) {
      path.closePath();
    }
  } else if (node.type === 'rectangle') {
    path.add(new paper.Point(node.x, node.y));
    path.add(new paper.Point(node.x + node.width, node.y));
    path.add(new paper.Point(node.x + node.width, node.y + node.height));
    path.add(new paper.Point(node.x, node.y + node.height));
    path.closePath();
  } else if (node.type === 'ellipse') {
    // Approximate ellipse with bezier
    const ellipse = new paper.Path.Ellipse({
      point: [node.x, node.y],
      size: [node.width, node.height]
    });
    return ellipse;
  }
  
  return path;
}

function convertPaperPathToNodeData(path: paper.PathItem): { data: string, points: PathPoint[] } {
  // Convert paper path to SVG path string and extract points
  const svgData = path.exportSVG({ asString: true }) as string;
  const match = svgData.match(/d="([^"]+)"/);
  const data = match ? match[1] : '';

  const points: PathPoint[] = [];
  if (path instanceof paper.Path) {
    path.segments.forEach(seg => {
      const pt: PathPoint = {
        x: seg.point.x,
        y: seg.point.y,
        type: 'smooth' // Default fallback
      };
      if (seg.handleIn && !seg.handleIn.isZero()) {
        pt.handleIn = { x: seg.point.x + seg.handleIn.x, y: seg.point.y + seg.handleIn.y };
      }
      if (seg.handleOut && !seg.handleOut.isZero()) {
        pt.handleOut = { x: seg.point.x + seg.handleOut.x, y: seg.point.y + seg.handleOut.y };
      }
      points.push(pt);
    });
  } else if (path instanceof paper.CompoundPath) {
    // Compound path means it has holes. We just use the SVG data for rendering.
    // Full node editing for compound paths is complex.
  }

  return { data, points };
}

export function performBooleanOperation(
  node1: VectorNode, 
  node2: VectorNode, 
  operation: BooleanOperation
): { data: string, points: PathPoint[] } | null {
  try {
    const p1 = convertNodeToPaperPath(node1);
    const p2 = convertNodeToPaperPath(node2);
    
    let result: paper.PathItem | null = null;
    
    switch (operation) {
      case 'union':
        result = p1.unite(p2);
        break;
      case 'subtract':
        result = p1.subtract(p2);
        break;
      case 'intersect':
        result = p1.intersect(p2);
        break;
      case 'exclude':
        result = p1.exclude(p2);
        break;
    }
    
    if (result) {
      return convertPaperPathToNodeData(result);
    }
    return null;
  } catch (err) {
    console.error('Boolean operation failed', err);
    return null;
  }
}
