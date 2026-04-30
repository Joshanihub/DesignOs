"use client"

import React, { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { useScreenReader } from '@/hooks/use-accessibility'
import {
  Monitor,
  Tablet,
  Smartphone,
  ZoomIn,
  ZoomOut,
  Maximize2,
  RotateCw,
  Play,
  Pause,
  Settings,
  Eye,
  EyeOff,
  Grid3x3,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Download,
  Share2,
  Copy,
  Check,
  X,
  Smartphone as SmartphoneIcon,
  Tablet as TabletIcon,
  Monitor as MonitorIcon
} from "lucide-react"

interface LivePreviewProps {
  htmlContent: string
  cssContent?: string
  jsContent?: string
  projectData?: any
  onExport?: (format: string) => void
}

interface DevicePreset {
  name: string
  width: number
  height: number
  icon: React.ReactNode
  category: 'desktop' | 'tablet' | 'mobile'
  scale?: number
}

interface DeviceFrame {
  name: string
  width: number
  height: number
  deviceWidth: number
  deviceHeight: number
  scale: number
  borderRadius: string
  borderColor: string
  deviceColor: string
  screenColor: string
  notch?: boolean
  homeIndicator?: boolean
}

const DEVICE_PRESETS: DevicePreset[] = [
  {
    name: 'Desktop',
    width: 1280,
    height: 720,
    icon: <MonitorIcon className="w-4 h-4" />,
    category: 'desktop',
    scale: 0.8
  },
  {
    name: 'Laptop',
    width: 1366,
    height: 768,
    icon: <MonitorIcon className="w-4 h-4" />,
    category: 'desktop',
    scale: 0.8
  },
  {
    name: 'Tablet',
    width: 768,
    height: 1024,
    icon: <TabletIcon className="w-4 h-4" />,
    category: 'tablet',
    scale: 0.7
  },
  {
    name: 'iPad Pro',
    width: 1024,
    height: 1366,
    icon: <TabletIcon className="w-4 h-4" />,
    category: 'tablet',
    scale: 0.7
  },
  {
    name: 'iPhone 14',
    width: 390,
    height: 844,
    icon: <SmartphoneIcon className="w-4 h-4" />,
    category: 'mobile',
    scale: 1
  },
  {
    name: 'iPhone 14 Pro',
    width: 430,
    height: 932,
    icon: <SmartphoneIcon className="w-4 h-4" />,
    category: 'mobile',
    scale: 1
  },
  {
    name: 'Android',
    width: 360,
    height: 640,
    icon: <SmartphoneIcon className="w-4 h-4" />,
    category: 'mobile',
    scale: 1
  },
  {
    name: 'Galaxy S21',
    width: 360,
    height: 740,
    icon: <SmartphoneIcon className="w-4 h-4" />,
    category: 'mobile',
    scale: 1
  }
]

const DEVICE_FRAMES: Record<string, DeviceFrame> = {
  'Desktop': {
    name: 'Desktop',
    width: 1280,
    height: 720,
    deviceWidth: 1280,
    deviceHeight: 720,
    scale: 0.8,
    borderRadius: '8px',
    borderColor: '#374151',
    deviceColor: '#1f2937',
    screenColor: '#000000',
  },
  'Laptop': {
    name: 'Laptop',
    width: 1366,
    height: 768,
    deviceWidth: 1366,
    deviceHeight: 768,
    scale: 0.8,
    borderRadius: '8px',
    borderColor: '#374151',
    deviceColor: '#1f2937',
    screenColor: '#000000',
    notch: false
  },
  'Tablet': {
    name: 'Tablet',
    width: 768,
    height: 1024,
    deviceWidth: 768,
    deviceHeight: 1024,
    scale: 0.7,
    borderRadius: '12px',
    borderColor: '#6b7280',
    deviceColor: '#374151',
    screenColor: '#000000',
  },
  'iPad Pro': {
    name: 'iPad Pro',
    width: 1024,
    height: 1366,
    deviceWidth: 1024,
    deviceHeight: 1366,
    scale: 0.7,
    borderRadius: '16px',
    borderColor: '#6b7280',
    deviceColor: '#374151',
    screenColor: '#000000',
  },
  'iPhone 14': {
    name: 'iPhone 14',
    width: 390,
    height: 844,
    deviceWidth: 390,
    deviceHeight: 844,
    scale: 1,
    borderRadius: '40px',
    borderColor: '#6b7280',
    deviceColor: '#1c1c1e',
    screenColor: '#000000',
    notch: true,
    homeIndicator: true
  },
  'iPhone 14 Pro': {
    name: 'iPhone 14 Pro',
    width: 430,
    height: 932,
    deviceWidth: 430,
    deviceHeight: 932,
    scale: 1,
    borderRadius: '40px',
    borderColor: '#6b7280',
    deviceColor: '#1c1c1e',
    screenColor: '#000000',
    notch: true,
    homeIndicator: true
  },
  'Android': {
    name: 'Android',
    width: 360,
    height: 640,
    deviceWidth: 360,
    deviceHeight: 640,
    scale: 1,
    borderRadius: '24px',
    borderColor: '#6b7280',
    deviceColor: '#1f2937',
    screenColor: '#000000',
  },
  'Galaxy S21': {
    name: 'Galaxy S21',
    width: 360,
    height: 740,
    deviceWidth: 360,
    deviceHeight: 740,
    scale: 1,
    borderRadius: '20px',
    borderColor: '#6b7280',
    deviceColor: '#1f2937',
    screenColor: '#000000',
  }
}

export function LivePreview({ htmlContent, cssContent, jsContent, projectData, onExport }: LivePreviewProps) {
  const { announce } = useScreenReader()
  const iframeRef = useRef<HTMLIFrameElement>(null)
  const [selectedDevice, setSelectedDevice] = useState(DEVICE_PRESETS[0])
  const [orientation, setOrientation] = useState<'portrait' | 'landscape'>('landscape')
  const [zoom, setZoom] = useState(100)
  const [isPlaying, setIsPlaying] = useState(false)
  const [showGrid, setShowGrid] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [isInspectMode, setIsInspectMode] = useState(false)
  
  const currentFrame = DEVICE_FRAMES[selectedDevice.name]
  const Icon = selectedDevice.icon

  // Handle device orientation
  const handleOrientationToggle = () => {
    setOrientation(prev => prev === 'landscape' ? 'portrait' : 'landscape')
    announce(`Switched to ${orientation === 'landscape' ? 'landscape' : 'portrait'} orientation`)
  }

  // Handle zoom controls
  const handleZoomIn = () => {
    const newZoom = Math.min(zoom + 25, 200)
    setZoom(newZoom)
    announce(`Zoom ${newZoom}%`)
  }

  const handleZoomOut = () => {
    const newZoom = Math.max(zoom - 25, 25)
    setZoom(newZoom)
    announce(`Zoom ${newZoom}%`)
  }

  const handleZoomReset = () => {
    setZoom(100)
    announce('Zoom reset to 100%')
  }

  // Handle fullscreen
  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen()
    } else {
      document.exitFullscreen()
    }
  }

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement)
    }
    
    document.addEventListener('fullscreenchange', handleFullscreenChange)
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange)
    }
  }, [])

  // Handle iframe content updates
  const updateIframeContent = () => {
    if (iframeRef.current && htmlContent) {
      const iframeDoc = iframeRef.current.contentDocument || iframeRef.current.contentWindow?.document
      if (iframeDoc) {
        iframeDoc.open()
        iframeDoc.write(`
          <!DOCTYPE html>
          <html>
            <head>
              <meta charset="utf-8">
              <meta name="viewport" content="width=device-width, initial-scale=1.0">
              <title>${projectData?.name || 'Preview'}</title>
              <style>
                ${cssContent || ''}
                body {
                  margin: 0;
                  padding: 0;
                  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif;
                  background: white;
                  color: #333;
                }
              </style>
            </head>
            <body>
              ${htmlContent}
              ${jsContent ? `<script>${jsContent}</script>` : ''}
            </body>
          </html>
        `)
        iframeDoc.close()
      }
    }
  }

  useEffect(() => {
    updateIframeContent()
  }, [htmlContent, cssContent, jsContent])

  // Handle auto-play
  useEffect(() => {
    if (isPlaying && iframeRef.current) {
      const iframeDoc = iframeRef.current.contentDocument || iframeRef.current.contentWindow?.document
      if (iframeDoc) {
        const videos = iframeDoc.querySelectorAll('video')
        videos.forEach(video => {
          video.play().catch(() => {
            announce('Video failed to play')
          })
        })
      }
    }
  }, [isPlaying])

  // Render device frame
  const renderDeviceFrame = () => {
    const isPortrait = orientation === 'portrait'
    const frame = currentFrame
    const Icon = selectedDevice.icon

    return (
      <div className="relative inline-block" style={{ transform: `scale(${zoom / 100})` }}>
        {/* Device Frame */}
        <div
          className={`
            relative bg-[var(--dark)] rounded-lg shadow-2xl border-[2px] transition-all duration-200
            ${frame.borderColor}
          `}
          style={{
            width: `${isPortrait ? frame.height : frame.width}px`,
            height: `${isPortrait ? frame.width : frame.height}px`,
            borderRadius: frame.borderRadius,
          }}
        >
          {/* Screen */}
          <div
            className={`
              absolute bg-[var(--dark)] rounded-t-lg transition-all duration-200
              ${isPortrait ? 'top-8' : 'top-4'}
              ${isPortrait ? 'left-8' : 'left-4'}
              ${isPortrait ? 'right-8' : 'right-4'}
              ${isPortrait ? 'bottom-8' : 'bottom-4'}
              ${frame.screenColor}
            `}
            style={{
              width: `${isPortrait ? frame.deviceWidth : frame.deviceHeight}px`,
              height: `${isPortrait ? frame.deviceHeight : frame.deviceWidth}px`,
            }}
          >
            {/* Notch for iPhone */}
            {frame.notch && (
              <div
                className="absolute top-0 left-1/2 transform -translate-x-1/2 bg-[var(--dark)]"
                style={{
                  width: '120px',
                  height: '24px',
                  borderRadius: '0 0 12px 12px',
                }}
              />
            )}
            
            {/* Home Indicator */}
            {frame.homeIndicator && (
              <div
                className="absolute bottom-2 left-1/2 transform -translate-x-1/2 bg-[var(--gold)] rounded-full"
                style={{
                  width: '8px',
                  height: '8px',
                }}
              />
            )}
            
            {/* Iframe Content */}
            <iframe
              ref={iframeRef}
              className="w-full h-full border-0"
              style={{
                background: 'white',
                borderRadius: isPortrait ? '0 0 0 0' : '6px 6px 0 0',
              }}
              sandbox="allow-scripts allow-same-origin allow-popups allow-forms"
              title={`${projectData?.name || 'Preview'}`}
            />
          </div>

          {/* Device Details */}
          <div className="absolute bottom-0 left-0 w-full flex items-center justify-center p-2 bg-[var(--dark)]">
            <div className="text-xs text-[var(--text-muted)]">
              {selectedDevice.name} • {frame.width}×{frame.height}
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-[var(--dark)] border border-[var(--border)] rounded-lg p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-4">
          <h3 className="text-lg font-semibold text-[var(--text)]">Live Preview</h3>
          <div className="text-sm text-[var(--text-muted)]">
            {selectedDevice.name} • {orientation}
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          {/* Device Selector */}
          <div className="flex gap-1 bg-[var(--dark)] border border-[var(--border)] rounded-lg p-1">
            {DEVICE_PRESETS.map((device) => (
              <button
                key={device.name}
                onClick={() => {
                  setSelectedDevice(device)
                  announce(`Switched to ${device.name}`)
                }}
                className={`
                  p-2 rounded transition-colors
                  ${selectedDevice.name === device.name ? 'bg-[var(--gold)] text-[var(--dark)]' : 'text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--mid)]'}
                `}
                aria-label={`Select ${device.name} device`}
                aria-pressed={selectedDevice.name === device.name}
              >
                {device.icon}
              </button>
            ))}
          </div>

          {/* Orientation Toggle */}
          <Button
            variant="ghost"
            size="sm"
            className="text-[var(--text-muted)] hover:text-[var(--text)]"
            onClick={handleOrientationToggle}
            aria-label={`Toggle orientation (currently ${orientation})`}
            aria-pressed={orientation === 'portrait'}
          >
            <RotateCw className="w-4 h-4" />
          </Button>

          {/* Zoom Controls */}
          <div className="flex items-center gap-1 bg-[var(--dark)] border border-[var(--border)] rounded-lg px-2">
            <Button
              variant="ghost"
              size="sm"
              className="text-[var(--text-muted)] hover:text-[var(--text)]"
              onClick={handleZoomOut}
              disabled={zoom <= 25}
              aria-label="Zoom out"
            >
              <ZoomOut className="w-4 h-4" />
            </Button>
            <span className="text-sm text-[var(--text)] min-w-[50px] text-center">
              {zoom}%
            </span>
            <Button
              variant="ghost"
              size="sm"
              className="text-[var(--text-muted)] hover:text-[var(--text)]"
              onClick={handleZoomIn}
              disabled={zoom >= 200}
              aria-label="Zoom in"
            >
              <ZoomIn className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="text-[var(--text-muted)] hover:text-[var(--text)]"
              onClick={handleZoomReset}
              aria-label="Reset zoom to 100%"
            >
              <Maximize2 className="w-4 h-4" />
            </Button>
          </div>

          {/* Additional Controls */}
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              className={`${showGrid ? 'text-[var(--gold)]' : 'text-[var(--text-muted]'} hover:text-[var(--text)]`}
              onClick={() => {
                setShowGrid(!showGrid)
                announce(showGrid ? 'Grid hidden' : 'Grid shown')
              }}
              aria-label={showGrid ? 'Hide grid overlay' : 'Show grid overlay'}
              aria-pressed={showGrid}
            >
              <Grid3x3 className="w-4 h-4" />
            </Button>
            
            <Button
              variant="ghost"
              size="sm"
              className={`${isPlaying ? 'text-[var(--gold)]' : 'text-[var(--text-muted]'} hover:text-[var(--text)]`}
              onClick={() => {
                setIsPlaying(!isPlaying)
                announce(isPlaying ? 'Animation paused' : 'Animation playing')
              }}
              aria-label={isPlaying ? 'Pause animation' : 'Play animation'}
              aria-pressed={isPlaying}
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            </Button>
            
            <Button
              variant="ghost"
              size="sm"
              className={`${isFullscreen ? 'text-[var(--gold)]' : 'text-[var(--text-muted]'} hover:text-[var(--text)]`}
              onClick={toggleFullscreen}
              aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
              aria-pressed={isFullscreen}
            >
              <Maximize2 className="w-4 h-4" />
            </Button>
            
            <Button
              variant="ghost"
              size="sm"
              className="text-[var(--text-muted)] hover:text-[var(--text)]"
              onClick={() => {
                updateIframeContent()
                announce('Refreshed preview')
              }}
              aria-label="Refresh preview"
            >
              <RefreshCw className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Device Frame Preview */}
        <div className="flex justify-center items-center bg-[var(--mid)] rounded-lg p-8 min-h-[400px]">
          {renderDeviceFrame()}
        </div>

        {/* Export Options */}
        <div className="flex items-center justify-center gap-4 mt-6 pt-4 border-t border-[var(--border)]">
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              className="border-[var(--border)] text-[var(--text)] hover:bg-[var(--mid)]"
              onClick={() => {
                onExport?.('html')
                announce('Exporting as HTML')
              }}
              aria-label="Export as HTML"
            >
              <Download className="w-4 h-4 mr-1" />
              HTML
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="border-[var(--border)] text-[var(--text)] hover:bg-[var(--mid)]"
              onClick={() => {
                onExport?.('react')
                announce('Export as React')
              }}
              aria-label="Export as React"
            >
              <Download className="w-4 h-4 mr-1" />
              React
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="border-[var(--border)] text-[var(--text)] hover:bg-[var(--mid)]"
              onClick={() => {
                onExport?.('vue')
                announce('Export as Vue')
              }}
              aria-label="Export as Vue"
            >
              <Download className="w-4 h-4 mr-1" />
              Vue
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="border-[var(--border)] text-[var(--text)] hover:bg-[var(--mid)]"
              onClick={() => {
                onExport?.('css')
                announce('Export CSS')
              }}
              aria-label="Export CSS"
            >
              <Download className="w-4 h-4 mr-1" />
              CSS
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="border-[var(--border)] text-[var(--text)] hover:bg-[var(--mid)]"
              onClick={() => {
                onExport?.('png')
                announce('Export as PNG')
              }}
              aria-label="Export as PNG"
            >
              <Download className="w-4 h-4 mr-1" />
              PNG
            </Button>
          </div>
          
          <div className="flex items-center gap-2 ml-4">
            <Button
              variant="ghost"
              size="sm"
              className="text-[var(--text-muted)] hover:text-[var(--text)]"
              onClick={() => {
                navigator.clipboard.writeText(htmlContent)
                announce('Copied HTML to clipboard')
              }}
              aria-label="Copy HTML to clipboard"
            >
              <Copy className="w-4 h-4 mr-1" />
              Copy
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="text-[var(--text-muted)] hover:text-[var(--text)]"
              onClick={() => {
                navigator.clipboard.writeText(`${htmlContent}\n${cssContent || ''}\n${jsContent || ''}`)
                announce('Copied full code to clipboard')
              }}
              aria-label="Copy full code to clipboard"
            >
              <Copy className="w-4 h-4 mr-1" />
              Copy All
            </Button>
          </div>
        </div>

        {/* Status Bar */}
        <div className="flex items-center justify-between text-xs text-[var(--text-muted)] pt-4 border-t border-[var(--border)]">
          <div className="flex items-center gap-4">
            <span>{selectedDevice.name} • {orientation}</span>
            <span>•</span>
            <span>{currentFrame.width}×{currentFrame.height}</span>
            <span>•</span>
            <span>Zoom: {zoom}%</span>
          </div>
          <div className="flex items-center gap-4">
            <span>Ready</span>
            <span>•</span>
            <span>Auto-refresh enabled</span>
          </div>
        </div>
      </div>
    </div>
  )
}

