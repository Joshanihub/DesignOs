"use client"

import React, { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ScrollArea } from "@/components/ui/scroll-area"
import { useScreenReader } from '@/hooks/use-accessibility'
import * as fabric from 'fabric'
import {
  Sliders,
  Type,
  Palette,
  Layout,
  Move,
  RotateCw,
  FlipHorizontal,
  FlipVertical,
  Square,
  Circle,
  Triangle,
  ImageIcon,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignVerticalSpaceAround,
  AlignHorizontalSpaceAround,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Layers,
  Eye,
  EyeOff,
  Lock,
  Unlock,
  Copy,
  Trash2,
  Settings,
  MoreVertical,
  ChevronDown,
  ChevronRight,
  Sun,
  Moon,
  Box,
  Grid3x3
} from "lucide-react"

interface PropertiesPanelProps {
  canvas: fabric.Canvas | null
  selectedObjects: fabric.Object[]
  onPropertyChange: (property: string, value: any) => void
}

interface PropertyGroup {
  title: string
  icon: React.ReactNode
  expanded: boolean
  onToggle: () => void
  children: React.ReactNode
}

export function PropertiesPanel({ canvas, selectedObjects, onPropertyChange }: PropertiesPanelProps) {
  const { announce } = useScreenReader()
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(new Set(['transform', 'appearance']))
  const [activeObject, setActiveObject] = useState<fabric.Object | null>(null)

  useEffect(() => {
    if (selectedObjects.length === 1) {
      setActiveObject(selectedObjects[0])
    } else {
      setActiveObject(null)
    }
  }, [selectedObjects])

  const toggleGroup = (groupId: string) => {
    const newExpanded = new Set(expandedGroups)
    if (newExpanded.has(groupId)) {
      newExpanded.delete(groupId)
    } else {
      newExpanded.add(groupId)
    }
    setExpandedGroups(newExpanded)
  }

  const updateObjectProperty = (property: string, value: any) => {
    if (!activeObject) return

    activeObject.set(property, value)
    canvas?.renderAll()
    onPropertyChange(property, value)
    announce(`Updated ${property}`)
  }

  const updateMultipleProperties = (properties: Record<string, any>) => {
    if (!activeObject) return

    activeObject.set(properties)
    canvas?.renderAll()
    Object.entries(properties).forEach(([prop, val]) => {
      onPropertyChange(prop, val)
    })
    announce(`Updated multiple properties`)
  }

  // Property Group Component
  const PropertyGroup: React.FC<PropertyGroup> = ({ title, icon, expanded, onToggle, children }) => (
    <div className="border border-[var(--border)] rounded-lg overflow-hidden">
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between p-3 bg-[var(--dark)] hover:bg-[var(--mid)] transition-colors"
        aria-expanded={expanded}
        aria-controls={`${title.toLowerCase()}-content`}
      >
        <div className="flex items-center gap-2">
          {icon}
          <span className="text-sm font-medium text-[var(--text)]">{title}</span>
        </div>
        <ChevronDown className={`w-4 h-4 text-[var(--text-muted)] transition-transform ${expanded ? 'rotate-180' : ''}`} />
      </button>
      {expanded && (
        <div id={`${title.toLowerCase()}-content`} className="p-4 space-y-4 bg-[var(--dark2)]">
          {children}
        </div>
      )}
    </div>
  )

  // Get current object properties
  const getObjectProps = () => {
    if (!activeObject) return {}

    return {
      left: Math.round(activeObject.left || 0),
      top: Math.round(activeObject.top || 0),
      width: Math.round(activeObject.width || 0),
      height: Math.round(activeObject.height || 0),
      angle: Math.round(activeObject.angle || 0),
      scaleX: Math.round((activeObject.scaleX || 1) * 100) / 100,
      scaleY: Math.round((activeObject.scaleY || 1) * 100) / 100,
      opacity: Math.round((activeObject.opacity || 1) * 100),
      fill: (activeObject.fill as string) || '#000000',
      stroke: (activeObject.stroke as string) || '#000000',
      strokeWidth: Math.round(activeObject.strokeWidth || 0),
      fontSize: Math.round((activeObject as any).fontSize || 0),
      fontFamily: (activeObject as any).fontFamily || 'Inter',
      fontWeight: (activeObject as any).fontWeight || 'normal',
      textAlign: (activeObject as any).textAlign || 'left',
      lineHeight: (activeObject as any).lineHeight || 1.2,
      letterSpacing: (activeObject as any).charSpacing || 0,
      shadow: (activeObject as any).shadow || null,
      cornerRadius: (activeObject as any).rx || 0,
      originX: activeObject.originX || 'left',
      originY: activeObject.originY || 'top',
      visible: activeObject.visible,
      selectable: activeObject.selectable,
      evented: activeObject.evented
    }
  }

  const props = getObjectProps()

  if (!activeObject) {
    return (
      <div className="bg-[var(--dark2)] border border-[var(--border)] rounded-lg p-6 text-center">
        <div className="w-12 h-12 bg-[var(--gold)]/20 rounded-full flex items-center justify-center mx-auto mb-4">
          <Sliders className="w-6 h-6 text-[var(--gold)]" />
        </div>
        <h3 className="text-sm font-medium text-[var(--text)] mb-2">No Selection</h3>
        <p className="text-xs text-[var(--text-muted)]">
          Select an object to edit its properties
        </p>
      </div>
    )
  }

  return (
    <div className="bg-[var(--dark2)] border border-[var(--border)] rounded-lg p-4 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium text-[var(--text)] flex items-center gap-2">
          <Sliders className="w-4 h-4" />
          Properties
        </h3>
        <div className="text-xs text-[var(--text-muted)]">
          {(activeObject as any).name || activeObject.type}
        </div>
      </div>

      <ScrollArea className="h-[calc(100vh-200px)]">
        <div className="space-y-4">
          {/* Transform Properties */}
          <PropertyGroup
            title="Transform"
            icon={<Move className="w-4 h-4" />}
            expanded={expandedGroups.has('transform')}
            onToggle={() => toggleGroup('transform')}
          >
            {/* Position */}
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-xs text-[var(--text-muted)]">X Position</Label>
                  <Input
                    type="number"
                    value={props.left}
                    onChange={(e) => updateObjectProperty('left', parseInt(e.target.value))}
                    className="h-8 text-xs bg-[var(--dark)] border-[var(--border)]"
                  />
                </div>
                <div>
                  <Label className="text-xs text-[var(--text-muted)]">Y Position</Label>
                  <Input
                    type="number"
                    value={props.top}
                    onChange={(e) => updateObjectProperty('top', parseInt(e.target.value))}
                    className="h-8 text-xs bg-[var(--dark)] border-[var(--border)]"
                  />
                </div>
              </div>

              {/* Size */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-xs text-[var(--text-muted)]">Width</Label>
                  <Input
                    type="number"
                    value={props.width}
                    onChange={(e) => updateObjectProperty('width', parseInt(e.target.value))}
                    className="h-8 text-xs bg-[var(--dark)] border-[var(--border)]"
                  />
                </div>
                <div>
                  <Label className="text-xs text-[var(--text-muted)]">Height</Label>
                  <Input
                    type="number"
                    value={props.height}
                    onChange={(e) => updateObjectProperty('height', parseInt(e.target.value))}
                    className="h-8 text-xs bg-[var(--dark)] border-[var(--border)]"
                  />
                </div>
              </div>

              {/* Rotation */}
              <div>
                <Label className="text-xs text-[var(--text-muted)]">Rotation ({props.angle || 0}°)</Label>
                <Slider
                  value={[props.angle || 0]}
                  onValueChange={([value]) => updateObjectProperty('angle', value)}
                  min={0}
                  max={360}
                  step={1}
                  className="mt-2"
                />
              </div>

              {/* Scale */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-xs text-[var(--text-muted)]">Scale X ({props.scaleX || 1})</Label>
                  <Slider
                    value={[(props.scaleX || 1) * 100]}
                    onValueChange={([value]) => updateObjectProperty('scaleX', value / 100)}
                    min={10}
                    max={300}
                    step={1}
                    className="mt-2"
                  />
                </div>
                <div>
                  <Label className="text-xs text-[var(--text-muted)]">Scale Y ({props.scaleY || 1})</Label>
                  <Slider
                    value={[(props.scaleY || 1) * 100]}
                    onValueChange={([value]) => updateObjectProperty('scaleY', value / 100)}
                    min={10}
                    max={300}
                    step={1}
                    className="mt-2"
                  />
                </div>
              </div>

              {/* Origin */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-xs text-[var(--text-muted)]">Origin X</Label>
                  <Select
                    value={String(props.originX || 'left')}
                    onValueChange={(value) => updateObjectProperty('originX', value)}
                  >
                    <SelectTrigger className="h-8 text-xs bg-[var(--dark)] border-[var(--border)]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="left">Left</SelectItem>
                      <SelectItem value="center">Center</SelectItem>
                      <SelectItem value="right">Right</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-xs text-[var(--text-muted)]">Origin Y</Label>
                  <Select
                    value={String(props.originY || 'top')}
                    onValueChange={(value) => updateObjectProperty('originY', value)}
                  >
                    <SelectTrigger className="h-8 text-xs bg-[var(--dark)] border-[var(--border)]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="top">Top</SelectItem>
                      <SelectItem value="center">Center</SelectItem>
                      <SelectItem value="bottom">Bottom</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          </PropertyGroup>

          {/* Appearance Properties */}
          <PropertyGroup
            title="Appearance"
            icon={<Palette className="w-4 h-4" />}
            expanded={expandedGroups.has('appearance')}
            onToggle={() => toggleGroup('appearance')}
          >
            {/* Fill */}
            <div>
              <Label className="text-xs text-[var(--text-muted)]">Fill Color</Label>
              <div className="flex gap-2 mt-1">
                <Input
                  type="color"
                  value={props.fill}
                  onChange={(e) => updateObjectProperty('fill', e.target.value)}
                  className="h-8 w-16 bg-[var(--dark)] border-[var(--border)]"
                />
                <Input
                  type="text"
                  value={props.fill}
                  onChange={(e) => updateObjectProperty('fill', e.target.value)}
                  className="h-8 text-xs bg-[var(--dark)] border-[var(--border)] flex-1"
                />
              </div>
            </div>

            {/* Stroke */}
            <div>
              <Label className="text-xs text-[var(--text-muted)]">Stroke Color</Label>
              <div className="flex gap-2 mt-1">
                <Input
                  type="color"
                  value={props.stroke}
                  onChange={(e) => updateObjectProperty('stroke', e.target.value)}
                  className="h-8 w-16 bg-[var(--dark)] border-[var(--border)]"
                />
                <Input
                  type="text"
                  value={props.stroke}
                  onChange={(e) => updateObjectProperty('stroke', e.target.value)}
                  className="h-8 text-xs bg-[var(--dark)] border-[var(--border)] flex-1"
                />
              </div>
            </div>

            {/* Opacity */}
            <div>
              <Label className="text-xs text-[var(--text-muted)]">Opacity ({Math.round((props.opacity || 1) * 100)}%)</Label>
              <Slider
                value={[(props.opacity || 1) * 100]}
                onValueChange={([value]) => updateObjectProperty('opacity', value / 100)}
                min={0}
                max={100}
                step={1}
                className="mt-2"
              />
            </div>

            {/* Corner Radius (for rectangles) */}
            {(activeObject.type === 'rect' || activeObject.type === 'group') && (
              <div>
                <Label className="text-xs text-[var(--text-muted)]">Corner Radius ({props.cornerRadius || 0}px)</Label>
                <Slider
                  value={[props.cornerRadius || 0]}
                  onValueChange={([value]) => updateObjectProperty('rx', value)}
                  min={0}
                  max={100}
                  step={1}
                  className="mt-2"
                />
              </div>
            )}
          </PropertyGroup>

          {/* Typography Properties (for text objects) */}
          {activeObject.type === 'i-text' || activeObject.type === 'text' ? (
            <PropertyGroup
              title="Typography"
              icon={<Type className="w-4 h-4" />}
              expanded={expandedGroups.has('typography')}
              onToggle={() => toggleGroup('typography')}
            >
              {/* Font Family */}
              <div>
                <Label className="text-xs text-[var(--text-muted)]">Font Family</Label>
                <Select
                  value={props.fontFamily}
                  onValueChange={(value) => updateObjectProperty('fontFamily', value)}
                >
                  <SelectTrigger className="h-8 text-xs bg-[var(--dark)] border-[var(--border)]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Inter">Inter</SelectItem>
                    <SelectItem value="Arial">Arial</SelectItem>
                    <SelectItem value="Helvetica">Helvetica</SelectItem>
                    <SelectItem value="Times New Roman">Times New Roman</SelectItem>
                    <SelectItem value="Georgia">Georgia</SelectItem>
                    <SelectItem value="Courier New">Courier New</SelectItem>
                    <SelectItem value="Verdana">Verdana</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Font Size */}
              <div>
                <Label className="text-xs text-[var(--text-muted)]">Font Size ({props.fontSize || 12}px)</Label>
                <Slider
                  value={[props.fontSize || 12]}
                  onValueChange={([value]) => updateObjectProperty('fontSize', value)}
                  min={8}
                  max={200}
                  step={1}
                  className="mt-2"
                />
              </div>

              {/* Font Weight */}
              <div>
                <Label className="text-xs text-[var(--text-muted)]">Font Weight</Label>
                <Select
                  value={props.fontWeight}
                  onValueChange={(value) => updateObjectProperty('fontWeight', value)}
                >
                  <SelectTrigger className="h-8 text-xs bg-[var(--dark)] border-[var(--border)]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="normal">Normal</SelectItem>
                    <SelectItem value="bold">Bold</SelectItem>
                    <SelectItem value="lighter">Lighter</SelectItem>
                    <SelectItem value="bolder">Bolder</SelectItem>
                    <SelectItem value="100">100</SelectItem>
                    <SelectItem value="200">200</SelectItem>
                    <SelectItem value="300">300</SelectItem>
                    <SelectItem value="400">400</SelectItem>
                    <SelectItem value="500">500</SelectItem>
                    <SelectItem value="600">600</SelectItem>
                    <SelectItem value="700">700</SelectItem>
                    <SelectItem value="800">800</SelectItem>
                    <SelectItem value="900">900</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Text Align */}
              <div>
                <Label className="text-xs text-[var(--text-muted)]">Text Align</Label>
                <div className="flex gap-1 mt-1">
                  <Button
                    variant={props.textAlign === 'left' ? 'default' : 'ghost'}
                    size="sm"
                    className="h-8 w-8 p-0"
                    onClick={() => updateObjectProperty('textAlign', 'left')}
                  >
                    <AlignLeft className="w-3 h-3" />
                  </Button>
                  <Button
                    variant={props.textAlign === 'center' ? 'default' : 'ghost'}
                    size="sm"
                    className="h-8 w-8 p-0"
                    onClick={() => updateObjectProperty('textAlign', 'center')}
                  >
                    <AlignCenter className="w-3 h-3" />
                  </Button>
                  <Button
                    variant={props.textAlign === 'right' ? 'default' : 'ghost'}
                    size="sm"
                    className="h-8 w-8 p-0"
                    onClick={() => updateObjectProperty('textAlign', 'right')}
                  >
                    <AlignRight className="w-3 h-3" />
                  </Button>
                </div>
              </div>

              {/* Line Height */}
              <div>
                <Label className="text-xs text-[var(--text-muted)]">Line Height ({props.lineHeight})</Label>
                <Slider
                  value={[props.lineHeight * 100]}
                  onValueChange={([value]) => updateObjectProperty('lineHeight', value / 100)}
                  min={50}
                  max={300}
                  step={10}
                  className="mt-2"
                />
              </div>

              {/* Letter Spacing */}
              <div>
                <Label className="text-xs text-[var(--text-muted)]">Letter Spacing ({props.letterSpacing})</Label>
                <Slider
                  value={[props.letterSpacing]}
                  onValueChange={([value]) => updateObjectProperty('charSpacing', value)}
                  min={-50}
                  max={100}
                  step={1}
                  className="mt-2"
                />
              </div>
            </PropertyGroup>
          ) : null}

          {/* Effects Properties */}
          <PropertyGroup
            title="Effects"
            icon={<Settings className="w-4 h-4" />}
            expanded={expandedGroups.has('effects')}
            onToggle={() => toggleGroup('effects')}
          >
            {/* Shadow */}
            <div>
              <Label className="text-xs text-[var(--text-muted)]">Shadow</Label>
              <div className="space-y-2 mt-1">
                <div className="flex gap-2">
                  <Input
                    type="color"
                    value={props.shadow?.color || '#000000'}
                    onChange={(e) => {
                      const shadow = props.shadow || { color: '#000000', blur: 0, offsetX: 0, offsetY: 0 }
                      updateObjectProperty('shadow', { ...shadow, color: e.target.value })
                    }}
                    className="h-8 w-16 bg-[var(--dark)] border-[var(--border)]"
                  />
                  <Input
                    type="text"
                    value={props.shadow?.color || '#000000'}
                    onChange={(e) => {
                      const shadow = props.shadow || { color: '#000000', blur: 0, offsetX: 0, offsetY: 0 }
                      updateObjectProperty('shadow', { ...shadow, color: e.target.value })
                    }}
                    className="h-8 text-xs bg-[var(--dark)] border-[var(--border)] flex-1"
                  />
                </div>
                
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <Label className="text-xs text-[var(--text-muted)]">Blur</Label>
                    <Input
                      type="number"
                      value={props.shadow?.blur || 0}
                      onChange={(e) => {
                        const shadow = props.shadow || { color: '#000000', blur: 0, offsetX: 0, offsetY: 0 }
                        updateObjectProperty('shadow', { ...shadow, blur: parseInt(e.target.value) })
                      }}
                      className="h-8 text-xs bg-[var(--dark)] border-[var(--border)]"
                    />
                  </div>
                  <div>
                    <Label className="text-xs text-[var(--text-muted)]">X</Label>
                    <Input
                      type="number"
                      value={props.shadow?.offsetX || 0}
                      onChange={(e) => {
                        const shadow = props.shadow || { color: '#000000', blur: 0, offsetX: 0, offsetY: 0 }
                        updateObjectProperty('shadow', { ...shadow, offsetX: parseInt(e.target.value) })
                      }}
                      className="h-8 text-xs bg-[var(--dark)] border-[var(--border)]"
                    />
                  </div>
                  <div>
                    <Label className="text-xs text-[var(--text-muted)]">Y</Label>
                    <Input
                      type="number"
                      value={props.shadow?.offsetY || 0}
                      onChange={(e) => {
                        const shadow = props.shadow || { color: '#000000', blur: 0, offsetX: 0, offsetY: 0 }
                        updateObjectProperty('shadow', { ...shadow, offsetY: parseInt(e.target.value) })
                      }}
                      className="h-8 text-xs bg-[var(--dark)] border-[var(--border)]"
                    />
                  </div>
                </div>
              </div>
            </div>
          </PropertyGroup>

          {/* Layout Properties */}
          <PropertyGroup
            title="Layout"
            icon={<Layout className="w-4 h-4" />}
            expanded={expandedGroups.has('layout')}
            onToggle={() => toggleGroup('layout')}
          >
            {/* Visibility */}
            <div className="flex items-center justify-between">
              <Label className="text-xs text-[var(--text-muted)]">Visible</Label>
              <Button
                variant={props.visible ? 'default' : 'ghost'}
                size="sm"
                className="h-6 w-12 p-0"
                onClick={() => updateObjectProperty('visible', !props.visible)}
              >
                {props.visible ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
              </Button>
            </div>

            {/* Selectable */}
            <div className="flex items-center justify-between">
              <Label className="text-xs text-[var(--text-muted)]">Selectable</Label>
              <Button
                variant={props.selectable ? 'default' : 'ghost'}
                size="sm"
                className="h-6 w-12 p-0"
                onClick={() => updateMultipleProperties({ selectable: !props.selectable, evented: !props.selectable })}
              >
                {props.selectable ? <Unlock className="w-3 h-3" /> : <Lock className="w-3 h-3" />}
              </Button>
            </div>
          </PropertyGroup>

          {/* Quick Actions */}
          <PropertyGroup
            title="Quick Actions"
            icon={<Sun className="w-4 h-4" />}
            expanded={expandedGroups.has('actions')}
            onToggle={() => toggleGroup('actions')}
          >
            <div className="grid grid-cols-2 gap-2">
              <Button
                variant="outline"
                size="sm"
                className="h-8 text-xs border-[var(--border)]"
                onClick={() => updateObjectProperty('angle', ((props.angle || 0) + 90) % 360)}
              >
                <RotateCw className="w-3 h-3 mr-1" />
                Rotate 90°
              </Button>
              
              <Button
                variant="outline"
                size="sm"
                className="h-8 text-xs border-[var(--border)]"
                onClick={() => {
                  const currentFlipX = (activeObject as any).flipX || false
                  updateObjectProperty('flipX', !currentFlipX)
                }}
              >
                <FlipHorizontal className="w-3 h-3 mr-1" />
                Flip H
              </Button>
              
              <Button
                variant="outline"
                size="sm"
                className="h-8 text-xs border-[var(--border)]"
                onClick={() => {
                  const currentFlipY = (activeObject as any).flipY || false
                  updateObjectProperty('flipY', !currentFlipY)
                }}
              >
                <FlipVertical className="w-3 h-3 mr-1" />
                Flip V
              </Button>
              
              <Button
                variant="outline"
                size="sm"
                className="h-8 text-xs border-[var(--border)]"
                onClick={() => {
                  const centerX = canvas?.width! / 2
                  const centerY = canvas?.height! / 2
                  updateObjectProperty('left', centerX - ((props.width || 0) / 2))
                  updateObjectProperty('top', centerY - ((props.height || 0) / 2))
                }}
              >
                <Box className="w-3 h-3 mr-1" />
                Center
              </Button>
            </div>
          </PropertyGroup>
        </div>
      </ScrollArea>
    </div>
  )
}

