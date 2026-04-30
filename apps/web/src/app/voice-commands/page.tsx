'use client'

import EnhancedVoiceCommands from '@/components/voice/enhanced-voice-commands'
import { useToast } from '@/hooks/use-toast'
import { SkipLink } from '@/components/accessibility/skip-link'
import { Navigation } from '@/components/navigation'
import { useEffect } from 'react'

export default function VoiceCommandsPage() {
  // Set page metadata dynamically for client component
  useEffect(() => {
    document.title = 'Voice Commands | DesignOS'
    const metaDescription = document.querySelector('meta[name="description"]')
    if (metaDescription) {
      metaDescription.setAttribute('content', 'Control your designs with natural voice commands and AI-powered interactions')
    }
  }, [])
  return (
    <div className="pt-20 min-h-screen bg-[var(--dark)] text-[var(--text)]">
      <SkipLink />
      <Navigation />
      <div className="container mx-auto py-12">
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-bold text-[var(--gold)] mb-4">Voice Studio</h1>
          <p className="text-[var(--text-muted)] max-w-2xl mx-auto">
            Control your entire DesignOS workspace using natural language. Try saying "Add a rectangle" or "Zoom to 100%".
          </p>
        </div>
        
        <EnhancedVoiceCommands 
          onCanvasAction={(action, params) => {
            console.log(`Voice Match: ${action}`, params);
          }}
          onAICommand={(command, context) => {
            console.log(`Voice AI: ${command}`, context);
          }}
        />

        <div className="mt-12 grid md:grid-cols-3 gap-6 text-sm">
          <div className="p-6 rounded-xl bg-[var(--dark-lighter)] border border-white/5">
            <h3 className="font-bold text-[var(--gold)] mb-2">Design Commands</h3>
            <ul className="space-y-1 text-[var(--text-muted)] italic">
              <li>"Add a component"</li>
              <li>"Create a circle"</li>
              <li>"Change color to gold"</li>
            </ul>
          </div>
          <div className="p-6 rounded-xl bg-[var(--dark-lighter)] border border-white/5">
            <h3 className="font-bold text-[var(--gold)] mb-2">Control Commands</h3>
            <ul className="space-y-1 text-[var(--text-muted)] italic">
              <li>"Zoom in / Zoom out"</li>
              <li>"Pan left / Pan right"</li>
              <li>"Reset canvas view"</li>
            </ul>
          </div>
          <div className="p-6 rounded-xl bg-[var(--dark-lighter)] border border-white/5">
            <h3 className="font-bold text-[var(--gold)] mb-2">AI Commands</h3>
            <ul className="space-y-1 text-[var(--text-muted)] italic">
              <li>"AI generate a landing page"</li>
              <li>"Improve this design"</li>
              <li>"Suggest a color palette"</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}

