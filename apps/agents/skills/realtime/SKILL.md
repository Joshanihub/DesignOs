---
name: realtime
applies-to: collaborative editing, live cursors, presence indicators
---

# Realtime & Collaboration Skill

Team collaboration in DesignOS uses Supabase Realtime for live presence
and change broadcasting. All realtime channels are cleaned up on unmount.

## PRESENCE (LIVE CURSORS)

```typescript
// hooks/use-presence.ts
import { createClientComponentClient } from "@supabase/auth-helpers-nextjs"

export function usePresence(projectId: string, currentUser: { id: string; name: string; color: string }) {
  const supabase = createClientComponentClient()
  const [collaborators, setCollaborators] = useState<Collaborator[]>([])

  useEffect(() => {
    const channel = supabase.channel(`presence:${projectId}`)

    channel
      .on("presence", { event: "sync" }, () => {
        const state = channel.presenceState()
        const users = Object.values(state).flat() as Collaborator[]
        setCollaborators(users.filter(u => u.userId !== currentUser.id))
      })
      .subscribe(async (status) => {
        if (status === "SUBSCRIBED") {
          await channel.track({
            userId: currentUser.id,
            name: currentUser.name,
            color: currentUser.color,
            cursor: { x: 0, y: 0 },
            joinedAt: new Date().toISOString(),
          })
        }
      })

    // Update cursor position
    const handleMouseMove = throttle((e: MouseEvent) => {
      channel.track({ userId: currentUser.id, cursor: { x: e.clientX, y: e.clientY } })
    }, 50) // throttle to 50ms to avoid flooding

    window.addEventListener("mousemove", handleMouseMove)

    return () => {
      channel.untrack()
      supabase.removeChannel(channel)
      window.removeEventListener("mousemove", handleMouseMove)
    }
  }, [projectId, currentUser.id])

  return collaborators
}
```

## PROJECT CHANGE BROADCASTING

```typescript
// After saving a design change, broadcast to all collaborators
// This is in addition to the DB save, not instead of it

const channel = supabase.channel(`project:${projectId}`)
channel.send({
  type: "broadcast",
  event: "design_updated",
  payload: {
    updatedBy: currentUser.id,
    updatedByName: currentUser.name,
    htmlContent: newHtml,
    updatedAt: new Date().toISOString(),
  },
})

// Receiving updates on the other side:
channel.on("broadcast", { event: "design_updated" }, ({ payload }) => {
  if (payload.updatedBy !== currentUser.id) {
    // Another user made a change - update our local view
    setDesignHtml(payload.htmlContent)
    showToast(`${payload.updatedByName} updated the design`)
  }
})
```

## CLEANUP RULE

Every Supabase channel must be removed when the component unmounts.
Failing to clean up channels causes memory leaks and stale connections.

```typescript
useEffect(() => {
  const channel = supabase.channel("...")
  // ... subscribe

  return () => {
    // ALWAYS clean up in the return function
    channel.unsubscribe()
    supabase.removeChannel(channel)
  }
}, [])
```

## COLLABORATIVE CURSOR COMPONENTS

```typescript
// components/collaboration/CollaborativeCursor.tsx
export function CollaborativeCursor({ collaborator }: { collaborator: Collaborator }) {
  return (
    <div
      className="fixed pointer-events-none z-50 transition-all duration-100"
      style={{
        left: collaborator.cursor.x,
        top: collaborator.cursor.y,
      }}
    >
      <div
        className="w-4 h-4 rounded-full border-2 border-white shadow-lg"
        style={{ backgroundColor: collaborator.color }}
      />
      <div
        className="absolute top-5 left-1 px-2 py-1 rounded text-xs text-white whitespace-nowrap"
        style={{ backgroundColor: collaborator.color }}
      >
        {collaborator.name}
      </div>
    </div>
  )
}

// components/collaboration/CollaborativeCursors.tsx
export function CollaborativeCursors({ projectId, currentUser }) {
  const collaborators = usePresence(projectId, currentUser)

  return (
    <>
      {collaborators.map(collaborator => (
        <CollaborativeCursor key={collaborator.userId} collaborator={collaborator} />
      ))}
    </>
  )
}
```

## REALTIME DESIGN SYNC

