import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { produce } from 'immer';

export type WorkspaceTab = 'Draw' | 'Rig' | 'Animate' | 'Graph' | 'Motion' | 'Effects' | 'Render' | 'Sound';
export type LayerType = 'drawing' | 'group' | 'bitmap' | 'vector' | 'rig' | 'camera' | 'particle' | 'effect' | 'audio' | 'adjustment' | 'guide' | 'text' | '3d' | 'lottie';
export type InterpolationType = 'linear' | 'bezier' | 'constant' | 'ease-in' | 'ease-out' | 'ease-in-out' | 'bounce' | 'elastic' | 'back';

export interface PanelState {
  leftCollapsed: boolean;
  rightCollapsed: boolean;
  timelineCollapsed: boolean;
}

export interface Keyframe {
  id: string;
  frame: number;
  value: number;
  easing: InterpolationType;
  handleIn?: { x: number; y: number };
  handleOut?: { x: number; y: number };
  keyType?: 'diamond' | 'circle' | 'square' | 'triangle';
  locked?: boolean;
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
  type: 'rectangle' | 'ellipse' | 'polygon' | 'star' | 'line';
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
  type: LayerType;
  visible: boolean;
  locked: boolean;
  solo: boolean;
  color: string;
  opacity: number;
  fillOpacity: number;
  blendMode: string;
  parentId: string | null;
  keyframes: Record<string, Keyframe[]>;
  startFrame: number;
  endFrame: number;
  drawings?: DrawingFrame[];
  currentDrawingId?: string;
  audioUrl?: string;
  audioVolume?: number;
  lottieUrl?: string;
  textConfig?: Record<string, unknown>;
  particleConfig?: Record<string, unknown>;
  rigConfig?: {
    mode: 'fk' | 'ik' | 'blend';
    ikFkBlend: number;
    springEnabled: boolean;
    springStiffness: number;
    springDamping: number;
    gravity: number;
  };
  cameraConfig?: {
    shake: number;
    dofEnabled: boolean;
    focusLayerId?: string;
    blurAmount: number;
  };
  audioConfig?: {
    volume: number;
    pan: number;
    mute: boolean;
    solo: boolean;
    fadeIn: number;
    fadeOut: number;
    speed: number;
    pitch: number;
    loop: boolean;
    spectrum: boolean;
  };
  lottieConfig?: {
    loop: boolean;
    bounce: boolean;
    speed: number;
    direction: 1 | -1;
    segmentStart: number;
    segmentEnd: number;
    autoPlay: 'onload' | 'visible' | 'hover' | 'click';
  };
}

export interface Scene {
  id: string;
  name: string;
  duration: number;
  fps: number;
  width: number;
  height: number;
  backgroundColor: string;
  layers: Layer[];
}

export interface AnimationProject {
  id: string;
  name: string;
  activeSceneId: string;
  scenes: Scene[];
}

export interface CompositorNode {
  id: string;
  type: string;
  label: string;
  x: number;
  y: number;
  params: Record<string, any>;
}

export interface ExportJob {
  id: string;
  format: 'mp4' | 'webm' | 'gif' | 'lottie' | 'css' | 'gsap' | 'react' | 'spritesheet' | 'image-sequence';
  status: 'queued' | 'processing' | 'completed' | 'failed';
  createdAt: string;
  progress: number;
  settings: Record<string, any>;
}

interface WorkspaceSlice {
  activeTab: WorkspaceTab;
  panelStates: Record<WorkspaceTab, PanelState>;
  setActiveTab: (tab: WorkspaceTab) => void;
  setPanelState: (tab: WorkspaceTab, updates: Partial<PanelState>) => void;
}

