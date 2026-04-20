"use client"

import { useState, useCallback, useRef, useEffect } from 'react'
import * as THREE from 'three'

// Types for 3D components
export type Component3DType = 
  | 'floating-shapes'
  | 'particle-system'
  | 'environment-map'
  | '3d-text'
  | 'physics-simulation'
  | 'spline-embed'
  | 'geometric-patterns'
  | 'liquid-mesh'
  | 'aurora-background'
  | 'interactive-globe'

export interface Component3D {
  id: string
  name: string
  type: Component3DType
  description: string
  category: string
  tags: string[]
  thumbnail: string
  props: Component3DProps
  animations: Animation3D[]
  materials: Material3D[]
  geometry: Geometry3D
}

export interface Component3DProps {
  position?: [number, number, number]
  rotation?: [number, number, number]
  scale?: [number, number, number]
  color?: string
  intensity?: number
  speed?: number
  count?: number
  size?: number
  wireframe?: boolean
  transparent?: boolean
  opacity?: number
  emissive?: boolean
  metalness?: number
  roughness?: number
  text?: string
  font?: string
  height?: number
  bevelEnabled?: boolean
  bevelThickness?: number
  bevelSize?: number
  curveSegments?: number
  gravity?: [number, number, number]
  collisions?: boolean
  mass?: number
  spread?: number
  shape?: 'sphere' | 'cube' | 'plane' | 'circle'
  texture?: string
  custom?: Record<string, any>
}

export interface Animation3D {
  id: string
  type: 'rotation' | 'float' | 'pulse' | 'wave' | 'orbit' | 'morph'
  duration: number
  easing: string
  loop: boolean
  properties: Record<string, any>
}

export interface Material3D {
  type: 'basic' | 'standard' | 'physical' | 'toon' | 'shader'
  color?: string
  texture?: string
  normalMap?: string
  roughness?: number
  metalness?: number
  emissive?: string
  emissiveIntensity?: number
  transparent?: boolean
  opacity?: number
  side?: 'front' | 'back' | 'double'
  wireframe?: boolean
  blending?: number
}

export interface Geometry3D {
  type: 'box' | 'sphere' | 'cylinder' | 'torus' | 'cone' | 'plane' | 'custom'
  parameters: Record<string, any>
}

export interface ParticleSystemConfig {
  count: number
  size: number
  color: string
  speed: number
  spread: number
  shape: 'sphere' | 'cube' | 'plane' | 'circle'
  texture?: string
  blending?: THREE.Blending
  transparent?: boolean
  opacity?: number
}

export interface EnvironmentMapConfig {
  type: 'hdri' | 'gradient' | 'solid' | 'skybox'
  intensity: number
  rotation: number
  url?: string
  colors?: string[]
}

export interface Text3DConfig {
  text: string
  font: string
  size: number
  height: number
  bevelEnabled: boolean
  bevelThickness: number
  bevelSize: number
  curveSegments: number
  material: Material3D
}

export interface PhysicsConfig {
  enabled: boolean
  gravity: [number, number, number]
  damping: number
  restitution: number
  friction: number
  mass: number
  collisions: boolean
}

// 3D Component Library
export class Component3DLibrary {
  private components: Map<string, Component3D> = new Map()
  private categories: Set<string> = new Set()

  constructor() {
    this.initializeDefaultComponents()
  }

