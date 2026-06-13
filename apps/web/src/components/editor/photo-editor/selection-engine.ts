/**
 * Selection Mask Engine
 * Handles pixel-level selection masks, flood-fill scanlines, and animated marching ants rendering.
 */

export class SelectionMask {
  constructor(
    public readonly width: number,
    public readonly height: number,
    public readonly mask: Uint8Array = new Uint8Array(width * height)
  ) {}

  public getPixel(x: number, y: number): number {
    if (x < 0 || x >= this.width || y < 0 || y >= this.height) return 0;
    return this.mask[y * this.width + x];
  }

  public setPixel(x: number, y: number, val: number): void {
    if (x >= 0 && x < this.width && y >= 0 && y < this.height) {
      this.mask[y * this.width + x] = val;
    }
  }

  public clear(): void {
    this.mask.fill(0);
  }

  public fillAll(): void {
    this.mask.fill(255);
  }
}

export class SelectionEngine {
  private activeMask: SelectionMask;
  private width: number;
  private height: number;

  // Interaction dragging bounds
  private startPoint = { x: 0, y: 0 };
  private endPoint = { x: 0, y: 0 };
  private lassoPoints: { x: number; y: number }[] = [];

  constructor(width: number, height: number) {
    this.width = width;
    this.height = height;
    this.activeMask = new SelectionMask(width, height);
  }

  public get mask(): SelectionMask {
    return this.activeMask;
  }

  public hasSelection(): boolean {
    return this.activeMask.mask.some(val => val > 0);
  }

  public clearSelection(): void {
    this.activeMask.clear();
  }

  // --- Rectangular Marquee ---
  public startRectMarquee(x: number, y: number): void {
    this.startPoint = { x: Math.round(x), y: Math.round(y) };
  }

  public updateRectMarquee(x: number, y: number): void {
    this.endPoint = { x: Math.round(x), y: Math.round(y) };
  }

  public commitRectMarquee(addTo: boolean = false): SelectionMask {
    const xMin = Math.max(0, Math.min(this.startPoint.x, this.endPoint.x));
    const xMax = Math.min(this.width - 1, Math.max(this.startPoint.x, this.endPoint.x));
    const yMin = Math.max(0, Math.min(this.startPoint.y, this.endPoint.y));
    const yMax = Math.min(this.height - 1, Math.max(this.startPoint.y, this.endPoint.y));

    if (!addTo) this.activeMask.clear();

    for (let y = yMin; y <= yMax; y++) {
      for (let x = xMin; x <= xMax; x++) {
        this.activeMask.setPixel(x, y, 255);
      }
    }
    return this.activeMask;
  }

  // --- Elliptical Marquee ---
  public startEllipseMarquee(x: number, y: number): void {
    this.startPoint = { x: Math.round(x), y: Math.round(y) };
  }

  public updateEllipseMarquee(x: number, y: number): void {
    this.endPoint = { x: Math.round(x), y: Math.round(y) };
  }

  public commitEllipseMarquee(addTo: boolean = false): SelectionMask {
    const xMin = Math.min(this.startPoint.x, this.endPoint.x);
    const xMax = Math.max(this.startPoint.x, this.endPoint.x);
    const yMin = Math.min(this.startPoint.y, this.endPoint.y);
    const yMax = Math.max(this.startPoint.y, this.endPoint.y);

    const cx = (xMin + xMax) / 2;
    const cy = (yMin + yMax) / 2;
    const rx = Math.max(1, (xMax - xMin) / 2);
    const ry = Math.max(1, (yMax - yMin) / 2);

    if (!addTo) this.activeMask.clear();

    for (let y = Math.max(0, yMin); y <= Math.min(this.height - 1, yMax); y++) {
      for (let x = Math.max(0, xMin); x <= Math.min(this.width - 1, xMax); x++) {
        // Standard ellipse formula: (x - cx)^2 / rx^2 + (y - cy)^2 / ry^2 <= 1
        const dx = x - cx;
        const dy = y - cy;
        if ((dx * dx) / (rx * rx) + (dy * dy) / (ry * ry) <= 1.0) {
          this.activeMask.setPixel(x, y, 255);
        }
      }
    }
    return this.activeMask;
  }

  // --- Freehand Lasso Selection ---
  public startLasso(x: number, y: number): void {
    this.lassoPoints = [{ x: Math.round(x), y: Math.round(y) }];
  }

  public continueLasso(x: number, y: number): void {
    const pt = { x: Math.round(x), y: Math.round(y) };
    const last = this.lassoPoints[this.lassoPoints.length - 1];
    if (!last || last.x !== pt.x || last.y !== pt.y) {
      this.lassoPoints.push(pt);
    }
  }

