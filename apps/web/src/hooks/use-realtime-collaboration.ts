"use client"

import { useEffect, useState, useRef, useCallback } from 'react'
// Using custom useAuth hook
import { useUnifiedAuth } from '@/hooks/use-unified-auth'
import { 
  RealtimeCollaboration, 
  CollaborationUser, 
  CollaborationEvent,
  ProjectState,
  createCollaborationUser 
} from '@/lib/realtime-collaboration'

export function useRealtimeCollaboration(projectId: string) {
  const { user, isSignedIn } = useUnifiedAuth()
  const [collaboration, setCollaboration] = useState<RealtimeCollaboration | null>(null)
  const [connectedUsers, setConnectedUsers] = useState<CollaborationUser[]>([])
  const [isConnected, setIsConnected] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const collaborationRef = useRef<RealtimeCollaboration | null>(null)

  // Initialize collaboration
  useEffect(() => {
    if (!isSignedIn || !user || !projectId) return

    const collaborationInstance = new RealtimeCollaboration(projectId, user.id)
    collaborationRef.current = collaborationInstance

    // Create user object
    const collaborationUser = createCollaborationUser(
      user.id,
      user.name || user.email || 'Unknown User',
      user.avatar
    )

    // Set up event listeners
    collaborationInstance.on('user_joined', (joinedUser: CollaborationUser) => {
      setConnectedUsers(prev => [...prev, joinedUser])
    })

    collaborationInstance.on('user_left', (leftUser: CollaborationUser) => {
      setConnectedUsers(prev => prev.filter(u => u.id !== leftUser.id))
    })

    collaborationInstance.on('users_updated', (users: CollaborationUser[]) => {
      setConnectedUsers(users)
    })

    collaborationInstance.on('cursor', (event: CollaborationEvent) => {
      setConnectedUsers(prev => 
        prev.map(u => 
          u.id === event.user_id 
            ? { ...u, cursor: event.data }
            : u
        )
      )
    })

    collaborationInstance.on('selection', (event: CollaborationEvent) => {
      setConnectedUsers(prev => 
        prev.map(u => 
          u.id === event.user_id 
            ? { ...u, selection: event.data.elementId }
            : u
        )
      )
    })

    collaborationInstance.on('project_updated', (projectState: ProjectState) => {
      // Handle project updates from other users
      // This would be handled by the component using this hook
    })

    // Connect to collaboration channel
    collaborationInstance.connect(collaborationUser)
      .then(() => {
        setCollaboration(collaborationInstance)
        setIsConnected(true)
        setError(null)
      })
      .catch((err) => {
        console.error('Failed to connect to collaboration:', err)
        setError('Failed to connect to collaboration')
        setIsConnected(false)
      })

    // Cleanup on unmount
    return () => {
      collaborationInstance.disconnect()
      setCollaboration(null)
      setIsConnected(false)
    }
  }, [isSignedIn, user, projectId])

  // Update cursor position
  const updateCursor = useCallback(async (x: number, y: number) => {
    if (collaborationRef.current) {
      await collaborationRef.current.updateCursor(x, y)
    }
  }, [])

  // Update element selection
  const updateSelection = useCallback(async (elementId: string) => {
    if (collaborationRef.current) {
      await collaborationRef.current.updateSelection(elementId)
    }
  }, [])

  // Broadcast edit event
  const broadcastEdit = useCallback(async (editData: any) => {
    if (collaborationRef.current) {
      await collaborationRef.current.broadcastEdit(editData)
    }
  }, [])

  // Update project state
  const updateProjectState = useCallback(async (projectState: Partial<ProjectState>) => {
    if (collaborationRef.current) {
      await collaborationRef.current.updateProjectState(projectState)
    }
  }, [])

  // Apply edit with conflict resolution
  const applyEdit = useCallback(async (editData: any, currentState: any) => {
    if (collaborationRef.current) {
      return await collaborationRef.current.applyEdit(editData, currentState)
    }
    return currentState
  }, [])

  // Get connected users excluding current user
  const otherUsers = connectedUsers.filter(u => u.id !== user?.id)

  return {
    collaboration,
    connectedUsers: otherUsers,
    allUsers: connectedUsers,
    isConnected,
    error,
    updateCursor,
    updateSelection,
    broadcastEdit,
    updateProjectState,
    applyEdit
  }
}

