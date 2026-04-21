// @ts-nocheck
'use client'

import React, { useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { 
  OrbitControls, 
  Environment, 
  Float, 
  MeshDistortMaterial,
  MeshWobbleMaterial,
  GradientTexture,
  useTexture
} from '@react-three/drei'
import * as THREE from 'three'

// Floating Geometric Primitives Component
interface FloatingPrimitiveProps {
  geometry: 'box' | 'torusKnot' | 'icosahedron' | 'sphere' | 'torus' | 'octahedron'
  position?: [number, number, number]
  scale?: number
  color?: string
  material?: 'standard' | 'distort' | 'wobble' | 'gradient' | 'metallic' | 'glass'
  floatSpeed?: number
  rotationSpeed?: number
  wireframe?: boolean
  emissive?: boolean
}

function FloatingPrimitive({
  geometry,
  position = [0, 0, 0],
  scale = 1,
  color = '#FFD700',
  material = 'standard',
  floatSpeed = 1,
  rotationSpeed = 1,
  wireframe = false,
  emissive = false
}: FloatingPrimitiveProps) {
  const meshRef = useRef<THREE.Mesh>(null!)
  const [hovered, setHovered] = useState(false)

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.x += 0.01 * rotationSpeed
      meshRef.current.rotation.y += 0.01 * rotationSpeed
      meshRef.current.position.y = position[1] + Math.sin(state.clock.getElapsedTime() * floatSpeed) * 0.2
      
      if (hovered) {
        meshRef.current.scale.setScalar(scale * 1.1)
      } else {
        meshRef.current.scale.setScalar(scale)
      }
    }
  })

  const getGeometry = () => {
    switch (geometry) {
      case 'box':
        return <boxGeometry args={[1, 1, 1]} />
      case 'torusKnot':
        return <torusKnotGeometry args={[0.5, 0.2, 100, 16]} />
      case 'icosahedron':
        return <icosahedronGeometry args={[0.7, 0]} />
      case 'sphere':
        return <sphereGeometry args={[0.5, 32, 32]} />
      case 'torus':
        return <torusGeometry args={[0.5, 0.2, 16, 100]} />
      case 'octahedron':
        return <octahedronGeometry args={[0.6, 0]} />
      default:
        return <boxGeometry args={[1, 1, 1]} />
    }
  }

  const getMaterial = () => {
    const baseProps = {
      color,
      wireframe,
      emissive: emissive ? color : undefined,
      emissiveIntensity: emissive ? 0.5 : 0
    }

    switch (material) {
      case 'distort':
        return (
          <MeshDistortMaterial
            {...baseProps}
            speed={2}
            distort={0.3}
            radius={1}
          />
        )
      case 'wobble':
        return (
          <MeshWobbleMaterial
            {...baseProps}
            speed={1}
            factor={0.6}
          />
        )
      case 'gradient':
        return (
          <meshStandardMaterial {...baseProps}>
            <GradientTexture
              stops={[0, 0.5, 1]}
              colors={['#FFD700', '#FFA500', '#FF6347']}
              attach="map"
            />
          </meshStandardMaterial>
        )
      case 'metallic':
        return (
          <meshStandardMaterial
            {...baseProps}
            metalness={1}
            roughness={0.2}
          />
        )
      case 'glass':
        return (
          <meshPhysicalMaterial
            {...baseProps}
            metalness={0}
            roughness={0}
            transmission={1}
            thickness={0.5}
            envMapIntensity={1}
          />
        )
      default:
        return <meshStandardMaterial {...baseProps} />
    }
  }

  return (
    <mesh
      ref={meshRef}
      position={position}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
    >
      {getGeometry()}
      {getMaterial()}
    </mesh>
  )
}

// Environment Map Component
interface EnvironmentMapProps {
  preset?: 'sunset' | 'night' | 'studio' | 'city' | 'forest' | 'dawn'
  background?: boolean
  environmentIntensity?: number
}

function EnvironmentMap({
  preset = 'studio',
  background = false,
  environmentIntensity = 1
}: EnvironmentMapProps) {
  return (
    <Environment
      preset={preset}
      background={background}
      environmentIntensity={environmentIntensity}
    />
  )
}

// Main 3D Scene Component
interface GeometricSceneProps {
  primitives?: FloatingPrimitiveProps[]
  environment?: EnvironmentMapProps
  enableOrbit?: boolean
  enableFloat?: boolean
  className?: string
}

