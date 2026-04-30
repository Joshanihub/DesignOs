import { create } from 'zustand';
import { produce } from 'immer';

export type WorkspaceTab = 'Draw' | 'Rig' | 'Animate' | 'Graph' | 'Motion' | 'Effects' | 'Render' | 'Sound';

export interface Keyframe {
  id: string;
  frame: number;
  value: any;
  easing: 'linear' | 'bezier' | 'constant' | 'ease-in' | 'ease-out' | 'ease-in-out' | 'bounce' | 'elastic';
  handleIn?: { x: number; y: number };
  handleOut?: { x: number; y: number };
}

export interface StrokePoint {
  x: number;
  y: number;
  pressure: number;
}

export interface Stroke {
  id: string;
  points: StrokePoint[];
  color: string;
  size: number;
  opacity: number;
  hardness: number;
  blendMode: string;
}

export interface Shape {
  id: string;
  type: 'rectangle' | 'ellipse';
  x: number;
  y: number;
  width: number;
  height: number;
  fill: string;
  stroke: string;
  strokeWidth: number;
}

export interface DrawingFrame {
  frameNumber: number;
  strokes: Stroke[];
  shapes?: Shape[];
}


export interface Layer {
  id: string;
  name: string;
  type: 'drawing' | 'group' | 'bitmap' | 'vector' | 'rig' | 'camera' | 'particle' | 'effect' | 'audio' | 'adjustment' | 'guide' | 'text' | '3d' | 'lottie';
  visible: boolean;
  locked: boolean;
  solo: boolean;
  color: string;
  opacity: number;
  blendMode: string;
  parentId: string | null;
  keyframes: Record<string, Keyframe[]>;
  // Type specific data
  drawings?: DrawingFrame[]; // For drawing layer
  currentDrawingId?: string; // For substitution
  audioUrl?: string;
  audioVolume?: number;
  lottieUrl?: string;
  textConfig?: any;
  particleConfig?: any;
}

export interface AnimationProject {
  id: string;
  name: string;
  duration: number; // in seconds
  fps: number;
  width: number;
  height: number;
  backgroundColor: string;
  layers: Layer[];
}

interface StudioState {
  activeTab: WorkspaceTab;
  project: AnimationProject;
  currentFrame: number;
  isPlaying: boolean;
  selectedLayerId: string | null;
  selectedKeyframeId: string | null;
  activeTool: string;
  viewport: { x: number; y: number; zoom: number };
  color: { foreground: string; background: string };
  brushSettings: {
    size: number;
    opacity: number;
    hardness: number;
    stabilizer: number;
  };
  onionSkin: {
    enabled: boolean;
    before: number;
    after: number;
    opacity: number;
  };
  overlays: {
    grid: boolean;
    rulers: boolean;
    guides: boolean;
    safeArea: boolean;
  };
  swatches: string[];


  // Actions
  setActiveTab: (tab: WorkspaceTab) => void;
  setCurrentFrame: (frame: number) => void;
  setIsPlaying: (isPlaying: boolean) => void;
  setSelectedLayerId: (id: string | null) => void;
  setSelectedKeyframeId: (id: string | null) => void;
  setActiveTool: (tool: string) => void;
  setViewport: (viewport: Partial<{ x: number; y: number; zoom: number }>) => void;
  setColor: (color: Partial<{ foreground: string; background: string }>) => void;
  setBrushSettings: (settings: Partial<{ size: number; opacity: number; hardness: number; stabilizer: number }>) => void;
  setOnionSkin: (settings: Partial<{ enabled: boolean; before: number; after: number; opacity: number }>) => void;
  setOverlays: (overlays: Partial<{ grid: boolean; rulers: boolean; guides: boolean; safeArea: boolean }>) => void;
  setProjectSize: (width: number, height: number) => void;

  addLayer: (type: Layer['type']) => void;
  removeLayer: (id: string) => void;
  updateLayer: (id: string, updates: Partial<Layer>) => void;
  addKeyframe: (layerId: string, property: string, frame: number, value: any) => void;
  removeKeyframe: (layerId: string, property: string, keyframeId: string) => void;
  updateKeyframe: (layerId: string, property: string, keyframeId: string, updates: Partial<Keyframe>) => void;