  private initializeDefaultComponents() {
    // Floating Shapes
    this.addComponent({
      id: 'floating-cubes',
      name: 'Floating Cubes',
      type: 'floating-shapes',
      description: 'Animated floating cubes with rotation and glow effects',
      category: 'Shapes',
      tags: ['floating', 'cubes', 'animation', '3d'],
      thumbnail: '/3d/thumbnails/floating-cubes.png',
      props: {
        count: 5,
        size: 1,
        color: '#FFD700',
        speed: 1,
        wireframe: false,
        emissive: true
      },
      animations: [
        {
          id: 'float-rotate',
          type: 'rotation',
          duration: 5000,
          easing: 'linear',
          loop: true,
          properties: { x: 0.01, y: 0.01, z: 0 }
        },
        {
          id: 'float-motion',
          type: 'float',
          duration: 3000,
          easing: 'sineInOut',
          loop: true,
          properties: { y: 2, amplitude: 1 }
        }
      ],
      materials: [
        {
          type: 'standard',
          color: '#FFD700',
          emissive: '#FFD700',
          emissiveIntensity: 0.2,
          metalness: 0.8,
          roughness: 0.2
        }
      ],
      geometry: {
        type: 'box',
        parameters: { width: 1, height: 1, depth: 1 }
      }
    })

    // Particle System
    this.addComponent({
      id: 'particle-field',
      name: 'Particle Field',
      type: 'particle-system',
      description: 'Dynamic particle system with customizable effects',
      category: 'Effects',
      tags: ['particles', 'effects', 'dynamic', 'field'],
      thumbnail: '/3d/thumbnails/particle-field.png',
      props: {
        count: 1000,
        size: 0.1,
        color: '#00FFFF',
        speed: 0.5,
        spread: 10,
        transparent: true,
        opacity: 0.8
      },
      animations: [
        {
          id: 'particle-flow',
          type: 'wave',
          duration: 2000,
          easing: 'sineInOut',
          loop: true,
          properties: { amplitude: 2, frequency: 0.5 }
        }
      ],
      materials: [
        {
          type: 'basic',
          color: '#00FFFF',
          transparent: true,
          opacity: 0.8,
          blending: THREE.AdditiveBlending
        }
      ],
      geometry: {
        type: 'sphere',
        parameters: { radius: 0.1 }
      }
    })

    // 3D Text
    this.addComponent({
      id: '3d-text-hero',
      name: '3D Hero Text',
      type: '3d-text',
      description: 'Extruded 3D text with customizable fonts and materials',
      category: 'Text',
      tags: ['text', '3d', 'typography', 'hero'],
      thumbnail: '/3d/thumbnails/3d-text.png',
      props: {
        text: 'DESIGNOS',
        font: 'inter',
        size: 2,
        height: 0.5,
        bevelEnabled: true,
        bevelThickness: 0.1,
        bevelSize: 0.05,
        curveSegments: 12,
        color: '#FFD700',
        wireframe: false
      },
      animations: [
        {
          id: 'text-rotation',
          type: 'rotation',
          duration: 8000,
          easing: 'linear',
          loop: true,
          properties: { y: 0.005 }
        }
      ],
      materials: [
        {
          type: 'physical',
          color: '#FFD700',
          metalness: 0.9,
          roughness: 0.1,
          emissive: '#FFD700',
          emissiveIntensity: 0.1
        }
      ],
      geometry: {
        type: 'custom',
        parameters: { type: 'text' }
      }
    })

    // Interactive Globe
    this.addComponent({
      id: 'interactive-globe',
      name: 'Interactive Globe',
      type: 'interactive-globe',
      description: 'Rotating globe with interactive hotspots',
      category: 'Interactive',
      tags: ['globe', 'interactive', 'rotation', 'world'],
      thumbnail: '/3d/thumbnails/interactive-globe.png',
      props: {
        size: 3,
        color: '#4169E1',
        speed: 0.5,
        wireframe: false
      },
      animations: [
        {
          id: 'globe-rotation',
          type: 'rotation',
          duration: 10000,
          easing: 'linear',
          loop: true,
          properties: { y: 0.001 }
        }
      ],
      materials: [
        {
          type: 'standard',
          color: '#4169E1',
          metalness: 0.3,
          roughness: 0.7
        }
      ],
      geometry: {
        type: 'sphere',
        parameters: { radius: 3, widthSegments: 64, heightSegments: 32 }
      }
    })

    // Aurora Background
    this.addComponent({
      id: 'aurora-background',
      name: 'Aurora Background',
      type: 'aurora-background',
      description: 'Animated aurora borealis effect with customizable colors',
      category: 'Backgrounds',
      tags: ['aurora', 'background', 'atmospheric', 'colorful'],
      thumbnail: '/3d/thumbnails/aurora-background.png',
      props: {
        color: '#00FF00',
        intensity: 1,
        speed: 0.5,
        transparent: true,
        opacity: 0.7
      },
      animations: [
        {
          id: 'aurora-wave',
          type: 'wave',
          duration: 4000,
          easing: 'sineInOut',
          loop: true,
          properties: { amplitude: 3, frequency: 0.2 }
        }
      ],
      materials: [
        {
          type: 'shader',
          transparent: true,
          opacity: 0.7
        }
      ],
      geometry: {
        type: 'plane',
        parameters: { width: 100, height: 50, widthSegments: 128, heightSegments: 64 }
      }
    })

    // Physics Simulation
    this.addComponent({
      id: 'physics-dominoes',
      name: 'Physics Dominoes',
      type: 'physics-simulation',
      description: 'Interactive domino chain reaction with realistic physics',
      category: 'Physics',
      tags: ['physics', 'dominoes', 'simulation', 'interactive'],
      thumbnail: '/3d/thumbnails/physics-dominoes.png',
      props: {
        count: 20,
        size: 0.5,
        color: '#FF6B6B',
        gravity: [0, -9.8, 0],
        collisions: true,
        mass: 1
      },
      animations: [
        {
          id: 'domino-fall',
          type: 'morph',
          duration: 3000,
          easing: 'linear',
          loop: false,
          properties: { trigger: 'first' }
        }
      ],
      materials: [
        {
          type: 'standard',
          color: '#FF6B6B',
          metalness: 0.1,
          roughness: 0.9
        }
      ],
      geometry: {
        type: 'box',
        parameters: { width: 0.1, height: 1, depth: 0.5 }
      }
    })

    // Geometric Patterns
    this.addComponent({
      id: 'geometric-lattice',
      name: 'Geometric Lattice',
      type: 'geometric-patterns',
      description: 'Animated geometric lattice with morphing patterns',
      category: 'Patterns',
      tags: ['geometric', 'lattice', 'patterns', 'morphing'],
      thumbnail: '/3d/thumbnails/geometric-lattice.png',
      props: {
        count: 100,
        size: 0.2,
        color: '#9B59B6',
        speed: 1,
        wireframe: true
      },
      animations: [
        {
          id: 'lattice-morph',
          type: 'morph',
          duration: 5000,
          easing: 'sineInOut',
          loop: true,
          properties: { intensity: 1 }
        }
      ],
      materials: [
        {
          type: 'basic',
          color: '#9B59B6',
          wireframe: true
        }
      ],
      geometry: {
        type: 'box',
        parameters: { width: 0.2, height: 0.2, depth: 0.2 }
      }
    })
  }

