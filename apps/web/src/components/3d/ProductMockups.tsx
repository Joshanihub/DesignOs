// @ts-nocheck
'use client'

import React, { useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, Text, Box } from '@react-three/drei'
import * as THREE from 'three'

// Phone Frame Component (iPhone 15 Pro style)
interface PhoneFrameProps {
  children?: React.ReactNode
  scale?: number
  position?: [number, number, number]
  rotation?: [number, number, number]
  autoRotate?: boolean
}

function PhoneFrame({ 
  children, 
  scale = 1, 
  position = [0, 0, 0], 
  rotation = [0, 0, 0],
  autoRotate = false 
}: PhoneFrameProps) {
  const frameRef = useRef<THREE.Group>(null!)
  const [hovered, setHovered] = useState(false)

  useFrame((state) => {
    if (frameRef.current && autoRotate) {
      frameRef.current.rotation.y += 0.01
    }
    if (frameRef.current && hovered) {
      frameRef.current.scale.setScalar(scale * 1.05)
    } else if (frameRef.current) {
      frameRef.current.scale.setScalar(scale)
    }
  })

  return (
    <group 
      ref={frameRef} 
      position={position} 
      rotation={rotation}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
    >
      {/* Phone Frame */}
      <Box args={[2.5, 5.2, 0.3]} position={[0, 0, 0]}>
        <meshStandardMaterial color="#1a1a1a" metalness={0.8} roughness={0.2} />
      </Box>
      
      {/* Screen */}
      <Box args={[2.3, 4.8, 0.05]} position={[0, 0, 0.16]}>
        <meshStandardMaterial color="#000000" emissive="#000000" emissiveIntensity={0.2} />
      </Box>
      
      {/* Screen Content Area */}
      <Box args={[2.2, 4.6, 0.01]} position={[0, 0, 0.18]}>
        <meshBasicMaterial color="#1a1a1a" />
      </Box>
      
      {/* Camera Notch */}
      <Box args={[0.3, 0.1, 0.05]} position={[0, 2.3, 0.16]}>
        <meshStandardMaterial color="#0a0a0a" />
      </Box>
      
      {/* Side Buttons */}
      <Box args={[0.05, 0.3, 0.05]} position={[-1.25, 0.5, 0]}>
        <meshStandardMaterial color="#2a2a2a" />
      </Box>
      <Box args={[0.05, 0.5, 0.05]} position={[-1.25, -0.5, 0]}>
        <meshStandardMaterial color="#2a2a2a" />
      </Box>
      
      {/* Design Content */}
      {children && (
        <group position={[0, 0, 0.19]}>
          {children}
        </group>
      )}
    </group>
  )
}

// Laptop Screen Component
interface LaptopFrameProps {
  children?: React.ReactNode
  scale?: number
  position?: [number, number, number]
  rotation?: [number, number, number]
  openAngle?: number
}

function LaptopFrame({ 
  children, 
  scale = 1, 
  position = [0, 0, 0], 
  rotation = [0, 0, 0],
  openAngle = 110
}: LaptopFrameProps) {
  const laptopRef = useRef<THREE.Group>(null!)
  const [hovered, setHovered] = useState(false)

  useFrame((state) => {
    if (laptopRef.current && hovered) {
      laptopRef.current.scale.setScalar(scale * 1.05)
    } else if (laptopRef.current) {
      laptopRef.current.scale.setScalar(scale)
    }
  })

  return (
    <group 
      ref={laptopRef} 
      position={position} 
      rotation={rotation}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
    >
      {/* Laptop Base */}
      <Box args={[4, 0.2, 2.5]} position={[0, -1.5, 0]}>
        <meshStandardMaterial color="#2a2a2a" metalness={0.6} roughness={0.4} />
      </Box>
      
      {/* Keyboard Area */}
      <Box args={[3.8, 0.05, 2.3]} position={[0, -1.4, 0.01]}>
        <meshStandardMaterial color="#1a1a1a" />
      </Box>
      
      {/* Screen Frame */}
      <group rotation={[(openAngle * Math.PI) / 180, 0, 0]} position={[0, -1.5, 1.2]}>
        <Box args={[4, 2.8, 0.2]} position={[0, 0, 0]}>
          <meshStandardMaterial color="#1a1a1a" metalness={0.8} roughness={0.2} />
        </Box>
        
        {/* Screen */}
        <Box args={[3.8, 2.6, 0.05]} position={[0, 0, 0.11]}>
          <meshStandardMaterial color="#000000" emissive="#000000" emissiveIntensity={0.2} />
        </Box>
        
        {/* Screen Content */}
        <Box args={[3.7, 2.5, 0.01]} position={[0, 0, 0.13]}>
          <meshBasicMaterial color="#1a1a1a" />
        </Box>
        
        {/* Design Content */}
        {children && (
          <group position={[0, 0, 0.14]}>
            {children}
          </group>
        )}
      </group>
    </group>
  )
}

