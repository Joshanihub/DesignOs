// Voice Command System Components
export { default as VoiceCommands } from './voice-commands'
export { default as EnhancedVoiceCommands } from './enhanced-voice-commands'
export { default as VoiceCanvasIntegration, useVoiceCanvasIntegration } from './voice-canvas-integration'

// Voice Integration Hook
export { useVoiceIntegration } from '@/hooks/use-voice-integration'

// Voice Domain Interfaces
export interface VoiceCommandProps {
  onCommand?: (command: string) => void
  isListening?: boolean
}

export interface VoiceCanvasIntegrationProps {
  canvasId?: string
}
