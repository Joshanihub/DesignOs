import * as fabric from 'fabric';

export class ViewportManager {
  private canvas: fabric.Canvas;
  private isPanning: boolean = false;
  private lastPosX: number = 0;
  private lastPosY: number = 0;

  constructor(canvas: fabric.Canvas) {
    this.canvas = canvas;
    this.setupInfiniteCanvas();
  }

  private setupInfiniteCanvas() {
    // Enable mouse wheel zoom
    this.canvas.on('mouse:wheel', (opt) => {
      const delta = opt.e.deltaY;
      let zoom = this.canvas.getZoom();
      zoom *= 0.999 ** delta;
      if (zoom > 20) zoom = 20;
      if (zoom < 0.01) zoom = 0.01;
      
      this.canvas.zoomToPoint(new fabric.Point(opt.e.offsetX, opt.e.offsetY), zoom);
      opt.e.preventDefault();
      opt.e.stopPropagation();
    });

    // Panning with Alt + Drag or Middle Mouse
    this.canvas.on('mouse:down', (opt) => {
      const evt = opt.e as any;
      if (evt.altKey || evt.which === 2) {
        this.isPanning = true;
        this.canvas.selection = false;
        this.lastPosX = evt.clientX;
        this.lastPosY = evt.clientY;
      }
    });

    this.canvas.on('mouse:move', (opt) => {
      if (this.isPanning) {
        const e = opt.e as any;
        const vpt = this.canvas.viewportTransform;
        if (!vpt) return;
        
        vpt[4] += e.clientX - this.lastPosX;
        vpt[5] += e.clientY - this.lastPosY;
        this.canvas.requestRenderAll();
        this.lastPosX = e.clientX;
        this.lastPosY = e.clientY;
      }
    });

    this.canvas.on('mouse:up', () => {
      this.isPanning = false;
      this.canvas.selection = true;
      this.canvas.requestRenderAll();
    });
  }

  public zoomIn(point?: { x: number, y: number }) {
    const zoom = Math.min(this.canvas.getZoom() * 1.1, 20);
    const center = point || this.canvas.getVpCenter();
    this.canvas.zoomToPoint(new fabric.Point(center.x, center.y), zoom);
  }

  public zoomOut(point?: { x: number, y: number }) {
    const zoom = Math.max(this.canvas.getZoom() / 1.1, 0.01);
    const center = point || this.canvas.getVpCenter();
    this.canvas.zoomToPoint(new fabric.Point(center.x, center.y), zoom);
  }

  public resetZoom() {
    this.canvas.setZoom(1);
    const vpt = this.canvas.viewportTransform;
    if (vpt) {
      vpt[4] = 0;
      vpt[5] = 0;
    }
    this.canvas.requestRenderAll();
  }

  public fitToObjects() {
    const objects = this.canvas.getObjects();
    if (objects.length === 0) return;

    // In Fabric v7, we can get the bounding box of a collection of objects
    // For now, we'll just center on the workspace
    const center = this.canvas.getVpCenter();
    this.canvas.zoomToPoint(new fabric.Point(center.x, center.y), 1);
    this.canvas.requestRenderAll();
  }
}