// Browser Window Component
interface BrowserFrameProps {
  children?: React.ReactNode
  scale?: number
  position?: [number, number, number]
  rotation?: [number, number, number]
  url?: string
}

function BrowserFrame({ 
  children, 
  scale = 1, 
  position = [0, 0, 0], 
  rotation = [0, 0, 0],
  url = "designos.dev"
}: BrowserFrameProps) {
  const browserRef = useRef<THREE.Group>(null!)
  const [hovered, setHovered] = useState(false)

  useFrame((state) => {
    if (browserRef.current && hovered) {
      browserRef.current.scale.setScalar(scale * 1.05)
    } else if (browserRef.current) {
      browserRef.current.scale.setScalar(scale)
    }
  })

  return (
    <group 
      ref={browserRef} 
      position={position} 
      rotation={rotation}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
    >
      {/* Browser Frame */}
      <Box args={[5, 4, 0.2]} position={[0, 0, 0]}>
        <meshStandardMaterial color="#f0f0f0" />
      </Box>
      
      {/* Browser Header */}
      <Box args={[5, 0.4, 0.05]} position={[0, 1.8, 0.11]}>
        <meshStandardMaterial color="#e0e0e0" />
      </Box>
      
      {/* URL Bar */}
      <Box args={[3, 0.2, 0.01]} position={[0, 1.6, 0.12]}>
        <meshStandardMaterial color="#ffffff" />
      </Box>
      
      {/* URL Text */}
      <Text
        position={[0, 1.6, 0.13]}
        fontSize={0.1}
        color="#666666"
        anchorX="center"
        anchorY="middle"
      >
        {url}
      </Text>
      
      {/* Close/Minimize/Maximize Buttons */}
      <Box args={[0.15, 0.15, 0.01]} position={[-2.3, 1.8, 0.12]}>
        <meshStandardMaterial color="#ff5f57" />
      </Box>
      <Box args={[0.15, 0.15, 0.01]} position={[-2.0, 1.8, 0.12]}>
        <meshStandardMaterial color="#ffbd2e" />
      </Box>
      <Box args={[0.15, 0.15, 0.01]} position={[-1.7, 1.8, 0.12]}>
        <meshStandardMaterial color="#28ca42" />
      </Box>
      
      {/* Content Area */}
      <Box args={[4.8, 3.2, 0.05]} position={[0, 0, 0.11]}>
        <meshStandardMaterial color="#ffffff" />
      </Box>
      
      {/* Design Content */}
      {children && (
        <group position={[0, 0, 0.13]}>
          {children}
        </group>
      )}
    </group>
  )
}

// Tablet Frame Component
interface TabletFrameProps {
  children?: React.ReactNode
  scale?: number
  position?: [number, number, number]
  rotation?: [number, number, number]
  orientation?: 'portrait' | 'landscape'
}

function TabletFrame({ 
  children, 
  scale = 1, 
  position = [0, 0, 0], 
  rotation = [0, 0, 0],
  orientation = 'portrait'
}: TabletFrameProps) {
  const tabletRef = useRef<THREE.Group>(null!)
  const [hovered, setHovered] = useState(false)

  const dimensions = orientation === 'portrait' 
    ? { width: 3.5, height: 4.5, depth: 0.2 }
    : { width: 4.5, height: 3.5, depth: 0.2 }

  useFrame((state) => {
    if (tabletRef.current && hovered) {
      tabletRef.current.scale.setScalar(scale * 1.05)
    } else if (tabletRef.current) {
      tabletRef.current.scale.setScalar(scale)
    }
  })

  return (
    <group 
      ref={tabletRef} 
      position={position} 
      rotation={rotation}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
    >
      {/* Tablet Frame */}
      <Box args={[dimensions.width, dimensions.height, dimensions.depth]} position={[0, 0, 0]}>
        <meshStandardMaterial color="#2a2a2a" metalness={0.8} roughness={0.2} />
      </Box>
      
      {/* Screen */}
      <Box args={[dimensions.width - 0.2, dimensions.height - 0.2, 0.05]} position={[0, 0, 0.11]}>
        <meshStandardMaterial color="#000000" emissive="#000000" emissiveIntensity={0.2} />
      </Box>
      
      {/* Screen Content */}
      <Box args={[dimensions.width - 0.3, dimensions.height - 0.3, 0.01]} position={[0, 0, 0.13]}>
        <meshBasicMaterial color="#1a1a1a" />
      </Box>
      
      {/* Home Button */}
      <Box args={[0.2, 0.2, 0.05]} position={[0, -(dimensions.height / 2) + 0.5, 0.11]}>
        <meshStandardMaterial color="#1a1a1a" />
      </Box>
      
      {/* Design Content */}
      {children && (
        <group position={[0, 0, 0.14]}>
          {children}
        </group>
      )}
    </group>
  )
}

