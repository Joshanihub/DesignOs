'use client'

import React, { useEffect, useRef } from 'react'
import { getCollaborationClient } from '@/lib/realtime'

interface RemoteCursor {
  userId: string
  userName: string
  x: number
  y: number
  color: string
  visible: boolean
}

interface CollaborationCursorsProps {
  canvasRef: React.RefObject<HTMLDivElement>
}

export const CollaborationCursors: React.FC<CollaborationCursorsProps> = ({ 
  canvasRef 
}) => {
  const collaborationClient = getCollaborationClient()
  const cursorsRef = useRef<Map<string, RemoteCursor>>(new Map())

  useEffect(() => {
    const client = getCollaborationClient()
    
    // Listen for cursor updates
    const handleCursorUpdate = (data: { userId: string; cursor: any }) => {
      const cursor = data.cursor
      if (!cursor || !canvasRef.current) return

      // Update cursor in our map
      cursorsRef.current.set(data.userId, {
        userId: data.userId,
        userName: `User ${data.userId.slice(-4)}`, // Last 4 chars for privacy
        x: cursor.x,
        y: cursor.y,
        color: getUserColor(data.userId),
        visible: cursor.visible
      })

      // Update DOM
      updateCursorElement(data.userId, cursor)
    }

    client.on('cursor-update', handleCursorUpdate)

    // Listen for user leaving
    const handleUserLeft = (data: { user: any }) => {
      // Remove cursor
      cursorsRef.current.delete(data.user.id)
      removeCursorElement(data.user.id)
    }

    client.on('user-left', handleUserLeft)

    return () => {
      client.off('cursor-update', handleCursorUpdate)
      client.off('user-left', handleUserLeft)
      
      // Clean up all cursor elements
      cursorsRef.current.forEach((_, userId) => {
        removeCursorElement(userId)
      })
      cursorsRef.current.clear()
    }
  }, [canvasRef, collaborationClient])

  // Get user color based on ID
  const getUserColor = (userId: string): string => {
    const colors = [
      '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4',
      '#FECA57', '#DA77F2', '#F8B500', '#6C5CE7',
      '#A8E6CF', '#FFEAA7', '#74B9FF', '#A29BFE'
    ]
    
    let hash = 0
    for (let i = 0; i < userId.length; i++) {
      hash = userId.charCodeAt(i) + ((hash << 5) - hash)
    }
    
    return colors[Math.abs(hash) % colors.length]
  }

  // Update cursor element in DOM
  const updateCursorElement = (userId: string, cursor: any): void => {
    if (!canvasRef.current) return

    const rect = canvasRef.current.getBoundingClientRect()
    const x = rect.left + cursor.x
    const y = rect.top + cursor.y

    let cursorElement = document.getElementById(`remote-cursor-${userId}`)
    
    if (!cursorElement) {
      cursorElement = createCursorElement(userId, cursor.color)
      canvasRef.current.appendChild(cursorElement)
    }

    cursorElement.style.left = `${x}px`
    cursorElement.style.top = `${y}px`
    cursorElement.style.opacity = cursor.visible ? '1' : '0'
  }

  // Create cursor element
  const createCursorElement = (userId: string, color: string): HTMLElement => {
    const cursor = document.createElement('div')
    cursor.id = `remote-cursor-${userId}`
    cursor.className = 'remote-cursor'
    cursor.style.cssText = `
      position: absolute;
      width: 20px;
      height: 20px;
      background-color: ${color};
      border: 2px solid white;
      border-radius: 50%;
      box-shadow: 0 2px 4px rgba(0,0,0,0.2);
      transform: translate(-50%, -50%);
      transition: all 0.1s ease-out;
      pointer-events: none;
      z-index: 1000;
    `

    // Add user label
    const label = document.createElement('div')
    label.style.cssText = `
      position: absolute;
      background-color: ${color};
      color: white;
      padding: 2px 6px;
      border-radius: 4px;
      font-size: 12px;
      font-weight: bold;
      white-space: nowrap;
      top: -24px;
      left: 50%;
      transform: translateX(-50%);
    `
    label.textContent = `User ${userId.slice(-4)}`
    cursor.appendChild(label)

    return cursor
  }

  // Remove cursor element
  const removeCursorElement = (userId: string): void => {
    const cursorElement = document.getElementById(`remote-cursor-${userId}`)
    if (cursorElement && cursorElement.parentNode) {
      cursorElement.parentNode.removeChild(cursorElement)
    }
  }

  return null // This component doesn't render anything itself
}
