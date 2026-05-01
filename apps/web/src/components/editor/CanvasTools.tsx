"use client"

import React, { useState } from "react"
import { Button } from "@/components/ui/button"
import { useScreenReader } from '@/hooks/use-accessibility'
import * as fabric from 'fabric'
import {
  MousePointer,
  Move,
  Square,
  Circle,
  Type,
  Image as ImageIcon,
  Triangle,
  Star,
  Heart,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Group,
  Ungroup,
  FlipHorizontal,
  FlipVertical,
  RotateCw,
  RotateCcw,
  AlignLeft,
  AlignCenter,
  AlignRight,
  ChevronUp,
  ChevronDown,
  Plus,
  Minus,
  Settings,
  Smartphone,
  Tablet,
  Monitor,
  FileText,
  FolderOpen,
  Share2,
  Play,
  Eye,
  MoreVertical,
  Pause,
  Lock
} from "lucide-react"

interface CanvasToolsProps {
  canvas: fabric.Canvas | null
  selectedTool: string
  onToolSelect: (tool: string) => void
  selectedObjects: fabric.Object[]
  onUnsplashOpen?: () => void
}

export function CanvasTools({ canvas, selectedTool, onToolSelect, selectedObjects, onUnsplashOpen }: CanvasToolsProps) {
  const { announce } = useScreenReader()
  const [showMore, setShowMore] = useState(false)

  const addShape = (shapeType: string) => {
    if (!canvas) return

    let shape: fabric.Object | null = null
    const id = `${shapeType}-${Date.now()}`

    switch (shapeType) {
      case 'rectangle':
        shape = new fabric.Rect({
          left: 100,
          top: 100,
          width: 100,
          height: 100,
          fill: '#3b82f6',
          strokeWidth: 2,
          stroke: '#1e40af',
          id,
          name: 'Rectangle'
        })
        break
      case 'circle':
        shape = new fabric.Circle({
          left: 100,
          top: 100,
          radius: 50,
          fill: '#10b981',
          strokeWidth: 2,
          stroke: '#047857',
          id,
          name: 'Circle'
        })
        break
      case 'triangle':
        shape = new fabric.Triangle({
          left: 100,
          top: 100,
          width: 100,
          height: 100,
          fill: '#f59e0b',
          strokeWidth: 2,
          stroke: '#d97706',
          id,
          name: 'Triangle'
        })
        break
      case 'star':
        shape = new fabric.Path('M12 2l3.09 6.26L22 9.27l-5.64 1.73L12 22l-4.36-11L13.91 10.73L12 2z', {
          left: 100,
          top: 100,
          width: 100,
          height: 100,
          fill: '#8b5cf6',
          strokeWidth: 2,
          stroke: '#7c3aed',
          id,
          name: 'Star'
        })
        break
      case 'heart':
        shape = new fabric.Path('M 272.70141,384.5 C 206.46141,284.5 176.80141,229.5 176.80141,229.5 C 176.80141,229.5 176.80141,206.5 176.80141,206.5 C 176.80141,206.5 164.70141,194.5 164.70141,194.5 C 164.70141,194.5 154.20141,184.5 154.20141,184.5 C 154.20141,184.5 142.70141,194.5 142.70141,194.5 C 142.70141,194.5 130.70141,206.5 130.70141,206.5 C 130.70141,206.5 130.70141,229.5 130.70141,229.5 C 130.70141,229.5 100.80141,284.5 34.70141,384.5 C 34.70141,384.5 100.80141,284.5 176.80141,206.5 C 176.80141,206.5 206.46141,284.5 272.70141,384.5 Z', {
          left: 100,
          top: 100,
          fill: '#ef4444',
          strokeWidth: 2,
          stroke: '#dc2626',
          id,
          name: 'Heart'
        })
        break
    }

    if (shape) {
      canvas.add(shape)
      canvas.setActiveObject(shape)
      canvas.renderAll()
      announce(`${shapeType} added to canvas`)
    }
  }

  const addText = () => {
    if (!canvas) return

    const text = new fabric.IText('Edit me', {
      left: 100,
      top: 100,
      fontSize: 24,
      fill: '#ffffff',
      fontFamily: 'Inter',
      id: `text-${Date.now()}`,
      name: 'Text'
    })

    canvas.add(text)
    canvas.setActiveObject(text)
    canvas.renderAll()
    announce('Text added to canvas')
  }

  const groupSelected = () => {
    if (!canvas || selectedObjects.length < 2) return

    const group = new fabric.Group(selectedObjects, {})
    
    // Set custom properties
    group.set('id', `group-${Date.now()}`)
    group.set('name', 'Group')

    canvas.discardActiveObject()
    canvas.add(group)
    canvas.setActiveObject(group)
    canvas.renderAll()
    announce(`Grouped ${selectedObjects.length} objects`)
  }

  const ungroupSelected = () => {
    if (!canvas) return
    const activeObject = canvas.getActiveObject() as any
    
    if (activeObject && activeObject.type === 'group') {
      const items = activeObject._objects || []
      canvas.remove(activeObject)
      
      items.forEach((item: any) => {
        canvas.add(item)
      })
      
      canvas.renderAll()
      announce('Ungrouped objects')
    }
  }

  const alignObjects = (alignment: string) => {
    if (!canvas || selectedObjects.length < 2) return

    const bounds = {
      left: Math.min(...selectedObjects.map(obj => obj.left!)),
      top: Math.min(...selectedObjects.map(obj => obj.top!)),
      right: Math.max(...selectedObjects.map(obj => obj.left! + obj.width!)),
      bottom: Math.max(...selectedObjects.map(obj => obj.top! + obj.height!))
    }

    selectedObjects.forEach(obj => {
      switch (alignment) {
        case 'left':
          obj.set({ left: bounds.left })
          break
        case 'center':
          obj.set({ left: bounds.left + (bounds.right - bounds.left) / 2 - obj.width! / 2 })
          break
        case 'right':
          obj.set({ left: bounds.right - obj.width! })
          break
        case 'top':
          obj.set({ top: bounds.top })
          break
        case 'middle':
          obj.set({ top: bounds.top + (bounds.bottom - bounds.top) / 2 - obj.height! / 2 })
          break
        case 'bottom':
          obj.set({ top: bounds.bottom - obj.height! })
          break
      }
    })

    canvas.renderAll()
    announce(`Aligned objects to ${alignment}`)
  }

  const flipObjects = (direction: 'horizontal' | 'vertical') => {
    if (!canvas) return

    selectedObjects.forEach(obj => {
      const currentFlipX = (obj as any).flipX || false
      const currentFlipY = (obj as any).flipY || false
      
      if (direction === 'horizontal') {
        obj.set('flipX', !currentFlipX)
      } else {
        obj.set('flipY', !currentFlipY)
      }
    })

    canvas.renderAll()
    announce(`Flipped objects ${direction}ly`)
  }

  const rotateObjects = (angle: number) => {
    if (!canvas) return

    selectedObjects.forEach(obj => {
      const currentAngle = obj.angle || 0
      obj.set('angle', currentAngle + angle)
    })

    canvas.renderAll()
    announce(`Rotated objects by ${angle}°`)
  }

  const bringObject = (action: 'front' | 'back' | 'forward' | 'backward') => {
    if (!canvas) return

    const activeObject = canvas.getActiveObject()
    if (!activeObject) return

    switch (action) {
      case 'front':
        ;(canvas as any).bringToFront(activeObject)
        break
      case 'back':
        ;(canvas as any).sendToBack(activeObject)
        break
      case 'forward':
        ;(canvas as any).bringForward(activeObject)
        break
      case 'backward':
        ;(canvas as any).sendBackwards(activeObject)
        break
    }

    canvas.renderAll()
    announce(`Moved object to ${action}`)
  }

  const toggleLock = () => {
    if (!canvas) return

    selectedObjects.forEach(obj => {
      const isLocked = !obj.selectable
      obj.set({
        selectable: isLocked,
        evented: isLocked
      })
    })

    canvas.renderAll()
    announce(`${selectedObjects.length} objects ${selectedObjects[0]?.selectable ? 'locked' : 'unlocked'}`)
  }

  const toggleVisibility = () => {
    if (!canvas) return

    selectedObjects.forEach(obj => {
      obj.set('visible', !obj.visible)
    })

    canvas.renderAll()
    announce(`${selectedObjects.length} objects ${selectedObjects[0]?.visible ? 'hidden' : 'shown'}`)
  }

  const tools = [
    { id: 'select', icon: MousePointer, label: 'Select' },
    { id: 'move', icon: Move, label: 'Move' },
    { id: 'rectangle', icon: Square, label: 'Rectangle', action: () => addShape('rectangle') },
    { id: 'circle', icon: Circle, label: 'Circle', action: () => addShape('circle') },
    { id: 'triangle', icon: Triangle, label: 'Triangle', action: () => addShape('triangle') },
    { id: 'star', icon: Star, label: 'Star', action: () => addShape('star') },
    { id: 'heart', icon: Heart, label: 'Heart', action: () => addShape('heart') },
    { id: 'text', icon: Type, label: 'Text', action: addText },
    { id: 'unsplash', icon: ImageIcon, label: 'Unsplash', action: onUnsplashOpen },
  ]

  const moreTools = [
    { icon: Group, label: 'Group', action: groupSelected, disabled: selectedObjects.length < 2 },
    { icon: Ungroup, label: 'Ungroup', action: ungroupSelected, disabled: !canvas?.getActiveObject() || (canvas.getActiveObject()?.type !== 'group') },
    { icon: AlignLeft, label: 'Align Left', action: () => alignObjects('left'), disabled: selectedObjects.length < 2 },
    { icon: AlignCenter, label: 'Align Center', action: () => alignObjects('center'), disabled: selectedObjects.length < 2 },
    { icon: AlignRight, label: 'Align Right', action: () => alignObjects('right'), disabled: selectedObjects.length < 2 },
    { icon: ChevronUp, label: 'Align Top', action: () => alignObjects('top'), disabled: selectedObjects.length < 2 },
    { icon: Minus, label: 'Align Middle', action: () => alignObjects('middle'), disabled: selectedObjects.length < 2 },
    { icon: ChevronDown, label: 'Align Bottom', action: () => alignObjects('bottom'), disabled: selectedObjects.length < 2 },
    { icon: FlipHorizontal, label: 'Flip Horizontal', action: () => flipObjects('horizontal'), disabled: selectedObjects.length === 0 },
    { icon: FlipVertical, label: 'Flip Vertical', action: () => flipObjects('vertical'), disabled: selectedObjects.length === 0 },
    { icon: RotateCw, label: 'Rotate 90°', action: () => rotateObjects(90), disabled: selectedObjects.length === 0 },
    { icon: RotateCcw, label: 'Rotate -90°', action: () => rotateObjects(-90), disabled: selectedObjects.length === 0 },
    { icon: ArrowUp, label: 'Bring to Front', action: () => bringObject('front'), disabled: selectedObjects.length === 0 },
    { icon: ArrowDown, label: 'Send to Back', action: () => bringObject('back'), disabled: selectedObjects.length === 0 },
    { icon: ArrowRight, label: 'Bring Forward', action: () => bringObject('forward'), disabled: selectedObjects.length === 0 },
    { icon: ArrowLeft, label: 'Send Backward', action: () => bringObject('backward'), disabled: selectedObjects.length === 0 },
    { icon: Lock, label: 'Lock', action: toggleLock, disabled: selectedObjects.length === 0 },
    { icon: Eye, label: 'Toggle Visibility', action: toggleVisibility, disabled: selectedObjects.length === 0 },
  ]

  return (
    <div className="flex flex-col gap-2 p-2">
      {/* Main Tools */}
      {tools.map((tool) => {
        const Icon = tool.icon
        return (
          <Button
            key={tool.id}
            variant={selectedTool === tool.id ? 'default' : 'ghost'}
            size="sm"
            className="w-full h-12 p-0"
            onClick={() => {
              if (tool.action) {
                tool.action()
              } else {
                onToolSelect(tool.id)
                announce(`${tool.label} tool selected`)
              }
            }}
            aria-label={tool.label}
          >
            <Icon className="w-4 h-4" />
          </Button>
        )
      })}

      {/* More Tools Dropdown */}
      <div className="relative">
        <Button
          variant="ghost"
          size="sm"
          className="w-full h-12 p-0"
          onClick={() => setShowMore(!showMore)}
          aria-label="More tools"
          aria-expanded={showMore}
        >
          <MoreVertical className="w-4 h-4" />
        </Button>

        {showMore && (
          <div className="absolute top-full left-0 mt-1 bg-[var(--dark)] border border-[var(--border)] rounded-lg shadow-lg z-50 w-48">
            <div className="grid grid-cols-2 gap-1 p-2">
              {moreTools.map((tool, index) => {
                const Icon = tool.icon
                return (
                  <Button
                    key={index}
                    variant="ghost"
                    size="sm"
                    className="h-8 p-0 text-xs justify-start"
                    onClick={() => {
                      tool.action()
                      setShowMore(false)
                    }}
                    disabled={tool.disabled}
                    aria-label={tool.label}
                  >
                    <Icon className="w-3 h-3 mr-1" />
                    {tool.label}
                  </Button>
                )
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