  public closeLasso(addTo: boolean = false): SelectionMask {
    if (this.lassoPoints.length < 3) return this.activeMask;
    
    if (!addTo) this.activeMask.clear();

    // Scanline polygon fill
    // 1. Find bounding box
    let yMin = this.height;
    let yMax = 0;
    for (const p of this.lassoPoints) {
      if (p.y < yMin) yMin = p.y;
      if (p.y > yMax) yMax = p.y;
    }

    yMin = Math.max(0, yMin);
    yMax = Math.min(this.height - 1, yMax);

    // 2. Scanline intersect edges
    for (let y = yMin; y <= yMax; y++) {
      const activeX: number[] = [];
      for (let i = 0; i < this.lassoPoints.length; i++) {
        const p1 = this.lassoPoints[i];
        const p2 = this.lassoPoints[(i + 1) % this.lassoPoints.length];

        if ((p1.y <= y && p2.y > y) || (p2.y <= y && p1.y > y)) {
          // Linear interpolation
          const intersectX = p1.x + ((y - p1.y) * (p2.x - p1.x)) / (p2.y - p1.y);
          activeX.push(Math.round(intersectX));
        }
      }

      activeX.sort((a, b) => a - b);
      
      // Fill alternating segments
      for (let j = 0; j < activeX.length; j += 2) {
        const xStart = Math.max(0, activeX[j]);
        const xEnd = Math.min(this.width - 1, activeX[j + 1] || activeX[j]);
        for (let x = xStart; x <= xEnd; x++) {
          this.activeMask.setPixel(x, y, 255);
        }
      }
    }

    return this.activeMask;
  }

  // --- Magic Wand Selection (Scanline Flood Fill) ---
  public magicWand(
    imageData: ImageData,
    startX: number,
    startY: number,
    tolerance: number = 32,
    contiguous: boolean = true
  ): SelectionMask {
    startX = Math.round(startX);
    startY = Math.round(startY);

    if (startX < 0 || startX >= this.width || startY < 0 || startY >= this.height) {
      return this.activeMask;
    }

    this.activeMask.clear();

    const pixels = imageData.data;
    const startIdx = (startY * this.width + startX) * 4;
    const targetR = pixels[startIdx];
    const targetG = pixels[startIdx + 1];
    const targetB = pixels[startIdx + 2];
    const targetA = pixels[startIdx + 3];

    const matchColor = (idx: number): boolean => {
      const r = pixels[idx];
      const g = pixels[idx + 1];
      const b = pixels[idx + 2];
      const a = pixels[idx + 3];

      // Simple Euclidean distance in RGB color space
      const diff = Math.sqrt(
        (r - targetR) * (r - targetR) +
        (g - targetG) * (g - targetG) +
        (b - targetB) * (b - targetB) +
        (a - targetA) * (a - targetA)
      );

      return diff <= tolerance;
    };

    if (!contiguous) {
      // Non-contiguous Magic Wand: selects ALL matching pixels on screen
      for (let y = 0; y < this.height; y++) {
        for (let x = 0; x < this.width; x++) {
          const idx = (y * this.width + x) * 4;
          if (matchColor(idx)) {
            this.activeMask.setPixel(x, y, 255);
          }
        }
      }
      return this.activeMask;
    }

    // Contiguous Magic Wand: standard Queue-based Scanline Flood Fill
    const visited = new Uint8Array(this.width * this.height);
    const queue: [number, number][] = [[startX, startY]];
    visited[startY * this.width + startX] = 1;

    while (queue.length > 0) {
      const curr = queue.shift()!;
      const cx = curr[0];
      const cy = curr[1];

      this.activeMask.setPixel(cx, cy, 255);

      // Check 4 cardinal neighbors
      const neighbors = [
        [cx + 1, cy],
        [cx - 1, cy],
        [cx, cy + 1],
        [cx, cy - 1]
      ];

      for (const [nx, ny] of neighbors) {
        if (nx >= 0 && nx < this.width && ny >= 0 && ny < this.height) {
          const key = ny * this.width + nx;
          if (!visited[key]) {
            visited[key] = 1;
            const idx = key * 4;
            if (matchColor(idx)) {
              queue.push([nx, ny]);
            }
          }
        }
      }
    }

    return this.activeMask;
  }

  // --- Mask Filters & Modifiers ---
  public invert(): void {
    for (let i = 0; i < this.activeMask.mask.length; i++) {
      this.activeMask.mask[i] = this.activeMask.mask[i] === 0 ? 255 : 0;
    }
  }

  /**
   * Render Marching Ants Selection border onto overlay Canvas context
   */
  public drawMarchingAnts(ctx: CanvasRenderingContext2D, offset: number = 0): void {
    if (!this.hasSelection()) return;

    ctx.save();
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.lineDashOffset = offset;

    // Draw solid white stroke, then overlay black dash to animate ants
    ctx.beginPath();
    this.traceOutline(ctx);
    ctx.strokeStyle = '#ffffff';
    ctx.stroke();

    ctx.lineDashOffset = offset;
    ctx.strokeStyle = '#000000';
    ctx.stroke();

    ctx.restore();
  }

  /**
   * Fast boundary extraction algorithm for outline strokes
   */
  private traceOutline(ctx: CanvasRenderingContext2D): void {
    const w = this.width;
    const h = this.height;

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (this.activeMask.getPixel(x, y) === 255) {
          // Check if boundary (at least one unselected neighbor)
          const left = x === 0 || this.activeMask.getPixel(x - 1, y) === 0;
          const right = x === w - 1 || this.activeMask.getPixel(x + 1, y) === 0;
          const top = y === 0 || this.activeMask.getPixel(x, y - 1) === 0;
          const bottom = y === h - 1 || this.activeMask.getPixel(x, y + 1) === 0;

          if (left) ctx.rect(x, y, 1, 1);
          if (right) ctx.rect(x + 1, y, 1, 1);
          if (top) ctx.rect(x, y, 1, 1);
          if (bottom) ctx.rect(x, y + 1, 1, 1);
        }
      }
    }
  }
}
