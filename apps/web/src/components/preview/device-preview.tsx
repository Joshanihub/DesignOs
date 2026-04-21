"use client"

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { 
  Monitor, 
  Smartphone, 
  Tablet, 
  Maximize2,
  RotateCw,
  Grid3x3
} from 'lucide-react'

interface DevicePreviewProps {
  htmlContent: string
  className?: string
}

const devices = [
  {
    id: 'desktop',
    name: 'Desktop',
    width: 1920,
    height: 1080,
    icon: Monitor,
    scale: 0.25
  },
  {
    id: 'laptop',
    name: 'Laptop',
    width: 1366,
    height: 768,
    icon: Monitor,
    scale: 0.35
  },
  {
    id: 'tablet',
    name: 'Tablet',
    width: 768,
    height: 1024,
    icon: Tablet,
    scale: 0.5
  },
  {
    id: 'mobile',
    name: 'Mobile',
    width: 375,
    height: 812,
    icon: Smartphone,
    scale: 0.8
  }
]

const orientations = [
  { id: 'portrait', name: 'Portrait' },
  { id: 'landscape', name: 'Landscape' }
]

export function DevicePreview({ htmlContent, className = "" }: DevicePreviewProps) {
  const [selectedDevice, setSelectedDevice] = useState('desktop')
  const [orientation, setOrientation] = useState('landscape')
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [isGridView, setIsGridView] = useState(false)

  const currentDevice = devices.find(d => d.id === selectedDevice) || devices[0]
  
  const getDeviceDimensions = (device = currentDevice) => {
    if (orientation === 'portrait') {
      return {
        width: device.height,
        height: device.width,
        scale: device.scale * 0.8
      }
    }
    return {
      width: device.width,
      height: device.height,
      scale: device.scale
    }
  }

  const dimensions = getDeviceDimensions()

  const renderDeviceFrame = (device = currentDevice) => {
    const previewDimensions = getDeviceDimensions(device)
    const previewFrame = {
      width: previewDimensions.width + 40,
      height: previewDimensions.height + 80,
      scale: isGridView ? Math.min(previewDimensions.scale * 0.7, 0.35) : previewDimensions.scale,
    }

    return (
      <div className="flex flex-col items-center gap-3">
        <div
          className="relative bg-[var(--dark2)] rounded-lg shadow-2xl overflow-hidden"
          style={{
            width: `${previewFrame.width * previewFrame.scale}px`,
            height: `${previewFrame.height * previewFrame.scale}px`,
            border: '8px solid #2d2d2d',
            borderRadius: '12px'
          }}
        >
          {device.id === 'mobile' && (
            <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-32 h-6 bg-black rounded-b-2xl"></div>
          )}

          <div
            className="bg-[var(--dark2)] overflow-hidden"
            style={{
              width: `${previewDimensions.width * previewDimensions.scale}px`,
              height: `${previewDimensions.height * previewDimensions.scale}px`,
              transform: 'scale(1)',
              transformOrigin: 'top left'
            }}
          >
            <iframe
              srcDoc={htmlContent}
              className="w-full h-full border-0"
              title={`${device.name} Preview`}
              sandbox="allow-scripts allow-same-origin allow-popups allow-forms"
            />
          </div>

          <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 flex space-x-2">
            <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
            <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
          </div>
        </div>

        {isGridView && (
          <div className="bg-black/80 text-white px-3 py-1 rounded-full text-xs font-medium">
            {device.name} • {previewDimensions.width}×{previewDimensions.height}
          </div>
        )}
      </div>
    )
  }

  return (
    <Card className={`${className} ${isFullscreen ? 'fixed inset-0 z-50 rounded-none' : ''}`}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
        <div className="flex items-center space-x-4">
          <div>
            <Select value={selectedDevice} onValueChange={setSelectedDevice}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {devices.map((device) => (
                  <SelectItem key={device.id} value={device.id}>
                    <div className="flex items-center">
                      <device.icon className="w-4 h-4 mr-2" />
                      {device.name}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          <div>
            <Select value={orientation} onValueChange={setOrientation}>
              <SelectTrigger className="w-28">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {orientations.map((orient) => (
                  <SelectItem key={orient.id} value={orient.id}>
                    {orient.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setOrientation(orientation === 'portrait' ? 'landscape' : 'portrait')}
          >
            <RotateCw className="w-4 h-4" />
          </Button>
          
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsFullscreen(!isFullscreen)}
          >
            <Maximize2 className="w-4 h-4" />
          </Button>
          
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsGridView(!isGridView)}
          >
            <Grid3x3 className="w-4 h-4" />
          </Button>
        </div>
      </CardHeader>

      <CardContent className="p-0">
        <div className="relative bg-[var(--dark2)] rounded-lg overflow-hidden" style={{ height: isFullscreen ? '100vh' : '600px' }}>
          {/* Device Frame */}
          <div 
            className="absolute inset-0 flex items-center justify-center"
            style={{
              background: 'linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%)',
            }}
          >
            {isGridView ? (
              <div className="grid w-full max-w-6xl grid-cols-1 gap-8 px-6 py-8 md:grid-cols-2">
                {devices.map((device) => (
                  <div key={device.id} className="flex justify-center">
                    {renderDeviceFrame(device)}
                  </div>
                ))}
              </div>
            ) : (
              renderDeviceFrame()
            )}
          </div>

          {!isGridView && (
            <div className="absolute top-4 left-4 bg-black/80 text-white px-3 py-1 rounded-full text-xs font-medium">
              {currentDevice.name} • {dimensions.width}×{dimensions.height}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