// Hook for tracking mouse movement and broadcasting cursor position
export function useCursorTracking(updateCursor: (x: number, y: number) => void) {
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      updateCursor(e.clientX, e.clientY)
    }

    const handleMouseLeave = () => {
      // Hide cursor when mouse leaves the window
      updateCursor(-100, -100)
    }

    window.addEventListener('mousemove', handleMouseMove)
    window.addEventListener('mouseleave', handleMouseLeave)

    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('mouseleave', handleMouseLeave)
    }
  }, [updateCursor])
}

// Hook for element selection tracking
export function useSelectionTracking(updateSelection: (elementId: string) => void) {
  const handleElementClick = useCallback((elementId: string) => {
    updateSelection(elementId)
  }, [updateSelection])

  return { handleElementClick }
}

// Hook for conflict resolution and state synchronization
export function useConflictResolution() {
  const [pendingEdits, setPendingEdits] = useState<any[]>([])
  const [isResolving, setIsResolving] = useState(false)

  const addPendingEdit = useCallback((edit: any) => {
    setPendingEdits(prev => [...prev, { ...edit, timestamp: Date.now() }])
  }, [])

  const resolveEdits = useCallback(async (currentState: any) => {
    setIsResolving(true)
    
    try {
      // Sort edits by timestamp
      const sortedEdits = [...pendingEdits].sort((a, b) => a.timestamp - b.timestamp)
      
      // Apply edits sequentially
      let resolvedState = currentState
      for (const edit of sortedEdits) {
        // Apply conflict resolution logic here
        resolvedState = await applyConflictResolution(edit, resolvedState)
      }
      
      // Clear pending edits
      setPendingEdits([])
      
      return resolvedState
    } finally {
      setIsResolving(false)
    }
  }, [pendingEdits])

  return {
    pendingEdits,
    isResolving,
    addPendingEdit,
    resolveEdits
  }
}

// Helper function for conflict resolution
async function applyConflictResolution(edit: any, currentState: any): Promise<any> {
  const { operation, path, value, timestamp } = edit
  
  // Simple conflict resolution based on timestamps
  if (!currentState.lastModified || timestamp > currentState.lastModified) {
    switch (operation) {
      case 'add':
        return addElement(currentState, path, value)
      case 'update':
        return updateElement(currentState, path, value)
      case 'delete':
        return removeElement(currentState, path)
      case 'move':
        return moveElement(currentState, path, value)
      default:
        console.warn('Unknown edit operation:', operation)
        return currentState
    }
  }

  return currentState
}

// Helper functions for state manipulation
function addElement(state: any, path: string, value: any): any {
  const newState = { ...state }
  const pathParts = path.split('.')
  let current = newState.componenttree

  for (let i = 0; i < pathParts.length - 1; i++) {
    if (!current[pathParts[i]]) {
      current[pathParts[i]] = {}
    }
    current = current[pathParts[i]]
  }

  const lastPart = pathParts[pathParts.length - 1]
  if (!current[lastPart]) {
    current[lastPart] = []
  }
  current[lastPart].push(value)

  return newState
}

function updateElement(state: any, path: string, value: any): any {
  const newState = { ...state }
  const pathParts = path.split('.')
  let current = newState.componenttree

  for (let i = 0; i < pathParts.length - 1; i++) {
    current = current[pathParts[i]]
  }

  const lastPart = pathParts[pathParts.length - 1]
  current[lastPart] = { ...current[lastPart], ...value }

  return newState
}

function removeElement(state: any, path: string): any {
  const newState = { ...state }
  const pathParts = path.split('.')
  let current = newState.componenttree

  for (let i = 0; i < pathParts.length - 1; i++) {
    current = current[pathParts[i]]
  }

  const lastPart = pathParts[pathParts.length - 1]
  if (Array.isArray(current)) {
    current.splice(parseInt(lastPart), 1)
  } else {
    delete current[lastPart]
  }

  return newState
}

function moveElement(state: any, path: string, value: { fromIndex: number; toIndex: number }): any {
  const newState = { ...state }
  const pathParts = path.split('.')
  let current = newState.componenttree

  for (let i = 0; i < pathParts.length - 1; i++) {
    current = current[pathParts[i]]
  }

  const lastPart = pathParts[pathParts.length - 1]
  const array = current[lastPart]
  
  if (Array.isArray(array)) {
    const [element] = array.splice(value.fromIndex, 1)
    array.splice(value.toIndex, 0, element)
  }

  return newState
}
