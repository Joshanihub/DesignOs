export interface ViewportState {
  x: number;
  y: number;
  zoom: number;
}

export type CanvasElementType = 'FRAME' | 'RECTANGLE' | 'ELLIPSE' | 'TEXT' | 'IMAGE' | 'AI_NODE';

export interface CanvasElement {
  id: string;
  type: CanvasElementType;
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation?: number;
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  opacity?: number;
  text?: string;
  fontSize?: number;
  fontWeight?: string;
  fontFamily?: string;
  src?: string; // For images
  parentId?: string | null; // For hierarchy (Frames)
  isLocked?: boolean;
}

// Backwards compatibility for the MultiScreenCanvas
export interface ScreenState extends CanvasElement {}

export class CanvasEngine {
  private viewport: ViewportState = { x: 0, y: 0, zoom: 1 };
  private elements: CanvasElement[] = [];
  
  private readonly MIN_ZOOM = 0.02;
  private readonly MAX_ZOOM = 256.0; // Figma-level deep zoom

  constructor(elements: CanvasElement[] = []) {
    this.elements = elements;
  }

  // Viewport Operations
  pan(dx: number, dy: number): ViewportState {
    this.viewport.x += dx;
    this.viewport.y += dy;
    return { ...this.viewport };
  }

  zoom(factor: number, originX: number, originY: number): ViewportState {
    const newZoom = Math.min(Math.max(this.viewport.zoom * factor, this.MIN_ZOOM), this.MAX_ZOOM);
    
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

  // Elements Operations
  addElement(element: CanvasElement) {
    const exists = this.elements.some(e => e.id === element.id);
    if (!exists) {
      this.elements.push(element);
    }
  }

  removeElement(id: string) {
    this.elements = this.elements.filter(e => e.id !== id);
  }

  updateElement(id: string, updates: Partial<CanvasElement>) {
    const idx = this.elements.findIndex(e => e.id === id);
    if (idx > -1) {
      this.elements[idx] = { ...this.elements[idx], ...updates };
    }
  }

  getElements(): CanvasElement[] {
    return [...this.elements];
  }

  clearElements() {
    this.elements = [];
  }

  // Backwards compatibility wrappers
  addScreen(screen: ScreenState) { this.addElement(screen); }
  updateScreen(id: string, updates: Partial<ScreenState>) { this.updateElement(id, updates); }
  getScreens(): ScreenState[] { return this.getElements(); }
  clearScreens() { this.clearElements(); }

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

  // Intersection / Hit testing
  getElementAtCanvasCoord(x: number, y: number): CanvasElement | null {
    // Reverse to hit top-most element first (assuming element order = z-index)
    for (let i = this.elements.length - 1; i >= 0; i--) {
      const el = this.elements[i];
      if (
        x >= el.x &&
        x <= el.x + el.width &&
        y >= el.y &&
        y <= el.y + el.height &&
        !el.isLocked
      ) {
        return el;
      }
    }
    return null;
  }
}
