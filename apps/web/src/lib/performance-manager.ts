'use client'

import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type QualityTier = 'low' | 'medium' | 'high'

interface PerformanceState {
  qualityTier: QualityTier
  autoDetect: boolean
  setQualityTier: (tier: QualityTier) => void
  toggleAutoDetect: (enabled: boolean) => void
  capabilities: {
    shadows: boolean
    bloom: boolean
    physics: boolean
    reflections: boolean
  }
}

export const usePerformance = create<PerformanceState>()(
  persist(
    (set, get) => ({
      qualityTier: 'medium',
      autoDetect: true,
      capabilities: {
        shadows: true,
        bloom: true,
        physics: true,
        reflections: false,
      },
      setQualityTier: (tier) => {
        const capabilities = {
          low: { shadows: false, bloom: false, physics: false, reflections: false },
          medium: { shadows: true, bloom: false, physics: true, reflections: false },
          high: { shadows: true, bloom: true, physics: true, reflections: true },
        }
        set({ qualityTier: tier, capabilities: capabilities[tier] })
      },
      toggleAutoDetect: (enabled) => set({ autoDetect: enabled }),
    }),
    {
      name: 'designos-performance-settings',
    }
  )
)

// Helper to initialize performance settings based on device
export const initPerformance = () => {
  if (typeof window === 'undefined') return

  const gl = document.createElement('canvas').getContext('webgl2')
  if (!gl) {
    usePerformance.getState().setQualityTier('low')
    return
  }

  const debugInfo = gl.getExtension('WEBGL_debug_renderer_info')
  const renderer = debugInfo ? gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) : ''
  
  // Basic heuristic for high-end GPUs
  const isHighEnd = /NVIDIA|AMD|Radeon|GeForce|Apple M/i.test(renderer) && !/Mobile|Tablet/i.test(navigator.userAgent)
  
  if (usePerformance.getState().autoDetect) {
    usePerformance.getState().setQualityTier(isHighEnd ? 'high' : 'medium')
  }
}
