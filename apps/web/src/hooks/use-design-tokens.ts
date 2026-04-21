"use client"

import { useState, useCallback, useEffect } from 'react'
import { createClient } from '@/lib/supabase'

export interface DesignTokens {
  colors: {
    primary: string
    secondary: string
    accent: string
    background: string
    surface: string
  }
  typography: {
    headingFont: string
    bodyFont: string
    baseSize: number
    scale: number
  }
  border: {
    radius: number
    width: number
  }
}

const DEFAULT_TOKENS: DesignTokens = {
  colors: {
    primary: '#FFB800',
    secondary: '#1A1A1A',
    accent: '#8B5CF6',
    background: '#0A0A0A',
    surface: '#121212'
  },
  typography: {
    headingFont: 'Outfit',
    bodyFont: 'Inter',
    baseSize: 16,
    scale: 1.25
  },
  border: {
    radius: 12,
    width: 1
  }
}

export function useDesignTokens(projectId?: string) {
  const [tokens, setTokens] = useState<DesignTokens>(DEFAULT_TOKENS)
  const [isLoading, setIsLoading] = useState(!!projectId)
  const supabase = createClient()

  useEffect(() => {
    if (!projectId) return

    const loadTokens = async () => {
      try {
        const { data, error } = await (supabase as any)
          .from('projects')
          .select('design_tokens')
          .eq('id', projectId)
          .single()

        if (data?.design_tokens) {
          setTokens(data.design_tokens as DesignTokens)
        }
      } catch (err) {
        console.error('Failed to load design tokens:', err)
      } finally {
        setIsLoading(false)
      }
    }

    loadTokens()
  }, [projectId])

  const updateTokens = useCallback((newTokens: Partial<DesignTokens>) => {
    setTokens(prev => {
      const updated = {
        ...prev,
        ...newTokens,
        colors: { ...prev.colors, ...(newTokens.colors || {}) },
        typography: { ...prev.typography, ...(newTokens.typography || {}) },
        border: { ...prev.border, ...(newTokens.border || {}) }
      }
      return updated
    })
  }, [])

  const resetTokens = useCallback(() => {
    setTokens(DEFAULT_TOKENS)
  }, [])

  return {
    tokens,
    updateTokens,
    resetTokens,
    isLoading
  }
}
