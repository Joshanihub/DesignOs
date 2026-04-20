// Multi-Screen Generation System Components
export { default as MultiScreenGeneration } from './multi-screen-generation'
export { default as MultiScreenPreview } from './multi-screen-preview'
export { default as MultiScreenSync } from './multi-screen-sync'

// Multi-Screen Interfaces
export interface MultiScreenProps {
  screens?: any[]
  onScreenAdd?: () => void
}
