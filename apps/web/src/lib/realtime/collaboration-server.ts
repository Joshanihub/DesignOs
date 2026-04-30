/**
 * DesignOS Real-time Collaboration Server
 * 
 * WebSocket server for multi-user editing with live cursors,
 * presence awareness, and real-time synchronization.
 */

import { Server as SocketIOServer } from 'socket.io'
import { Server as HTTPServer } from 'http'
import { createClient } from '@supabase/supabase-js'
import { z } from 'zod'

// Types for collaboration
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
  users: Map<string, CollaborationUser>
  operations: Operation[]
  lastSync: Date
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

interface PresenceUpdate {
  userId: string
  cursor?: { x: number; y: number; visible: boolean }
  selection?: string[]
  viewport?: { x: number; y: number; scale: number }
}

// Validation schemas
const JoinRoomSchema = z.object({
  projectId: z.string(),
  token: z.string(),
  userName: z.string().min(1).max(50),
})

const CursorUpdateSchema = z.object({
  x: z.number(),
  y: z.number(),
  visible: z.boolean().default(true),
})

const SelectionUpdateSchema = z.object({
  nodeIds: z.array(z.string()),
})

const ViewportUpdateSchema = z.object({
  x: z.number(),
  y: z.number(),
  scale: z.number().min(0.1).max(5),
})

const OperationSchema = z.object({
  type: z.enum(['add', 'update', 'delete', 'move', 'resize', 'rotate']),
  nodeId: z.string().optional(),
  data: z.any(),
})

export class CollaborationServer {
  private io: SocketIOServer
  private supabase: any
  private rooms: Map<string, CollaborationRoom> = new Map()
  private userSessions: Map<string, CollaborationUser> = new Map()

  constructor(server: HTTPServer) {
    this.io = new SocketIOServer(server, {
      cors: {
        origin: process.env.NODE_ENV === 'production' 
          ? ['https://designos.app'] 
          : ['http://localhost:3000', 'http://localhost:3001'],
        methods: ['GET', 'POST'],
        credentials: true
      },
      transports: ['websocket', 'polling']
    })

    this.supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )

