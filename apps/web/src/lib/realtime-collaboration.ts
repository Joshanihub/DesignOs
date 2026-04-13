import { RealtimeChannel, RealtimeClient } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase'

export interface CollaborationUser {
  id: string
  name: string
  avatar?: string
  color: string
  cursor?: {
    x: number
    y: number
  }
  selection?: string
}

export interface CollaborationEvent {
  type: 'cursor' | 'selection' | 'edit' | 'presence'
  user_id: string
  data: any
  timestamp: number
}

export interface ProjectState {
  id: string
  componenttree: any
  designtokens: any
  lastModified: number
  modifiedBy: string
}

export class RealtimeCollaboration {
  private supabase: any
  private channel: RealtimeChannel | null = null
  private projectId: string
  private user_id: string
  private users: Map<string, CollaborationUser> = new Map()
  private eventListeners: Map<string, Function[]> = new Map()
  private presenceInterval: NodeJS.Timeout | null = null

  constructor(projectId: string, user_id: string) {
    this.projectId = projectId
    this.user_id = user_id
    this.supabase = createClient()
  }

  async connect(user: CollaborationUser): Promise<void> {
    try {
      // Create a unique channel for this project
      this.channel = this.supabase
        .channel(`project:${this.projectId}`)
        .on('presence', { event: 'sync' }, () => {
          this.handlePresenceSync()
        })
        .on('presence', { event: 'join' }, ({ key, newPresences }: { key: string; newPresences: any[] }) => {
          this.handleUserJoin(key, newPresences[0])
        })
        .on('presence', { event: 'leave' }, ({ key, leftPresences }: { key: string; leftPresences: any[] }) => {
          this.handleUserLeave(key, leftPresences[0])
        })
        .on('broadcast', { event: 'collaboration' }, (payload: { payload: CollaborationEvent }) => {
          this.handleCollaborationEvent(payload.payload as CollaborationEvent)
        })
        .on('broadcast', { event: 'project_update' }, (payload: { payload: any }) => {
          this.handleProjectUpdate(payload.payload)
        })
        .subscribe((status: string) => {
          if (status === 'SUBSCRIBED') {
            console.log('Connected to collaboration channel')
            this.startPresenceTracking(user)
          }
        })
    } catch (error) {
      console.error('Failed to connect to collaboration channel:', error)
      throw error
    }
  }

  async disconnect(): Promise<void> {
    if (this.presenceInterval) {
      clearInterval(this.presenceInterval)
      this.presenceInterval = null
    }

    if (this.channel) {
      await this.supabase.removeChannel(this.channel)
      this.channel = null
    }

    this.users.clear()
    this.eventListeners.clear()
  }

  private startPresenceTracking(user: CollaborationUser): void {
    // Set initial presence
    this.updatePresence(user)

    // Update presence every 30 seconds
    this.presenceInterval = setInterval(() => {
      this.updatePresence(user)
    }, 30000)
  }

  private async updatePresence(user: CollaborationUser): Promise<void> {
    if (!this.channel) return

    try {
      await this.channel.track({
        user: {
          id: user.id,
          name: user.name,
          avatar: user.avatar,
          color: user.color,
          cursor: user.cursor,
          selection: user.selection,
          online_at: new Date().toISOString()
        }
      })
    } catch (error) {
      console.error('Failed to update presence:', error)
    }
  }

  private handlePresenceSync(): void {
    const presenceState = this.channel?.presenceState()
    if (!presenceState) return

    const newUsers = new Map<string, CollaborationUser>()

    Object.keys(presenceState).forEach(key => {
      const presences = presenceState[key]
      if (presences && presences.length > 0) {
        const presence = presences[0] as any
        // Check if this presence has user data
        if (presence.id && presence.name && presence.color) {
          const userData = presence as CollaborationUser
          if (userData.id !== this.user_id) {
            newUsers.set(userData.id, userData)
          }
        }
      }
    })

    // Detect users who left
    this.users.forEach((user, userId) => {
      if (!newUsers.has(userId)) {
        this.emit('user_left', user)
      }
    })

    // Detect users who joined
    newUsers.forEach((user, userId) => {
      if (!this.users.has(userId)) {
        this.emit('user_joined', user)
      }
    })

    this.users = newUsers
    this.emit('users_updated', Array.from(this.users.values()))
  }

  private handleUserJoin(key: string, presence: any): void {
    if (presence.user && presence.user.id !== this.user_id) {
      const user = presence.user as CollaborationUser
      this.users.set(user.id, user)
      this.emit('user_joined', user)
    }
  }

