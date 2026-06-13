"use client"

import React from 'react'
import { useCallback } from 'react'
import { useToast } from '@/components/ui/use-toast'
import { useDataProvider } from './use-data-provider'
import { useRouter } from 'next/navigation'

interface AutoSaveDesignOptions {
  designType: 'ai-generator' | 'social-media' | 'email-template' | 'mood-board' | 'hero-builder' | 'multi-screen'
  prompt: string
  generatedContent: any
  metadata?: Record<string, any>
  onSuccess?: (projectId: string) => void
}

export function useAutoSaveDesign() {
  const { toast } = useToast()
  const { saveProject } = useDataProvider()
  const router = useRouter()

  const autoSaveDesign = useCallback(async (options: AutoSaveDesignOptions) => {
    const { designType, prompt, generatedContent, metadata = {}, onSuccess } = options

    try {
      // Generate project name based on design type and prompt
      const getProjectName = () => {
        const promptWords = prompt.split(' ').slice(0, 3).join(' ')
        const typeLabel = designType.split('-').map(word => 
          word.charAt(0).toUpperCase() + word.slice(1)
        ).join(' ')
        
        return `${promptWords} - ${typeLabel}`
      }

      // Generate description based on design type
      const getDescription = () => {
        const typeDescriptions = {
          'ai-generator': 'AI-generated web design',
          'social-media': 'AI-generated social media content',
          'email-template': 'AI-generated email template',
          'mood-board': 'AI-generated mood board',
          'hero-builder': 'AI-generated hero section',
          'multi-screen': 'AI-generated multi-screen design'
        }
        
        return `${typeDescriptions[designType]}: ${prompt.slice(0, 100)}${prompt.length > 100 ? '...' : ''}`
      }

      // Create project with all the design data
      const projectResult = await saveProject({
        name: getProjectName(),
        description: getDescription(),
        framework: 'HTML', // Default framework
        htmlContent: typeof generatedContent === 'string' ? generatedContent : JSON.stringify(generatedContent),
        canvasState: {
          type: designType,
          prompt,
          content: generatedContent,
          version: '1.0',
        },
        metadata: {
          ...metadata,
          type: designType,
          designType,
          prompt,
        },
      })

      if (projectResult) {
        // Show success toast
        toast({
          title: "✅ Design Auto-Saved",
          description: `Your ${designType.replace('-', ' ')} is now available in projects`,
        })

        // Call success callback if provided
        if (onSuccess && projectResult.id) {
          onSuccess(projectResult.id)
        }

        return projectResult.id
      }
    } catch (error) {
      console.error('Auto-save failed:', error)
      toast({
        title: "Auto-Save Failed",
        description: "Your design was generated but couldn't be saved to projects",
        variant: "destructive",
      })
    }

    return null
  }, [toast, saveProject, router])

  return { autoSaveDesign }
}
