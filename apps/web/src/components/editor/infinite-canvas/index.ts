// Infinite Canvas System Components
export { default as InfiniteCanvas } from './infinite-canvas'
export { default as EnhancedInfiniteCanvas } from './enhanced-infinite-canvas'
export { default as CanvasSearch } from './canvas-search'
export { default as ElementLibrary } from './element-library'
export { default as PropertyPanel } from './property-panel'
export { default as LayerPanel } from './layer-panel'

// Types - Import from component files directly
export type { CanvasElement, ViewportState, GridSettings, Layer, MiniMapState } from './enhanced-infinite-canvas'
export type { ElementTemplate } from './element-library'
export type { SearchFilter } from './canvas-search'

// Canvas Optimizer
export { CanvasOptimizer, useCanvasOptimizer } from '@/lib/canvas-optimizer'
export type { CanvasOptimizationConfig, CanvasMetrics } from '@/lib/canvas-optimizer'
