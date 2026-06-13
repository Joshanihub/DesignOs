/**
 * Painting & Retouching Brush Engine
 * Handles pixel brush stamping, soft radial hardness gradients, speed-derived pressure, and clone source vectors.
 */

export class BrushEngine {
  // Paint brush properties
  public size: number = 40;
  public hardness: number = 80; // 0 to 100
  public opacity: number = 100;   // 0 to 100
  public flow: number = 100;      // 0 to 100
  public spacing: number = 0.15;  // 15% of size
  
  public color: [number, number, number] = [201, 169, 110]; // #c9a96e DesignOS gold
  public eraserMode: boolean = false;
  public toolMode: 'brush' | 'eraser' | 'clone' | 'dodge' | 'burn' | 'smudge' = 'brush';
  public strength: number = 50; // 1 to 100

  // Clone stamp offsets
  private cloneSource: { x: number; y: number } | null = null;
  private cloneOffset: { dx: number; dy: number } | null = null;

  // Active stroke vector tracking
  private lastPoint: { x: number; y: number; time: number } | null = null;
  private brushTipCache: HTMLCanvasElement | null = null;
  private smudgeBuffer: ImageData | null = null;

  constructor() {
    this.preRenderBrushTip();
  }

  /**
   * Caches radial soft gradient mask of the brush tip to bypass canvas redraw lags
   */
  private preRenderBrushTip(): void {
    if (typeof document === 'undefined') return;

    const canvas = document.createElement('canvas');
    const radius = Math.max(1, this.size / 2);
    canvas.width = this.size;
    canvas.height = this.size;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const cx = radius;
    const cy = radius;

    const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
    
    // Hardness maps to gradient color stops: 100 = solid edge, 0 = fuzzy center
    const hardStop = this.hardness / 100;
    const colorStr = `rgb(${this.color[0]}, ${this.color[1]}, ${this.color[2]})`;
    const transparentStr = `rgba(${this.color[0]}, ${this.color[1]}, ${this.color[2]}, 0)`;

    grad.addColorStop(0, colorStr);
    grad.addColorStop(hardStop, colorStr);
    grad.addColorStop(1.0, transparentStr);

    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, this.size, this.size);
    