interface CanvasSlice {
  currentFrame: number;
  isPlaying: boolean;
  viewport: { x: number; y: number; zoom: number; rotation: number };
  canvasBackgroundMode: 'transparent' | 'white' | 'custom';
  canvasBackgroundColor: string;
  stageRef: any;
  setCurrentFrame: (frame: number) => void;
  setIsPlaying: (isPlaying: boolean) => void;
  setViewport: (viewport: Partial<{ x: number; y: number; zoom: number; rotation: number }>) => void;
  setCanvasBackground: (mode: 'transparent' | 'white' | 'custom', color?: string) => void;
  setStageRef: (ref: any) => void;
  inPoint: number;
  outPoint: number;
  playWorkAreaOnly: boolean;
  markers: Array<{ id: string; frame: number; name: string; color: string }>;
  selectedKeyframes: Array<{ layerId: string; property: string; keyframeId: string }>;
  keyframeClipboard: Keyframe[];
  frameComments: Array<{ id: string; frame: number; message: string; author?: string; createdAt: string }>;
  versionHistory: Array<{ id: string; name: string; note?: string; createdAt: string }>;
  aiPromptOpen: boolean;
  aiPromptText: string;
  setInPoint: (frame: number) => void;
  setOutPoint: (frame: number) => void;
  togglePlayWorkAreaOnly: () => void;
  addMarker: (frame: number, name?: string) => void;
  renameMarker: (id: string, name: string) => void;
  setSelectedKeyframes: (items: Array<{ layerId: string; property: string; keyframeId: string }>) => void;
  clearSelectedKeyframes: () => void;
  moveSelectedKeyframes: (delta: number) => void;
  deleteSelectedKeyframes: () => void;
  copySelectedKeyframes: () => void;
  pasteKeyframesAt: (frame: number) => void;
  addFrameCommentLocal: (comment: { frame: number; message: string; author?: string }) => void;
  setFrameComments: (comments: Array<{ id: string; frame: number; message: string; author?: string; createdAt: string }>) => void;
  setVersionHistory: (versions: Array<{ id: string; name: string; note?: string; createdAt: string }>) => void;
  restoreProjectSnapshot: (snapshot: AnimationProject) => void;
  toggleAiPrompt: (open?: boolean) => void;
  setAiPromptText: (text: string) => void;
}

interface ToolSlice {
  activeTool: string;
  selectedLayerId: string | null;
  selectedKeyframeId: string | null;
  color: { foreground: string; background: string };
  brushSettings: {
    size: number;
    opacity: number;
    hardness: number;
    stabilizer: number;
    blendMode: 'normal' | 'multiply' | 'screen' | 'add' | 'overlay';
  };
  shapeSettings: {
    polygonSides: number;
    starPoints: number;
    starInnerRatio: number;
    strokeOnly: boolean;
  };
  colorPickerMode: 'wheel' | 'square' | 'sliders' | 'values';
  colorModel: 'rgb' | 'hsb' | 'hsl' | 'hex';
  opacity: number;
  recentColors: string[];
  palettes: Record<string, string[]>;
  activePalette: string;
  gradient: {
    type: 'linear' | 'radial' | 'angular' | 'conical';
    stops: Array<{ id: string; offset: number; color: string; opacity: number }>;
  };
  onionSkin: {
    enabled: boolean;
    before: number;
    after: number;
    opacity: number;
    maxOpacity: boolean;
  };
  overlays: {
    grid: boolean;
    rulers: boolean;
    guides: boolean;
    safeArea: boolean;
    onionSkin: boolean;
    motionPaths: boolean;
    layerOutlines: boolean;
    fpsCounter: boolean;
  };
  swatches: string[];
  setSelectedLayerId: (id: string | null) => void;
  setSelectedKeyframeId: (id: string | null) => void;
  setActiveTool: (tool: string) => void;
  setColor: (color: Partial<{ foreground: string; background: string }>) => void;
  resetColors: () => void;
  swapColors: () => void;
  setBrushSettings: (settings: Partial<ToolSlice['brushSettings']>) => void;
  setShapeSettings: (settings: Partial<ToolSlice['shapeSettings']>) => void;
  setColorPickerMode: (mode: ToolSlice['colorPickerMode']) => void;
  setColorModel: (model: ToolSlice['colorModel']) => void;
  setOpacity: (opacity: number) => void;
  setActivePalette: (palette: string) => void;
  addPalette: (name: string) => void;
  addRecentColor: (color: string) => void;
  upsertGradientStop: (stop: { id: string; offset: number; color: string; opacity: number }) => void;
  removeGradientStop: (id: string) => void;
  setGradientType: (type: ToolSlice['gradient']['type']) => void;
  setOnionSkin: (settings: Partial<{ enabled: boolean; before: number; after: number; opacity: number; maxOpacity: boolean }>) => void;
  setOverlays: (overlays: Partial<ToolSlice['overlays']>) => void;
  addSwatch: (color: string) => void;
}