```typescript
// hooks/use-realtime-design.ts
export function useRealtimeDesign(projectId: string, currentUser: User) {
  const [design, setDesign] = useState<Design>(null)
  const [isLive, setIsLive] = useState(false)
  const supabase = createClientComponentClient()

  useEffect(() => {
    const channel = supabase.channel(`design:${projectId}`)

    // Listen for design changes
    channel.on("broadcast", { event: "design_change" }, ({ payload }) => {
      if (payload.changedBy !== currentUser.id) {
        // Apply remote changes locally
        setDesign(prev => applyDesignChange(prev, payload.change))
        setIsLive(true)
        setTimeout(() => setIsLive(false), 1000)
      }
    })

    // Listen for cursor/selection changes
    channel.on("broadcast", { event: "selection_change" }, ({ payload }) => {
      if (payload.userId !== currentUser.id) {
        updateRemoteSelection(payload.userId, payload.selection)
      }
    })

    channel.subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [projectId, currentUser.id])

  const broadcastChange = useCallback((change: DesignChange) => {
    channel.send({
      type: "broadcast",
      event: "design_change",
      payload: {
        changedBy: currentUser.id,
        changedByName: currentUser.name,
        change,
        timestamp: new Date().toISOString(),
      },
    })
  }, [channel, currentUser])

  const broadcastSelection = useCallback((selection: Selection) => {
    channel.send({
      type: "broadcast",
      event: "selection_change",
      payload: {
        userId: currentUser.id,
        selection,
      },
    })
  }, [channel, currentUser.id])

  return { design, setDesign, broadcastChange, broadcastSelection, isLive }
}
```

## CONFLICT RESOLUTION

```typescript
// lib/collaboration/conflict-resolution.ts
export interface DesignOperation {
  type: "insert" | "delete" | "update"
  path: string
  content?: string
  timestamp: number
  userId: string
}

export class OperationalTransform {
  // Transform operations to resolve conflicts
  static transform(op1: DesignOperation, op2: DesignOperation): [DesignOperation, DesignOperation] {
    if (op1.path < op2.path) {
      // op1 comes before op2, no transformation needed
      return [op1, op2]
    } else if (op1.path > op2.path) {
      // op2 comes before op1, no transformation needed
      return [op1, op2]
    } else {
      // Operations on same path - need conflict resolution
      return this.resolveConflict(op1, op2)
    }
  }

  private static resolveConflict(op1: DesignOperation, op2: DesignOperation): [DesignOperation, DesignOperation] {
    // Last write wins for updates
    if (op1.type === "update" && op2.type === "update") {
      return op1.timestamp > op2.timestamp ? [op1, op2] : [op2, op1]
    }

    // Insert vs delete on same path
    if (op1.type === "insert" && op2.type === "delete") {
      return op1.timestamp > op2.timestamp ? [op1, null] : [null, op2]
    }

    // Default: keep both (they operate on different parts)
    return [op1, op2]
  }
}
```

## COLLABORATIVE EDITOR INTEGRATION

```typescript
// components/editor/CollaborativeEditor.tsx
export function CollaborativeEditor({ projectId, initialContent }) {
  const { user } = useAuth()
  const { design, broadcastChange, broadcastSelection, isLive } = useRealtimeDesign(projectId, user)
  const [localContent, setLocalContent] = useState(initialContent)

  const handleContentChange = useCallback((newContent: string, change: DesignChange) => {
    setLocalContent(newContent)
    
    // Broadcast change to collaborators
    broadcastChange(change)
    
    // Save to database (debounced)
    debouncedSave(projectId, newContent)
  }, [projectId, broadcastChange])

  const handleSelectionChange = useCallback((selection: Selection) => {
    broadcastSelection(selection)
  }, [broadcastSelection])

  return (
    <div className="relative">
      <Editor
        value={localContent}
        onChange={handleContentChange}
        onSelectionChange={handleSelectionChange}
      />
      
      {isLive && (
        <div className="absolute top-0 right-0 bg-green-500 text-white px-2 py-1 rounded text-xs">
          Live
        </div>
      )}
    </div>
  )
}
```

## ACTIVITY FEED

```typescript
// hooks/use-activity-feed.ts
export function useActivityFeed(projectId: string) {
  const [activities, setActivities] = useState<Activity[]>([])
  const supabase = createClientComponentClient()

  useEffect(() => {
    const channel = supabase.channel(`activity:${projectId}`)

    channel.on("broadcast", { event: "activity" }, ({ payload }) => {
      setActivities(prev => [payload, ...prev].slice(0, 50)) // Keep last 50 activities
    })

    // Load recent activities from database
    loadRecentActivities(projectId).then(setActivities)

    channel.subscribe()

    return () => supabase.removeChannel(channel)
  }, [projectId])

  const addActivity = useCallback((type: string, description: string) => {
    const activity: Activity = {
      id: generateId(),
      type,
      description,
      userId: user.id,
      userName: user.name,
      timestamp: new Date().toISOString(),
    }

    setActivities(prev => [activity, ...prev])
    
    // Broadcast to collaborators
    channel.send({
      type: "broadcast",
      event: "activity",
      payload: activity,
    })

    // Save to database
    saveActivity(projectId, activity)
  }, [channel, user])

  return { activities, addActivity }
}
```