    this.brushTipCache = canvas;
  }

  public setCloneSource(x: number, y: number): void {
    this.cloneSource = { x, y };
    this.cloneOffset = null;
  }

  public startStroke(x: number, y: number): void {
    this.lastPoint = { x, y, time: Date.now() };
    this.preRenderBrushTip();
    this.smudgeBuffer = null;

    // Configure clone coordinates offset vector on first click relative to source anchor
    if (this.cloneSource && !this.cloneOffset) {
      this.cloneOffset = {
        dx: this.cloneSource.x - x,
        dy: this.cloneSource.y - y
      };
    }
  }

  /**
   * Stamping painter loop. Draws circles continuously along pointer velocity path.
   */
  public drawStroke(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    sourceCtx?: CanvasRenderingContext2D // Required for clone stamp pixel sampling
  ): void {
    if (!this.lastPoint || !this.brushTipCache) return;

    const dx = x - this.lastPoint.x;
    const dy = y - this.lastPoint.y;
    const dist = Math.sqrt(dx * dx + dy * dy);

    const timeDiff = Date.now() - this.lastPoint.time || 1;
    const speed = dist / timeDiff;

    // 1. Synthetic pressure: faster strokes = thinner/lighter lines
    const maxSpeed = 10;
    const pressure = 1.0 - Math.min(1.0, speed / maxSpeed) * 0.4; // max 40% reduction

    // 2. Interpolate stamps along the movement vector
    const stampStep = Math.max(1.0, this.size * this.spacing);
    const numStamps = Math.floor(dist / stampStep);

    ctx.save();
    
    // Configure blend compositing
    if (this.eraserMode || this.toolMode === 'eraser') {
      ctx.globalCompositeOperation = 'destination-out';
    } else {
      ctx.globalCompositeOperation = 'source-over';
    }

    const opacityVal = (this.opacity / 100) * (this.flow / 100) * pressure;
    ctx.globalAlpha = Math.max(0.1, Math.min(1.0, opacityVal));

    const r = this.size / 2;

    for (let i = 0; i <= numStamps; i++) {
      const t = numStamps === 0 ? 0.0 : i / numStamps;
      const px = this.lastPoint.x + dx * t;
      const py = this.lastPoint.y + dy * t;

      // Stamp execution
      const left = Math.round(px - r);
      const top = Math.round(py - r);

      if (this.toolMode === 'clone' && sourceCtx && this.cloneOffset) {
        // --- Clone Stamp Mode ---
        // Copy pixel grid from source context coordinates and paint at target offset
        const sX = Math.round(px + this.cloneOffset.dx - r);
        const sY = Math.round(py + this.cloneOffset.dy - r);
        
        try {
          const imgData = sourceCtx.getImageData(sX, sY, this.size, this.size);
          // Apply soft brush mask over copied pixels
          const maskCtx = this.brushTipCache.getContext('2d')!;
          const maskData = maskCtx.getImageData(0, 0, this.size, this.size);

          for (let p = 3; p < imgData.data.length; p += 4) {
            // Composite alpha from cached soft tip radial mask
            imgData.data[p] = Math.round(imgData.data[p] * (maskData.data[p] / 255));
          }

          ctx.putImageData(imgData, left, top);
        } catch (err) {
          // Offscreen boundary errors gracefully ignored
        }
      } else if (this.toolMode === 'dodge' || this.toolMode === 'burn') {
        // --- Dodge / Burn Mode ---
        try {
          const imgData = ctx.getImageData(left, top, this.size, this.size);
          const maskCtx = this.brushTipCache.getContext('2d')!;
          const maskData = maskCtx.getImageData(0, 0, this.size, this.size);

          const isDodge = this.toolMode === 'dodge';
          const factor = (this.strength / 100) * opacityVal;

          for (let p = 0; p < imgData.data.length; p += 4) {
            const maskAlpha = maskData.data[p + 3] / 255;
            if (maskAlpha === 0) continue;

            const rVal = imgData.data[p];
            const gVal = imgData.data[p + 1];
            const bVal = imgData.data[p + 2];

            const amt = maskAlpha * factor;

            if (isDodge) {
              imgData.data[p] = Math.min(255, rVal + (255 - rVal) * amt);
              imgData.data[p + 1] = Math.min(255, gVal + (255 - gVal) * amt);
              imgData.data[p + 2] = Math.min(255, bVal + (255 - bVal) * amt);
            } else {
              imgData.data[p] = Math.max(0, rVal * (1.0 - amt));
              imgData.data[p + 1] = Math.max(0, gVal * (1.0 - amt));
              imgData.data[p + 2] = Math.max(0, bVal * (1.0 - amt));
            }
          }
          ctx.putImageData(imgData, left, top);
        } catch (err) {
          // Ignore offscreen errors
        }
      } else if (this.toolMode === 'smudge') {
        // --- Smudge Mode ---
        try {
          if (!this.smudgeBuffer) {
            this.smudgeBuffer = ctx.getImageData(left, top, this.size, this.size);
          }

          const imgData = ctx.getImageData(left, top, this.size, this.size);
          const maskCtx = this.brushTipCache.getContext('2d')!;
          const maskData = maskCtx.getImageData(0, 0, this.size, this.size);

          const smearFactor = (this.strength / 100) * opacityVal;

          for (let p = 0; p < imgData.data.length; p += 4) {
            const maskAlpha = maskData.data[p + 3] / 255;
            if (maskAlpha === 0) continue;

            const factor = maskAlpha * smearFactor;

            imgData.data[p] = Math.round(imgData.data[p] * (1 - factor) + this.smudgeBuffer.data[p] * factor);
            imgData.data[p + 1] = Math.round(imgData.data[p + 1] * (1 - factor) + this.smudgeBuffer.data[p + 1] * factor);
            imgData.data[p + 2] = Math.round(imgData.data[p + 2] * (1 - factor) + this.smudgeBuffer.data[p + 2] * factor);
            imgData.data[p + 3] = Math.round(imgData.data[p + 3] * (1 - factor) + this.smudgeBuffer.data[p + 3] * factor);
          }

          ctx.putImageData(imgData, left, top);

          const uptake = 0.15;
          for (let p = 0; p < this.smudgeBuffer.data.length; p += 4) {
            this.smudgeBuffer.data[p] = Math.round(this.smudgeBuffer.data[p] * (1 - uptake) + imgData.data[p] * uptake);
            this.smudgeBuffer.data[p + 1] = Math.round(this.smudgeBuffer.data[p + 1] * (1 - uptake) + imgData.data[p + 1] * uptake);
            this.smudgeBuffer.data[p + 2] = Math.round(this.smudgeBuffer.data[p + 2] * (1 - uptake) + imgData.data[p + 2] * uptake);
            this.smudgeBuffer.data[p + 3] = Math.round(this.smudgeBuffer.data[p + 3] * (1 - uptake) + imgData.data[p + 3] * uptake);
          }
        } catch (err) {
          // Ignore offscreen errors
        }
      } else {
        // --- Standard Paint Mode ---
        ctx.drawImage(this.brushTipCache, left, top);
      }
    }

    ctx.restore();
    this.lastPoint = { x, y, time: Date.now() };
  }

  public endStroke(): void {
    this.lastPoint = null;
    this.smudgeBuffer = null;
  }
}
export const activeBrushEngine = new BrushEngine();
