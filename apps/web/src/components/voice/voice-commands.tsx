'use client'

import React, { useState, useEffect, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useScreenReader } from '@/hooks/use-accessibility'
import { Navigation } from '@/components/navigation'
import { SkipLink } from '@/components/accessibility/skip-link'

interface VoiceCommand {
  id: string
  command: string
  description: string
  category: 'design' | 'navigation' | 'editing' | 'export'
  action: () => void
}

interface TranscriptionResult {
  text: string
  confidence: number
  timestamp: number
}

export default function VoiceCommands() {
  const [isListening, setIsListening] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [lastCommand, setLastCommand] = useState<string>('')
  const [isSupported, setIsSupported] = useState(false)
  const [feedback, setFeedback] = useState('')
  
  const recognitionRef = useRef<any>(null)
  const synthesisRef = useRef<SpeechSynthesis | null>(null)
  const { announce } = useScreenReader()
  
  // Voice commands configuration
  const voiceCommands: VoiceCommand[] = [
    {
      id: 'add-component',
      command: 'add component',
      description: 'Add a new component to the canvas',
      category: 'design',
      action: () => {
        setFeedback('Adding component to canvas...')
        announce('Voice command: Add component')
      }
    },
    {
      id: 'add-text',
      command: 'add text',
      description: 'Add text element to canvas',
      category: 'design',
      action: () => {
        setFeedback('Adding text to canvas...')
        announce('Voice command: Add text')
      }
    },
    {
      id: 'change-color',
      command: 'change color to',
      description: 'Change element color',
      category: 'editing',
      action: () => {
        setFeedback('Select an element and specify color')
        announce('Voice command: Change color')
      }
    },
    {
      id: 'duplicate',
      command: 'duplicate',
      description: 'Duplicate selected element',
      category: 'editing',
      action: () => {
        setFeedback('Duplicating selected element...')
        announce('Voice command: Duplicate')
      }
    },
    {
      id: 'delete',
      command: 'delete',
      description: 'Delete selected element',
      category: 'editing',
      action: () => {
        setFeedback('Deleting selected element...')
        announce('Voice command: Delete')
      }
    },
    {
      id: 'save',
      command: 'save project',
      description: 'Save current project',
      category: 'export',
      action: () => {
        setFeedback('Saving project...')
        announce('Voice command: Save project')
      }
    },
    {
      id: 'export',
      command: 'export design',
      description: 'Export design',
      category: 'export',
      action: () => {
        setFeedback('Exporting design...')
        announce('Voice command: Export design')
      }
    },
    {
      id: 'zoom-in',
      command: 'zoom in',
      description: 'Zoom in the canvas',
      category: 'navigation',
      action: () => {
        setFeedback('Zooming in...')
        announce('Voice command: Zoom in')
      }
    },
    {
      id: 'zoom-out',
      command: 'zoom out',
      description: 'Zoom out the canvas',
      category: 'navigation',
      action: () => {
        setFeedback('Zooming out...')
        announce('Voice command: Zoom out')
      }
    }
  ]
  
  // Check browser support for speech recognition
  useEffect(() => {
    const checkSupport = () => {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
      const SpeechSynthesis = window.speechSynthesis
      
      if (SpeechRecognition && SpeechSynthesis) {
        setIsSupported(true)
        
        const recognition = new SpeechRecognition()
        recognition.continuous = true
        recognition.interimResults = true
        recognition.lang = 'en-US'
        
        recognition.onresult = (event: any) => {
          const current = event.resultIndex
          const transcript = event.results[current][0].transcript
          const confidence = event.results[current][0].confidence
          
          setTranscript(transcript)
          
          // Process voice commands
          processVoiceCommand(transcript, confidence)
        }
        
        recognition.onerror = (event: any) => {
          console.error('Speech recognition error:', event.error)
          setIsListening(false)
          setFeedback(`Voice recognition error: ${event.error}`)
        }
        
        recognition.onend = () => {
          setIsListening(false)
        }
        
        recognitionRef.current = recognition
        synthesisRef.current = SpeechSynthesis
      } else {
        setIsSupported(false)
        setFeedback('Voice commands are not supported in your browser')
      }
    }
    
    checkSupport()
  }, [])
  
  // Process voice commands
  const processVoiceCommand = useCallback((transcript: string, confidence: number) => {
    const normalizedTranscript = transcript.toLowerCase().trim()
    
    // Find matching command
    const matchedCommand = voiceCommands.find(cmd => 
      normalizedTranscript.includes(cmd.command.toLowerCase())
    )
    
    if (matchedCommand && confidence > 0.7) {
      setLastCommand(normalizedTranscript)
      setFeedback(`Executing: ${matchedCommand.description}`)
      announce(`Voice command recognized: ${matchedCommand.description}`)
      
      // Execute the command
      setTimeout(() => {
        matchedCommand.action()
        setFeedback('')
      }, 1000)
    } else if (confidence > 0.5) {
      setFeedback('Command not recognized. Please try again.')
      announce('Voice command not recognized')
    }
  }, [voiceCommands, announce])
  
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
  
  // Text-to-speech feedback
  const speakFeedback = useCallback((text: string) => {
    if (!synthesisRef.current) return
    
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.rate = 1.0
    utterance.pitch = 1.0
    utterance.volume = 1.0
    
    synthesisRef.current.speak(utterance)
  }, [])
  
  // Manual command execution
  const executeCommand = useCallback((commandId: string) => {
    const command = voiceCommands.find(cmd => cmd.id === commandId)
    if (command) {
      setLastCommand(command.command)
      setFeedback(`Executing: ${command.description}`)
      announce(`Manual command: ${command.description}`)
      command.action()
    }
  }, [voiceCommands, announce])
  
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <SkipLink />
      <Navigation />
      <div className="max-w-4xl mx-auto px-6 py-8">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-600 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-200">
              Voice Commands
            </h2>
            
            <div className="flex items-center space-x-2">
              {isSupported ? (
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={toggleListening}
                  className={`px-4 py-2 rounded-md font-medium transition-colors ${
                    isListening 
                      ? 'bg-red-500 hover:bg-red-600 text-white' 
                      : 'bg-gold hover:bg-gold/90 text-white'
                  }`}
                  aria-label={isListening ? 'Stop voice commands' : 'Start voice commands'}
                >
                  {isListening ? (
                    <span className="flex items-center">
                      <motion.div
                        animate={{ scale: [1, 1.2, 1] }}
                        transition={{ duration: 1, repeat: Infinity }}
                        className="w-2 h-2 bg-white rounded-full mr-2"
                      />
                      Stop
                    </span>
                  ) : (
                    'Start Voice Control'
                  )}
                </motion.button>
              ) : (
                <div className="px-4 py-2 bg-gray-300 text-gray-600 rounded-md font-medium">
                  Not Supported
                </div>
              )}
            </div>
          </div>
          
          {/* Voice Feedback */}
          <AnimatePresence>
            {feedback && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="mb-4 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-md"
              >
                <p className="text-sm text-blue-800 dark:text-blue-200">{feedback}</p>
              </motion.div>
            )}
          </AnimatePresence>
          
          {/* Last Command */}
          {lastCommand && (
            <div className="mb-4 p-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-md">
              <p className="text-sm text-gray-600 dark:text-gray-300">
                Last command: <span className="font-medium text-gray-800 dark:text-gray-200">{lastCommand}</span>
              </p>
            </div>
          )}
          
          {/* Available Commands */}
          <div className="space-y-3">
            <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Available Commands:
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {voiceCommands.map(command => (
                <motion.button
                  key={command.id}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => executeCommand(command.id)}
                  className="p-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-md text-left hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
                  aria-label={`Execute command: ${command.description}`}
                >
                  <div className="flex items-start space-x-2">
                    <div className={`w-2 h-2 rounded-full mt-1 ${
                      command.category === 'design' ? 'bg-gold' :
                      command.category === 'navigation' ? 'bg-blue-500' :
                      command.category === 'editing' ? 'bg-red-500' :
                      'bg-green-500'
                    }`}></div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-800 dark:text-gray-200">
                        {command.command}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                        {command.description}
                      </p>
                    </div>
                  </div>
                </motion.button>
              ))}
            </div>
          </div>
          
          {/* Live Transcription */}
          {isListening && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="mt-4 p-3 bg-gold/10 dark:bg-gold/5 border border-gold/30 rounded-md"
            >
              <p className="text-sm text-gold/80 dark:text-gold/60">
                Listening: <span className="font-medium text-gold dark:text-gold/40">{transcript || '...'}</span>
              </p>
            </motion.div>
          )}
          
          {/* Instructions */}
          <div className="mt-4 p-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-md">
            <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Voice Control Tips:
            </h4>
            <ul className="text-xs text-gray-600 dark:text-gray-400 space-y-1">
              <li>• Speak clearly and naturally</li>
              <li>• Use commands like "add component" or "delete"</li>
              <li>• Works best in quiet environments</li>
              <li>• Chrome/Edge recommended for best accuracy</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}

// Type declarations for Web Speech API
declare global {
  interface Window {
    SpeechRecognition: any
    webkitSpeechRecognition: any
  }
}
