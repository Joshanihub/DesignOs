/**
 * DesignOS Real-time Collaboration Client
 * 
 * WebSocket client for connecting to collaboration server,
 * handling real-time updates, and managing local state.
 */

import { io, Socket } from 'socket.io-client'
import { useCanvasStore } from '@/store/canvas-store'
import { useUnifiedAuth } from '@/hooks/use-unified-auth'
import { toast } from 'sonner'

// Types
interface CollaborationUser {
  id: string
  name: string
  avatar?: string
  color: string
  cursor?: {
    x: number
    y: number
    visible: boolean
  }
  selection?: string[]
  viewport?: {
    x: number
    y: number
    scale: number
  }
  lastActivity: Date
}

interface CollaborationRoom {
  id: string
  projectId: string
  users: CollaborationUser[]
  project: {
    id: string
    name: string
  }
}

interface Operation {
  id: string
  type: 'add' | 'update' | 'delete' | 'move' | 'resize' | 'rotate'
  userId: string
  nodeId?: string
  data: any
  timestamp: Date
  applied: boolean
}

interface CursorPosition {
  x: number
  y: number
  visible: boolean
}

interface ViewportState {
  x: number
  y: number
  scale: number
}

export class CollaborationClient {
  private socket: Socket | null = null
  private isConnected = false
  private currentRoom: string | null = null
  private reconnectAttempts = 0
  private maxReconnectAttempts = 5
  private reconnectDelay = 1000
  private heartbeatInterval: NodeJS.Timeout | null = null

  // Event listeners
  private eventListeners: Map<string, Function[]> = new Map()

  constructor() {
    this.setupEventHandlers()
  }

  /**
   * Connect to collaboration server
   */
  async connect(projectId: string, userName: string): Promise<boolean> {
    try {
      // Get auth token
      const token = await this.getAuthToken()
      if (!token) {
        throw new Error('No authentication token available')
      }

      // Connect to server
      const serverUrl = process.env.NODE_ENV === 'production' 
        ? 'wss://designos.app' 
        : 'ws://localhost:3001'

      this.socket = io(serverUrl, {
        auth: {
          projectId,
          token,
          userName
        },
        transports: ['websocket', 'polling'],
        timeout: 10000,
        reconnection: false // We'll handle reconnection manually
      })

      return new Promise((resolve, reject) => {
        const timeout = setTimeout(() => {
          reject(new Error('Connection timeout'))
        }, 10000)

        this.socket!.on('connect', () => {
          clearTimeout(timeout)
          this.isConnected = true
          this.reconnectAttempts = 0
          this.startHeartbeat()
          console.log('Connected to collaboration server')
          resolve(true)
        })

        this.socket!.on('connect_error', (error) => {
          clearTimeout(timeout)
          console.error('Connection error:', error)
          reject(error)
        })
      })
    } catch (error) {
      console.error('Failed to connect:', error)
      return false
    }
  }

  /**
   * Disconnect from collaboration server
   */
  disconnect(): void {
    if (this.socket) {
      this.stopHeartbeat()
      this.socket.disconnect()
      this.socket = null
      this.isConnected = false
      this.currentRoom = null
      console.log('Disconnected from collaboration server')
    }
  }

  /**
   * Join a collaboration room
   */
  async joinRoom(projectId: string, userName: string): Promise<void> {
    if (!this.socket || !this.isConnected) {
      throw new Error('Not connected to server')
    }

    const token = await this.getAuthToken()

    return new Promise((resolve, reject) => {
      this.socket!.emit('join-room', {
        projectId,
        token,
        userName
      })

      const timeout = setTimeout(() => {
        reject(new Error('Room join timeout'))
      }, 5000)

      this.socket!.once('room-joined', (data: CollaborationRoom) => {
        clearTimeout(timeout)
        this.currentRoom = data.id
        console.log(`Joined room: ${data.id}`)
        this.emit('room-joined', data)
        resolve()
      })

      this.socket!.once('error', (error: any) => {
        clearTimeout(timeout)
        console.error('Failed to join room:', error)
        reject(new Error(error.message))
      })
    })
  }

  /**
   * Update cursor position
   */
  updateCursor(position: CursorPosition): void {
    if (this.socket && this.isConnected) {
      this.socket.emit('cursor-update', position)
    }
  }

  /**
   * Update selection
   */
  updateSelection(nodeIds: string[]): void {
    if (this.socket && this.isConnected) {
      this.socket.emit('selection-update', { nodeIds })
    }
  }

  /**
   * Update viewport
   */
  updateViewport(viewport: ViewportState): void {
    if (this.socket && this.isConnected) {
      this.socket.emit('viewport-update', viewport)
    }
  }

  /**
   * Send canvas operation
   */
  sendOperation(type: Operation['type'], nodeId?: string, data?: any): void {
    if (this.socket && this.isConnected) {
      this.socket.emit('operation', {
        type,
        nodeId,
        data
      })
    }
  }

  /**
   * Add event listener
   */
  on(event: string, listener: Function): void {
    if (!this.eventListeners.has(event)) {
      this.eventListeners.set(event, [])
    }
    this.eventListeners.get(event)!.push(listener)
  }

  /**
   * Remove event listener
   */
  off(event: string, listener: Function): void {
    const listeners = this.eventListeners.get(event)
    if (listeners) {
      const index = listeners.indexOf(listener)
      if (index > -1) {
        listeners.splice(index, 1)
      }
    }
  }

  /**
   * Emit event to listeners
   */
  private emit(event: string, data?: any): void {
    const listeners = this.eventListeners.get(event)
    if (listeners) {
      listeners.forEach(listener => {
        try {
          listener(data)
        } catch (error) {
          console.error(`Error in event listener for ${event}:`, error)
        }
      })
    }
  }

