// Type definitions for DesignOS 3D & Immersive Components

import { ReactNode } from 'react'
import * as THREE from 'three'

// Particle System Types
export interface ParticleSystemProps {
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

// Shader Background Types
export interface ShaderBackgroundProps {
  type: 'aurora' | 'gradient-mesh' | 'caustics' | 'plasma' | 'galaxy'
  intensity?: number
  speed?: number
  scale?: number
  colors?: {
    color1?: string
    color2?: string
    color3?: string
  }
  className?: string
}

// Geometric Scene Types
export interface FloatingPrimitiveProps {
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

export interface EnvironmentMapProps {
  preset?: 'sunset' | 'night' | 'studio' | 'city' | 'forest' | 'dawn'
  background?: boolean
  environmentIntensity?: number
}

export interface GeometricSceneProps {
  primitives?: FloatingPrimitiveProps[]
  environment?: EnvironmentMapProps
  enableOrbit?: boolean
  enableFloat?: boolean
  className?: string
}

// Product Mockup Types
export interface PhoneFrameProps {
  children?: ReactNode
  scale?: number
  position?: [number, number, number]
  rotation?: [number, number, number]
  autoRotate?: boolean
}

export interface LaptopFrameProps {
  children?: ReactNode
  scale?: number
  position?: [number, number, number]
  rotation?: [number, number, number]
  openAngle?: number
}

export interface BrowserFrameProps {
  children?: ReactNode
  scale?: number
  position?: [number, number, number]
  rotation?: [number, number, number]
  url?: string
}

export interface TabletFrameProps {
  children?: ReactNode
  scale?: number
  position?: [number, number, number]
  rotation?: [number, number, number]
  orientation?: 'portrait' | 'landscape'
}

export interface ProductMockupSceneProps {
  devices?: Array<{
    type: 'phone' | 'laptop' | 'browser' | 'tablet'
    position?: [number, number, number]
    rotation?: [number, number, number]
    scale?: number
    content?: ReactNode
    props?: any
    orientation?: 'portrait' | 'landscape'
  }>
  enableOrbit?: boolean
  background?: boolean
  className?: string
}

// Spline Embed Types
export interface SplineEmbedProps {
  url: string
  width?: number | string
  height?: number | string
  className?: string
  autoPlay?: boolean
  loop?: boolean
  controls?: boolean
  background?: 'transparent' | 'white' | 'black'
  loading?: 'lazy' | 'eager'
  onLoad?: () => void
  onError?: (error: Error) => void
}

export interface SplineGalleryProps {
  scenes: Array<{
    id: string
    title: string
    description?: string
    url: string
    thumbnail?: string
  }>
  className?: string
  onSelect?: (scene: any) => void
}

export interface SplineHeroProps {
  url: string
  className?: string
  overlayOpacity?: number
  children?: ReactNode
}

export interface SplineSectionProps {
  url: string
  position: 'left' | 'right' | 'background'
  children: ReactNode
  className?: string
  reverse?: boolean
}

// CSS 3D Transforms Types
export interface TiltCardProps {
  children: ReactNode
  maxTilt?: number
  scale?: number
  speed?: number
  glare?: boolean
  maxGlare?: number
  className?: string
  style?: React.CSSProperties
}

export interface FlipCardProps {
  front: ReactNode
  back: ReactNode
  direction?: 'horizontal' | 'vertical'
  speed?: number
  className?: string
  autoFlip?: boolean
  autoFlipInterval?: number
}

export interface IsometricCardProps {
  children: ReactNode
  size?: number
  depth?: number
  color?: string
  shadowColor?: string
  className?: string
  style?: React.CSSProperties
}

export interface PerspectiveScrollProps {
  children: ReactNode
  intensity?: number
  direction?: 'up' | 'down' | 'left' | 'right'
  className?: string
}

export interface Carousel3DProps {
  items: ReactNode[]
  radius?: number
  itemSize?: number
  autoRotate?: boolean
  rotationSpeed?: number
  className?: string
}

export interface Cube3DProps {
  faces: ReactNode[]
  size?: number
  autoRotate?: boolean
  rotationSpeed?: number
  className?: string
}

// Mouse Parallax Types
export interface MouseParallaxProps {
  children: ReactNode
  className?: string
  style?: React.CSSProperties
  layers?: Array<{
    speed: number
    direction?: 'opposite' | 'same'
    scale?: number
    rotation?: boolean
    blur?: boolean
    className?: string
    children: ReactNode
  }>
  enableOnMobile?: boolean
  disabled?: boolean
}

export interface ParallaxLayerProps {
  children: ReactNode
  speed: number
  direction?: 'opposite' | 'same'
  scale?: number
  rotation?: boolean
  blur?: boolean
  className?: string
  style?: React.CSSProperties
}

export interface MouseParallaxContainerProps {
  children: ReactNode
  className?: string
  style?: React.CSSProperties
}

export interface HeroParallaxProps {
  background?: ReactNode
  midground?: ReactNode
  foreground?: ReactNode
  className?: string
  height?: string
}

export interface ParallaxCardProps {
  children: ReactNode
  background?: ReactNode
  className?: string
  intensity?: number
}

export interface ParallaxGalleryProps {
  images: Array<{
    src: string
    alt: string
    title?: string
  }>
  className?: string
  gap?: string
}

// Physics System Types
export interface InteractivePhysicsProps {
  children?: ReactNode
  gravity?: [number, number, number]
  enableCollisions?: boolean
  className?: string
}

export interface PhysicsPlaygroundProps {
  preset?: 'sandbox' | 'dominoes' | 'tower' | 'pendulum'
  className?: string
}

export interface PhysicsBoxProps {
  position?: [number, number, number]
  size?: [number, number, number]
  color?: string
  mass?: number
  restitution?: number
  friction?: number
  autoSpawn?: boolean
  spawnInterval?: number
}

export interface PhysicsSphereProps {
  position?: [number, number, number]
  radius?: number
  color?: string
  mass?: number
  restitution?: number
  friction?: number
  autoSpawn?: boolean
  spawnInterval?: number
}

export interface PhysicsGroundProps {
  size?: [number, number, number]
  position?: [number, number, number]
  color?: string
}

export interface PhysicsWallProps {
  size?: [number, number, number]
  position?: [number, number, number]
  color?: string
  rotation?: [number, number, number]
}

export interface SpringPhysicsProps {
  children: ReactNode
  stiffness?: number
  damping?: number
  mass?: number
  restLength?: number
}

// Presets and configurations
export const ParticlePresets = {
  goldParticles: {},
  fireflies: {},
  starfield: {},
  plasma: {},
}

export const ShaderPresets = {
  aurora: {},
  goldMesh: {},
  waterLight: {},
  plasmaGold: {},
  galaxyGold: {},
}

export const GeometricPresets = {}
export const MockupPresets = {}
export const SplinePresets = {}
export const CSS3DPresets = {}
export const ParallaxPresets = {}
export const PhysicsPresets = {}

export const create3DScene = <T,>(config: T): T => config
export const validate3DConfig = (config: unknown): boolean => Boolean(config)