  addStrokeToCurrentFrame: (layerId: string, stroke: Stroke) => void;
  addShapeToCurrentFrame: (layerId: string, shape: Shape) => void;
  addSwatch: (color: string) => void;
  aiInbetween: (layerId: string) => void;
  stageRef: any;
  setStageRef: (ref: any) => void;
}





export const useStudioStore = create<StudioState>((set) => ({
  activeTab: 'Animate',
  project: {
    id: 'default',
    name: 'Untitled Animation',
    duration: 5,
    fps: 24,
    width: 1920,
    height: 1080,
    backgroundColor: '#1a1a1a',
    layers: [

      {
        id: 'layer-camera',
        name: 'Camera',
        type: 'camera',
        visible: true,
        locked: false,
        solo: false,
        color: '#ffd700',
        opacity: 1,
        blendMode: 'normal',
        parentId: null,
        keyframes: {
          x: [{ id: 'kf-1', frame: 0, value: 0, easing: 'linear' }],
          y: [{ id: 'kf-2', frame: 0, value: 0, easing: 'linear' }],
          zoom: [{ id: 'kf-3', frame: 0, value: 1, easing: 'linear' }],
        },
      },
      {
        id: 'layer-drawing-1',
        name: 'Background',
        type: 'drawing',
        visible: true,
        locked: false,
        solo: false,
        color: '#4a90e2',
        opacity: 1,
        blendMode: 'normal',
        parentId: null,
        keyframes: {},
        drawings: [
          {
            frameNumber: 0,
            strokes: [],
            shapes: [
              { id: 'head-0', type: 'ellipse', x: 200, y: 200, width: 200, height: 200, fill: '#ffd700', stroke: '#000', strokeWidth: 4 },
              { id: 'eye1-0', type: 'ellipse', x: 250, y: 250, width: 30, height: 30, fill: '#000', stroke: '#000', strokeWidth: 1 },
              { id: 'eye2-0', type: 'ellipse', x: 320, y: 250, width: 30, height: 30, fill: '#000', stroke: '#000', strokeWidth: 1 },
              { id: 'mouth-0', type: 'rectangle', x: 270, y: 320, width: 60, height: 20, fill: '#ff4a4a', stroke: '#000', strokeWidth: 2 },
            ]
          },
          {
            frameNumber: 24,
            strokes: [],
            shapes: [
              { id: 'head-24', type: 'ellipse', x: 400, y: 300, width: 200, height: 200, fill: '#ffd700', stroke: '#000', strokeWidth: 4 },
              { id: 'eye1-24', type: 'ellipse', x: 450, y: 350, width: 30, height: 30, fill: '#000', stroke: '#000', strokeWidth: 1 },
              { id: 'eye2-24', type: 'ellipse', x: 520, y: 350, width: 30, height: 30, fill: '#000', stroke: '#000', strokeWidth: 1 },
              { id: 'mouth-24', type: 'rectangle', x: 470, y: 420, width: 60, height: 20, fill: '#ff4a4a', stroke: '#000', strokeWidth: 2 },
            ]
          },
          {
            frameNumber: 48,
            strokes: [],
            shapes: [
              { id: 'head-48', type: 'ellipse', x: 600, y: 200, width: 200, height: 200, fill: '#ffd700', stroke: '#000', strokeWidth: 4 },
              { id: 'eye1-48', type: 'ellipse', x: 650, y: 250, width: 30, height: 30, fill: '#000', stroke: '#000', strokeWidth: 1 },
              { id: 'eye2-48', type: 'ellipse', x: 720, y: 250, width: 30, height: 30, fill: '#000', stroke: '#000', strokeWidth: 1 },
              { id: 'mouth-48', type: 'rectangle', x: 670, y: 320, width: 60, height: 20, fill: '#ff4a4a', stroke: '#000', strokeWidth: 2 },
            ]
          },
          {
            frameNumber: 72,
            strokes: [],
            shapes: [
              { id: 'head-72', type: 'ellipse', x: 800, y: 300, width: 200, height: 200, fill: '#ffd700', stroke: '#000', strokeWidth: 4 },
              { id: 'eye1-72', type: 'ellipse', x: 850, y: 350, width: 30, height: 30, fill: '#000', stroke: '#000', strokeWidth: 1 },
              { id: 'eye2-72', type: 'ellipse', x: 920, y: 350, width: 30, height: 30, fill: '#000', stroke: '#000', strokeWidth: 1 },
              { id: 'mouth-72', type: 'rectangle', x: 870, y: 420, width: 60, height: 20, fill: '#ff4a4a', stroke: '#000', strokeWidth: 2 },
            ]
          },
          {
            frameNumber: 96,
            strokes: [],
            shapes: [
              { id: 'head-96', type: 'ellipse', x: 1000, y: 200, width: 200, height: 200, fill: '#ffd700', stroke: '#000', strokeWidth: 4 },
              { id: 'eye1-96', type: 'ellipse', x: 1050, y: 250, width: 30, height: 30, fill: '#000', stroke: '#000', strokeWidth: 1 },
              { id: 'eye2-96', type: 'ellipse', x: 1120, y: 250, width: 30, height: 30, fill: '#000', stroke: '#000', strokeWidth: 1 },
              { id: 'mouth-96', type: 'rectangle', x: 1070, y: 320, width: 60, height: 20, fill: '#ff4a4a', stroke: '#000', strokeWidth: 2 },
            ]
          }
        ],

      }
    ] as any,
  },

  currentFrame: 0,
  isPlaying: false,
  selectedLayerId: 'layer-drawing-1',
  selectedKeyframeId: null,
  activeTool: 'Transform',
  viewport: { x: 0, y: 0, zoom: 1 },
  color: { foreground: '#ffffff', background: '#000000' },
  brushSettings: {
    size: 5,
    opacity: 1,
    hardness: 1,
    stabilizer: 50,
  },
  onionSkin: {
    enabled: true,
    before: 3,
    after: 3,
    opacity: 0.3,
  },
  overlays: {
    grid: true,
    rulers: false,
    guides: false,
    safeArea: false,
  },
  swatches: ['#ffd700', '#4a90e2', '#ff4a4a', '#50e3c2', '#b8e986'],
  stageRef: null,



  setActiveTab: (tab) => set(produce((state) => {
    state.activeTab = tab;
    if (typeof window !== 'undefined') {
      localStorage.setItem('studio_activeTab', tab);
    }
  })),
  setCurrentFrame: (frame) => set(produce((state) => { state.currentFrame = frame; })),
  setIsPlaying: (isPlaying) => set(produce((state) => { state.isPlaying = isPlaying; })),
  setSelectedLayerId: (id) => set(produce((state) => { state.selectedLayerId = id; })),
  setSelectedKeyframeId: (id) => set(produce((state) => { state.selectedKeyframeId = id; })),
  setActiveTool: (tool) => set(produce((state) => { state.activeTool = tool; })),
  setViewport: (viewport) => set(produce((state) => { Object.assign(state.viewport, viewport); })),
  setColor: (color) => set(produce((state) => { Object.assign(state.color, color); })),
  setBrushSettings: (settings) => set(produce((state) => { Object.assign(state.brushSettings, settings); })),
  setOnionSkin: (settings) => set(produce((state) => { Object.assign(state.onionSkin, settings); })),
  setOverlays: (overlays) => set(produce((state) => { Object.assign(state.overlays, overlays); })),
  setProjectSize: (width, height) => set(produce((state) => {
    state.project.width = width;
    state.project.height = height;
  })),

  addLayer: (type) => set(produce((state) => {
    const id = `layer-${Date.now()}`;
    state.project.layers.push({
      id,
      name: `New ${type.charAt(0).toUpperCase() + type.slice(1)}`,
      type,
      visible: true,
      locked: false,
      solo: false,
      color: '#ffffff',
      opacity: 1,
      blendMode: 'normal',
      parentId: null,
      keyframes: {},
      drawings: type === 'drawing' ? [] : undefined,
    });
    state.selectedLayerId = id;
  })),

  removeLayer: (id) => set(produce((state) => {
    state.project.layers = state.project.layers.filter((l: any) => l.id !== id);
    if (state.selectedLayerId === id) state.selectedLayerId = null;
  })),

  updateLayer: (id, updates) => set(produce((state) => {
    const layer = state.project.layers.find((l: any) => l.id === id);
    if (layer) Object.assign(layer, updates);
  })),

  addKeyframe: (layerId, property, frame, value) => set(produce((state) => {
    const layer = state.project.layers.find((l: any) => l.id === layerId);
    if (layer) {
      if (!layer.keyframes[property]) layer.keyframes[property] = [];
      const existing = layer.keyframes[property].find((kf: any) => kf.frame === frame);
      if (existing) {
        existing.value = value;
      } else {
        layer.keyframes[property].push({
          id: `kf-${Date.now()}`,
          frame,
          value,
          easing: 'linear',
        });
        layer.keyframes[property].sort((a: any, b: any) => a.frame - b.frame);
      }
    }
  })),

  removeKeyframe: (layerId, property, keyframeId) => set(produce((state) => {
    const layer = state.project.layers.find((l: any) => l.id === layerId);
    if (layer && layer.keyframes[property]) {
      layer.keyframes[property] = layer.keyframes[property].filter((kf: any) => kf.id !== keyframeId);
    }
  })),

  updateKeyframe: (layerId, property, keyframeId, updates) => set(produce((state) => {
    const layer = state.project.layers.find((l: any) => l.id === layerId);
    if (layer && layer.keyframes[property]) {
      const kf = layer.keyframes[property].find((k: any) => k.id === keyframeId);
      if (kf) Object.assign(kf, updates);
    }
  })),

  addStrokeToCurrentFrame: (layerId, stroke) => set(produce((state) => {
    const layer = state.project.layers.find((l: any) => l.id === layerId);
    if (layer && layer.type === 'drawing') {
      if (!layer.drawings) layer.drawings = [];
      let drawingFrame = layer.drawings.find((d: any) => d.frameNumber === state.currentFrame);
      if (!drawingFrame) {
        drawingFrame = { frameNumber: state.currentFrame, strokes: [] };
        layer.drawings.push(drawingFrame);
      }
      drawingFrame.strokes.push(stroke);
    }
  })),

  addShapeToCurrentFrame: (layerId, shape) => set(produce((state) => {
    const layer = state.project.layers.find((l: any) => l.id === layerId);
    if (layer && layer.type === 'drawing') {
      if (!layer.drawings) layer.drawings = [];
      let drawingFrame = layer.drawings.find((d: any) => d.frameNumber === state.currentFrame);
      if (!drawingFrame) {
        drawingFrame = { frameNumber: state.currentFrame, strokes: [], shapes: [] };
        layer.drawings.push(drawingFrame);
      }
      if (!drawingFrame.shapes) drawingFrame.shapes = [];
      drawingFrame.shapes.push(shape);
    }
  })),

  addSwatch: (color) => set(produce((state) => {
    if (!state.swatches.includes(color)) {
      state.swatches.push(color);
    }
  })),

  aiInbetween: (layerId) => set(produce((state) => {
    const layer = state.project.layers.find((l: any) => l.id === layerId);
    if (!layer || layer.type !== 'drawing' || !layer.drawings) return;

    const current = state.currentFrame;
    const sorted = [...layer.drawings].sort((a, b) => a.frameNumber - b.frameNumber);

    let prev = null;
    let next = null;

    for (let i = 0; i < sorted.length; i++) {
      if (sorted[i].frameNumber < current) prev = sorted[i];
      if (sorted[i].frameNumber > current && !next) next = sorted[i];
    }

    if (!prev || !next) return;

    const steps = next.frameNumber - prev.frameNumber;
    for (let f = prev.frameNumber + 1; f < next.frameNumber; f++) {
      const t = (f - prev.frameNumber) / steps;

      const inbetweenStrokes = prev.strokes.map((stroke: Stroke, index: number) => {
        const nextStroke = next.strokes[index] || stroke;

        const interpolatedPoints = stroke.points.map((p: StrokePoint, pIndex: number) => {
          const nextP = nextStroke.points[pIndex] || p;

          return {
            x: p.x + (nextP.x - p.x) * t,
            y: p.y + (nextP.y - p.y) * t,
            pressure: p.pressure + (nextP.pressure - p.pressure) * t,
          };
        });

        return {
          ...stroke,
          id: `stroke-ib-${f}-${index}`,
          points: interpolatedPoints,
        };
      });

      let existingFrame = layer.drawings.find((d: any) => d.frameNumber === f);
      if (existingFrame) {
        existingFrame.strokes = inbetweenStrokes;
      } else {
        layer.drawings.push({ frameNumber: f, strokes: inbetweenStrokes });
      }
    }
  })),

  setStageRef: (ref) => set({ stageRef: ref }),
}));
