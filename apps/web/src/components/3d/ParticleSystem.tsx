// @ts-nocheck
'use client'

import React, { useRef, useMemo, useEffect, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Points, PointMaterial } from '@react-three/drei'
import * as THREE from 'three'

interface ParticleSystemProps {
  count?: number
  colors?: string[]
  speed?: number
  density?: number
  mouseRepulsion?: boolean
  mouseAttraction?: boolean
  repulsionRadius?: number
  attractionRadius?: number
  repulsionStrength?: number
  attractionStrength?: number
  size?: number
  sizeAttenuation?: boolean
  transparent?: boolean
  opacity?: number
  blending?: THREE.Blending
  depthWrite?: boolean
}

interface ParticleProps {
  position: THREE.Vector3
  velocity: THREE.Vector3
  originalPosition: THREE.Vector3
  color: THREE.Color
}

function ParticleField({
  count = 2000,
  colors = ['#FFD700', '#FFA500', '#FF6347', '#FF4500'],
  speed = 0.5,
  density = 50,
  mouseRepulsion = true,
  mouseAttraction = false,
  repulsionRadius = 2,
  attractionRadius = 3,
  repulsionStrength = 0.5,
  attractionStrength = 0.3,
  size = 0.05,
  sizeAttenuation = true,
  transparent = true,
  opacity = 0.8,
  blending = THREE.AdditiveBlending,
  depthWrite = false
}: ParticleSystemProps) {
  const points = useRef<THREE.Points>(null!)
  const { viewport, mouse } = useThree()
  const [particles, setParticles] = useState<ParticleProps[]>([])

  const particlesData = useMemo(() => {
    const tempParticles: ParticleProps[] = []
    const colorArray = new Float32Array(count * 3)
    
    for (let i = 0; i < count; i++) {
      const x = (Math.random() - 0.5) * density
      const y = (Math.random() - 0.5) * density
      const z = (Math.random() - 0.5) * density
      
      const position = new THREE.Vector3(x, y, z)
      const velocity = new THREE.Vector3(
        (Math.random() - 0.5) * speed * 0.01,
        (Math.random() - 0.5) * speed * 0.01,
        (Math.random() - 0.5) * speed * 0.01
      )
      
      const color = new THREE.Color(colors[i % colors.length])
      colorArray[i * 3] = color.r
      colorArray[i * 3 + 1] = color.g
      colorArray[i * 3 + 2] = color.b
      
      tempParticles.push({
        position,
        velocity,
        originalPosition: position.clone(),
        color
      })
    }
    
    setParticles(tempParticles)
    
    const positions = new Float32Array(count * 3)
    tempParticles.forEach((particle, i) => {
      positions[i * 3] = particle.position.x
      positions[i * 3 + 1] = particle.position.y
      positions[i * 3 + 2] = particle.position.z
    })
    
    return { positions, colorArray }
  }, [count, colors, density, speed])

  useFrame((state) => {
    if (!points.current) return
    
    const positions = particlesData.positions as Float32Array
    const time = state.clock.getElapsedTime()
    
    // Mouse position in 3D space
    const mouseVector = new THREE.Vector3(
      (mouse.x * viewport.width) / 2,
      (mouse.y * viewport.height) / 2,
      0
    )
    
    particles.forEach((particle, i) => {
      const i3 = i * 3
      
      // Base movement
      particle.position.add(particle.velocity)
      
      // Mouse interaction
      const distance = particle.position.distanceTo(mouseVector)
      
      if (mouseRepulsion && distance < repulsionRadius) {
        const force = mouseVector.clone().sub(particle.position).normalize()
        force.multiplyScalar(repulsionStrength * (1 - distance / repulsionRadius))
        particle.position.sub(force)
      }
      
      if (mouseAttraction && distance < attractionRadius) {
        const force = mouseVector.clone().sub(particle.position).normalize()
        force.multiplyScalar(attractionStrength * (1 - distance / attractionRadius))
        particle.position.add(force)
      }
      
      // Boundary check with bounce
      const boundary = density / 2
      if (Math.abs(particle.position.x) > boundary) {
        particle.velocity.x *= -1
        particle.position.x = Math.sign(particle.position.x) * boundary
      }
      if (Math.abs(particle.position.y) > boundary) {
        particle.velocity.y *= -1
        particle.position.y = Math.sign(particle.position.y) * boundary
      }
      if (Math.abs(particle.position.z) > boundary) {
        particle.velocity.z *= -1
        particle.position.z = Math.sign(particle.position.z) * boundary
      }
      
      // Gentle floating motion
      particle.position.y += Math.sin(time + i) * 0.001
      particle.position.x += Math.cos(time + i * 0.5) * 0.001
      
      // Update positions array
      positions[i3] = particle.position.x
      positions[i3 + 1] = particle.position.y
      positions[i3 + 2] = particle.position.z
    })
    
    points.current.geometry.attributes.position.needsUpdate = true
  })

  return (
    <Points ref={points} positions={particlesData.positions} colors={particlesData.colorArray}>
      <PointMaterial
        transparent={transparent}
        opacity={opacity}
        vertexColors
        blending={blending}
        depthWrite={depthWrite}
        size={size}
        sizeAttenuation={sizeAttenuation}
      />
    </Points>
  )
}

export default function ParticleSystem(props: ParticleSystemProps) {
  return (
    <div className="w-full h-full">
      <Canvas
        camera={{ position: [0, 0, 20], fov: 75 }}
        gl={{ alpha: true, antialias: true }}
        className="w-full h-full"
      >
        <ambientLight intensity={0.5} />
        <ParticleField {...props} />
      </Canvas>
    </div>
  )
}

// Preset configurations
export const ParticlePresets = {
  goldParticles: {
    colors: ['#FFD700', '#FFA500', '#FF8C00'],
    speed: 0.3,
    density: 40,
    mouseRepulsion: true,
    repulsionStrength: 0.8,
    size: 0.08
  },
  fireflies: {
    colors: ['#FFFF00', '#FFA500', '#FF6347'],
    speed: 0.2,
    density: 30,
    mouseAttraction: true,
    attractionStrength: 0.2,
    size: 0.03,
    opacity: 0.9
  },
  starfield: {
    colors: ['#FFFFFF', '#E0E0FF', '#FFE0E0'],
    speed: 0.1,
    density: 80,
    mouseRepulsion: false,
    size: 0.02,
    opacity: 0.7
  },
  plasma: {
    colors: ['#FF00FF', '#00FFFF', '#FFFF00', '#FF00AA'],
    speed: 0.8,
    density: 35,
    mouseRepulsion: true,
    mouseAttraction: true,
    repulsionStrength: 0.6,
    attractionStrength: 0.4,
    size: 0.06,
    blending: THREE.AdditiveBlending
  }
}
// @ts-nocheck

