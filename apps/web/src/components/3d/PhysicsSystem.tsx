// @ts-nocheck
'use client'

import React, { useRef, useState, useEffect } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { 
  Physics, 
  RigidBody, 
  CuboidCollider, 
  BallCollider, 
  TrimeshCollider,
  CylinderCollider,
  CapsuleCollider,
  ConeCollider,
  HeightfieldCollider,
  ConvexHullCollider
} from '@react-three/rapier'
import { OrbitControls, Environment } from '@react-three/drei'
import * as THREE from 'three'

// Physics Box Component
interface PhysicsBoxProps {
  position?: [number, number, number]
  size?: [number, number, number]
  color?: string
  mass?: number
  restitution?: number
  friction?: number
  autoSpawn?: boolean
  spawnInterval?: number
}

function PhysicsBox({
  position = [0, 5, 0],
  size = [1, 1, 1],
  color = '#FFD700',
  mass = 1,
  restitution = 0.5,
  friction = 0.5,
  autoSpawn = false,
  spawnInterval = 2000
}: PhysicsBoxProps) {
  const meshRef = useRef<THREE.Mesh>(null!)
  const [key, setKey] = useState(0)

  useEffect(() => {
    if (autoSpawn) {
      const interval = setInterval(() => {
        setKey(prev => prev + 1)
      }, spawnInterval)
      return () => clearInterval(interval)
    }
  }, [autoSpawn, spawnInterval])

  return (
    <RigidBody
      key={key}
      position={position}
      mass={mass}
      restitution={restitution}
      friction={friction}
    >
      <mesh ref={meshRef} castShadow receiveShadow>
        <boxGeometry args={size} />
        <meshStandardMaterial color={color} />
      </mesh>
      <CuboidCollider args={[size[0]/2, size[1]/2, size[2]/2]} />
    </RigidBody>
  )
}

// Physics Sphere Component
interface PhysicsSphereProps {
  position?: [number, number, number]
  radius?: number
  color?: string
  mass?: number
  restitution?: number
  friction?: number
  autoSpawn?: boolean
  spawnInterval?: number
}

function PhysicsSphere({
  position = [0, 5, 0],
  radius = 0.5,
  color = '#FFA500',
  mass = 1,
  restitution = 0.8,
  friction = 0.3,
  autoSpawn = false,
  spawnInterval = 2000
}: PhysicsSphereProps) {
  const meshRef = useRef<THREE.Mesh>(null!)
  const [key, setKey] = useState(0)

  useEffect(() => {
    if (autoSpawn) {
      const interval = setInterval(() => {
        setKey(prev => prev + 1)
      }, spawnInterval)
      return () => clearInterval(interval)
    }
  }, [autoSpawn, spawnInterval])

  return (
    <RigidBody
      key={key}
      position={position}
      mass={mass}
      restitution={restitution}
      friction={friction}
    >
      <mesh ref={meshRef} castShadow receiveShadow>
        <sphereGeometry args={[radius, 32, 32]} />
        <meshStandardMaterial color={color} />
      </mesh>
      <BallCollider args={[radius]} />
    </RigidBody>
  )
}

// Physics Ground Component
interface PhysicsGroundProps {
  size?: [number, number, number]
  position?: [number, number, number]
  color?: string
}

function PhysicsGround({
  size = [20, 1, 20],
  position = [0, -2, 0],
  color = '#2a2a2a'
}: PhysicsGroundProps) {
  return (
    <RigidBody type="fixed" position={position}>
      <mesh receiveShadow>
        <boxGeometry args={size} />
        <meshStandardMaterial color={color} />
      </mesh>
      <CuboidCollider args={[size[0]/2, size[1]/2, size[2]/2]} />
    </RigidBody>
  )
}

// Physics Wall Component
interface PhysicsWallProps {
  size?: [number, number, number]
  position?: [number, number, number]
  color?: string
  rotation?: [number, number, number]
}

function PhysicsWall({
  size = [10, 5, 1],
  position = [0, 0, -5],
  color = '#1a1a1a',
  rotation = [0, 0, 0]
}: PhysicsWallProps) {
  return (
    <RigidBody type="fixed" position={position} rotation={rotation}>
      <mesh receiveShadow>
        <boxGeometry args={size} />
        <meshStandardMaterial color={color} />
      </mesh>
      <CuboidCollider args={[size[0]/2, size[1]/2, size[2]/2]} />
    </RigidBody>
  )
}

