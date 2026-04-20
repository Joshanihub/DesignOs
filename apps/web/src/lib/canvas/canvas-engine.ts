export interface ViewportState {
  x: number;
  y: number;
  zoom: number;
}

export interface ScreenState {
  id: string;
  name?: string;
  x: number;
  y: number;
  width: number;
  height: number;
  scale?: number;
}

export class CanvasEngine {
  private viewport: ViewportState = { x: 0, y: 0, zoom: 1 };
  private screens: ScreenState[] = [];
  
  // Bounds
  private readonly MIN_ZOOM = 0.05;
  private readonly MAX_ZOOM = 4.0;

  constructor(screens: ScreenState[] = []) {
    this.screens = screens;
  }

  // Viewport Operations
  pan(dx: number, dy: number): ViewportState {
    this.viewport.x += dx;
    this.viewport.y += dy;
    return { ...this.viewport };
  }

  zoom(factor: number, originX: number, originY: number): ViewportState {
    const newZoom = Math.min(Math.max(this.viewport.zoom * factor, this.MIN_ZOOM), this.MAX_ZOOM);
    
    // Math to keep the point under the mouse stable during zoom
    const dx = (originX - this.viewport.x) * (1 - newZoom / this.viewport.zoom);
    const dy = (originY - this.viewport.y) * (1 - newZoom / this.viewport.zoom);

    this.viewport.zoom = newZoom;
    this.viewport.x += dx;
    this.viewport.y += dy;

    return { ...this.viewport };
  }

  setViewport(v: ViewportState) {
    this.viewport = { ...v };
  }

  getViewport(): ViewportState {
    return { ...this.viewport };
  }

  // Screen Operations
  addScreen(screen: ScreenState) {
    this.screens.push(screen);
  }

  updateScreen(id: string, updates: Partial<ScreenState>) {
    const idx = this.screens.findIndex(s => s.id === id);
    if (idx > -1) {
      this.screens[idx] = { ...this.screens[idx], ...updates };
    }
  }

  getScreens(): ScreenState[] {
    return [...this.screens];
  }

  // Coordinate System Conversions
  screenToCanvas(screenX: number, screenY: number): { x: number, y: number } {
    return {
      x: (screenX - this.viewport.x) / this.viewport.zoom,
      y: (screenY - this.viewport.y) / this.viewport.zoom
    };
  }

  canvasToScreen(canvasX: number, canvasY: number): { x: number, y: number } {
    return {
      x: canvasX * this.viewport.zoom + this.viewport.x,
      y: canvasY * this.viewport.zoom + this.viewport.y
    };
  }

  // Utility to find the screen under the mouse for drag operations
  getScreenAtCanvasCoord(x: number, y: number): ScreenState | null {
    // Reverse array to hit top-most screen first
    for (let i = this.screens.length - 1; i >= 0; i--) {
      const s = this.screens[i];
      if (
        x >= s.x &&
        x <= s.x + s.width &&
        y >= s.y &&
        y <= s.y + s.height
      ) {
        return s;
      }
    }
    return null;
  }
}
