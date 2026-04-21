// @ts-nocheck
"use client"

import { useRef, useState, useEffect, Suspense } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, PerspectiveCamera, Environment, Float, Text, Box, Sphere, Torus, Cone } from '@react-three/drei'
import * as THREE from 'three'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { 
  Box as Cube,
  Circle as SphereIcon, 
  Pyramid,
  Cylinder,
  Move3d,
  RotateCw,
  Palette
} from 'lucide-react'

const components3D = [
  {
    id: 'floating-cube',
    name: 'Floating Cube',
    description: 'Animated floating cube',
    component: () => (
      <Float speed={2} rotationIntensity={1} attachArray={undefined} attachObject={undefined}>
        <mesh>
          <boxGeometry args={[2, 2, 2]} />
          <meshStandardMaterial 
            color="#8b5cf6" 
            emissive="#4c1d95"
            emissiveIntensity={0.5}
            roughness={0.3}
            metalness={0.8}
          />
        </mesh>
      </Float>
    )
  },
  {
    id: 'rotating-sphere',
    name: 'Rotating Sphere',
    description: 'Metallic sphere with rotation',
    component: () => {
      const meshRef = useRef<THREE.Mesh>(null)
      
      useFrame((state, delta) => {
        if (meshRef.current) {
          meshRef.current.rotation.y += delta * 0.5
          meshRef.current.rotation.x = Math.sin(state.clock.elapsedTime) * 0.3
        }
      })
      
      return (
        <mesh ref={meshRef}>
          <sphereGeometry args={[1.5, 32, 32]} />
          <meshStandardMaterial 
            color="#f59e0b" 
            emissive="#dc2626"
            emissiveIntensity={0.3}
            roughness={0.1}
            metalness={0.9}
          />
        </mesh>
      )
    }
  },
  {
    id: 'pyramid-stack',
    name: 'Pyramid Stack',
    description: 'Stacked pyramids',
    component: () => (
      <group>
        {[0, 1, 2].map((index) => (
          <mesh key={index} position={[0, index * 1.2, 0]}>
            <coneGeometry args={[1.5 - index * 0.3, 1.5 - index * 0.3, 4]} />
            <meshStandardMaterial 
              color={index === 0 ? "#10b981" : index === 1 ? "#f59e0b" : "#8b5cf6"}
              roughness={0.3}
              metalness={0.7}
            />
          </mesh>
        ))}
      </group>
    )
  },
  {
    id: 'torus-ring',
    name: 'Torus Ring',
    description: 'Rotating torus with wireframe',
    component: () => {
      const groupRef = useRef<THREE.Group>(null)
      
      useFrame((state, delta) => {
        if (groupRef.current) {
          groupRef.current.rotation.x += delta * 0.2
          groupRef.current.rotation.y += delta * 0.3
        }
      })
      
      return (
        <group ref={groupRef}>
          <torusGeometry args={[1, 0.4, 16, 100]} />
          <meshStandardMaterial 
            color="#a855f7" 
            wireframe={true}
            emissive="#7c3aed"
            emissiveIntensity={0.2}
          />
        </group>
      )
    }
  },
  {
    id: 'text-3d',
    name: '3D Text',
    description: 'Floating 3D text',
    component: () => (
      <Float speed={1} rotationIntensity={0.5} attachArray={undefined} attachObject={undefined}>
        <Text
          fontSize={1}
          color="#ffffff"
          anchorX="center"
          anchorY="middle"
          attachArray={undefined}
          attachObject={undefined}
        >
            <meshStandardMaterial 
              color="#ffffff"
              emissive="#8b5cf6"
              emissiveIntensity={0.4}
            />
        </Text>
      </Float>
    )
  }
]

interface ThreeDComponentLibraryProps {
  onComponentSelect?: (component: any) => void
}