  private handleUserLeave(key: string, presence: any): void {
    if (presence.user && presence.user.id !== this.user_id) {
      const user = presence.user as CollaborationUser
      this.users.delete(user.id)
      this.emit('user_left', user)
    }
  }

  private handleCollaborationEvent(event: CollaborationEvent): void {
    if (event.user_id !== this.user_id) {
      this.emit(event.type, event)
    }
  }

  private handleProjectUpdate(projectState: ProjectState): void {
    this.emit('project_updated', projectState)
  }

  // Public API methods
  async broadcastEvent(event: Omit<CollaborationEvent, 'timestamp'>): Promise<void> {
    if (!this.channel) return

    try {
      await this.channel.send({
        type: 'broadcast',
        event: 'collaboration',
        payload: {
          ...event,
          timestamp: Date.now()
        }
      })
    } catch (error) {
      console.error('Failed to broadcast event:', error)
    }
  }

  async updateCursor(x: number, y: number): Promise<void> {
    await this.broadcastEvent({
      type: 'cursor',
      user_id: this.user_id,
      data: { x, y }
    })
  }

  async updateSelection(elementId: string): Promise<void> {
    await this.broadcastEvent({
      type: 'selection',
      user_id: this.user_id,
      data: { elementId }
    })
  }

  async broadcastEdit(editData: any): Promise<void> {
    await this.broadcastEvent({
      type: 'edit',
      user_id: this.user_id,
      data: editData
    })
  }

  async updateProjectState(projectState: Partial<ProjectState>): Promise<void> {
    if (!this.channel) return

    try {
      // Broadcast to other users
      await this.channel.send({
        type: 'broadcast',
        event: 'project_update',
        payload: {
          ...projectState,
          lastModified: Date.now(),
          modifiedBy: this.user_id
        }
      })

      // Also save to database (this would be handled by the calling component)
    } catch (error) {
      console.error('Failed to update project state:', error)
    }
  }

  getConnectedUsers(): CollaborationUser[] {
    return Array.from(this.users.values())
  }

  isConnected(): boolean {
    return !!(this.channel && (this.channel.state as string) === 'SUBSCRIBED')
  }

  // Event system
  on(event: string, callback: Function): void {
    if (!this.eventListeners.has(event)) {
      this.eventListeners.set(event, [])
    }
    this.eventListeners.get(event)!.push(callback)
  }

  off(event: string, callback: Function): void {
    const listeners = this.eventListeners.get(event)
    if (listeners) {
      const index = listeners.indexOf(callback)
      if (index > -1) {
        listeners.splice(index, 1)
      }
    }
  }

  private emit(event: string, data: any): void {
    const listeners = this.eventListeners.get(event)
    if (listeners) {
      listeners.forEach(callback => {
        try {
          callback(data)
        } catch (error) {
          console.error('Error in event listener:', error)
        }
      })
    }
  }

  // Conflict resolution using CRDT-like approach
  async applyEdit(editData: any, currentState: any): Promise<any> {
    // Simple conflict resolution based on timestamps
    // In a real implementation, you'd use proper CRDT data structures
    
    const { operation, path, value, timestamp } = editData
    
    // Apply the edit if it's newer than the current state
    if (!currentState.lastModified || timestamp > currentState.lastModified) {
      // Apply the operation to the current state
      switch (operation) {
        case 'add':
          return this.addElement(currentState, path, value)
        case 'update':
          return this.updateElement(currentState, path, value)
        case 'delete':
          return this.removeElement(currentState, path)
        case 'move':
          return this.moveElement(currentState, path, value)
        default:
          console.warn('Unknown edit operation:', operation)
          return currentState
      }
    }

    return currentState
  }

  private addElement(state: any, path: string, value: any): any {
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

  private updateElement(state: any, path: string, value: any): any {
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

  private removeElement(state: any, path: string): any {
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

  private moveElement(state: any, path: string, value: { fromIndex: number; toIndex: number }): any {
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
}

// Utility functions
export function generateUserColor(): string {
  const colors = [
    '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7',
    '#DDA0DD', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E2'
  ]
  return colors[Math.floor(Math.random() * colors.length)]
}

export function createCollaborationUser(user_id: string, name: string, avatar?: string): CollaborationUser {
  return {
    id: user_id,
    name,
    avatar,
    color: generateUserColor(),
    cursor: { x: 0, y: 0 },
    selection: undefined
  }
}