  addComponent(component: Component3D) {
    this.components.set(component.id, component)
    this.categories.add(component.category)
  }

  getComponent(id: string): Component3D | undefined {
    return this.components.get(id)
  }

  getAllComponents(): Component3D[] {
    return Array.from(this.components.values())
  }

  getComponentsByCategory(category: string): Component3D[] {
    return this.getAllComponents().filter(comp => comp.category === category)
  }

  getComponentsByType(type: Component3DType): Component3D[] {
    return this.getAllComponents().filter(comp => comp.type === type)
  }

  searchComponents(query: string): Component3D[] {
    const lowerQuery = query.toLowerCase()
    return this.getAllComponents().filter(comp => 
      comp.name.toLowerCase().includes(lowerQuery) ||
      comp.description.toLowerCase().includes(lowerQuery) ||
      comp.tags.some(tag => tag.toLowerCase().includes(lowerQuery)) ||
      comp.category.toLowerCase().includes(lowerQuery)
    )
  }

  getCategories(): string[] {
    return Array.from(this.categories)
  }

  getTypes(): Component3DType[] {
    return [
      'floating-shapes',
      'particle-system',
      'environment-map',
      '3d-text',
      'physics-simulation',
      'spline-embed',
      'geometric-patterns',
      'liquid-mesh',
      'aurora-background',
      'interactive-globe'
    ]
  }