  /**
   * Setup socket event handlers
   */
  private setupEventHandlers(): void {
    // These will be set when socket is created
  }

  /**
   * Setup event handlers for active socket
   */
  private setupSocketEventHandlers(): void {
    if (!this.socket) return

    // Handle user joined
    this.socket.on('user-joined', (data: { user: CollaborationUser }) => {
      console.log('User joined:', data.user.name)
      this.emit('user-joined', data.user)
      toast(`${data.user.name} joined the session`, {
        description: 'They can now see your changes in real-time'
      })
    })

    // Handle user left
    this.socket.on('user-left', (data: { user: CollaborationUser }) => {
      console.log('User left:', data.user.name)
      this.emit('user-left', data.user)
      toast(`${data.user.name} left the session`, {
        description: 'Their changes are still saved'
      })
    })

    // Handle cursor updates
    this.socket.on('cursor-update', (data: { userId: string; cursor: CursorPosition }) => {
      this.emit('cursor-update', data)
    })

    // Handle selection updates
    this.socket.on('selection-update', (data: { userId: string; selection: string[] }) => {
      this.emit('selection-update', data)
    })

    // Handle viewport updates
    this.socket.on('viewport-update', (data: { userId: string; viewport: ViewportState }) => {
      this.emit('viewport-update', data)
    })

    // Handle operations
    this.socket.on('operation', (operation: Operation) => {
      this.emit('operation', operation)
      this.handleIncomingOperation(operation)
    })

    // Handle errors
    this.socket.on('error', (error: any) => {
      console.error('Collaboration error:', error)
      this.emit('error', error)
      toast.error(error.message || 'Collaboration error occurred')
    })

    // Handle disconnection
    this.socket.on('disconnect', () => {
      this.isConnected = false
      this.stopHeartbeat()
      this.emit('disconnected')
      console.log('Disconnected from collaboration server')
      this.attemptReconnect()
    })
  }

  /**
   * Handle incoming operations
   */
  private handleIncomingOperation(operation: Operation): void {
    // Don't apply our own operations
    if (operation.userId === this.socket?.id) {
      return
    }

    // Apply operation to local canvas
    const canvas = useCanvasStore.getState()
    
    switch (operation.type) {
      case 'add':
        if (operation.data) {
          canvas.addNode(operation.data)
        }
        break
        
      case 'update':
        if (operation.nodeId && operation.data) {
          canvas.updateNode(operation.nodeId, operation.data)
        }
        break
        
      case 'delete':
        if (operation.nodeId) {
          canvas.removeNodes([operation.nodeId])
        }
        break
        
      case 'move':
        if (operation.nodeId && operation.data) {
          canvas.updateNode(operation.nodeId, {
            x: operation.data.x,
            y: operation.data.y
          })
        }
        break
        
      case 'resize':
        if (operation.nodeId && operation.data) {
          canvas.updateNode(operation.nodeId, {
            width: operation.data.width,
            height: operation.data.height
          })
        }
        break
        
      case 'rotate':
        if (operation.nodeId && operation.data) {
          canvas.updateNode(operation.nodeId, {
            rotation: operation.data.rotation
          })
        }
        break
    }
  }

  /**
   * Get authentication token
   */
  private getAuthToken(): Promise<string | null> {
    return new Promise((resolve) => {
      try {
        // Get token from localStorage
        if (typeof window !== 'undefined') {
          const token = localStorage.getItem('sb-access-token')
          resolve(token)
          return
        }

        resolve(null)
      } catch (error) {
        console.error('Failed to get auth token:', error)
        resolve(null)
      }
    })
  }

  /**
   * Start heartbeat to keep connection alive
   */
  private startHeartbeat(): void {
    this.stopHeartbeat()
    
    this.heartbeatInterval = setInterval(() => {
      if (this.socket && this.isConnected) {
        this.socket.emit('heartbeat', { timestamp: Date.now() })
      }
    }, 30000) // 30 seconds
  }

  /**
   * Stop heartbeat
   */
  private stopHeartbeat(): void {
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval)
      this.heartbeatInterval = null
    }
  }

  /**
   * Attempt to reconnect
   */
  private attemptReconnect(): void {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.error('Max reconnection attempts reached')
      this.emit('reconnect-failed')
      return
    }

    this.reconnectAttempts++
    console.log(`Attempting to reconnect (${this.reconnectAttempts}/${this.maxReconnectAttempts})`)

    setTimeout(() => {
      if (this.currentRoom) {
        // Extract project info from room ID
        const projectId = this.currentRoom.replace('project-', '')
        this.connect(projectId, 'User').then(() => {
          console.log('Successfully reconnected')
          this.emit('reconnected')
        }).catch((error) => {
          console.error('Reconnection failed:', error)
          this.attemptReconnect()
        })
      }
    }, this.reconnectDelay * this.reconnectAttempts)
  }

  /**
   * Get connection status
   */
  getConnectionStatus(): {
    connected: boolean
    room: string | null
    reconnectAttempts: number
  } {
    return {
      connected: this.isConnected,
      room: this.currentRoom,
      reconnectAttempts: this.reconnectAttempts
    }
  }

  /**
   * Get room users
   */
  getRoomUsers(): CollaborationUser[] {
    // This would be maintained by the room-joined event
    return []
  }
}

// Export singleton instance
let collaborationClient: CollaborationClient | null = null

export function getCollaborationClient(): CollaborationClient {
  if (!collaborationClient) {
    collaborationClient = new CollaborationClient()
  }
  return collaborationClient
}

export function initializeCollaborationClient(): CollaborationClient {
  if (!collaborationClient) {
    collaborationClient = new CollaborationClient()
  }
  return collaborationClient
}