export default function GeometricScene({
  primitives = [
    { geometry: 'torusKnot', position: [-2, 0, 0], color: '#FFD700', material: 'metallic' },
    { geometry: 'icosahedron', position: [0, 0, 0], color: '#FFA500', material: 'distort' },
    { geometry: 'box', position: [2, 0, 0], color: '#FF6347', material: 'wobble' },
    { geometry: 'sphere', position: [0, 2, -2], color: '#FFD700', material: 'glass' },
    { geometry: 'torus', position: [-2, -2, 1], color: '#FFA500', material: 'gradient' },
    { geometry: 'octahedron', position: [2, -2, -1], color: '#FF6347', material: 'metallic' }
  ],
  environment = { preset: 'studio', background: true },
  enableOrbit = true,
  enableFloat = true,
  className = ''
}: GeometricSceneProps) {
  return (
    <div className={`w-full h-full ${className}`}>
      <Canvas
        camera={{ position: [0, 0, 8], fov: 60 }}
        gl={{ alpha: true, antialias: true }}
        className="w-full h-full"
      >
        <ambientLight intensity={0.5} />
        <directionalLight position={[10, 10, 5]} intensity={1} />
        <pointLight position={[-10, -10, -5]} intensity={0.5} />
        
        <EnvironmentMap {...environment} />
        
        {enableFloat ? (
          <Float speed={2} rotationIntensity={1} floatIntensity={2}>
            {primitives.map((props, index) => (
              <FloatingPrimitive key={index} {...props} />
            ))}
          </Float>
        ) : (
          primitives.map((props, index) => (
            <FloatingPrimitive key={index} {...props} />
          ))
        )}
        
        {enableOrbit && <OrbitControls enableZoom={true} enablePan={false} />}
      </Canvas>
    </div>
  )
}

// Preset configurations
export const GeometricPresets = {
  goldCollection: {
    primitives: [
      { geometry: 'torusKnot' as const, position: [-2, 0, 0] as [number, number, number], color: '#FFD700', material: 'metallic' as const },
      { geometry: 'icosahedron' as const, position: [0, 0, 0] as [number, number, number], color: '#FFA500', material: 'distort' as const },
      { geometry: 'box' as const, position: [2, 0, 0] as [number, number, number], color: '#FF6347', material: 'wobble' as const }
    ],
    environment: { preset: 'studio' as const, background: true }
  },
  glassShapes: {
    primitives: [
      { geometry: 'sphere' as const, position: [-1.5, 0, 0] as [number, number, number], color: '#E0E0E0', material: 'glass' as const },
      { geometry: 'torus' as const, position: [0, 0, 0] as [number, number, number], color: '#D0D0D0', material: 'glass' as const },
      { geometry: 'octahedron' as const, position: [1.5, 0, 0] as [number, number, number], color: '#C0C0C0', material: 'glass' as const }
    ],
    environment: { preset: 'city' as const, background: true }
  },
  gradientForms: {
    primitives: [
      { geometry: 'box' as const, position: [-2, 0, 0] as [number, number, number], color: '#FFD700', material: 'gradient' as const },
      { geometry: 'sphere' as const, position: [0, 0, 0] as [number, number, number], color: '#FFA500', material: 'gradient' as const },
      { geometry: 'icosahedron' as const, position: [2, 0, 0] as [number, number, number], color: '#FF6347', material: 'gradient' as const }
    ],
    environment: { preset: 'sunset' as const, background: true }
  },
  minimalSet: {
    primitives: [
      { geometry: 'torusKnot' as const, position: [0, 0, 0] as [number, number, number], color: '#FFD700', material: 'metallic' as const, scale: 2 }
    ],
    environment: { preset: 'studio' as const, background: false }
  }
}

// Individual primitive components for specific use cases
export function FloatingBox(props: Omit<FloatingPrimitiveProps, 'geometry'>) {
  return <FloatingPrimitive {...props} geometry="box" />
}

export function FloatingTorusKnot(props: Omit<FloatingPrimitiveProps, 'geometry'>) {
  return <FloatingPrimitive {...props} geometry="torusKnot" />
}

export function FloatingIcosahedron(props: Omit<FloatingPrimitiveProps, 'geometry'>) {
  return <FloatingPrimitive {...props} geometry="icosahedron" />
}

export function FloatingSphere(props: Omit<FloatingPrimitiveProps, 'geometry'>) {
  return <FloatingPrimitive {...props} geometry="sphere" />
}

export function FloatingTorus(props: Omit<FloatingPrimitiveProps, 'geometry'>) {
  return <FloatingPrimitive {...props} geometry="torus" />
}

export function FloatingOctahedron(props: Omit<FloatingPrimitiveProps, 'geometry'>) {
  return <FloatingPrimitive {...props} geometry="octahedron" />
}
// @ts-nocheck

