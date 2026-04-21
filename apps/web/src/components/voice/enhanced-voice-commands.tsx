'use client'

import React, { useState, useEffect, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useScreenReader } from '@/hooks/use-accessibility'

interface VoiceCommand {
  id: string
  command: string
  description: string
  category: 'design' | 'navigation' | 'editing' | 'export' | 'ai' | 'canvas'
  action: () => void
  examples?: string[]
  confidence?: number
  priority?: number
}

interface TranscriptionResult {
  text: string
  confidence: number
  timestamp: number
  isFinal: boolean
}

interface VoicePattern {
  pattern: RegExp
  action: (match: RegExpMatchArray) => void
  description: string
  category: string
}

interface VoiceSettings {
  language: string
  sensitivity: number
  autoStart: boolean
  visualFeedback: boolean
  audioFeedback: boolean
  confidence: number
  wakeWord?: string
}

interface EnhancedVoiceCommandsProps {
  onCanvasAction?: (action: string, params?: any) => void
  onElementAction?: (elementId: string, action: string, params?: any) => void
  onAICommand?: (command: string, context?: any) => void
}

export default function EnhancedVoiceCommands({ 
  onCanvasAction, 
  onElementAction, 
  onAICommand 
}: EnhancedVoiceCommandsProps) {
  const [isListening, setIsListening] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [interimTranscript, setInterimTranscript] = useState('')
  const [lastCommand, setLastCommand] = useState<string>('')
  const [commandHistory, setCommandHistory] = useState<string[]>([])
  const [isSupported, setIsSupported] = useState(false)
  const [feedback, setFeedback] = useState('')
  const [settings, setSettings] = useState<VoiceSettings>({
    language: 'en-US',
    sensitivity: 0.7,
    autoStart: false,
    visualFeedback: true,
    audioFeedback: true,
    confidence: 0.7,
    wakeWord: 'DesignOS'
  })
  const [showSettings, setShowSettings] = useState(false)
  const [showHistory, setShowHistory] = useState(false)
  const [isWakeWordActive, setIsWakeWordActive] = useState(false)
  const [voiceAvailable, setVoiceAvailable] = useState(false)
  
  const recognitionRef = useRef<SpeechRecognition | null>(null)
  const synthesisRef = useRef<SpeechSynthesis | null>(null)
  const { announce } = useScreenReader()
  
  // Advanced voice patterns for natural language processing
  const voicePatterns: VoicePattern[] = [
    // Canvas navigation
    {
      pattern: /zoom (in|out|to \d+%)/i,
      action: (match) => {
        const direction = match[1]
        if (direction === 'in') {
          onCanvasAction?.('zoomIn')
          setFeedback('Zooming in')
        } else if (direction === 'out') {
          onCanvasAction?.('zoomOut')
          setFeedback('Zooming out')
        } else {
          const level = direction.replace('to ', '').replace('%', '')
          onCanvasAction?.('zoomTo', { level: parseInt(level) })
          setFeedback(`Zooming to ${level}%`)
        }
      },
      description: 'Zoom control',
      category: 'navigation'
    },
    {
      pattern: /pan (up|down|left|right)/i,
      action: (match) => {
        const direction = match[1]
        onCanvasAction?.('pan', { direction })
        setFeedback(`Panning ${direction}`)
      },
      description: 'Pan canvas',
      category: 'navigation'
    },
    {
      pattern: /reset (view|zoom)/i,
      action: () => {
        onCanvasAction?.('resetView')
        setFeedback('Resetting canvas view')
      },
      description: 'Reset canvas view',
      category: 'navigation'
    },
    
    // Element creation and manipulation
    {
      pattern: /add (component|text|image|shape|button|card|input)/i,
      action: (match) => {
        const elementType = match[1]
        onCanvasAction?.('addElement', { type: elementType })
        setFeedback(`Adding ${elementType}`)
      },
      description: 'Add element',
      category: 'design'
    },
    {
      pattern: /create (rectangle|circle|triangle)/i,
      action: (match) => {
        const shape = match[1]
        onCanvasAction?.('addShape', { type: shape })
        setFeedback(`Creating ${shape}`)
      },
      description: 'Create shape',
      category: 'design'
    },
    {
      pattern: /delete (selected|this|the element)/i,
      action: () => {
        onCanvasAction?.('deleteSelected')
        setFeedback('Deleting selected elements')
      },
      description: 'Delete elements',
      category: 'editing'
    },
    {
      pattern: /duplicate (selected|this|the element)/i,
      action: () => {
        onCanvasAction?.('duplicateSelected')
        setFeedback('Duplicating selected elements')
      },
      description: 'Duplicate elements',
      category: 'editing'
    },
    {
      pattern: /move (selected|this|the element) (up|down|left|right)/i,
      action: (match) => {
        const direction = match[2]
        onCanvasAction?.('moveSelected', { direction })
        setFeedback(`Moving selected elements ${direction}`)
      },
      description: 'Move elements',
      category: 'editing'
    },
    
    // Style and properties
    {
      pattern: /change (color|background) (to|in) (.+)/i,
      action: (match) => {
        const property = match[1]
        const color = match[3]
        onCanvasAction?.('changeStyle', { property, value: color })
        setFeedback(`Changing ${property} to ${color}`)
      },
      description: 'Change colors',
      category: 'editing'
    },
    {
      pattern: /make (it|the element) (bigger|smaller|wider|taller)/i,
      action: (match) => {
        const size = match[2]
        onCanvasAction?.('resizeSelected', { direction: size })
        setFeedback(`Making selected elements ${size}`)
      },
      description: 'Resize elements',
      category: 'editing'
    },
    {
      pattern: /rotate (selected|this|the element) (\d+) degrees?/i,
      action: (match) => {
        const degrees = parseInt(match[2])
        onCanvasAction?.('rotateSelected', { degrees })
        setFeedback(`Rotating selected elements ${degrees} degrees`)
      },
      description: 'Rotate elements',
      category: 'editing'
    },
    
    // AI commands
    {
      pattern: /ai (generate|create|suggest) (.+)/i,
      action: (match) => {
        const action = match[1]
        const context = match[2]
        onAICommand?.(`${action}Design`, { context })
        setFeedback(`AI ${action}: ${context}`)
      },
      description: 'AI design generation',
      category: 'ai'
    },
    {
      pattern: /improve (this|the design|selected)/i,
      action: () => {
        onAICommand?.('improveDesign')
        setFeedback('AI improving design')
      },
      description: 'AI design improvement',
      category: 'ai'
    },
    {
      pattern: /suggest (layout|colors|typography)/i,
      action: (match) => {
        const suggestion = match[1]
        onAICommand?.('suggest', { type: suggestion })
        setFeedback(`AI suggesting ${suggestion}`)
      },
      description: 'AI suggestions',
      category: 'ai'
    },
    
    // Layer management
    {
      pattern: /add (new )?layer/i,
      action: () => {
        onCanvasAction?.('addLayer')
        setFeedback('Adding new layer')
      },
      description: 'Add layer',
      category: 'canvas'
    },
    {
      pattern: /switch to layer (.+)/i,
      action: (match) => {
        const layerName = match[1]
        onCanvasAction?.('switchLayer', { name: layerName })
        setFeedback(`Switching to layer: ${layerName}`)
      },
      description: 'Switch layer',
      category: 'canvas'
    },
    {
      pattern: /hide (layer|selected)/i,
      action: () => {
        onCanvasAction?.('hideSelected')
        setFeedback('Hiding selected elements')
      },
      description: 'Hide elements',
      category: 'canvas'
    },
    
    // Export and save
    {
      pattern: /save (project|design)/i,
      action: () => {
        onCanvasAction?.('save')
        setFeedback('Saving project')
      },
      description: 'Save project',
      category: 'export'
    },
    {
      pattern: /export (as|to) (png|jpg|svg|pdf)/i,
      action: (match) => {
        const format = match[2]
        onCanvasAction?.('export', { format })
        setFeedback(`Exporting as ${format}`)
      },
      description: 'Export design',
      category: 'export'
    }
  ]
  
  // Traditional voice commands for fallback
  const voiceCommands: VoiceCommand[] = [
    {
      id: 'add-component',
      command: 'add component',
      description: 'Add a new component to the canvas',
      category: 'design',
      action: () => {
        onCanvasAction?.('addElement', { type: 'component' })
        setFeedback('Adding component to canvas')
      },
      examples: ['add component', 'create component', 'new component']
    },
    {
      id: 'add-text',
      command: 'add text',
      description: 'Add text element to canvas',
      category: 'design',
      action: () => {
        onCanvasAction?.('addElement', { type: 'text' })
        setFeedback('Adding text to canvas')
      },
      examples: ['add text', 'create text', 'new text']
    },
    {
      id: 'delete',
      command: 'delete',
      description: 'Delete selected element',
      category: 'editing',
      action: () => {
        onCanvasAction?.('deleteSelected')
        setFeedback('Deleting selected element')
      },
      examples: ['delete', 'remove', 'trash']
    },
    {
      id: 'duplicate',
      command: 'duplicate',
      description: 'Duplicate selected element',
      category: 'editing',
      action: () => {
        onCanvasAction?.('duplicateSelected')
        setFeedback('Duplicating selected element')
      },
      examples: ['duplicate', 'copy', 'clone']
    },
    {
      id: 'zoom-in',
      command: 'zoom in',
      description: 'Zoom in the canvas',
      category: 'navigation',
      action: () => {
        onCanvasAction?.('zoomIn')
        setFeedback('Zooming in')
      },
      examples: ['zoom in', 'zoom', 'enlarge']
    },
    {
      id: 'zoom-out',
      command: 'zoom out',
      description: 'Zoom out the canvas',
      category: 'navigation',
      action: () => {
        onCanvasAction?.('zoomOut')
        setFeedback('Zooming out')
      },
      examples: ['zoom out', 'shrink', 'reduce']
    },
    {
      id: 'save',
      command: 'save project',
      description: 'Save current project',
      category: 'export',
      action: () => {
        onCanvasAction?.('save')
        setFeedback('Saving project')
      },
      examples: ['save project', 'save', 'save design']
    },
    {
      id: 'export',
      command: 'export design',
      description: 'Export design',
      category: 'export',
      action: () => {
        onCanvasAction?.('export')
        setFeedback('Exporting design')
      },
      examples: ['export design', 'export', 'download']
    }
  ]
  
  // Check browser support and initialize
  useEffect(() => {
    const initializeVoice = () => {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
      const SpeechSynthesis = window.speechSynthesis
      
      if (SpeechRecognition && SpeechSynthesis) {
        setIsSupported(true)
        setVoiceAvailable(true)
        
        const recognition = new SpeechRecognition()
        recognition.continuous = true
        recognition.interimResults = true
        recognition.lang = settings.language
        recognition.maxAlternatives = 1
        
        recognition.onresult = (event: SpeechRecognitionEvent) => {
          const current = event.resultIndex
          const result = event.results[current]
          const transcript = result[0].transcript
          const confidence = result[0].confidence
          const isFinal = result.isFinal
          
          if (isFinal) {
            setTranscript(transcript)
            setInterimTranscript('')
            processVoiceCommand(transcript, confidence)
          } else {
            setInterimTranscript(transcript)
          }
        }
        
        recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
          console.error('Speech recognition error:', event.error)
          setIsListening(false)
          setIsProcessing(false)
          
          const errorMessages: Record<string, string> = {
            'no-speech': 'No speech detected. Please try again.',
            'audio-capture': 'Microphone not available. Please check permissions.',
            'not-allowed': 'Microphone access denied. Please allow microphone access.',
            'network': 'Network error. Please check your connection.',
            'service-not-allowed': 'Voice service not available in this browser.'
          }
          
          const errorMessage = errorMessages[event.error] || `Voice recognition error: ${event.error}`
          setFeedback(errorMessage)
          announce(errorMessage)
        }
        
        recognition.onend = () => {
          setIsListening(false)
          setIsProcessing(false)
          
          // Auto-restart if auto-start is enabled
          if (settings.autoStart && !isWakeWordActive) {
            setTimeout(() => {
              if (recognitionRef.current && !isListening) {
                recognitionRef.current.start()
                setIsListening(true)
              }
            }, 1000)
          }
        }
        
        recognitionRef.current = recognition
        synthesisRef.current = SpeechSynthesis
      } else {
        setIsSupported(false)
        setVoiceAvailable(false)
        setFeedback('Voice commands are not supported in your browser. Please use Chrome, Edge, or Safari.')
      }
    }
    
    initializeVoice()
  }, [settings.language, settings.autoStart, isWakeWordActive, isListening, announce])
  
  // Text-to-speech feedback
  const speakFeedback = useCallback((text: string) => {
    if (!settings.audioFeedback || !synthesisRef.current) return
    
    // Cancel any ongoing speech
    synthesisRef.current.cancel()
    
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.rate = 1.0
    utterance.pitch = 1.0
    utterance.volume = 0.8
    utterance.lang = settings.language
    
    synthesisRef.current.speak(utterance)
  }, [settings.audioFeedback, settings.language])
  
  // Process voice commands with pattern matching and Agentic fallback
  const processVoiceCommand = useCallback(async (transcript: string, confidence: number) => {
    setIsProcessing(true)
    const normalizedTranscript = transcript.toLowerCase().trim()
    
    // Check for wake word if enabled
    if (settings.wakeWord && !isWakeWordActive) {
      if (normalizedTranscript.includes(settings.wakeWord.toLowerCase())) {
        setIsWakeWordActive(true)
        setFeedback(`Wake word detected: ${settings.wakeWord}`)
        speakFeedback(`Yes, I'm listening for commands`)
        setTimeout(() => setIsWakeWordActive(false), 10000) // 10 second timeout
        setIsProcessing(false)
        return
      }
    }
    
    // Try pattern matching first (more flexible, strict commands)
    let matched = false
    for (const pattern of voicePatterns) {
      const match = normalizedTranscript.match(pattern.pattern)
      if (match) {
        if (confidence >= settings.confidence) {
          setLastCommand(normalizedTranscript)
          setCommandHistory(prev => [normalizedTranscript, ...prev.slice(0, 9)])
          setFeedback(`Executing: ${pattern.description}`)
          announce(`Voice command: ${pattern.description}`)
          
          setTimeout(() => {
            pattern.action(match)
            setFeedback('')
            setIsProcessing(false)
          }, 500)
          matched = true
          break
        }
      }
    }
    
    // Fallback to traditional commands
    if (!matched) {
      const traditionalCommand = voiceCommands.find(cmd => 
        normalizedTranscript.includes(cmd.command.toLowerCase())
      )
      
      if (traditionalCommand && confidence >= settings.confidence) {
        setLastCommand(normalizedTranscript)
        setCommandHistory(prev => [normalizedTranscript, ...prev.slice(0, 9)])
        setFeedback(`Executing: ${traditionalCommand.description}`)
        announce(`Voice command: ${traditionalCommand.description}`)
        
        setTimeout(() => {
          traditionalCommand.action()
          setFeedback('')
          setIsProcessing(false)
        }, 500)
        matched = true
      }
    }
    
    // AGENTIC INTENT API FALLBACK: If command is not matched via Regex but satisfies threshold
    if (!matched && confidence >= settings.confidence) {
      setFeedback('Consulting AI Agent on Intent...')
      
      try {
        const response = await fetch('/api/ai/voice-intent', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ transcript: normalizedTranscript })
        })
        
        const data = await response.json()
        
        if (data.success && data.commands && data.commands.length > 0) {
           setLastCommand(normalizedTranscript)
           setCommandHistory(prev => [`[AI] ${normalizedTranscript}`, ...prev.slice(0, 9)])
           setFeedback(`AI Execution: ${data.feedback}`)
           
           if (settings.audioFeedback) {
             speakFeedback(data.feedback)
           }
           
           // Loop through sequential agentic actions
           data.commands.forEach((cmd: any, index: number) => {
             setTimeout(() => {
               // Standard Dispatch for all studio tools (3D, Canvas, Animation)
               window.dispatchEvent(new CustomEvent('designos-command', { 
                 detail: { action: cmd.action, params: cmd.params } 
               }));

               if (cmd.action === 'generateDesign' || cmd.action === 'improveDesign' || cmd.action === 'suggest') {
                  onAICommand?.(cmd.action, cmd.params)
               } else {
                  onCanvasAction?.(cmd.action, cmd.params)
               }
             }, 500 * index)
           })
           
        } else {
           setFeedback(data.feedback || 'Command not recognized by Agent. Please try again.')
           announce('Voice command not recognized')
           if (settings.audioFeedback && data.feedback) {
              speakFeedback(data.feedback)
           }
        }
      } catch (e) {
        setFeedback('AI Agent processing failed. Please check network.')
      }

      setIsProcessing(false)
    } else if (!matched) {
      setIsProcessing(false)
    }
  }, [voicePatterns, voiceCommands, settings.confidence, settings.wakeWord, isWakeWordActive, announce, settings.audioFeedback, speakFeedback, onAICommand, onCanvasAction])
  
  // Toggle voice listening
  const toggleListening = useCallback(() => {
    if (!isSupported || !recognitionRef.current) return
    
    if (isListening) {
      recognitionRef.current?.stop()
      setIsListening(false)
      setFeedback('Voice commands stopped')
      announce('Voice commands stopped')
    } else {
      recognitionRef.current?.start()
      setIsListening(true)
      setFeedback('Listening for voice commands...')
      announce('Voice commands activated')
    }
  }, [isListening, isSupported, announce])
  
  // Manual command execution
  const executeCommand = useCallback((commandId: string) => {
    const command = voiceCommands.find(cmd => cmd.id === commandId)
    if (command) {
      setLastCommand(command.command)
      setCommandHistory(prev => [command.command, ...prev.slice(0, 9)])
      setFeedback(`Executing: ${command.description}`)
      announce(`Manual command: ${command.description}`)
      
      // Dispatch for global orchestration
      window.dispatchEvent(new CustomEvent('designos-command', { 
        detail: { action: command.id.includes('zoom') ? command.id.replace(/-/g, '') : command.id, params: {} } 
      }));
      
      command.action()
    }
  }, [voiceCommands, announce])

  // Acoustic Wave Visualizer Component (Modern World Feature)
  const VoiceVisualizer = () => (
    <div className="flex items-end gap-1 h-8 px-4">
      {[...Array(12)].map((_, i) => (
        <motion.div
          key={i}
          animate={{ 
            height: isListening ? [8, Math.random() * 24 + 8, 8] : 4 
          }}
          transition={{ 
            duration: 0.5, 
            repeat: Infinity, 
            delay: i * 0.05,
            ease: "easeInOut"
          }}
          className="w-1 bg-[var(--gold)] rounded-full opacity-60"
        />
      ))}
    </div>
  );
  
  // Update settings
  const updateSetting = useCallback((key: keyof VoiceSettings, value: any) => {
    setSettings(prev => ({ ...prev, [key]: value }))
    
    // Update recognition settings if language changed
    if (key === 'language' && recognitionRef.current) {
      recognitionRef.current.lang = value
    }
  }, [])
  
  // Clear history
  const clearHistory = useCallback(() => {
    setCommandHistory([])
    setLastCommand('')
    setFeedback('Command history cleared')
  }, [])
  
  return (
    <div className="bg-[var(--dark2)] rounded-lg shadow-lg border border-[var(--border)] p-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-semibold text-[var(--text)]">
            Enhanced Voice Commands
          </h2>
          <p className="text-sm text-[var(--text-muted)] mt-1">
            Control your designs with natural voice commands
          </p>
        </div>
        
        <div className="flex items-center space-x-3">
          <button
            onClick={() => setShowSettings(!showSettings)}
            className="p-2 hover:bg-[var(--dark2)] dark:hover:bg-gray-700 rounded-md transition-colors"
            aria-label="Voice settings"
          >
            <svg className="w-5 h-5 text-[var(--text-muted)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </button>
          
          <button
            onClick={() => setShowHistory(!showHistory)}
            className="p-2 hover:bg-[var(--dark2)] dark:hover:bg-gray-700 rounded-md transition-colors"
            aria-label="Command history"
          >
            <svg className="w-5 h-5 text-[var(--text-muted)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </button>
          
          {isSupported ? (
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={toggleListening}
              disabled={isProcessing}
              className={`px-6 py-3 rounded-md font-medium transition-colors ${
                isListening 
                  ? 'bg-red-500 hover:bg-red-600 text-white' 
                  : isProcessing
                  ? 'bg-yellow-500 text-white cursor-not-allowed'
                  : 'bg-[var(--gold)] hover:bg-[var(--gold-light)] text-[var(--dark)]'
              }`}
              aria-label={isListening ? 'Stop voice commands' : 'Start voice commands'}
            >
              {isListening ? (
                <div className="flex items-center">
                  <VoiceVisualizer />
                  <span className="ml-2">Listening...</span>
                </div>
              ) : isProcessing ? (
                <span className="flex items-center">
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                    className="w-3 h-3 border-2 border-white border-t-transparent rounded-full mr-2"
                  />
                  Reasoning...
                </span>
              ) : (
                'Start Voice Control'
              )}
            </motion.button>
          ) : (
            <div className="px-4 py-2 bg-gray-300 text-[var(--text)] rounded-md font-medium">
              Not Supported
            </div>
          )}
        </div>
      </div>
      
      {/* Settings Panel */}
      <AnimatePresence>
        {showSettings && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-6 p-4 bg-[var(--dark)] dark:bg-gray-700 border border-[var(--border)] rounded-lg"
          >
            <h3 className="text-lg font-medium text-[var(--text)] mb-4">
              Voice Settings
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-[var(--text-muted)] mb-2">
                  Language
                </label>
                <select
                  value={settings.language}
                  onChange={(e) => updateSetting('language', e.target.value)}
                  className="w-full px-3 py-2 border border-[var(--border)] rounded-md bg-[var(--dark2)] text-[var(--text)]"
                >
                  <option value="en-US">English (US)</option>
                  <option value="en-GB">English (UK)</option>
                  <option value="es-ES">Spanish</option>
                  <option value="fr-FR">French</option>
                  <option value="de-DE">German</option>
                  <option value="it-IT">Italian</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-[var(--text-muted)] mb-2">
                  Confidence Threshold: {Math.round(settings.confidence * 100)}%
                </label>
                <input
                  type="range"
                  min="0.5"
                  max="1"
                  step="0.05"
                  value={settings.confidence}
                  onChange={(e) => updateSetting('confidence', parseFloat(e.target.value))}
                  className="w-full"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-[var(--text-muted)] mb-2">
                  Wake Word
                </label>
                <input
                  type="text"
                  value={settings.wakeWord || ''}
                  onChange={(e) => updateSetting('wakeWord', e.target.value)}
                  placeholder="e.g., DesignOS"
                  className="w-full px-3 py-2 border border-[var(--border)] rounded-md bg-[var(--dark2)] text-[var(--text)]"
                />
              </div>
              
              <div className="space-y-2">
                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={settings.autoStart}
                    onChange={(e) => updateSetting('autoStart', e.target.checked)}
                    className="rounded"
                  />
                  <span className="text-sm text-[var(--text-muted)]">Auto-restart</span>
                </label>
                
                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={settings.visualFeedback}
                    onChange={(e) => updateSetting('visualFeedback', e.target.checked)}
                    className="rounded"
                  />
                  <span className="text-sm text-[var(--text-muted)]">Visual feedback</span>
                </label>
                
                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={settings.audioFeedback}
                    onChange={(e) => updateSetting('audioFeedback', e.target.checked)}
                    className="rounded"
                  />
                  <span className="text-sm text-[var(--text-muted)]">Audio feedback</span>
                </label>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Command History */}
      <AnimatePresence>
        {showHistory && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-6 p-4 bg-[var(--dark)] dark:bg-gray-700 border border-[var(--border)] rounded-lg"
          >
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-lg font-medium text-[var(--text)]">
                Command History
              </h3>
              <button
                onClick={clearHistory}
                className="text-sm text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"
              >
                Clear History
              </button>
            </div>
            
            {commandHistory.length > 0 ? (
              <div className="space-y-2">
                {commandHistory.map((command, index) => (
                  <div
                    key={index}
                    className="p-2 bg-[var(--dark2)] border border-[var(--border)] rounded text-sm text-[var(--text-muted)]"
                  >
                    {command}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-[var(--text-muted)]">
                No commands executed yet
              </p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Voice Feedback */}
      <AnimatePresence>
        {feedback && settings.visualFeedback && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="mb-4 p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg"
          >
            <p className="text-sm text-blue-800 dark:text-blue-200">{feedback}</p>
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Last Command */}
      {lastCommand && (
        <div className="mb-4 p-3 bg-[var(--dark)] dark:bg-gray-700 border border-[var(--border)] rounded-lg">
          <p className="text-sm text-[var(--text-muted)]">
            Last command: <span className="font-medium text-[var(--text)]">{lastCommand}</span>
          </p>
        </div>
      )}
      
      {/* Live Transcription */}
      <AnimatePresence>
        {(isListening || interimTranscript) && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-4 p-4 bg-[var(--gold)]/10 border border-[var(--gold)]/30 rounded-lg"
          >
            <p className="text-sm text-[var(--gold)]/80">
              <span className="font-medium text-[var(--gold)]">Wake word active - listening for commands...</span>
            </p>
            {transcript && (
              <p className="text-xs text-[var(--text-muted)] mt-1">
                Listening: <span className="font-medium text-[var(--gold)]">{interimTranscript || transcript || '...'}</span>
              </p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Available Commands */}
      <div className="space-y-4">
        <h3 className="text-lg font-medium text-[var(--text)]">
          Available Commands
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {voiceCommands.map(command => (
            <motion.button
              key={command.id}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => executeCommand(command.id)}
              className="p-3 bg-[var(--dark)] dark:bg-gray-700 border border-[var(--border)] rounded-lg text-left hover:bg-[var(--dark2)] dark:hover:bg-gray-600 transition-colors"
              aria-label={`Execute command: ${command.description}`}
            >
              <div className="flex items-start space-x-2">
                <div className={`w-2 h-2 rounded-full mt-1 ${
                  command.category === 'design' ? 'bg-[var(--gold)]' :
                  command.category === 'navigation' ? 'bg-blue-500' :
                  command.category === 'editing' ? 'bg-red-500' :
                  command.category === 'export' ? 'bg-green-500' :
                  'bg-purple-500'
                }`}></div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-[var(--text)]">
                    {command.command}
                  </p>
                  <p className="text-xs text-[var(--text-muted)] mt-1">
                    {command.description}
                  </p>
                  {command.examples && (
                    <p className="text-xs text-[var(--text-muted)] dark:text-[var(--text-muted)] mt-1">
                      e.g., "{command.examples[0]}"
                    </p>
                  )}
                </div>
              </div>
            </motion.button>
          ))}
        </div>
      </div>
      
      {/* Natural Language Examples */}
      <div className="mt-6 p-4 bg-[var(--dark)] dark:bg-gray-700 border border-[var(--border)] rounded-lg">
        <h4 className="text-sm font-medium text-[var(--text-muted)] mb-3">
          Natural Language Examples:
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs text-[var(--text-muted)]">
          <div>• "Add a blue button in the center"</div>
          <div>• "Move the selected element up"</div>
          <div>• "Make the text bigger and red"</div>
          <div>• "Create a rectangle with rounded corners"</div>
          <div>• "Zoom in to 150%"</div>
          <div>• "AI generate a modern layout"</div>
          <div>• "Export as PNG"</div>
          <div>• "Add a new layer called Header"</div>
        </div>
      </div>
      
      {/* Instructions */}
      <div className="mt-6 p-4 bg-[var(--dark)] dark:bg-gray-700 border border-[var(--border)] rounded-lg">
        <h4 className="text-sm font-medium text-[var(--text-muted)] mb-3">
          Voice Control Tips:
        </h4>
        <ul className="text-xs text-[var(--text-muted)] space-y-1">
          <li>• Speak clearly and naturally</li>
          <li>• Use natural language like "add a blue button" or "move this up"</li>
          <li>• Works best in quiet environments</li>
          <li>• Chrome, Edge, or Safari recommended for best accuracy</li>
          <li>• Enable wake word for hands-free activation</li>
          <li>• Adjust confidence threshold for your environment</li>
        </ul>
      </div>
    </div>
  )
}

// Type declarations for Web Speech API
interface SpeechRecognition extends EventTarget {
  continuous: boolean
  interimResults: boolean
  lang: string
  maxAlternatives: number
  start(): void
  stop(): void
  abort(): void
  onresult: ((event: SpeechRecognitionEvent) => void) | null
  onerror: ((event: SpeechRecognitionErrorEvent) => void) | null
  onend: (() => void) | null
  onstart: (() => void) | null
}

interface SpeechRecognitionEvent {
  resultIndex: number
  results: SpeechRecognitionResultList[]
}

interface SpeechRecognitionResultList {
  length: number
  [index: number]: SpeechRecognitionResult
  isFinal: boolean
}

interface SpeechRecognitionResult {
  transcript: string
  confidence: number
  isFinal: boolean
}

interface SpeechRecognitionErrorEvent {
  error: string
  message?: string
}