interface ProjectSlice {
  project: AnimationProject;
  setProjectName: (name: string) => void;
  setProjectFps: (fps: number) => void;
  setProjectSize: (width: number, height: number) => void;
  addScene: () => void;
  setActiveScene: (sceneId: string) => void;
  addLayer: (type: LayerType) => void;
  removeLayer: (id: string) => void;
  updateLayer: (id: string, updates: Partial<Layer>) => void;
  ensureLayerSystems: (id: string) => void;
  addKeyframe: (layerId: string, property: string, frame: number, value: number) => void;
  removeKeyframe: (layerId: string, property: string, keyframeId: string) => void;
  updateKeyframe: (layerId: string, property: string, keyframeId: string, updates: Partial<Keyframe>) => void;
  addStrokeToCurrentFrame: (layerId: string, stroke: Stroke) => void;
  addShapeToCurrentFrame: (layerId: string, shape: Shape) => void;
  aiInbetween: (layerId: string) => void;
  applyPresetToLayer: (layerId: string, presetId: string, startFrame?: number) => void;
  compositorNodes: CompositorNode[];
  addCompositorNode: (type: string) => void;
  updateCompositorNode: (id: string, updates: Partial<CompositorNode>) => void;
  removeCompositorNode: (id: string) => void;
  exportQueue: ExportJob[];
  enqueueExport: (job: Omit<ExportJob, 'id' | 'createdAt' | 'status' | 'progress'>) => string;
  setExportJobStatus: (id: string, status: ExportJob['status'], progress?: number) => void;
  clearCompletedExports: () => void;
}

export type StudioState = WorkspaceSlice & CanvasSlice & ToolSlice & ProjectSlice;

const getActiveScene = (project: AnimationProject) => project.scenes.find((s) => s.id === project.activeSceneId) ?? project.scenes[0];

const createDefaultLayer = (type: LayerType, index: number, durationFrames: number): Layer => ({
  id: `layer-${Date.now()}-${Math.round(Math.random() * 10000)}`,
  name: `${type[0].toUpperCase()}${type.slice(1)} ${index + 1}`,
  type,
  visible: true,
  locked: false,
  solo: false,
  color: ['#ffd700', '#4a90e2', '#ff4a4a', '#50e3c2', '#b8e986'][index % 5],
  opacity: 1,
  fillOpacity: 1,
  blendMode: 'normal',
  parentId: null,
  keyframes: {},
  startFrame: 0,
  endFrame: durationFrames,
  drawings: type === 'drawing' ? [] : undefined,
  particleConfig:
    type === 'particle'
      ? {
          emitFrom: 'point',
          rate: 120,
          lifetimeMin: 0.5,
          lifetimeMax: 2.2,
          startSpeed: 120,
          startSize: 6,
          gravityX: 0,
          gravityY: 60,
          maxParticles: 1200,
        }
      : undefined,
  audioConfig:
    type === 'audio'
      ? {
          volume: 1,
          pan: 0,
          mute: false,
          solo: false,
          fadeIn: 0,
          fadeOut: 0,
          speed: 1,
          pitch: 0,
          loop: false,
          spectrum: false,
        }
      : undefined,
  lottieConfig:
    type === 'lottie'
      ? {
          loop: true,
          bounce: false,
          speed: 1,
          direction: 1,
          segmentStart: 0,
          segmentEnd: 120,
          autoPlay: 'onload',
        }
      : undefined,
  rigConfig:
    type === 'rig'
      ? {
          mode: 'fk',
          ikFkBlend: 0.5,
          springEnabled: false,
          springStiffness: 0.45,
          springDamping: 0.35,
          gravity: 0.3,
        }
      : undefined,
  cameraConfig:
    type === 'camera'
      ? {
          shake: 0,
          dofEnabled: false,
          blurAmount: 0,
        }
      : undefined,
});

const defaultScene: Scene = {
  id: 'scene-1',
  name: 'Scene 1',
  duration: 10,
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
      fillOpacity: 1,
      blendMode: 'normal',
      parentId: null,
      keyframes: {
        x: [{ id: 'kf-1', frame: 0, value: 0, easing: 'linear' }],
        y: [{ id: 'kf-2', frame: 0, value: 0, easing: 'linear' }],
        zoom: [{ id: 'kf-3', frame: 0, value: 1, easing: 'linear' }],
      },
      startFrame: 0,
      endFrame: 240,
    },
    createDefaultLayer('drawing', 1, 240),
  ],
};

const defaultProject: AnimationProject = {
  id: 'default',
  name: 'Untitled Animation',
  activeSceneId: defaultScene.id,
  scenes: [defaultScene],
};

const defaultPanels: Record<WorkspaceTab, PanelState> = {
  Draw: { leftCollapsed: false, rightCollapsed: false, timelineCollapsed: false },
  Rig: { leftCollapsed: false, rightCollapsed: false, timelineCollapsed: false },
  Animate: { leftCollapsed: false, rightCollapsed: false, timelineCollapsed: false },
  Graph: { leftCollapsed: false, rightCollapsed: false, timelineCollapsed: false },
  Motion: { leftCollapsed: false, rightCollapsed: false, timelineCollapsed: false },
  Effects: { leftCollapsed: false, rightCollapsed: false, timelineCollapsed: false },
  Render: { leftCollapsed: false, rightCollapsed: false, timelineCollapsed: false },
  Sound: { leftCollapsed: false, rightCollapsed: false, timelineCollapsed: false },
};

