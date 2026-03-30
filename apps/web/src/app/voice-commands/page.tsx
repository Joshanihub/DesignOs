import VoiceCommands from '@/components/voice/voice-commands'
import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Voice Commands | DesignOS',
  description: 'Control your designs with natural voice commands and AI-powered interactions',
  keywords: ['voice commands', 'speech recognition', 'AI design', 'hands-free design'],
}

export default function VoiceCommandsPage() {
  return <VoiceCommands />
}