// Spring Physics Component
interface SpringPhysicsProps {
  children: React.ReactNode
  stiffness?: number
  damping?: number
  mass?: number
  restLength?: number
}

function SpringPhysics({
  children,
  stiffness = 50,
  damping = 5,
  mass = 1,
  restLength = 2
}: SpringPhysicsProps) {
  const meshRef = useRef<THREE.Mesh>(null!)
  const anchorRef = useRef<THREE.Mesh>(null!)

  useFrame((state) => {
    if (meshRef.current && anchorRef.current) {
      const time = state.clock.getElapsedTime()
      const springForce = -stiffness * (meshRef.current.position.y - restLength)
      const dampingForce = -damping * meshRef.current.position.y
      const acceleration = (springForce + dampingForce) / mass
      
      meshRef.current.position.y += acceleration * 0.01
      meshRef.current.position.x = Math.sin(time) * 0.5
    }
  })

  return (
    <>
      <RigidBody type="fixed" position={[0, restLength, 0]}>
        <mesh ref={anchorRef}>
          <sphereGeometry args={[0.1, 16, 16]} />
          <meshStandardMaterial color="#FF6347" />
        </mesh>
      </RigidBody>
      
      <RigidBody position={[0, restLength + 1, 0]} mass={mass}>
        <mesh ref={meshRef} castShadow>
          {children}
        </mesh>
      </RigidBody>
    </>
  )
}

// Interactive Physics Scene
interface InteractivePhysicsProps {
  children?: React.ReactNode
  gravity?: [number, number, number]
  enableCollisions?: boolean
  className?: string
}

export default function InteractivePhysics({
  children,
  gravity = [0, -9.81, 0],
  enableCollisions = true,
  className = ''
}: InteractivePhysicsProps) {
  const [spawnPosition, setSpawnPosition] = useState<[number, number, number]>([0, 5, 0])
  const [objects, setObjects] = useState<Array<{ id: string; type: 'box' | 'sphere' }>>([])

  const handleCanvasClick = (event: any) => {
    const point = event.point
    setSpawnPosition([point.x, point.y + 5, point.z])
    
    const newObject = {
      id: Math.random().toString(36).substr(2, 9),
      type: Math.random() > 0.5 ? 'box' : 'sphere' as 'box' | 'sphere'
    }
    
    setObjects(prev => [...prev, newObject])
    
    // Remove object after 10 seconds
    setTimeout(() => {
      setObjects(prev => prev.filter(obj => obj.id !== newObject.id))
    }, 10000)
  }

  return (
    <div className={`w-full h-full ${className}`}>
      <Canvas
        camera={{ position: [0, 5, 10], fov: 60 }}
        gl={{ antialias: true }}
        shadows
        className="w-full h-full cursor-crosshair"
        onClick={handleCanvasClick}
      >
        <Physics gravity={gravity}>
          <ambientLight intensity={0.5} />
          <directionalLight
            position={[10, 10, 5]}
            intensity={1}
            castShadow
            shadow-mapSize-width={2048}
            shadow-mapSize-height={2048}
          />
          
          <Environment preset="studio" />
          
          {/* Ground */}
          <PhysicsGround size={[20, 1, 20]} />
          
          {/* Walls */}
          <PhysicsWall size={[20, 5, 1]} position={[0, 1.5, -10]} />
          <PhysicsWall size={[20, 5, 1]} position={[0, 1.5, 10]} />
          <PhysicsWall size={[1, 5, 20]} position={[-10, 1.5, 0]} rotation={[0, Math.PI/2, 0]} />
          <PhysicsWall size={[1, 5, 20]} position={[10, 1.5, 0]} rotation={[0, Math.PI/2, 0]} />
          
          {/* Spawned Objects */}
          {objects.map((obj) => (
            obj.type === 'box' ? (
              <PhysicsBox
                key={obj.id}
                position={spawnPosition}
                size={[1, 1, 1]}
                color={`hsl(${Math.random() * 60 + 30}, 100%, 50%)`}
                mass={1}
                restitution={0.7}
              />
            ) : (
              <PhysicsSphere
                key={obj.id}
                position={spawnPosition}
                radius={0.5}
                color={`hsl(${Math.random() * 60 + 30}, 100%, 50%)`}
                mass={1}
                restitution={0.8}
              />
            )
          ))}
          
          {/* Custom Children */}
          {children}
          
          {/* Spring Physics Example */}
          <SpringPhysics>
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial color="#FFD700" />
          </SpringPhysics>
        </Physics>
        
        <OrbitControls enablePan={true} enableZoom={true} enableRotate={true} />
      </Canvas>
      
      {/* Instructions */}
      <div className="absolute top-4 left-4 bg-black bg-opacity-75 text-white p-4 rounded-lg">
        <h3 className="font-bold mb-2">Interactive Physics</h3>
        <p className="text-sm">Click anywhere to spawn objects</p>
        <p className="text-sm">Objects will fall and collide realistically</p>
      </div>
    </div>
  )
}