// Mockup Scene Component
interface ProductMockupSceneProps {
  devices?: Array<{
    type: 'phone' | 'laptop' | 'browser' | 'tablet'
    position?: [number, number, number]
    rotation?: [number, number, number]
    scale?: number
    content?: React.ReactNode
    props?: any
    orientation?: 'portrait' | 'landscape'
  }>
  enableOrbit?: boolean
  background?: boolean
  className?: string
}

export default function ProductMockupScene({
  devices = [
    { type: 'phone', position: [-3, 0, 0], rotation: [0, 0.3, 0] },
    { type: 'laptop', position: [0, 0, 0], rotation: [0, -0.2, 0] },
    { type: 'tablet', position: [3, 0, 0], rotation: [0, -0.3, 0], orientation: 'landscape' }
  ],
  enableOrbit = true,
  background = false,
  className = ''
}: ProductMockupSceneProps) {
  return (
    <div className={`w-full h-full ${className}`}>
      <Canvas
        camera={{ position: [0, 0, 12], fov: 50 }}
        gl={{ alpha: true, antialias: true }}
        className="w-full h-full"
      >
        <ambientLight intensity={0.4} />
        <directionalLight position={[10, 10, 5]} intensity={0.8} />
        <pointLight position={[-10, -10, -5]} intensity={0.3} />
        
        {background && (
          <color attach="background" args={['#f0f0f0']} />
        )}
        
        {devices.map((device, index) => {
          const deviceProps = {
            scale: device.scale || 1,
            position: device.position || [0, 0, 0],
            rotation: device.rotation || [0, 0, 0],
            children: device.content
          }

          switch (device.type) {
            case 'phone':
              return <PhoneFrame key={index} {...deviceProps} {...device.props} />
            case 'laptop':
              return <LaptopFrame key={index} {...deviceProps} {...device.props} />
            case 'browser':
              return <BrowserFrame key={index} {...deviceProps} {...device.props} />
            case 'tablet':
              return <TabletFrame key={index} {...deviceProps} {...device.props} />
            default:
              return null
          }
        })}
        
        {enableOrbit && <OrbitControls enableZoom={true} enablePan={false} />}
      </Canvas>
    </div>
  )
}

// Preset configurations
export const MockupPresets = {
  responsive: {
    devices: [
      { type: 'phone' as const, position: [-4, 0, 0] as [number, number, number], rotation: [0, 0.3, 0] as [number, number, number] },
      { type: 'tablet' as const, position: [0, 0, 0] as [number, number, number], rotation: [0, 0, 0] as [number, number, number], orientation: 'landscape' as const },
      { type: 'laptop' as const, position: [4, 0, 0] as [number, number, number], rotation: [0, -0.3, 0] as [number, number, number] }
    ]
  },
  mobileFirst: {
    devices: [
      { type: 'phone' as const, position: [0, 0, 0] as [number, number, number], rotation: [0, 0, 0] as [number, number, number], scale: 1.5 }
    ]
  },
  desktopShowcase: {
    devices: [
      { type: 'laptop' as const, position: [0, 0, 0] as [number, number, number], rotation: [0, -0.2, 0] as [number, number, number], scale: 1.2 },
      { type: 'browser' as const, position: [-3, 1, 2] as [number, number, number], rotation: [0, 0.2, 0] as [number, number, number], scale: 0.8 }
    ]
  },
  allDevices: {
    devices: [
      { type: 'phone' as const, position: [-5, 0, 0] as [number, number, number], rotation: [0, 0.3, 0] as [number, number, number] },
      { type: 'tablet' as const, position: [-2, 0, 0] as [number, number, number], rotation: [0, 0.1, 0] as [number, number, number] },
      { type: 'laptop' as const, position: [2, 0, 0] as [number, number, number], rotation: [0, -0.1, 0] as [number, number, number] },
      { type: 'browser' as const, position: [5, 0, 0] as [number, number, number], rotation: [0, -0.3, 0] as [number, number, number] }
    ]
  }
}

// Individual device components for specific use cases
export { PhoneFrame, LaptopFrame, BrowserFrame, TabletFrame }
// @ts-nocheck