## REALTIME PERMISSIONS

```typescript
// lib/collaboration/permissions.ts
export function canEditProject(user: User, project: Project): boolean {
  // Owner can always edit
  if (project.userId === user.id) return true

  // Check organization membership
  if (project.organizationId) {
    return hasOrgAccess(user.id, project.organizationId, "EDITOR")
  }

  // Check explicit collaboration
  return project.collaborators?.some(c => c.userId === user.id && c.role !== "VIEWER")
}

export function canDeleteProject(user: User, project: Project): boolean {
  // Only owners can delete
  return project.userId === user.id
}

// Apply permissions in realtime handlers
channel.on("broadcast", { event: "design_change" }, ({ payload }) => {
  if (!canEditProject(currentUser, project)) {
    // Reject unauthorized changes
    channel.send({
      type: "broadcast",
      event: "change_rejected",
      payload: { reason: "Insufficient permissions" },
    })
    return
  }
  
  // Process authorized change
})
```

## PERFORMANCE OPTIMIZATION

```typescript
// Debounce rapid changes to avoid flooding the network
const debouncedBroadcast = useMemo(
  () => debounce((change: DesignChange) => {
    broadcastChange(change)
  }, 100),
  [broadcastChange]
)

// Batch multiple small changes
const changeBuffer = useRef<DesignChange[]>([])

const flushChanges = useCallback(() => {
  if (changeBuffer.current.length > 0) {
    broadcastChange({
      type: "batch",
      changes: changeBuffer.current,
      timestamp: Date.now(),
    })
    changeBuffer.current = []
  }
}, [broadcastChange])

// Flush buffer every 500ms or when user stops typing
useEffect(() => {
  const timer = setInterval(flushChanges, 500)
  return () => clearInterval(timer)
}, [flushChanges])
```

## CONNECTION STATUS

```typescript
// hooks/use-connection-status.ts
export function useConnectionStatus() {
  const [status, setStatus] = useState<"connected" | "disconnected" | "reconnecting">("disconnected")
  const supabase = createClientComponentClient()

  useEffect(() => {
    const channel = supabase.channel("connection-status")

    channel.on("system", {}, ({ payload }) => {
      switch (payload.event) {
        case "connected":
          setStatus("connected")
          break
        case "disconnected":
          setStatus("disconnected")
          break
        case "reconnecting":
          setStatus("reconnecting")
          break
      }
    })

    channel.subscribe()

    return () => supabase.removeChannel(channel)
  }, [])

  return status
}

// Display connection status in UI
export function ConnectionStatus() {
  const status = useConnectionStatus()

  if (status === "connected") return null

  return (
    <div className="fixed top-4 right-4 bg-red-500 text-white px-3 py-2 rounded-lg text-sm">
      {status === "disconnected" ? "Disconnected" : "Reconnecting..."}
    </div>
  )
}
```

## TESTING REALTIME FEATURES

```typescript
// __tests__/realtime.test.ts
describe("Realtime Collaboration", () => {
  it("should broadcast design changes to collaborators", async () => {
    const user1 = await createTestUser()
    const user2 = await createTestUser()
    const project = await createTestProject(user1.id)

    // Simulate both users joining
    const channel1 = await joinProject(project.id, user1)
    const channel2 = await joinProject(project.id, user2)

    // User 1 makes a change
    const change = { type: "update", path: "title", content: "New Title" }
    await channel1.broadcast("design_change", { change })

    // User 2 should receive the change
    const receivedChange = await channel2.waitFor("design_change")
    expect(receivedChange.payload.change).toEqual(change)
  })

  it("should handle concurrent edits with conflict resolution", async () => {
    // Test operational transform logic
    const op1 = { type: "insert", path: "title", content: "Hello", timestamp: 1000, userId: "user1" }
    const op2 = { type: "insert", path: "title", content: "World", timestamp: 1001, userId: "user2" }

    const [transformed1, transformed2] = OperationalTransform.transform(op1, op2)
    
    expect(transformed1).toBeDefined()
    expect(transformed2).toBeDefined()
    expect(transformed1.timestamp).not.toBe(transformed2.timestamp)
  })
})
```
