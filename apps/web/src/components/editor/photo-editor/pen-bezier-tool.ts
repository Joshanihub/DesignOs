/**
 * Bezier Pen Tool Engine
 * Implements smooth Bezier path anchors, control points reflections, and canvas mask conversions.
 */

import { SelectionMask } from './selection-engine';

export interface AnchorPoint {
  x: number;
  y: number; // Anchor coordinates
  cp1: { x: number; y: number }; // Incoming handle
  cp2: { x: number; y: number }; // Outgoing handle
  cornerPoint: boolean; // Alt+Click independent handle mode
}

export interface BezierPath {
  id: string;
  points: AnchorPoint[];
  closed: boolean;
  strokeColor: string;
  strokeWidth: number;
  fillColor: string | null;
}

export class PenTool {
  private activePath: BezierPath | null = null;
  private selectedAnchorIndex: number | null = null;

  constructor() {
    this.reset();
  }

  public reset(): void {
    this.activePath = {
      id: `path-${Date.now()}`,
      points: [],
      closed: false,
      strokeColor: '#c9a96e', // Gold stroke
      strokeWidth: 2,
      fillColor: null,
    };
    this.selectedAnchorIndex = null;
  }

  public getActivePath(): BezierPath | null {
    return this.activePath;
  }

  /**
   * Click adds a straight corner anchor point (no handles)
   */
  public click(x: number, y: number): void {
    if (!this.activePath) this.reset();
    
    const points = this.activePath!.points;

    // Check if clicking near the starting point to close the path
    if (points.length > 2 && this.isCloseTo(x, y, points[0].x, points[0].y)) {
      this.activePath!.closed = true;
      console.log('[Pen Tool] Bezier path closed.');
      return;
    }

    const pt = Math.round(x);
    const py = Math.round(y);

    const newAnchor: AnchorPoint = {
      x: pt,
      y: py,
      cp1: { x: pt, y: py },
      cp2: { x: pt, y: py },
      cornerPoint: true, // Default straight corner
    };

    points.push(newAnchor);
    this.selectedAnchorIndex = points.length - 1;
  }

  /**
   * Drag creates smooth handles. Outgoing handle stretches to point and incoming reflects.
   */
  public clickDrag(x: number, y: number, dragX: number, dragY: number): void {
    if (!this.activePath || this.activePath.points.length === 0) return;
    
    const points = this.activePath.points;
    const idx = points.length - 1;
    const anchor = points[idx];

    // Outgoing control handle stretches along drag direction
    anchor.cp2 = { x: Math.round(dragX), y: Math.round(dragY) };
    anchor.cornerPoint = false; // Smooth node

    // Incoming control point reflects through anchor point
    const dx = dragX - anchor.x;
    const dy = dragY - anchor.y;
    
    anchor.cp1 = {
      x: Math.round(anchor.x - dx),
      y: Math.round(anchor.y - dy),
    };
  }

  private isCloseTo(x1: number, y1: number, x2: number, y2: number, radius = 8): boolean {
    const dx = x1 - x2;
    const dy = y1 - y2;
    return Math.sqrt(dx * dx + dy * dy) <= radius;
  }

  /**
   * Translates internal bezier point array into SVG Path D-string formats (M, C commands)
   */
  public toSVGPathData(): string {
    if (!this.activePath || this.activePath.points.length === 0) return '';
    
    const points = this.activePath.points;
    let d = `M ${points[0].x} ${points[0].y}`;

    for (let i = 0; i < points.length - 1; i++) {
      const p1 = points[i];
      const p2 = points[i + 1];
      // Cubic Bezier: cp2 of starting point, cp1 of end point, end point anchor
      d += ` C ${p1.cp2.x} ${p1.cp2.y}, ${p2.cp1.x} ${p2.cp1.y}, ${p2.x} ${p2.y}`;
    }

    if (this.activePath.closed) {
      const p1 = points[points.length - 1];
      const p2 = points[0];
      d += ` C ${p1.cp2.x} ${p1.cp2.y}, ${p2.cp1.x} ${p2.cp1.y}, ${p2.x} ${p2.y} Z`;
    }

    return d;
  }

  /**
   * Compiles closed vector path into selection mask using canvas fill intersections
   */
  public toSelectionMask(width: number, height: number): SelectionMask | null {
    if (!this.activePath || this.activePath.points.length < 3) return null;

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d')!;

    // Draw vector path
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    
    const points = this.activePath.points;
    ctx.moveTo(points[0].x, points[0].y);

    for (let i = 0; i < points.length - 1; i++) {
      const p1 = points[i];
      const p2 = points[i + 1];
      ctx.bezierCurveTo(p1.cp2.x, p1.cp2.y, p2.cp1.x, p2.cp1.y, p2.x, p2.y);
    }

    const p1 = points[points.length - 1];
    const p2 = points[0];
    ctx.bezierCurveTo(p1.cp2.x, p1.cp2.y, p2.cp1.x, p2.cp1.y, p2.x, p2.y);
    
    ctx.closePath();
    ctx.fill();

    // Map canvas buffer to binary Uint8Array mask
    const imgData = ctx.getImageData(0, 0, width, height);
    const selMask = new SelectionMask(width, height);
    
    for (let i = 0; i < selMask.mask.length; i++) {
      // If alpha is high, set mask selected
      if (imgData.data[i * 4 + 3] > 128) {
        selMask.mask[i] = 255;
      }
    }

    return selMask;
  }
}
export const globalPenTool = new PenTool();
