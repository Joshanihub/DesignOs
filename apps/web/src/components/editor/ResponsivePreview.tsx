"use client"

import React, { useState, useRef, useEffect, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Slider } from "@/components/ui/slider"
import { useScreenReader } from '@/hooks/use-accessibility'
import * as fabric from 'fabric'
import {
  Monitor,
  Maximize2,
  Minimize2,
  GitCompare,
  GitBranch,
  GitCommit,
  Eye,
  EyeOff,
  Grid3x3,
  Ruler,
  Layers,
  RefreshCw,
  Download,
  Share2,
  Settings,
  ChevronDown,
  ChevronRight,
  Zap,
  Move,
  RotateCw,
  FlipHorizontal,
  Save,
  Copy,
  Check,
  X,
  Smartphone as SmartphoneIcon,
  Tablet as TabletIcon,
  Monitor as MonitorIcon,
  Laptop
} from "lucide-react"

interface ResponsivePreviewProps {
  canvas: fabric.Canvas | null
  projectData?: any
  onExport?: (format: string, device?: string) => void
}

interface DevicePreset {
  name: string
  width: number
  height: number
  category: 'mobile' | 'tablet' | 'desktop' | 'laptop'
  icon: React.ReactNode
  scale?: number
  description?: string
}

interface CustomBreakpoint {
  name: string
  width: number
  color: string
  active: boolean
}

interface ViewMode {
  id: string
  name: string
  icon: React.ReactNode
  description: string
}

const DEVICE_PRESETS: DevicePreset[] = [
  // Mobile devices
  { name: 'iPhone 12 Mini', width: 375, height: 812, category: 'mobile', icon: <SmartphoneIcon className="w-4 h-4" />, scale: 1.5, description: '375×812' },
  { name: 'iPhone 12', width: 390, height: 844, category: 'mobile', icon: <SmartphoneIcon className="w-4 h-4" />, scale: 1.5, description: '390×844' },
  { name: 'iPhone 12 Pro Max', width: 428, height: 926, category: 'mobile', icon: <SmartphoneIcon className="w-4 h-4" />, scale: 1.5, description: '428×926' },
  { name: 'Samsung Galaxy S21', width: 360, height: 740, category: 'mobile', icon: <SmartphoneIcon className="w-4 h-4" />, scale: 1.5, description: '360×740' },
  { name: 'Android Small', width: 320, height: 568, category: 'mobile', icon: <SmartphoneIcon className="w-4 h-4" />, scale: 1.5, description: '320×568' },
  
  // Tablet devices
  { name: 'iPad Mini', width: 768, height: 1024, category: 'tablet', icon: <TabletIcon className="w-4 h-4" />, scale: 1, description: '768×1024' },
  { name: 'iPad', width: 768, height: 1024, category: 'tablet', icon: <TabletIcon className="w-4 h-4" />, scale: 1, description: '768×1024' },
  { name: 'iPad Pro 11"', width: 834, height: 1194, category: 'tablet', icon: <TabletIcon className="w-4 h-4" />, scale: 1, description: '834×1194' },
  { name: 'iPad Pro 12.9', width: 1024, height: 1366, category: 'tablet', icon: <TabletIcon className="w-4 h-4" />, scale: 0.8, description: '1024×1366' },
  { name: 'Surface Pro', width: 912, height: 1368, category: 'tablet', icon: <TabletIcon className="w-4 h-4" />, scale: 0.8, description: '912×1368' },
  
  // Desktop devices
  { name: 'Laptop', width: 1366, height: 768, category: 'laptop', icon: <Laptop className="w-4 h-4" />, scale: 0.6, description: '1366×768' },
  { name: 'MacBook Air', width: 1440, height: 900, category: 'laptop', icon: <Laptop className="w-4 h-4" />, scale: 0.6, description: '1440×900' },
  { name: 'Desktop Small', width: 1280, height: 720, category: 'desktop', icon: <MonitorIcon className="w-4 h-4" />, scale: 0.6, description: '1280×720' },
  { name: 'Desktop HD', width: 1920, height: 1080, category: 'desktop', icon: <MonitorIcon className="w-4 h-4" />, scale: 0.4, description: '1920×1080' },
  { name: 'Desktop 4K', width: 3840, height: 2160, category: 'desktop', icon: <MonitorIcon className="w-4 h-4" />, scale: 0.2, description: '3840×2160' },
]