export const useStudioStore = create<StudioState>()(
  persist(
    (set, get) => ({
      activeTab: 'Animate',
      panelStates: defaultPanels,
      setActiveTab: (tab) => set({ activeTab: tab }),
      setPanelState: (tab, updates) => set(produce((state: StudioState) => { Object.assign(state.panelStates[tab], updates); })),

      currentFrame: 0,
      isPlaying: false,
      viewport: { x: 0, y: 0, zoom: 1, rotation: 0 },
      canvasBackgroundMode: 'transparent',
      canvasBackgroundColor: '#1a1a1a',
      stageRef: null,
      inPoint: 0,
      outPoint: 240,
      playWorkAreaOnly: false,
      markers: [],
      selectedKeyframes: [],
      keyframeClipboard: [],
      frameComments: [],
      versionHistory: [],
      aiPromptOpen: false,
      aiPromptText: '',
      setCurrentFrame: (frame) => set({ currentFrame: Math.max(0, Math.floor(frame)) }),
      setIsPlaying: (isPlaying) => set({ isPlaying }),
      setViewport: (viewport) => set(produce((state: StudioState) => { Object.assign(state.viewport, viewport); })),
      setCanvasBackground: (mode, color) => set({ canvasBackgroundMode: mode, canvasBackgroundColor: color ?? '#1a1a1a' }),
      setStageRef: (ref) => set({ stageRef: ref }),
      setInPoint: (frame) => set({ inPoint: Math.max(0, Math.floor(frame)) }),
      setOutPoint: (frame) => set({ outPoint: Math.max(0, Math.floor(frame)) }),
      togglePlayWorkAreaOnly: () => set((state) => ({ playWorkAreaOnly: !state.playWorkAreaOnly })),
      addMarker: (frame, name) =>
        set(
          produce((state: StudioState) => {
            state.markers.push({
              id: `m-${Date.now()}-${Math.round(Math.random() * 1000)}`,
              frame,
              name: name ?? `Marker ${state.markers.length + 1}`,
              color: '#ffd700',
            });
          }),
        ),
      renameMarker: (id, name) =>
        set(
          produce((state: StudioState) => {
            const marker = state.markers.find((m) => m.id === id);
            if (marker) marker.name = name;
          }),
        ),
      setSelectedKeyframes: (items) => set({ selectedKeyframes: items }),
      clearSelectedKeyframes: () => set({ selectedKeyframes: [] }),
      moveSelectedKeyframes: (delta) =>
        set(
          produce((state: StudioState) => {
            state.selectedKeyframes.forEach((sel) => {
              const layer = getActiveScene(state.project).layers.find((l) => l.id === sel.layerId);
              const kf = layer?.keyframes[sel.property]?.find((k) => k.id === sel.keyframeId);
              if (kf && !kf.locked) kf.frame = Math.max(0, kf.frame + delta);
            });
            getActiveScene(state.project).layers.forEach((layer) => {
              Object.keys(layer.keyframes).forEach((prop) => layer.keyframes[prop].sort((a, b) => a.frame - b.frame));
            });
          }),
        ),
      deleteSelectedKeyframes: () =>
        set(
          produce((state: StudioState) => {
            state.selectedKeyframes.forEach((sel) => {
              const layer = getActiveScene(state.project).layers.find((l) => l.id === sel.layerId);
              if (layer?.keyframes[sel.property]) {
                layer.keyframes[sel.property] = layer.keyframes[sel.property].filter((k) => k.id !== sel.keyframeId);
              }
            });
            state.selectedKeyframes = [];
          }),
        ),
      copySelectedKeyframes: () =>
        set(
          produce((state: StudioState) => {
            const copied: Keyframe[] = [];
            state.selectedKeyframes.forEach((sel) => {
              const layer = getActiveScene(state.project).layers.find((l) => l.id === sel.layerId);
              const kf = layer?.keyframes[sel.property]?.find((k) => k.id === sel.keyframeId);
              if (kf) copied.push({ ...kf });
            });
            state.keyframeClipboard = copied;
          }),
        ),
      pasteKeyframesAt: (frame) =>
        set(
          produce((state: StudioState) => {
            const scene = getActiveScene(state.project);
            const selectedLayer = scene.layers.find((l) => l.id === state.selectedLayerId);
            if (!selectedLayer || state.keyframeClipboard.length === 0) return;
            const base = Math.min(...state.keyframeClipboard.map((k) => k.frame));
            if (!selectedLayer.keyframes.opacity) selectedLayer.keyframes.opacity = [];
            state.keyframeClipboard.forEach((kf) => {
              selectedLayer.keyframes.opacity.push({
                ...kf,
                id: `kf-${Date.now()}-${Math.round(Math.random() * 10000)}`,
                frame: Math.max(0, frame + (kf.frame - base)),
              });
            });
            selectedLayer.keyframes.opacity.sort((a, b) => a.frame - b.frame);
          }),
        ),
      addFrameCommentLocal: (comment) =>
        set(
          produce((state: StudioState) => {
            state.frameComments.push({
              id: `fc-${Date.now()}-${Math.round(Math.random() * 1000)}`,
              frame: comment.frame,
              message: comment.message,
              author: comment.author,
              createdAt: new Date().toISOString(),
            });
          }),
        ),
      setFrameComments: (comments) =>
        set(
          produce((state: StudioState) => {
            state.frameComments = comments;
          }),
        ),
      setVersionHistory: (versions) =>
        set(
          produce((state: StudioState) => {
            state.versionHistory = versions;
          }),
        ),
      restoreProjectSnapshot: (snapshot) =>
        set(
          produce((state: StudioState) => {
            state.project = snapshot;
            state.selectedLayerId = null;
            state.selectedKeyframes = [];
          }),
        ),
      toggleAiPrompt: (open) =>
        set((state) => ({ aiPromptOpen: typeof open === 'boolean' ? open : !state.aiPromptOpen })),
      setAiPromptText: (text) => set({ aiPromptText: text }),

      activeTool: 'Transform',
      selectedLayerId: 'layer-camera',
      selectedKeyframeId: null,
      color: { foreground: '#ffffff', background: '#000000' },
      brushSettings: { size: 5, opacity: 1, hardness: 1, stabilizer: 50, blendMode: 'normal' },
      shapeSettings: { polygonSides: 6, starPoints: 5, starInnerRatio: 0.45, strokeOnly: false },
      colorPickerMode: 'wheel',
      colorModel: 'hex',
      opacity: 1,
      recentColors: ['#ffd700', '#ffffff', '#000000'],
      palettes: {
        Basic: ['#000000', '#ffffff', '#ff0000', '#00ff00', '#0000ff', '#ffd700'],
        'Skin Tones': ['#f6d7c3', '#e8b89f', '#d49a7a', '#bc7d5f', '#8f5d43'],
        Nature: ['#2f6b3f', '#4e8b54', '#8bbf6a', '#d9d08f', '#8aa3c1'],
        Neon: ['#00f0ff', '#ff00f0', '#39ff14', '#ffea00', '#ff4d4d'],
        Pastel: ['#f9c5d1', '#fce1a8', '#c8e6c9', '#c5cae9', '#d1c4e9'],
      },
      activePalette: 'Basic',
      gradient: {
        type: 'linear',
        stops: [
          { id: 'g1', offset: 0, color: '#ffd700', opacity: 1 },
          { id: 'g2', offset: 1, color: '#ffffff', opacity: 1 },
        ],
      },
      onionSkin: { enabled: true, before: 3, after: 3, opacity: 0.3, maxOpacity: false },
      overlays: {
        grid: true,
        rulers: false,
        guides: false,
        safeArea: false,
        onionSkin: true,
        motionPaths: false,
        layerOutlines: false,
        fpsCounter: true,
      },
      swatches: ['#ffd700', '#4a90e2', '#ff4a4a', '#50e3c2', '#b8e986'],
      setSelectedLayerId: (id) => set({ selectedLayerId: id }),
      setSelectedKeyframeId: (id) => set({ selectedKeyframeId: id }),
      setActiveTool: (tool) => set({ activeTool: tool }),
      setColor: (color) => set(produce((state: StudioState) => {
        Object.assign(state.color, color);
        const c = color.foreground ?? color.background;
        if (c) {
          state.recentColors = [c, ...state.recentColors.filter((v) => v !== c)].slice(0, 20);
        }
      })),
      resetColors: () => set({ color: { foreground: '#000000', background: '#ffffff' } }),
      swapColors: () => set(produce((state: StudioState) => {
        const fg = state.color.foreground;
        state.color.foreground = state.color.background;
        state.color.background = fg;
      })),
      setBrushSettings: (settings) => set(produce((state: StudioState) => { Object.assign(state.brushSettings, settings); })),
      setShapeSettings: (settings) => set(produce((state: StudioState) => { Object.assign(state.shapeSettings, settings); })),
      setColorPickerMode: (mode) => set({ colorPickerMode: mode }),
      setColorModel: (model) => set({ colorModel: model }),
      setOpacity: (opacity) => set({ opacity: Math.max(0, Math.min(1, opacity)) }),
      setActivePalette: (palette) => set({ activePalette: palette }),
      addPalette: (name) => set(produce((state: StudioState) => {
        if (!state.palettes[name]) state.palettes[name] = [];
        state.activePalette = name;
      })),
      addRecentColor: (color) => set(produce((state: StudioState) => {
        state.recentColors = [color, ...state.recentColors.filter((v) => v !== color)].slice(0, 20);
      })),
      upsertGradientStop: (stop) => set(produce((state: StudioState) => {
        const idx = state.gradient.stops.findIndex((s) => s.id === stop.id);
        if (idx >= 0) state.gradient.stops[idx] = stop;
        else state.gradient.stops.push(stop);
        state.gradient.stops.sort((a, b) => a.offset - b.offset);
      })),
      removeGradientStop: (id) => set(produce((state: StudioState) => {
        state.gradient.stops = state.gradient.stops.filter((s) => s.id !== id);
      })),
      setGradientType: (type) => set(produce((state: StudioState) => { state.gradient.type = type; })),
      setOnionSkin: (settings) => set(produce((state: StudioState) => { Object.assign(state.onionSkin, settings); })),
      setOverlays: (overlays) => set(produce((state: StudioState) => { Object.assign(state.overlays, overlays); })),
      addSwatch: (color) => set(produce((state: StudioState) => {
        if (!state.swatches.includes(color)) state.swatches.unshift(color);
        state.swatches = state.swatches.slice(0, 20);
        const palette = state.palettes[state.activePalette] ?? [];
        if (!palette.includes(color)) palette.push(color);
        state.palettes[state.activePalette] = palette;
      })),

      project: defaultProject,
      setProjectName: (name) => set(produce((state: StudioState) => { state.project.name = name; })),
      setProjectFps: (fps) => set(produce((state: StudioState) => { getActiveScene(state.project).fps = fps; })),
      setProjectSize: (width, height) => set(produce((state: StudioState) => {
        const scene = getActiveScene(state.project);
        scene.width = width;
        scene.height = height;
      })),
      addScene: () => set(produce((state: StudioState) => {
        const last = state.project.scenes[state.project.scenes.length - 1];
        const sceneId = `scene-${state.project.scenes.length + 1}`;
        state.project.scenes.push({
          ...last,
          id: sceneId,
          name: `Scene ${state.project.scenes.length + 1}`,
          layers: last.layers.map((l) => ({ ...l, id: `${l.id}-${sceneId}` })),
        });
        state.project.activeSceneId = sceneId;
      })),
      setActiveScene: (sceneId) => set(produce((state: StudioState) => { state.project.activeSceneId = sceneId; })),
      addLayer: (type) => set(produce((state: StudioState) => {
        const scene = getActiveScene(state.project);
        const durationFrames = scene.duration * scene.fps;
        const layer = createDefaultLayer(type, scene.layers.length, durationFrames);
        scene.layers.push(layer);
        state.selectedLayerId = layer.id;
      })),
      removeLayer: (id) => set(produce((state: StudioState) => {
        const scene = getActiveScene(state.project);
        scene.layers = scene.layers.filter((l) => l.id !== id);
        if (state.selectedLayerId === id) state.selectedLayerId = scene.layers[0]?.id ?? null;
      })),
      updateLayer: (id, updates) => set(produce((state: StudioState) => {
        const layer = getActiveScene(state.project).layers.find((l) => l.id === id);
        if (layer) Object.assign(layer, updates);
      })),
      ensureLayerSystems: (id) =>
        set(
          produce((state: StudioState) => {
            const layer = getActiveScene(state.project).layers.find((l) => l.id === id);
            if (!layer) return;
            if (layer.type === 'camera' && !layer.cameraConfig) {
              layer.cameraConfig = { shake: 0, dofEnabled: false, blurAmount: 0 };
            }
            if (layer.type === 'particle' && !layer.particleConfig) {
              layer.particleConfig = {
                emitFrom: 'point',
                rate: 120,
                lifetimeMin: 0.5,
                lifetimeMax: 2.2,
                startSpeed: 120,
                startSize: 6,
                gravityX: 0,
                gravityY: 60,
                maxParticles: 1200,
              };
            }
            if (layer.type === 'rig' && !layer.rigConfig) {
              layer.rigConfig = {
                mode: 'fk',
                ikFkBlend: 0.5,
                springEnabled: false,
                springStiffness: 0.45,
                springDamping: 0.35,
                gravity: 0.3,
              };
            }
          }),
        ),
      addKeyframe: (layerId, property, frame, value) => set(produce((state: StudioState) => {
        const layer = getActiveScene(state.project).layers.find((l) => l.id === layerId);
        if (!layer) return;
        if (!layer.keyframes[property]) layer.keyframes[property] = [];
        const existing = layer.keyframes[property].find((k) => k.frame === frame);
        if (existing) {
          existing.value = value;
          return;
        }
        layer.keyframes[property].push({
          id: `kf-${Date.now()}-${Math.round(Math.random() * 10000)}`,
          frame,
          value,
          easing: 'linear',
          keyType: 'diamond',
          locked: false,
        });
        layer.keyframes[property].sort((a, b) => a.frame - b.frame);
      })),
      removeKeyframe: (layerId, property, keyframeId) => set(produce((state: StudioState) => {
        const layer = getActiveScene(state.project).layers.find((l) => l.id === layerId);
        if (layer?.keyframes[property]) layer.keyframes[property] = layer.keyframes[property].filter((k) => k.id !== keyframeId);
      })),
      updateKeyframe: (layerId, property, keyframeId, updates) => set(produce((state: StudioState) => {
        const layer = getActiveScene(state.project).layers.find((l) => l.id === layerId);
        const kf = layer?.keyframes[property]?.find((k) => k.id === keyframeId);
        if (kf && !kf.locked) Object.assign(kf, updates);
      })),
      addStrokeToCurrentFrame: (layerId, stroke) => set(produce((state: StudioState) => {
        const scene = getActiveScene(state.project);
        const layer = scene.layers.find((l) => l.id === layerId);
        if (!layer || layer.type !== 'drawing') return;
        if (!layer.drawings) layer.drawings = [];
        let drawing = layer.drawings.find((d) => d.frameNumber === state.currentFrame);
        if (!drawing) {
          drawing = { frameNumber: state.currentFrame, strokes: [], shapes: [] };
          layer.drawings.push(drawing);
        }
        drawing.strokes.push(stroke);
      })),
      addShapeToCurrentFrame: (layerId, shape) => set(produce((state: StudioState) => {
        const scene = getActiveScene(state.project);
        const layer = scene.layers.find((l) => l.id === layerId);
        if (!layer || layer.type !== 'drawing') return;
        if (!layer.drawings) layer.drawings = [];
        let drawing = layer.drawings.find((d) => d.frameNumber === state.currentFrame);
        if (!drawing) {
          drawing = { frameNumber: state.currentFrame, strokes: [], shapes: [] };
          layer.drawings.push(drawing);
        }
        if (!drawing.shapes) drawing.shapes = [];
        drawing.shapes.push(shape);
      })),
      aiInbetween: (layerId) => set(produce((state: StudioState) => {
        const layer = getActiveScene(state.project).layers.find((l) => l.id === layerId);
        if (!layer || layer.type !== 'drawing' || !layer.drawings?.length) return;

        const current = state.currentFrame;
        const sorted = [...layer.drawings].sort((a, b) => a.frameNumber - b.frameNumber);
        let prev: DrawingFrame | null = null;
        let next: DrawingFrame | null = null;

        for (const draw of sorted) {
          if (draw.frameNumber < current) prev = draw;
          if (draw.frameNumber > current && !next) next = draw;
        }

        if (!prev || !next) return;

        const steps = next.frameNumber - prev.frameNumber;
        for (let f = prev.frameNumber + 1; f < next.frameNumber; f += 1) {
          const t = (f - prev.frameNumber) / steps;
          const inbetween = prev.strokes.map((stroke, idx) => {
            const target = next!.strokes[idx] ?? stroke;
            return {
              ...stroke,
              id: `stroke-ib-${f}-${idx}`,
              points: stroke.points.map((p, pIdx) => {
                const targetPoint = target.points[pIdx] ?? p;
                return {
                  x: p.x + (targetPoint.x - p.x) * t,
                  y: p.y + (targetPoint.y - p.y) * t,
                  pressure: p.pressure + (targetPoint.pressure - p.pressure) * t,
                };
              }),
            };
          });

          const existing = layer.drawings!.find((d) => d.frameNumber === f);
          if (existing) {
            existing.strokes = inbetween;
          } else {
            layer.drawings!.push({ frameNumber: f, strokes: inbetween, shapes: [] });
          }
        }
      })),
      applyPresetToLayer: (layerId, presetId, startFrame) =>
        set(
          produce((state: StudioState) => {
            const scene = getActiveScene(state.project);
            const layer = scene.layers.find((l) => l.id === layerId);
            if (!layer) return;
            const sf = startFrame ?? state.currentFrame;
            const key = (prop: string, frameOffset: number, value: number, easing: InterpolationType = 'linear') => {
              if (!layer.keyframes[prop]) layer.keyframes[prop] = [];
              layer.keyframes[prop].push({
                id: `kf-${Date.now()}-${Math.round(Math.random() * 10000)}`,
                frame: Math.max(0, sf + frameOffset),
                value,
                easing,
                keyType: 'diamond',
              });
              layer.keyframes[prop].sort((a, b) => a.frame - b.frame);
            };

            if (presetId === 'fadeIn') {
              key('opacity', 0, 0);
              key('opacity', 24, 1, 'ease-in-out');
            } else if (presetId === 'fadeOut') {
              key('opacity', 0, 1);
              key('opacity', 24, 0, 'ease-in-out');
            } else if (presetId === 'slideRight') {
              key('x', 0, -240);
              key('x', 24, 0, 'ease-out');
            } else if (presetId === 'zoomIn') {
              key('scale', 0, 0.35);
              key('opacity', 0, 0);
              key('scale', 24, 1, 'ease-out');
              key('opacity', 24, 1, 'ease-out');
            } else if (presetId === 'bounceIn') {
              key('scale', 0, 0.6);
              key('scale', 16, 1.25, 'bounce');
              key('scale', 28, 1, 'ease-out');
            } else if (presetId === 'rotateIn') {
              key('rotation', 0, -180);
              key('opacity', 0, 0);
              key('rotation', 24, 0, 'ease-out');
              key('opacity', 24, 1, 'ease-out');
            } else if (presetId === 'pulse') {
              key('scale', 0, 1);
              key('scale', 10, 1.08, 'ease-in-out');
              key('scale', 20, 1, 'ease-in-out');
            } else if (presetId === 'floatLoop') {
              key('y', 0, 0, 'ease-in-out');
              key('y', 24, -18, 'ease-in-out');
              key('y', 48, 0, 'ease-in-out');
            }
          }),
        ),
      compositorNodes: [
        { id: 'node-comp', type: 'composition', label: 'Composition', x: 40, y: 60, params: {} },
        { id: 'node-out', type: 'output', label: 'Output', x: 480, y: 60, params: {} },
      ],
      addCompositorNode: (type) =>
        set(
          produce((state: StudioState) => {
            const id = `node-${Date.now()}-${Math.round(Math.random() * 1000)}`;
            state.compositorNodes.push({
              id,
              type,
              label: type[0].toUpperCase() + type.slice(1),
              x: 160 + state.compositorNodes.length * 28,
              y: 100 + state.compositorNodes.length * 18,
              params: {},
            });
          }),
        ),
      updateCompositorNode: (id, updates) =>
        set(
          produce((state: StudioState) => {
            const node = state.compositorNodes.find((n) => n.id === id);
            if (node) Object.assign(node, updates);
          }),
        ),
      removeCompositorNode: (id) =>
        set(
          produce((state: StudioState) => {
            state.compositorNodes = state.compositorNodes.filter((n) => n.id !== id);
          }),
        ),
      exportQueue: [],
      enqueueExport: (job) => {
        const id = `exp-${Date.now()}-${Math.round(Math.random() * 1000)}`;
        set(
          produce((state: StudioState) => {
            state.exportQueue.push({
              ...job,
              id,
              createdAt: new Date().toISOString(),
              status: 'queued',
              progress: 0,
            });
          }),
        );
        return id;
      },
      setExportJobStatus: (id, status, progress) =>
        set(
          produce((state: StudioState) => {
            const job = state.exportQueue.find((j) => j.id === id);
            if (!job) return;
            job.status = status;
            if (typeof progress === 'number') job.progress = progress;
          }),
        ),
      clearCompletedExports: () =>
        set(
          produce((state: StudioState) => {
            state.exportQueue = state.exportQueue.filter((j) => j.status !== 'completed');
          }),
        ),
    }),
    {
      name: 'designos-animation-studio-v2',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        activeTab: state.activeTab,
        panelStates: state.panelStates,
        project: state.project,
        viewport: state.viewport,
        inPoint: state.inPoint,
        outPoint: state.outPoint,
        playWorkAreaOnly: state.playWorkAreaOnly,
        markers: state.markers,
        frameComments: state.frameComments,
        versionHistory: state.versionHistory,
        aiPromptOpen: state.aiPromptOpen,
        aiPromptText: state.aiPromptText,
        color: state.color,
        brushSettings: state.brushSettings,
        shapeSettings: state.shapeSettings,
        colorPickerMode: state.colorPickerMode,
        colorModel: state.colorModel,
        opacity: state.opacity,
        onionSkin: state.onionSkin,
        overlays: state.overlays,
        swatches: state.swatches,
        recentColors: state.recentColors,
        palettes: state.palettes,
        activePalette: state.activePalette,
        gradient: state.gradient,
        compositorNodes: state.compositorNodes,
        exportQueue: state.exportQueue,
      }),
    },
  ),
);

export const selectActiveScene = (state: StudioState) => getActiveScene(state.project);
export const selectSceneLayers = (state: StudioState) => getActiveScene(state.project).layers;