// Physics Playground Component
interface PhysicsPlaygroundProps {
  preset?: 'sandbox' | 'dominoes' | 'tower' | 'pendulum'
  className?: string
}

export function PhysicsPlayground({
  preset = 'sandbox',
  className = ''
}: PhysicsPlaygroundProps) {
  const renderPreset = () => {
    switch (preset) {
      case 'sandbox':
        return (
          <>
            <PhysicsBox position={[0, 3, 0]} size={[1, 1, 1]} color="#FFD700" />
            <PhysicsSphere position={[2, 4, 0]} radius={0.5} color="#FFA500" />
            <PhysicsBox position={[-2, 5, 0]} size={[1, 1, 1]} color="#FF6347" />
            <PhysicsSphere position={[0, 6, 2]} radius={0.5} color="#00FF00" />
          </>
        )
      
      case 'dominoes':
        return (
          <>
            {Array.from({ length: 10 }, (_, i) => (
              <PhysicsBox
                key={i}
                position={[i * 1.5 - 7.5, 1, 0]}
                size={[0.2, 2, 0.5]}
                color={`hsl(${i * 36}, 100%, 50%)`}
                mass={0.5}
              />
            ))}
            <PhysicsSphere position={[-10, 3, 0]} radius={0.5} color="#FF0000" />
          </>
        )
      
      case 'tower':
        return (
          <>
            {Array.from({ length: 8 }, (_, level) =>
              Array.from({ length: 4 - level }, (_, i) => (
                <PhysicsBox
                  key={`${level}-${i}`}
                  position={[i * 2 - (3 - level), level + 0.5, 0]}
                  size={[1.8, 1, 1.8]}
                  color={`hsl(${level * 45}, 100%, 50%)`}
                  mass={1}
                />
              ))
            )}
            <PhysicsSphere position={[0, 10, 0]} radius={0.8} color="#FF0000" />
          </>
        )
      
      case 'pendulum':
        return (
          <>
            {Array.from({ length: 5 }, (_, i) => (
              <SpringPhysics
                key={i}
                stiffness={30 - i * 5}
                damping={2}
                mass={1}
                restLength={3 - i * 0.5}
              >
                <sphereGeometry args={[0.3, 16, 16]} />
                <meshStandardMaterial color={`hsl(${i * 72}, 100%, 50%)`} />
              </SpringPhysics>
            ))}
          </>
        )
      
      default:
        return null
    }
  }

  return (
    <InteractivePhysics className={className}>
      {renderPreset()}
    </InteractivePhysics>
  )
}

// Preset configurations
export const PhysicsPresets = {
  sandbox: {
    gravity: [0, -9.81, 0],
    enableCollisions: true
  },
  moon: {
    gravity: [0, -1.62, 0],
    enableCollisions: true
  },
  space: {
    gravity: [0, 0, 0],
    enableCollisions: true
  },
  heavy: {
    gravity: [0, -19.62, 0],
    enableCollisions: true
  }
}

// Individual physics components for specific use cases
export { PhysicsBox, PhysicsSphere, PhysicsGround, PhysicsWall, SpringPhysics }

