/**
 * DesignOS Style Learning Hook
 * 
 * Provides Style DNA state and learning controls to the UI components.
 */


import { useState, useEffect, useCallback } from 'react'
import { StyleDNAProfile } from '@/lib/ai/style-dna'
import { useUnifiedAuth } from '@/hooks/use-unified-auth'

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
  const { user } = useUnifiedAuth()
  const [profile, setProfile] = useState<StyleDNAProfile | null>(null)
  const [personalizedInstructions, setPersonalizedInstructions] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [isLearning, setIsLearning] = useState(false)

  const fetchProfile = useCallback(async () => {
    if (!user?.id) return

    try {
      setIsLoading(true)
      const response = await fetch('/api/ai/style-profile', {
        headers: {
          'x-user-id': user.id
        }
      })
      if (response.ok) {
        const data = await response.json()
        setPersonalizedInstructions(data.data.personalizedInstructions)
      }
    } catch (error) {
      console.error('Failed to fetch style profile:', error)
    } finally {
      setIsLoading(false)
    }
  }, [user?.id])

  const sendLearningSignal = async (data: any) => {
    if (!user?.id) return
    setIsLearning(true)
    try {
      const response = await fetch('/api/ai/style-profile', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'x-user-id': user.id
        },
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
    if (!user?.id) return
    setIsLearning(true)
    try {
      const response = await fetch('/api/ai/style-profile', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'x-user-id': user.id
        },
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
    if (user?.id) {
      fetchProfile()
    }
  }, [fetchProfile, user?.id])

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