export function ThreeDComponentLibrary({ onComponentSelect }: ThreeDComponentLibraryProps) {
  const [selectedComponent, setSelectedComponent] = useState('floating-cube')
  const [autoRotate, setAutoRotate] = useState(true)
  const [backgroundColor, setBackgroundColor] = useState('#1a1a1a')

  const currentComponent = components3D.find(c => c.id === selectedComponent)

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-full">
      {/* 3D Preview */}
      <Card className="h-full">
        <CardHeader>
          <CardTitle className="flex items-center">
            <Cube className="w-5 h-5 mr-2 text-purple-600" />
            3D Component Preview
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0 h-96">
          <Canvas camera={{ position: [0, 0, 5] }}>
            <PerspectiveCamera makeDefault position={[0, 0, 5]} attachArray={undefined} attachObject={undefined} />
            <OrbitControls 
              enablePan={true}
              enableZoom={true}
              enableRotate={true}
              autoRotate={autoRotate}
              autoRotateSpeed={2}
            />
            
            <Environment preset="city" background={false} />
            
            <ambientLight intensity={0.5} />
            <directionalLight position={[10, 10, 5]} intensity={1} />
            <pointLight position={[-10, -10, -5]} intensity={0.5} color="#8b5cf6" />
            
            <Suspense fallback={null}>
              {currentComponent?.component()}
            </Suspense>
          </Canvas>
        </CardContent>
      </Card>

      {/* Controls and Library */}
      <Card className="h-full">
        <CardHeader>
          <CardTitle>Component Library</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Component Selection */}
          <div>
            <label className="text-sm font-medium mb-2 block">Select Component</label>
            <Select value={selectedComponent} onValueChange={(value) => {
              setSelectedComponent(value)
              onComponentSelect?.(components3D.find(c => c.id === value))
            }}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {components3D.map((component) => (
                  <SelectItem key={component.id} value={component.id}>
                    <div className="flex items-center">
                      <Cube className="w-4 h-4 mr-2" />
                      {component.name}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Component Description */}
          {currentComponent && (
            <div className="p-3 bg-[var(--dark)] rounded-lg">
              <h4 className="font-medium mb-2">{currentComponent.name}</h4>
              <p className="text-sm text-[var(--text)]">{currentComponent.description}</p>
            </div>
          )}

          {/* Controls */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium">Auto Rotate</label>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setAutoRotate(!autoRotate)}
              >
                <RotateCw className="w-4 h-4 mr-2" />
                {autoRotate ? 'On' : 'Off'}
              </Button>
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">Background Color</label>
              <div className="flex gap-2">
                {['#1a1a1a', '#2d1b69', '#1e293b', '#0f172a'].map((color) => (
                  <Button
                    key={color}
                    variant={backgroundColor === color ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setBackgroundColor(color)}
                    className="w-8 h-8 p-0"
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Component List */}
          <div>
            <h4 className="font-medium mb-3 flex items-center">
              <Palette className="w-4 h-4 mr-2" />
              All Components
            </h4>
            <div className="grid grid-cols-1 gap-2">
              {components3D.map((component) => (
                <Button
                  key={component.id}
                  variant={selectedComponent === component.id ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => {
                    setSelectedComponent(component.id)
                    onComponentSelect?.(component)
                  }}
                  className="justify-start h-auto p-3"
                >
                  <div className="flex items-center">
                    <Cube className="w-4 h-4 mr-2" />
                    <div className="text-left">
                      <div className="font-medium">{component.name}</div>
                      <div className="text-xs opacity-70">{component.description}</div>
                    </div>
                  </div>
                </Button>
              ))}
            </div>
          </div>

          {/* Export Options */}
          <div className="pt-4 border-t">
            <h4 className="font-medium mb-3">Export Component</h4>
            <div className="grid grid-cols-2 gap-2">
              <Button variant="outline" size="sm">
                Export as GLB
              </Button>
              <Button variant="outline" size="sm">
                Export as JSX
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default function ThreeDComponents() {
  return <div>ThreeD Components Library</div>
}

// @ts-nocheck

