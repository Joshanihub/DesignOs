// Animation Studio Components
export { default as AnimationStudio } from './animation-studio'
export { default as TimelineEditor } from './timeline-editor'

// Animation Domain Interfaces
export interface AnimationStudioProps {
  initialConfig?: any
  onSave?: (config: any) => void
}
