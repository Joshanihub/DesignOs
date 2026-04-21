"use client"

import { useState, useEffect, useRef, useCallback } from 'react'
import { useProjectManagement } from '@/hooks/use-project-management'

interface AutoSaveOptions {
  debounceMs?: number
  onSaveStart?: () => void
  onSaveSuccess?: (data: any) => void
  onSaveError?: (error: any) => void
}

export type SaveStatus = 'idle' | 'saving' | 'saved' | 'error'

export function useAutoSave(projectId: string | undefined, options: AutoSaveOptions = {}) {
  const { debounceMs = 1000, onSaveStart, onSaveSuccess, onSaveError } = options
  const { updateProject } = useProjectManagement()
  
  const [status, setStatus] = useState<SaveStatus>('idle')
  const [lastSaved, setLastSaved] = useState<Date | null>(null)
  const [error, setError] = useState<any>(null)
  
  const timerRef = useRef<NodeJS.Timeout | null>(null)
  const pendingDataRef = useRef<any>(null)
  const isFirstRender = useRef(true)

  const save = useCallback(async (data: any) => {
    if (!projectId) return

    try {
      setStatus('saving')
      onSaveStart?.()
      
      const updated = await updateProject(projectId, data)
      
      if (updated) {
        setStatus('saved')
        setLastSaved(new Date())
        onSaveSuccess?.(updated)
      } else {
        throw new Error('Update failed')
      }
    } catch (err) {
      console.error('AutoSave Error:', err)
      setStatus('error')
      setError(err)
      onSaveError?.(err)
    }
  }, [projectId, updateProject, onSaveStart, onSaveSuccess, onSaveError])

  const triggerSave = useCallback((data: any) => {
    // Store data to be saved
    pendingDataRef.current = data
    setStatus('idle')

    // Clear existing timer
    if (timerRef.current) {
      clearTimeout(timerRef.current)
    }

    // Set new timer
    timerRef.current = setTimeout(() => {
      if (pendingDataRef.current) {
        save(pendingDataRef.current)
        pendingDataRef.current = null
      }
    }, debounceMs)
  }, [debounceMs, save])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current)
      }
    }
  }, [])

  return {
    status,
    lastSaved,
    error,
    triggerSave,
    isSaving: status === 'saving'
  }
}