const DEFAULT_BREAKPOINTS: CustomBreakpoint[] = [
  { name: 'Mobile', width: 320, color: '#ef4444', active: false },
  { name: 'Tablet', width: 768, color: '#3b82f6', active: false },
  { name: 'Desktop', width: 1024, color: '#10b981', active: false },
  { name: 'Large', width: 1440, color: '#8b5cf6', active: false },
]

const VIEW_MODES: ViewMode[] = [
  { id: 'single', name: 'Single', icon: <Monitor className="w-4 h-4" />, description: 'View single device' },
  { id: 'comparison', name: 'Comparison', icon: <GitCompare className="w-4 h-4" />, description: 'Compare multiple devices' },
  { id: 'breakpoints', name: 'Breakpoints', icon: <Layers className="w-4 h-4" />, description: 'View all breakpoints' },
  { id: 'fluid', name: 'Fluid', icon: <GitBranch className="w-4 h-4" />, description: 'Fluid responsive view' },
]

export function ResponsivePreview({ canvas, projectData, onExport }: ResponsivePreviewProps) {
  const { announce } = useScreenReader()
  const [selectedDevice, setSelectedDevice] = useState<DevicePreset>(DEVICE_PRESETS[0])
  const [customWidth, setCustomWidth] = useState(1280)
  const [customHeight, setCustomHeight] = useState(720)
  const [isCustomSize, setIsCustomSize] = useState(false)
  const [viewMode, setViewMode] = useState<ViewMode['id']>('single')
  const [scale, setScale] = useState(1)
  const [showGrid, setShowGrid] = useState(true)
  const [showRulers, setShowRulers] = useState(true)
  const [showBreakpoints, setShowBreakpoints] = useState(true)
  const [breakpoints, setBreakpoints] = useState<CustomBreakpoint[]>(DEFAULT_BREAKPOINTS)
  const [isDragging, setIsDragging] = useState(false)
  const [comparisonDevices, setComparisonDevices] = useState<DevicePreset[]>([])
  const [orientation, setOrientation] = useState<'landscape' | 'portrait'>('landscape')
  
  const previewRef = useRef<HTMLDivElement>(null)
  const dragStartX = useRef(0)
  const dragStartWidth = useRef(0)

  // Generate HTML content from canvas
  const generateHTML = useCallback(() => {
    if (!canvas) return ''

    const objects = canvas.getObjects()
    let html = '<div class="responsive-design">\n'
    
    objects.forEach((obj, index) => {
      const objType = obj.type || 'unknown'
      const objId = (obj as any).id || `element-${index}`
      const objClass = `element-${objType} element-${index}`
      
      switch (objType) {
        case 'rect':
        case 'rectangle':
          html += `  <div id="${objId}" class="${objClass}"></div>\n`
          break
        case 'circle':
          html += `  <div id="${objId}" class="${objClass}"></div>\n`
          break
        case 'text':
        case 'i-text':
          const textContent = (obj as any).text || 'Text'
          html += `  <div id="${objId}" class="${objClass}">${textContent}</div>\n`
          break
        default:
          html += `  <div id="${objId}" class="${objClass}"></div>\n`
      }
    })

    html += '</div>'

    // Generate CSS
    let css = `
<style>
.responsive-design {
  position: relative;
  width: 100%;
  height: 100vh;
  background: white;
  overflow: auto;
}
`

    objects.forEach((obj, index) => {
      const objType = obj.type || 'unknown'
      const objClass = `.element-${objType}.element-${index}`
      
      css += `${objClass} {\n`
      css += `  position: absolute;\n`
      css += `  left: ${Math.round(obj.left || 0)}px;\n`
      css += `  top: ${Math.round(obj.top || 0)}px;\n`
      css += `  width: ${Math.round(obj.width || 0)}px;\n`
      css += `  height: ${Math.round(obj.height || 0)}px;\n`
      
      if (obj.angle && obj.angle !== 0) {
        css += `  transform: rotate(${obj.angle}deg);\n`
      }
      
      if (obj.opacity && obj.opacity !== 1) {
        css += `  opacity: ${obj.opacity};\n`
      }
      
      if (obj.fill && typeof obj.fill === 'string') {
        css += `  background-color: ${obj.fill};\n`
      }
      
      if (obj.stroke && typeof obj.stroke === 'string' && obj.strokeWidth) {
        css += `  border: ${obj.strokeWidth}px solid ${obj.stroke};\n`
      }
      
      if (objType === 'circle') {
        css += `  border-radius: 50%;\n`
      }
      
      if ((objType === 'text' || objType === 'i-text') && (obj as any).fontSize) {
        css += `  font-size: ${(obj as any).fontSize}px;\n`
        css += `  color: ${obj.fill || '#000000'};\n`
        css += `  display: flex;\n`
        css += `  align-items: center;\n`
        css += `  justify-content: center;\n`
      }
      
      css += `}\n\n`
    })

    css += '</style>'

    return html + css
  }, [canvas])

  // Handle resize dragging
  const handleMouseDown = (e: React.MouseEvent) => {
    if (!isCustomSize) return
    setIsDragging(true)
    dragStartX.current = e.clientX
    dragStartWidth.current = customWidth
  }

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!isDragging) return
    
    const deltaX = e.clientX - dragStartX.current
    const newWidth = Math.max(320, dragStartWidth.current + deltaX)
    setCustomWidth(newWidth)
  }, [isDragging])

  const handleMouseUp = useCallback(() => {
    setIsDragging(false)
  }, [])

  useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove)
      document.addEventListener('mouseup', handleMouseUp)
      
      return () => {
        document.removeEventListener('mousemove', handleMouseMove)
        document.removeEventListener('mouseup', handleMouseUp)
      }
    }
  }, [isDragging, handleMouseMove, handleMouseUp])

  // Add device to comparison
  const addToComparison = (device: DevicePreset) => {
    if (comparisonDevices.find(d => d.name === device.name)) {
      setComparisonDevices(prev => prev.filter(d => d.name !== device.name))
      announce(`Removed ${device.name} from comparison`)
    } else {
      setComparisonDevices(prev => [...prev, device])
      announce(`Added ${device.name} to comparison`)
    }
  }

  // Get current dimensions
  const getCurrentDimensions = () => {
    if (isCustomSize) {
      return { width: customWidth, height: customHeight }
    }
    return { 
      width: orientation === 'landscape' ? selectedDevice.width : selectedDevice.height,
      height: orientation === 'landscape' ? selectedDevice.height : selectedDevice.width
    }
  }

  const dimensions = getCurrentDimensions()
  const Icon = selectedDevice.icon

  // Render single device view
  const renderSingleDevice = () => {
    return (
      <div className="flex flex-col items-center justify-center p-8">
        <div
          className="relative bg-[var(--dark2)] border-2 border-[var(--border)] rounded-lg shadow-2xl transition-all"
          style={{
            width: `${dimensions.width * scale}px`,
            height: `${dimensions.height * scale}px`,
            cursor: isCustomSize && orientation === 'landscape' ? 'ew-resize' : 'default'
          }}
          onMouseDown={handleMouseDown}
        >
          {/* Device Frame */}
          <div className="absolute inset-0 bg-gradient-to-br from-[var(--dark)] to-[var(--dark2)] rounded-lg">
            {/* Screen */}
            <div 
              className="absolute inset-2 bg-[var(--dark2)] rounded overflow-hidden"
              dangerouslySetInnerHTML={{ __html: generateHTML() }}
            />
          </div>

          {/* Device Info */}
          <div className="absolute -bottom-6 left-1/2 transform -translate-x-1/2 bg-[var(--dark)] text-[var(--text)] px-3 py-1 rounded-full text-xs">
            {isCustomSize ? 'Custom' : selectedDevice.name} • {dimensions.width}×{dimensions.height}
          </div>
        </div>
      </div>
    )
  }

  // Render comparison view
  const renderComparisonView = () => {
    const devicesToShow = comparisonDevices.length > 0 ? comparisonDevices : [selectedDevice]
    
    return (
      <div className="flex flex-wrap gap-4 p-8 justify-center">
        {devicesToShow.map((device, index) => (
          <div key={device.name} className="flex flex-col items-center">
            <div
              className="relative bg-[var(--dark2)] border-2 border-[var(--border)] rounded-lg shadow-xl"
              style={{
                width: `${Math.min(device.width * 0.4, 400)}px`,
                height: `${Math.min(device.height * 0.4, 300)}px`
              }}
            >
              <div className="absolute inset-0 bg-gradient-to-br from-[var(--dark)] to-[var(--dark2)] rounded-lg">
                <div 
                  className="absolute inset-2 bg-[var(--dark2)] rounded overflow-hidden"
                  dangerouslySetInnerHTML={{ __html: generateHTML() }}
                />
              </div>
            </div>
            <div className="mt-2 text-xs text-[var(--text-muted)]">
              {device.name}
            </div>
          </div>
        ))}
      </div>
    )
  }

  // Render breakpoints view
  const renderBreakpointsView = () => {
    return (
      <div className="p-8">
        <div className="relative bg-[var(--dark2)] border-2 border-[var(--border)] rounded-lg shadow-2xl" style={{ height: '600px' }}>
          {/* Breakpoint indicators */}
          {showBreakpoints && (
            <div className="absolute inset-0 pointer-events-none">
              {breakpoints.map((breakpoint, index) => (
                <div
                  key={breakpoint.name}
                  className="absolute top-0 bottom-0 border-l-2"
                  style={{
                    left: `${(breakpoint.width / 1920) * 100}%`,
                    borderColor: breakpoint.color,
                    zIndex: 10
                  }}
                >
                  <div
                    className="absolute -top-6 -left-4 bg-[var(--dark)] text-[var(--text)] px-2 py-1 rounded text-xs"
                    style={{ backgroundColor: breakpoint.color }}
                  >
                    {breakpoint.name} ({breakpoint.width}px)
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Content */}
          <div 
            className="h-full overflow-auto"
            dangerouslySetInnerHTML={{ __html: generateHTML() }}
          />
        </div>

        {/* Breakpoint controls */}
        <div className="mt-4 flex flex-wrap gap-2">
          {breakpoints.map((breakpoint, index) => (
            <button
              key={breakpoint.name}
              onClick={() => {
                const newBreakpoints = [...breakpoints]
                newBreakpoints[index].active = !newBreakpoints[index].active
                setBreakpoints(newBreakpoints)
              }}
              className={`
                px-3 py-1 rounded text-xs transition-colors
                ${breakpoint.active 
                  ? 'text-white' 
                  : 'bg-[var(--dark2)] text-[var(--text-muted)] hover:text-[var(--text)]'
                }
              `}
              style={{ backgroundColor: breakpoint.active ? breakpoint.color : undefined }}
            >
              {breakpoint.name}
            </button>
          ))}
        </div>
      </div>
    )
  }

  // Render fluid view
  const renderFluidView = () => {
    return (
      <div className="p-8">
        <div className="bg-[var(--dark2)] border-2 border-[var(--border)] rounded-lg shadow-2xl" style={{ height: '600px' }}>
          {/* Resize handles */}
          <div className="relative h-full">
            {/* Left resize handle */}
            <div className="absolute left-0 top-0 bottom-0 w-2 bg-[var(--gold)] cursor-ew-resize opacity-0 hover:opacity-100 transition-opacity" />
            
            {/* Right resize handle */}
            <div className="absolute right-0 top-0 bottom-0 w-2 bg-[var(--gold)] cursor-ew-resize opacity-0 hover:opacity-100 transition-opacity" />
            
            {/* Content */}
            <div 
              className="h-full overflow-auto"
              dangerouslySetInnerHTML={{ __html: generateHTML() }}
            />
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-[var(--dark2)] border border-[var(--border)] rounded-lg h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-[var(--border)]">
        <div className="flex items-center gap-4">
          <h3 className="text-sm font-medium text-[var(--text)] flex items-center gap-2">
            <Layers className="w-4 h-4" />
            Responsive Preview
          </h3>
          
          {/* View Mode Selector */}
          <div className="flex gap-1 bg-[var(--dark)] border border-[var(--border)] rounded-lg p-1">
            {VIEW_MODES.map(mode => (
              <button
                key={mode.id}
                onClick={() => {
                  setViewMode(mode.id)
                  announce(`Switched to ${mode.name} view`)
                }}
                className={`
                  flex items-center gap-2 px-3 py-1.5 text-xs rounded transition-colors
                  ${viewMode === mode.id ? 'bg-[var(--gold)] text-[var(--dark)]' : 'text-[var(--text-muted)] hover:text-[var(--text)]'}
                `}
                aria-label={`${mode.name} view`}
                aria-selected={viewMode === mode.id}
              >
                {mode.icon}
                {mode.name}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Grid Toggle */}
          <Button
            variant={showGrid ? 'default' : 'ghost'}
            size="sm"
            className={showGrid ? 'bg-[var(--gold)] text-[var(--dark)]' : 'text-[var(--text-muted)] hover:text-[var(--text)]'}
            onClick={() => {
              setShowGrid(!showGrid)
              announce(showGrid ? 'Grid hidden' : 'Grid shown')
            }}
            aria-label={showGrid ? 'Hide grid' : 'Show grid'}
            aria-pressed={showGrid}
          >
            <Grid3x3 className="w-4 h-4" />
          </Button>

          {/* Rulers Toggle */}
          <Button
            variant={showRulers ? 'default' : 'ghost'}
            size="sm"
            className={showRulers ? 'bg-[var(--gold)] text-[var(--dark)]' : 'text-[var(--text-muted)] hover:text-[var(--text)]'}
            onClick={() => {
              setShowRulers(!showRulers)
              announce(showRulers ? 'Rulers hidden' : 'Rulers shown')
            }}
            aria-label={showRulers ? 'Hide rulers' : 'Show rulers'}
            aria-pressed={showRulers}
          >
            <Ruler className="w-4 h-4" />
          </Button>

          {/* Export */}
          <Button
            variant="ghost"
            size="sm"
            className="text-[var(--text-muted)] hover:text-[var(--text)]"
            onClick={() => {
              onExport?.('responsive', selectedDevice.name)
              announce(`Exporting responsive preview for ${selectedDevice.name}`)
            }}
            aria-label="Export responsive preview"
          >
            <Download className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Controls */}
      <div className="p-4 border-b border-[var(--border)]">
        <div className="flex items-center gap-4">
          {/* Device Selection */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-[var(--text-muted)]">Device:</span>
            <div className="flex gap-1">
              {DEVICE_PRESETS.slice(0, 8).map(device => (
                <button
                  key={device.name}
                  onClick={() => {
                    setSelectedDevice(device)
                    setIsCustomSize(false)
                    announce(`Selected ${device.name}`)
                  }}
                  className={`
                    p-2 rounded transition-colors
                    ${!isCustomSize && selectedDevice.name === device.name ? 'bg-[var(--gold)] text-[var(--dark)]' : 'text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--mid)]'}
                  `}
                  aria-label={`Select ${device.name}`}
                  aria-pressed={!isCustomSize && selectedDevice.name === device.name}
                >
                  {device.icon}
                </button>
              ))}
            </div>
          </div>

          {/* Custom Size */}
          <div className="flex items-center gap-2">
            <Button
              variant={isCustomSize ? 'default' : 'ghost'}
              size="sm"
              className={isCustomSize ? 'bg-[var(--gold)] text-[var(--dark)]' : 'text-[var(--text-muted)] hover:text-[var(--text)]'}
              onClick={() => {
                setIsCustomSize(!isCustomSize)
                announce(isCustomSize ? 'Using preset device' : 'Using custom size')
              }}
              aria-label={isCustomSize ? 'Using custom size' : 'Using preset device'}
              aria-pressed={isCustomSize}
            >
              <Settings className="w-4 h-4" />
            </Button>
            
            {isCustomSize && (
              <>
                <Input
                  type="number"
                  value={customWidth}
                  onChange={(e) => setCustomWidth(parseInt(e.target.value) || 320)}
                  className="w-20 h-8 text-xs bg-[var(--dark)] border-[var(--border)]"
                  placeholder="Width"
                />
                <span className="text-xs text-[var(--text-muted)]">×</span>
                <Input
                  type="number"
                  value={customHeight}
                  onChange={(e) => setCustomHeight(parseInt(e.target.value) || 200)}
                  className="w-20 h-8 text-xs bg-[var(--dark)] border-[var(--border)]"
                  placeholder="Height"
                />
              </>
            )}
          </div>

          {/* Orientation */}
          <Button
            variant="ghost"
            size="sm"
            className="text-[var(--text-muted)] hover:text-[var(--text)]"
            onClick={() => {
              setOrientation(prev => prev === 'landscape' ? 'portrait' : 'landscape')
              announce(`Switched to ${orientation === 'landscape' ? 'portrait' : 'landscape'} orientation`)
            }}
            aria-label={`Orientation: ${orientation}`}
          >
            <RotateCw className="w-4 h-4" />
          </Button>

          {/* Scale */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-[var(--text-muted)]">Scale:</span>
            <Slider
              value={[scale * 100]}
              onValueChange={([value]) => setScale(value / 100)}
              min={25}
              max={200}
              step={5}
              className="w-24"
            />
            <span className="text-xs text-[var(--text-muted)]">{Math.round(scale * 100)}%</span>
          </div>
        </div>

        {/* Comparison Mode Controls */}
        {viewMode === 'comparison' && (
          <div className="mt-4 flex items-center gap-2">
            <span className="text-xs text-[var(--text-muted)]">Compare:</span>
            <div className="flex gap-1">
              {DEVICE_PRESETS.slice(0, 6).map(device => (
                <button
                  key={device.name}
                  onClick={() => addToComparison(device)}
                  className={`
                    p-1.5 rounded transition-colors
                    ${comparisonDevices.find(d => d.name === device.name) ? 'bg-[var(--gold)] text-[var(--dark)]' : 'text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--mid)]'}
                  `}
                  aria-label={`Add/remove ${device.name} from comparison`}
                  aria-pressed={comparisonDevices.find(d => d.name === device.name) !== undefined}
                >
                  {device.icon}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Preview Area */}
      <div className="flex-1 relative overflow-auto bg-[var(--mid)]">
        {viewMode === 'single' && renderSingleDevice()}
        {viewMode === 'comparison' && renderComparisonView()}
        {viewMode === 'breakpoints' && renderBreakpointsView()}
        {viewMode === 'fluid' && renderFluidView()}
      </div>

      {/* Status Bar */}
      <div className="flex items-center justify-between px-4 py-2 border-t border-[var(--border)] text-xs text-[var(--text-muted)]">
        <div className="flex items-center gap-4">
          <span>{viewMode.charAt(0).toUpperCase() + viewMode.slice(1)} View</span>
          <span>•</span>
          <span>{isCustomSize ? 'Custom' : selectedDevice.name}</span>
          <span>•</span>
          <span>{dimensions.width}×{dimensions.height}</span>
          <span>•</span>
          <span>Scale: {Math.round(scale * 100)}%</span>
        </div>
        <div className="flex items-center gap-4">
          <span>Ready</span>
          <span>•</span>
          <span>Auto-sync enabled</span>
        </div>
      </div>
    </div>
  )
}