    this.setupEventHandlers()
  }

  private setupEventHandlers(): void {
    this.io.on('connection', (socket) => {
      console.log(`User connected: ${socket.id}`)

      // Handle room join
      socket.on('join-room', async (data) => {
        try {
          const validated = JoinRoomSchema.parse(data)
          await this.handleJoinRoom(socket, validated)
        } catch (error) {
          socket.emit('error', { message: 'Invalid join data', error: error instanceof Error ? error.message : String(error) })
        }
      })

      // Handle cursor updates
      socket.on('cursor-update', (data) => {
        try {
          const validated = CursorUpdateSchema.parse(data)
          this.updateUserCursor(socket.id, validated)
        } catch (error) {
          console.error('Invalid cursor update:', error)
        }
      })

      // Handle selection updates
      socket.on('selection-update', (data) => {
        try {
          const validated = SelectionUpdateSchema.parse(data)
          this.updateUserSelection(socket.id, validated.nodeIds)
        } catch (error) {
          console.error('Invalid selection update:', error)
        }
      })

      // Handle viewport updates
      socket.on('viewport-update', (data) => {
        try {
          const validated = ViewportUpdateSchema.parse(data)
          this.updateUserViewport(socket.id, validated)
        } catch (error) {
          console.error('Invalid viewport update:', error)
        }
      })

      // Handle canvas operations
      socket.on('operation', async (data) => {
        try {
          const validated = OperationSchema.parse(data)
          await this.handleOperation(socket, validated)
        } catch (error) {
          console.error('Invalid operation:', error)
          socket.emit('error', { message: 'Invalid operation', error: error instanceof Error ? error.message : String(error) })
        }
      })

      // Handle disconnect
      socket.on('disconnect', () => {
        console.log(`User disconnected: ${socket.id}`)
        this.handleDisconnect(socket)
      })
    })
  }

  private async handleJoinRoom(socket: any, data: z.infer<typeof JoinRoomSchema>): Promise<void> {
    try {
      // Verify user token
      const { data: { user }, error } = await this.supabase.auth.getUser(data.token)
      if (error || !user) {
        socket.emit('error', { message: 'Invalid authentication token' })
        socket.disconnect()
        return
      }

      // Verify project access
      const { data: project, error: projectError } = await this.supabase
        .from('projects')
        .select('id, name, collaborators')
        .eq('id', data.projectId)
        .single()

      if (projectError || !project) {
        socket.emit('error', { message: 'Project not found or access denied' })
        socket.disconnect()
        return
      }

      // Check if user has access (owner or collaborator)
      const hasAccess = project.collaborators?.some((collab: any) => 
        collab.userId === user.id || collab.email === user.email
      ) || await this.isProjectOwner(user.id, data.projectId)

      if (!hasAccess) {
        socket.emit('error', { message: 'Access denied to this project' })
        socket.disconnect()
        return
      }

      // Create or get room
      const roomId = `project-${data.projectId}`
      let room = this.rooms.get(roomId)
      
      if (!room) {
        room = {
          id: roomId,
          projectId: data.projectId,
          users: new Map(),
          operations: [],
          lastSync: new Date()
        }
        this.rooms.set(roomId, room)
      }

      // Create user object
      const userColor = this.generateUserColor(Array.from(room.users.values()))
      const collaborationUser: CollaborationUser = {
        id: socket.id,
        name: data.userName,
        avatar: user.user_metadata?.avatar,
        color: userColor,
        lastActivity: new Date()
      }

      // Add user to room
      room.users.set(socket.id, collaborationUser)
      this.userSessions.set(socket.id, collaborationUser)

      // Join socket room
      socket.join(roomId)
      socket.emit('room-joined', {
        roomId,
        users: Array.from(room.users.values()),
        project: {
          id: project.id,
          name: project.name
        }
      })

      // Notify other users
      socket.to(roomId).emit('user-joined', {
        user: collaborationUser
      })

      console.log(`User ${data.userName} joined room ${roomId}`)
    } catch (error) {
      console.error('Error handling join room:', error)
      socket.emit('error', { message: 'Failed to join room' })
    }
  }

  private updateUserCursor(socketId: string, cursor: z.infer<typeof CursorUpdateSchema>): void {
    const user = this.userSessions.get(socketId)
    if (!user) return

    user.cursor = cursor
    user.lastActivity = new Date()

    // Broadcast to room
    const roomId = this.getUserRoom(socketId)
    if (roomId) {
      this.io.to(roomId).emit('cursor-update', {
        userId: socketId,
        cursor
      })
    }
  }

  private updateUserSelection(socketId: string, nodeIds: string[]): void {
    const user = this.userSessions.get(socketId)
    if (!user) return

    user.selection = nodeIds
    user.lastActivity = new Date()

    // Broadcast to room
    const roomId = this.getUserRoom(socketId)
    if (roomId) {
      this.io.to(roomId).emit('selection-update', {
        userId: socketId,
        selection: nodeIds
      })
    }
  }

  private updateUserViewport(socketId: string, viewport: z.infer<typeof ViewportUpdateSchema>): void {
    const user = this.userSessions.get(socketId)
    if (!user) return

    user.viewport = viewport
    user.lastActivity = new Date()

    // Broadcast to room
    const roomId = this.getUserRoom(socketId)
    if (roomId) {
      this.io.to(roomId).emit('viewport-update', {
        userId: socketId,
        viewport
      })
    }
  }

  private async handleOperation(socket: any, operation: z.infer<typeof OperationSchema>): Promise<void> {
    const user = this.userSessions.get(socket.id)
    if (!user) return

    const roomId = this.getUserRoom(socket.id)
    if (!roomId) return

    const room = this.rooms.get(roomId)
    if (!room) return

    // Create operation object
    const fullOperation: Operation = {
      id: this.generateOperationId(),
      type: operation.type,
      userId: socket.id,
      nodeId: operation.nodeId,
      data: operation.data,
      timestamp: new Date(),
      applied: false
    }

    // Add to room operations
    room.operations.push(fullOperation)

    // Broadcast operation to all users in room
    this.io.to(roomId).emit('operation', fullOperation)

    // Store operation in database for persistence
    try {
      await this.storeOperation(room.projectId, fullOperation)
    } catch (error) {
      console.error('Failed to store operation:', error)
    }
  }

  private handleDisconnect(socket: any): void {
    const user = this.userSessions.get(socket.id)
    if (!user) return

    const roomId = this.getUserRoom(socket.id)
    if (roomId) {
      const room = this.rooms.get(roomId)
      if (room) {
        // Remove user from room
        room.users.delete(socket.id)
        
        // Notify other users
        socket.to(roomId).emit('user-left', {
          userId: socket.id,
          user
        })

        // Clean up empty room
        if (room.users.size === 0) {
          this.rooms.delete(roomId)
        }
      }
    }

    // Remove user session
    this.userSessions.delete(socket.id)
  }

  private getUserRoom(socketId: string): string | null {
    for (const [roomId, room] of this.rooms.entries()) {
      if (room.users.has(socketId)) {
        return roomId
      }
    }
    return null
  }

  private async isProjectOwner(userId: string, projectId: string): Promise<boolean> {
    try {
      const { data, error } = await this.supabase
        .from('projects')
        .select('userId')
        .eq('id', projectId)
        .eq('userId', userId)
        .single()
      
      return !error && !!data
    } catch {
      return false
    }
  }

  private generateUserColor(existingUsers: CollaborationUser[]): string {
    const colors = [
      '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4',
      '#FECA57', '#DA77F2', '#F8B500', '#6C5CE7',
      '#A8E6CF', '#FFEAA7', '#74B9FF', '#A29BFE',
      '#FD79A8', '#FDCB6E', '#6C5CE7', '#00B894'
    ]

    const usedColors = existingUsers.map(user => user.color)
    const availableColors = colors.filter(color => !usedColors.includes(color))
    
    return availableColors.length > 0 
      ? availableColors[Math.floor(Math.random() * availableColors.length)]
      : colors[Math.floor(Math.random() * colors.length)]
  }

  private generateOperationId(): string {
    return `op-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
  }

  private async storeOperation(projectId: string, operation: Operation): Promise<void> {
    try {
      // Store operation in database for persistence and history
      const { error } = await this.supabase
        .from('collaboration_operations')
        .insert({
          id: operation.id,
          projectId,
          userId: operation.userId,
          type: operation.type,
          nodeId: operation.nodeId,
          data: operation.data,
          timestamp: operation.timestamp.toISOString()
        })

      if (error) {
        console.error('Failed to store operation:', error)
      }
    } catch (error) {
      console.error('Database error storing operation:', error)
    }
  }

  // Public methods for external access
  public getRoomStats(roomId: string): any {
    const room = this.rooms.get(roomId)
    if (!room) return null

    return {
      id: room.id,
      projectId: room.projectId,
      userCount: room.users.size,
      operationCount: room.operations.length,
      lastSync: room.lastSync,
      users: Array.from(room.users.values()).map(user => ({
        id: user.id,
        name: user.name,
        color: user.color,
        cursor: user.cursor,
        selection: user.selection,
        lastActivity: user.lastActivity
      }))
    }
  }

  public getServerStats(): any {
    return {
      totalRooms: this.rooms.size,
      totalUsers: this.userSessions.size,
      uptime: process.uptime(),
      memory: process.memoryUsage(),
      rooms: Array.from(this.rooms.entries()).map(([id, room]) => ({
        id,
        projectId: room.projectId,
        userCount: room.users.size,
        operationCount: room.operations.length
      }))
    }
  }
}

// Export singleton instance
let collaborationServer: CollaborationServer | null = null

export function initializeCollaborationServer(server: HTTPServer): CollaborationServer {
  if (!collaborationServer) {
    collaborationServer = new CollaborationServer(server)
  }
  return collaborationServer
}

export function getCollaborationServer(): CollaborationServer {
  if (!collaborationServer) {
    throw new Error('Collaboration server not initialized')
  }
  return collaborationServer
}
