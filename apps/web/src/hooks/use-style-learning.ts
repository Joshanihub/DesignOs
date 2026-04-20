/**
 * DesignOS Style Learning Hook
 * 
 * Provides Style DNA state and learning controls to the UI components.
 */

import { useState, useEffect, useCallback } from 'react'
import { StyleDNAProfile } from '@/lib/ai/style-dna'

interface UseStyleLearningReturn {
  profile: StyleDNAProfile | null
  isLoading: boolean
  isLearning: boolean
  personalizedInstructions: string
  sendLearningSignal: (data: any) => Promise<void>
  cloneStyle: (sourceProfileId: string, mode?: 'replace' | 'merge') => Promise<void>
  refreshProfile: () => Promise<void>
}

export function useStyleLearning(): UseStyleLearningReturn {
  const [profile, setProfile] = useState<StyleDNAProfile | null>(null)
  const [personalizedInstructions, setPersonalizedInstructions] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [isLearning, setIsLearning] = useState(false)

  const fetchProfile = useCallback(async () => {
    try {
      setIsLoading(true)
      const response = await fetch('/api/ai/style-profile')
      if (response.ok) {
        const data = await response.json()
        setPersonalizedInstructions(data.data.personalizedInstructions)
        // Profile might be separate if needed, but for now we get instructions
      }
    } catch (error) {
      console.error('Failed to fetch style profile:', error)
    } finally {
      setIsLoading(false)
    }
  }, [])

  const sendLearningSignal = async (data: any) => {
    setIsLearning(true)
    try {
      const response = await fetch('/api/ai/style-profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'learning_signal', data })
      })
      if (response.ok) {
        const result = await response.json()
        setProfile(result.data.profile)
      }
    } finally {
      setIsLearning(false)
    }
  }

  const cloneStyle = async (sourceProfileId: string, mode: 'replace' | 'merge' = 'merge') => {
    setIsLearning(true)
    try {
      const response = await fetch('/api/ai/style-profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          type: 'clone_style', 
          data: { sourceProfileId, mode } 
        })
      })
      if (response.ok) {
        await fetchProfile()
      }
    } finally {
      setIsLearning(false)
    }
  }

  useEffect(() => {
    fetchProfile()
  }, [fetchProfile])

  return {
    profile,
    isLoading,
    isLearning,
    personalizedInstructions,
    sendLearningSignal,
    cloneStyle,
    refreshProfile: fetchProfile
  }
}