  // Generate Three.js object from component
  generateThreeJSObject(component: Component3D, customProps?: Partial<Component3DProps>): THREE.Object3D {
    const group = new THREE.Group()
    const props = { ...component.props, ...customProps }

    // Create geometry based on component type
    let geometry: THREE.BufferGeometry
    switch (component.geometry.type) {
      case 'box':
        const { width = 1, height: boxHeight = 1, depth = 1 } = component.geometry.parameters
        geometry = new THREE.BoxGeometry(width, boxHeight, depth)
        break
      case 'sphere':
        const { radius: sphereRadius = 1, widthSegments: sphereWidthSegments = 32, heightSegments: sphereHeightSegments = 16 } = component.geometry.parameters
        geometry = new THREE.SphereGeometry(sphereRadius, sphereWidthSegments, sphereHeightSegments)
        break
      case 'cylinder':
        const { radiusTop = 1, radiusBottom = 1, height: cylHeight = 2, radialSegments: cylRadialSegments = 32 } = component.geometry.parameters
        geometry = new THREE.CylinderGeometry(radiusTop, radiusBottom, cylHeight, cylRadialSegments)
        break
      case 'torus':
        const { radius: torusRadius = 1, tube = 0.4, radialSegments: torusRadialSegments = 16, tubularSegments = 100 } = component.geometry.parameters
        geometry = new THREE.TorusGeometry(torusRadius, tube, torusRadialSegments, tubularSegments)
        break
      default:
        geometry = new THREE.BoxGeometry(1, 1, 1)
    }

    // Create material
    let material: THREE.Material
    const mat = component.materials[0]
    switch (mat.type) {
      case 'basic':
        material = new THREE.MeshBasicMaterial({
          color: mat.color || 0xffffff,
          wireframe: props.wireframe || false,
          transparent: mat.transparent || false,
          opacity: mat.opacity || 1
        })
        break
      case 'standard':
        material = new THREE.MeshStandardMaterial({
          color: mat.color || 0xffffff,
          metalness: mat.metalness || 0,
          roughness: mat.roughness || 1,
          emissive: mat.emissive ? new THREE.Color(mat.emissive) : undefined,
          emissiveIntensity: mat.emissiveIntensity || 0,
          wireframe: props.wireframe || false
        })
        break
      case 'physical':
        material = new THREE.MeshPhysicalMaterial({
          color: mat.color || 0xffffff,
          metalness: mat.metalness || 0,
          roughness: mat.roughness || 1,
          emissive: mat.emissive ? new THREE.Color(mat.emissive) : undefined,
          emissiveIntensity: mat.emissiveIntensity || 0,
          wireframe: props.wireframe || false
        })
        break
      default:
        material = new THREE.MeshBasicMaterial({ color: 0xffffff })
    }

    // Create mesh
    const mesh = new THREE.Mesh(geometry, material)
    
    // Apply transformations
    if (props.position) {
      mesh.position.set(...props.position)
    }
    if (props.rotation) {
      mesh.rotation.set(...props.rotation)
    }
    if (props.scale) {
      mesh.scale.set(...props.scale)
    }

    group.add(mesh)
    return group
  }

  // Export component as JSON
  exportComponent(id: string): string | null {
    const component = this.getComponent(id)
    if (!component) return null
    
    return JSON.stringify(component, null, 2)
  }

  // Import component from JSON
  importComponent(json: string): boolean {
    try {
      const component: Component3D = JSON.parse(json)
      this.addComponent(component)
      return true
    } catch (error) {
      console.error('Failed to import component:', error)
      return false
    }
  }
}

// React hook for 3D library
export function use3DLibrary() {
  const libraryRef = useRef<Component3DLibrary | undefined>(undefined)
  const [components, setComponents] = useState<Component3D[]>([])
  const [selectedComponent, setSelectedComponent] = useState<Component3D | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string>('')
  const [selectedType, setSelectedType] = useState<Component3DType | ''>('')

  useEffect(() => {
    libraryRef.current = new Component3DLibrary()
    setComponents(libraryRef.current.getAllComponents())
  }, [])

  const searchComponents = useCallback((query: string) => {
    setSearchQuery(query)
    if (!libraryRef.current) return []
    
    let results = libraryRef.current.getAllComponents()
    
    if (query) {
      results = libraryRef.current.searchComponents(query)
    }
    
    if (selectedCategory) {
      results = results.filter(comp => comp.category === selectedCategory)
    }
    
    if (selectedType) {
      results = results.filter(comp => comp.type === selectedType)
    }
    
    return results
  }, [selectedCategory, selectedType])

  const getComponent = useCallback((id: string) => {
    return libraryRef.current?.getComponent(id)
  }, [])

  const generateObject = useCallback((componentId: string, customProps?: Partial<Component3DProps>) => {
    if (!libraryRef.current) return null
    
    const component = libraryRef.current.getComponent(componentId)
    if (!component) return null
    
    return libraryRef.current.generateThreeJSObject(component, customProps)
  }, [])

  const getCategories = useCallback(() => {
    return libraryRef.current?.getCategories() || []
  }, [])

  const getTypes = useCallback(() => {
    return libraryRef.current?.getTypes() || []
  }, [])

  const exportComponent = useCallback((id: string) => {
    return libraryRef.current?.exportComponent(id) || null
  }, [])

  const importComponent = useCallback((json: string) => {
    const success = libraryRef.current?.importComponent(json) || false
    if (success) {
      setComponents(libraryRef.current!.getAllComponents())
    }
    return success
  }, [])

  return {
    components: searchQuery || selectedCategory || selectedType 
      ? searchComponents(searchQuery)
      : components,
    selectedComponent,
    setSelectedComponent,
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    selectedType,
    setSelectedType,
    getComponent,
    generateObject,
    getCategories,
    getTypes,
    exportComponent,
    importComponent
  }
}
