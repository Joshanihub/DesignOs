"use client"

import { useEffect, useState } from 'react'
import { CollaborationUser } from '@/lib/realtime-collaboration'

interface CollaborationCursorProps {
  user: CollaborationUser
  isVisible: boolean
}

export function CollaborationCursor({ user, isVisible }: CollaborationCursorProps) {
  const [position, setPosition] = useState({ x: 0, y: 0 })
  const [isAnimating, setIsAnimating] = useState(false)

  useEffect(() => {
    if (user.cursor) {
      setIsAnimating(true)
      setPosition({ x: user.cursor.x, y: user.cursor.y })
      
      // Remove animation class after transition
      const timeout = setTimeout(() => setIsAnimating(false), 300)
      return () => clearTimeout(timeout)
    }
  }, [user.cursor])

  if (!isVisible || !user.cursor) {
    return null
  }

  return (
    <div
      className={`fixed pointer-events-none z-50 transition-all duration-300 ease-out ${
        isAnimating ? 'scale-110' : 'scale-100'
      }`}
      style={{
        left: `${position.x}px`,
        top: `${position.y}px`,
        transform: 'translate(-50%, -50%)'
      }}
    >
      {/* Cursor */}
      <svg
        width="20"
        height="20"
        viewBox="0 0 20 20"
        fill="none"
        className="drop-shadow-md"
      >
        <path
          d="M3 3L17 8L10 10L8 17L3 3Z"
          fill={user.color}
          stroke="white"
          strokeWidth="1"
        />
      </svg>
      
      {/* User label */}
      <div
        className="absolute top-6 left-6 px-2 py-1 rounded text-white text-xs font-medium whitespace-nowrap"
        style={{ backgroundColor: user.color }}
      >
        {user.name}
      </div>
    </div>
  )
}

interface CollaborationSelectionProps {
  user: CollaborationUser
  elementId: string | null
}

export function CollaborationSelection({ user, elementId }: CollaborationSelectionProps) {
  const [element, setElement] = useState<HTMLElement | null>(null)

  useEffect(() => {
    if (elementId) {
      const el = document.querySelector(`[data-element-id="${elementId}"]`) as HTMLElement
      setElement(el)
    } else {
      setElement(null)
    }
  }, [elementId])

  if (!element) {
    return null
  }

  const rect = element.getBoundingClientRect()

  return (
    <div
      className="absolute pointer-events-none z-40 border-2 rounded"
      style={{
        left: `${rect.left + window.scrollX}px`,
        top: `${rect.top + window.scrollY}px`,
        width: `${rect.width}px`,
        height: `${rect.height}px`,
        borderColor: user.color,
        backgroundColor: `${user.color}20`
      }}
    >
      {/* Selection indicator */}
      <div
        className="absolute -top-6 left-0 px-2 py-1 rounded text-white text-xs font-medium"
        style={{ backgroundColor: user.color }}
      >
        {user.name}
      </div>
    </div>
  )
}

interface LiveUserListProps {
  users: CollaborationUser[]
  currentUserId: string
}

export function LiveUserList({ users, currentUserId }: LiveUserListProps) {
  return (
    <div className="flex items-center space-x-2 p-2 bg-[var(--mid)] rounded-lg border border-[var(--border)]">
      <div className="text-sm text-[var(--text-muted)]">Live users:</div>
      <div className="flex -space-x-2">
        {users.map((user) => (
          <div
            key={user.id}
            className="relative group"
          >
            {/* User avatar */}
            {user.avatar ? (
              <img
                src={user.avatar}
                alt={user.name}
                className="w-8 h-8 rounded-full border-2 border-[var(--dark)]"
                style={{ borderColor: user.color }}
              />
            ) : (
              <div
                className="w-8 h-8 rounded-full border-2 border-[var(--dark)] flex items-center justify-center text-white text-sm font-medium"
                style={{ backgroundColor: user.color }}
              >
                {user.name.charAt(0).toUpperCase()}
              </div>
            )}
            
            {/* Tooltip */}
            <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-[var(--dark)] border border-[var(--border)] rounded text-xs text-[var(--text)] opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
              {user.name}
              {user.id === currentUserId && ' (You)'}
            </div>
          </div>
        ))}
      </div>
      
      {users.length === 0 && (
        <div className="text-sm text-[var(--text-muted)]">No other users online</div>
      )}
    </div>
  )
}

