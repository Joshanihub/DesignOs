"use client"

import { useState, useEffect, useRef, useCallback } from 'react'
import { useProjectManagement } from '@/hooks/use-project-management'

interface AutoSaveOptions {
  debounceMs?: number
  createName?: string
  createDescription?: string
  metadata?: Record<string, any>
  onSaveStart?: () => void
  onSaveSuccess?: (data: any) => void
  onSaveError?: (error: any) => void
  onProjectCreated?: (projectId: string) => void
}

export type SaveStatus = 'idle' | 'saving' | 'saved' | 'error'

export function useAutoSave(projectId: string | undefined, options: AutoSaveOptions = {}) {
  const { debounceMs = 1000, createName, createDescription, metadata, onSaveStart, onSaveSuccess, onSaveError, onProjectCreated } = options
  const { createProject, updateProject } = useProjectManagement()
  
  const [status, setStatus] = useState<SaveStatus>('idle')
  const [lastSaved, setLastSaved] = useState<Date | null>(null)
  const [error, setError] = useState<any>(null)
  
  const timerRef = useRef<NodeJS.Timeout | null>(null)
  const pendingDataRef = useRef<any>(null)
  const isFirstRender = useRef(true)
  const currentProjectIdRef = useRef(projectId)

  useEffect(() => {
    currentProjectIdRef.current = projectId
  }, [projectId])

  const save = useCallback(async (data: any) => {
    try {
      setStatus('saving')
      onSaveStart?.()
      let updated

      if (currentProjectIdRef.current) {
        updated = await updateProject(currentProjectIdRef.current, data)
      } else {
        updated = await createProject({
          name: createName || 'Untitled Project',
          description: createDescription,
          framework: 'HTML',
          ...data,
          metadata: {
            ...(data.metadata || {}),
            ...(metadata || {}),
          },
        })

        if (updated?.id) {
          currentProjectIdRef.current = updated.id
          onProjectCreated?.(updated.id)
        }
      }
      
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
  }, [createDescription, createName, createProject, metadata, updateProject, onSaveStart, onSaveSuccess, onSaveError, onProjectCreated])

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
