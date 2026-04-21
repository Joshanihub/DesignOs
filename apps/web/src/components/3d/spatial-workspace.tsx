'use client'

import React, { useState, useCallback, useRef, useEffect, useMemo, Suspense } from 'react'
import { Canvas, useFrame, useThree, ThreeEvent } from '@react-three/fiber'
import { 
  OrbitControls, PerspectiveCamera, Environment, Grid, Box, Sphere, Cylinder, Cone, Torus, 
  Text3D, Center, TransformControls, GizmoHelper, GizmoViewport, AccumulativeShadows, 
  RandomizedLight, ContactShadows, Float, PresentationControls
} from '@react-three/drei'
import { EffectComposer, Bloom, SelectiveBloom, Noise, Vignette } from '@react-three/postprocessing'
import { Physics, RigidBody, CuboidCollider } from '@react-three/rapier'
import { motion, AnimatePresence } from 'framer-motion'
import * as THREE from 'three'
import { useScreenReader } from '@/hooks/use-accessibility'
import { useToast } from '@/hooks/use-toast'
import { 
  Sparkles, Save, Download, Settings as SettingsIcon, Layers, Box as BoxIcon, 
  Info, Move, RotateCw, Maximize, MousePointer2, Eye, EyeOff, Lock, Unlock, 
  Trash2, Zap, Play, Pause, Monitor, Cpu, Globe, Palette, Bot
} from 'lucide-react'
import { Navigation } from '@/components/navigation'
import { SkipLink } from '@/components/accessibility/skip-link'
import { usePerformance } from '@/lib/performance-manager'

interface SpatialObject {
  id: string
  name: string
  type: 'box' | 'sphere' | 'cylinder' | 'cone' | 'torus' | 'text' | 'ai-agent' | 'custom'
  position: [number, number, number]
  rotation: [number, number, number]
  scale: [number, number, number]
  color: string
  opacity: number
  visible: boolean
  locked: boolean
  material: 'basic' | 'standard' | 'physical' | 'toon'
  wireframe: boolean
  text?: string
  customGeometry?: any
  physics?: boolean
  animation?: 'none' | 'float' | 'spin' | 'bounce'
}

interface SpatialLayer {
  id: string
  name: string
  objects: string[]
  visible: boolean
  locked: boolean
  opacity: number
}

interface SpatialScene {
  id: string
  name: string
  objects: SpatialObject[]
  layers: SpatialLayer[]
  environment: 'studio' | 'city' | 'dawn' | 'forest' | 'sunset' | 'night'
  lighting: 'basic' | 'three-point' | 'studio' | 'natural'
  camera: {
    position: [number, number, number]
    target: [number, number, number]
    fov: number
  }
  grid: {
    visible: boolean
    size: number
    divisions: number
    color: string
  }
  physicsEnabled: boolean
  bloomIntensity: number
  exposure: number
}

interface SpatialWorkspaceProps {
  scene?: SpatialScene
  onSceneUpdate?: (scene: SpatialScene) => void
  enableCollaboration?: boolean
  enableVR?: boolean
  maxObjects?: number
}

// 3D Object Component
function SpatialObject3D({ object, isSelected, onSelect, onUpdate, transformMode }: {
  object: SpatialObject
  isSelected: boolean
  onSelect: (id: string) => void
  onUpdate: (id: string, updates: Partial<SpatialObject>) => void
  transformMode: 'translate' | 'rotate' | 'scale' | 'none'
}) {
  const meshRef = useRef<THREE.Mesh>(null)
  const [hovered, setHovered] = useState(false)
  const { capabilities } = usePerformance()

  const handleClick = useCallback((e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation()
    onSelect(object.id)
  }, [object.id, onSelect])

  const geometry = useMemo(() => {
    switch (object.type) {
      case 'box': return <boxGeometry args={[1, 1, 1]} />
      case 'sphere': return <sphereGeometry args={[0.5, 32, 32]} />
      case 'cylinder': return <cylinderGeometry args={[0.5, 0.5, 1, 32]} />
      case 'cone': return <coneGeometry args={[0.5, 1, 32]} />
      case 'torus': return <torusGeometry args={[0.5, 0.2, 16, 100]} />
      case 'ai-agent': return <octahedronGeometry args={[0.5, 0]} />
      default: return <boxGeometry args={[1, 1, 1]} />
    }
  }, [object.type])

  const material = useMemo(() => {
    const isEmissive = object.color.toLowerCase() === '#c9a96e' || object.color.toLowerCase() === 'var(--gold)'
    const materialProps = {
      color: object.color,
      opacity: object.opacity,
      transparent: object.opacity < 1,
      wireframe: object.wireframe,
      emissive: isEmissive ? object.color : '#000000',
      emissiveIntensity: isEmissive && capabilities.bloom ? 2 : 0,
      metalness: 0.8,
      roughness: 0.2,
    }

    switch (object.material) {
      case 'basic': return <meshBasicMaterial {...materialProps} />
      case 'standard': return <meshStandardMaterial {...materialProps} />
      case 'physical': return <meshPhysicalMaterial {...materialProps} />
      case 'toon': return <meshToonMaterial {...materialProps} />
      default: return <meshStandardMaterial {...materialProps} />
    }
  }, [object.color, object.opacity, object.wireframe, object.material, capabilities.bloom])

  const content = (
    <mesh
      ref={meshRef}
      position={object.type === 'text' ? [0,0,0] : object.position}
      rotation={object.rotation}
      scale={object.scale}
      onClick={handleClick}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
      castShadow
      receiveShadow
    >
      {object.type === 'text' && object.text ? (
        <Center>
          <Text3D
            font="https://threejs.org/examples/fonts/helvetiker_regular.typeface.json"
            size={0.5}
            height={0.2}
            curveSegments={12}
            bevelEnabled
            bevelThickness={0.02}
            bevelSize={0.02}
          >
            {object.text}
            {material}
          </Text3D>
        </Center>
      ) : (
        <>
          {geometry}
          {material}
        </>
      )}
      
      {isSelected && transformMode === 'none' && (
        <lineSegments>
          <edgesGeometry args={[
            object.type === 'sphere' ? new THREE.SphereGeometry(0.55, 16, 16) :
            object.type === 'cylinder' ? new THREE.CylinderGeometry(0.55, 0.55, 1.1, 16) :
            new THREE.BoxGeometry(1.1, 1.1, 1.1)
          ]} />
          <lineBasicMaterial color="var(--gold)" linewidth={2} />
        </lineSegments>
      )}
    </mesh>
  )

  if (object.physics) {
    return (
      <RigidBody colliders="cuboid" position={object.position} rotation={object.rotation}>
        {content}
      </RigidBody>
    )
  }

  if (object.animation === 'float') {
    return <Float speed={2} rotationIntensity={0.5} floatIntensity={1}>{content}</Float>
  }

  return content
}

// Scene Component
function SpatialScene3D({ scene, selectedObject, onSelect, onUpdate, transformMode }: {
  scene: SpatialScene
  selectedObject: string | null
  onSelect: (id: string) => void
  onUpdate: (id: string, updates: Partial<SpatialObject>) => void
  transformMode: 'translate' | 'rotate' | 'scale' | 'none'
}) {
  const { camera } = useThree()
  const orbitRef = useRef<any>(null)
  const { capabilities } = usePerformance()

  useEffect(() => {
    if (camera && camera instanceof THREE.PerspectiveCamera) {
      camera.position.set(...scene.camera.position)
      camera.fov = scene.camera.fov
      camera.updateProjectionMatrix()
    }
  }, [camera, scene.camera])

  const selectedObj = scene.objects.find(o => o.id === selectedObject)

  return (
    <>
      <PerspectiveCamera makeDefault position={scene.camera.position} fov={scene.camera.fov} />
      <OrbitControls 
        ref={orbitRef}
        target={scene.camera.target} 
        enableDamping 
        dampingFactor={0.05} 
        makeDefault
      />
      
      <ambientLight intensity={0.4} />
      <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} intensity={2} castShadow={capabilities.shadows} />
      <pointLight position={[-10, -10, -10]} intensity={1} />
      
      <Suspense fallback={null}>
        <Physics debug={false} gravity={[0, -9.81, 0]}>
          {scene.objects.map((object) => (
            <SpatialObject3D
              key={object.id}
              object={object}
              isSelected={selectedObject === object.id}
              onSelect={onSelect}
              onUpdate={onUpdate}
              transformMode={transformMode}
            />
          ))}

          {/* Floor for physics */}
          <RigidBody type="fixed">
             <CuboidCollider args={[100, 0.1, 100]} position={[0, -0.1, 0]} />
          </RigidBody>
        </Physics>
      </Suspense>

      {scene.grid.visible && (
        <Grid
          infiniteGrid
          fadeDistance={30}
          fadeStrength={5}
          cellSize={0.5}
          sectionSize={2.5}
          sectionColor="var(--gold)"
          cellColor="var(--border)"
        />
      )}

      {selectedObj && transformMode !== 'none' && (
        <TransformControls
          position={selectedObj.position}
          rotation={selectedObj.rotation}
          scale={selectedObj.scale}
          mode={transformMode as any}
          {...({
            onDraggingChanged: (e: any) => {
              if (orbitRef.current) orbitRef.current.enabled = !e?.value
            }
          } as any)}
          onObjectChange={(e: any) => {
            if (e?.target?.object) {
              const { position, rotation, scale } = e.target.object
              onUpdate(selectedObj.id, {
                position: [position.x, position.y, position.z],
                rotation: [rotation.x, rotation.y, rotation.z],
                scale: [scale.x, scale.y, scale.z]
              })
            }
          }}
        />
      )}

      <Environment preset={scene.environment as any} />
      
      {capabilities.shadows && (
        <ContactShadows resolution={1024} scale={20} blur={2} opacity={0.25} far={10} color="#000000" />
      )}

      {capabilities.bloom && (
        <EffectComposer enableNormalPass={false}>
          <SelectiveBloom 
            intensity={scene.bloomIntensity || 1.5} 
            luminanceThreshold={0.2} 
            luminanceSmoothing={0.9} 
            mipmapBlur
          />
          <Noise opacity={0.02} />
          <Vignette eskil={false} offset={0.1} darkness={1.1} />
        </EffectComposer>
      )}

      <GizmoHelper alignment="bottom-right" margin={[80, 80]}>
        <GizmoViewport axisColors={['#c9a96e', '#8a7146', '#4a3d26']} labelColor="white" />
      </GizmoHelper>
    </>
  )
}

function TransformButton({ icon, active, onClick, label }: { icon: React.ReactNode, active: boolean, onClick: () => void, label: string }) {
  return (
    <button
      onClick={onClick}
      className={`p-2 rounded-md transition-all flex items-center gap-2 px-3 ${
        active 
          ? 'bg-[var(--gold)] text-[var(--dark)] shadow-[0_0_15px_rgba(212,175,55,0.4)]' 
          : 'text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--gold)]/10'
      }`}
      title={label}
    >
      {icon}
      {active && <span className="text-xs font-bold uppercase tracking-wider">{label}</span>}
    </button>
  )
}

export default function SpatialWorkspace({
  scene,
  onSceneUpdate,
  enableCollaboration = true,
  enableVR = false,
  maxObjects = 100,
  initialData
}: SpatialWorkspaceProps & { initialData?: any }) {
  const [currentScene, setCurrentScene] = useState<SpatialScene>(
    initialData?.content || scene || {
      id: 'scene-1',
      name: 'New 3D Scene',
      objects: [],
      layers: [],
      environment: 'studio',
      lighting: 'three-point',
      physicsEnabled: true,
      bloomIntensity: 1.5,
      exposure: 1,
      camera: {
        position: [5, 5, 5],
        target: [0, 0, 0],
        fov: 75
      },
      grid: {
        visible: true,
        size: 10,
        divisions: 10,
        color: 'var(--border)'
      }
    }
  )

  const [isSaving, setIsSaving] = useState(false)
  const [docId, setDocId] = useState<string | null>(initialData?.id || null)
  const [selectedObject, setSelectedObject] = useState<string | null>(null)
  const [transformMode, setTransformMode] = useState<'translate' | 'rotate' | 'scale' | 'none'>('none')
  const { toast } = useToast()
  const [selectedLayer, setSelectedLayer] = useState<string | null>(null)
  const [showProperties, setShowProperties] = useState(true)
  const [showLayers, setShowLayers] = useState(true)
  const [showSettings, setShowSettings] = useState(false)
  const [activeTab, setActiveTab] = useState<'objects' | 'layers' | 'settings'>('objects')
  
  const { announce } = useScreenReader()

  // Global Command Bus for Agentic Orchestration across all Studio tools
  useEffect(() => {
    const handleGlobalCommand = (e: any) => {
      const { action, params } = e.detail || {}
      if (!action) return

      console.log(`[3D/Agentic] Executing: ${action}`, params)

      switch (action) {
        case 'addObject':
        case 'addElement':
          const type = params?.type || 'box'
          const newObj: SpatialObject = {
            id: `obj-${Date.now()}`,
            name: `${type.charAt(0).toUpperCase() + type.slice(1)} ${currentScene.objects.length + 1}`,
            type: type as any,
            position: [0, 0, 0],
            rotation: [0, 0, 0],
            scale: [1, 1, 1],
            color: params?.color || '#c9a96e',
            opacity: 1,
            visible: true,
            locked: false,
            material: 'standard',
            wireframe: false,
            animation: 'none'
          }
          setCurrentScene(prev => ({ ...prev, objects: [...prev.objects, newObj] }))
          setSelectedObject(newObj.id)
          break
        
        case 'changeEnvironment':
          if (params?.preset) {
            setCurrentScene(prev => ({ ...prev, environment: params.preset as any }))
          }
          break
        
        case 'resetView':
          setCurrentScene(prev => ({
            ...prev,
            camera: { position: [10, 10, 10], target: [0, 0, 0], fov: (prev as any).camera?.fov || 75 }
          }))
          break

        case 'changeStyle':
          if (selectedObject && params?.property === 'color') {
             setCurrentScene(prev => ({
               ...prev,
               objects: prev.objects.map(obj => obj.id === selectedObject ? { ...obj, color: params.value } : obj)
             }))
          }
          break

        case 'deleteSelected':
          if (selectedObject) {
            setCurrentScene(prev => ({
              ...prev,
              objects: prev.objects.filter(obj => obj.id !== selectedObject)
            }))
            setSelectedObject(null)
          }
          break

        default:
          console.warn(`[3D/Agentic] Action "${action}" not implemented for 3D Studio.`)
      }
    }

    window.addEventListener('designos-command', handleGlobalCommand)
    return () => window.removeEventListener('designos-command', handleGlobalCommand)
  }, [selectedObject, currentScene.objects.length])

  // Update scene
  const updateScene = useCallback((updates: Partial<SpatialScene>) => {
    const updatedScene = { ...currentScene, ...updates }
    setCurrentScene(updatedScene)
    onSceneUpdate?.(updatedScene)
  }, [currentScene, onSceneUpdate])

  // Add object
  const addObject = useCallback((type: SpatialObject['type']) => {
    if (currentScene.objects.length >= maxObjects) {
      announce(`Maximum of ${maxObjects} objects reached`)
      return
    }

    const newObject: SpatialObject = {
      id: `object-${Date.now()}`,
      name: `${type.charAt(0).toUpperCase() + type.slice(1)} ${currentScene.objects.length + 1}`,
      type,
      position: [0, 0, 0],
      rotation: [0, 0, 0],
      scale: [1, 1, 1],
      color: '#c9a96e',
      opacity: 1,
      visible: true,
      locked: false,
      material: 'standard',
      wireframe: false,
      text: type === 'text' ? 'Sample Text' : undefined
    }

    updateScene({
      objects: [...currentScene.objects, newObject]
    })

    setSelectedObject(newObject.id)
    announce(`Added ${type} object`)
  }, [currentScene.objects, maxObjects, updateScene, announce])

  // Update object
  const updateObject = useCallback((objectId: string, updates: Partial<SpatialObject>) => {
    updateScene({
      objects: currentScene.objects.map(obj =>
        obj.id === objectId ? { ...obj, ...updates } : obj
      )
    })
  }, [currentScene.objects, updateScene])

  // Delete object
  const deleteObject = useCallback((objectId: string) => {
    updateScene({
      objects: currentScene.objects.filter(obj => obj.id !== objectId)
    })
    setSelectedObject(null)
    announce('Object deleted')
  }, [currentScene.objects, updateScene, announce])

  // Add layer
  const addLayer = useCallback(() => {
    const newLayer: SpatialLayer = {
      id: `layer-${Date.now()}`,
      name: `Layer ${currentScene.layers.length + 1}`,
      objects: [],
      visible: true,
      locked: false,
      opacity: 1
    }

    updateScene({
      layers: [...currentScene.layers, newLayer]
    })

    setSelectedLayer(newLayer.id)
    announce('Layer added')
  }, [currentScene.layers, updateScene, announce])

  // Update layer
  const updateLayer = useCallback((layerId: string, updates: Partial<SpatialLayer>) => {
    updateScene({
      layers: currentScene.layers.map(layer =>
        layer.id === layerId ? { ...layer, ...updates } : layer
      )
    })
  }, [currentScene.layers, updateScene])

  // Delete layer
  const deleteLayer = useCallback((layerId: string) => {
    updateScene({
      layers: currentScene.layers.filter(layer => layer.id !== layerId)
    })
    setSelectedLayer(null)
    announce('Layer deleted')
  }, [currentScene.layers, updateScene, announce])

  // Export scene
  const exportScene = useCallback(() => {
    const exportData = {
      scene: currentScene,
      exportTime: new Date(),
      format: 'json'
    }

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${currentScene.name.replace(/\s+/g, '-').toLowerCase()}-3d-scene.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)

    announce('3D scene exported')
  }, [currentScene, announce])

  const handleCloudSave = async () => {
    setIsSaving(true)
    try {
      const response = await fetch('/api/ai-docs/save', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          id: docId || undefined,
          title: currentScene.name || 'Untitled 3D Scene',
          type: 'spatial_3d', // Specialized type
          content: currentScene
        })
      })

      if (!response.ok) throw new Error('Save failed')
      
      const data = await response.json()
      if (data.success) {
        setDocId(data.id)
        toast({
          title: 'Scene Saved',
          description: 'Your 3D spatial workspace has been securely saved to the cloud.'
        })
        const url = new URL(window.location.href)
        url.searchParams.set('id', data.id)
        window.history.replaceState({}, '', url.toString())
      }
    } catch (error) {
      toast({
        title: 'Save Failed',
        description: 'Failed to save 3D scene to cloud. Please try again.',
        variant: 'destructive'
      })
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="h-screen bg-[var(--dark)] text-[var(--text)] flex flex-col">
      {/* Header */}
      {/* DesignOS Global Nav */}
      <SkipLink />
      <Navigation />

      {/* Workspace Header */}
      <div className="bg-[var(--dark2)] border-b border-[var(--border)] p-4 mt-16">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <h1 className="text-xl font-bold flex items-center gap-2 text-[var(--gold)]">
              <BoxIcon className="w-6 h-6" />
              Spatial Workspace
            </h1>
            
            <input
              type="text"
              value={currentScene.name}
              onChange={(e) => updateScene({ name: e.target.value })}
              className="px-3 py-1 bg-[var(--dark)] border border-[var(--border)] rounded text-sm text-[var(--text)] focus:border-[var(--gold)] outline-none"
            />
          </div>

          {/* Transform Toolbar */}
          <div className="flex items-center gap-1 bg-[var(--dark)]/50 p-1 rounded-lg border border-[var(--border)]">
             <TransformButton 
              icon={<MousePointer2 className="w-4 h-4" />} 
              active={transformMode === 'none'} 
              onClick={() => setTransformMode('none')} 
              label="Select"
            />
            <div className="w-px h-4 bg-[var(--border)] mx-1" />
            <TransformButton 
              icon={<Move className="w-4 h-4" />} 
              active={transformMode === 'translate'} 
              onClick={() => setTransformMode('translate')} 
              label="Move"
            />
            <TransformButton 
              icon={<RotateCw className="w-4 h-4" />} 
              active={transformMode === 'rotate'} 
              onClick={() => setTransformMode('rotate')} 
              label="Rotate"
            />
            <TransformButton 
              icon={<Maximize className="w-4 h-4" />} 
              active={transformMode === 'scale'} 
              onClick={() => setTransformMode('scale')} 
              label="Scale"
            />
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => setShowSettings(!showSettings)}
              className={`p-2 rounded transition-colors ${showSettings ? 'bg-[var(--gold)] text-[var(--dark)]' : 'bg-[var(--dark)] text-[var(--text-muted)] hover:bg-[var(--mid)] border border-[var(--border)]'}`}
              title="Global Settings"
            >
              <SettingsIcon className="w-4 h-4" />
            </button>
            
            <button
              onClick={handleCloudSave}
              disabled={isSaving}
              className="flex items-center gap-2 px-4 py-2 bg-[var(--gold)] text-[var(--dark)] hover:bg-[var(--gold-light)] rounded font-medium text-sm transition-all disabled:opacity-50"
            >
              {isSaving ? (
                <div className="w-4 h-4 border-2 border-[var(--dark)] border-t-transparent rounded-full animate-spin" />
              ) : (
                <Sparkles className="w-4 h-4" />
              )}
              {isSaving ? 'Saving...' : 'Save to Cloud'}
            </button>

            <button
              onClick={exportScene}
              className="flex items-center gap-2 px-4 py-2 bg-[var(--dark1)] hover:bg-[var(--mid)] text-[var(--text)] rounded text-sm transition-colors border border-[var(--border)]"
            >
              <Download className="w-4 h-4" />
              Export
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex">
        {/* Left Sidebar - Objects & Layers */}
        {(showLayers || showProperties) && (
          <div className="w-80 bg-[var(--dark2)] border-r border-[var(--border)] flex flex-col">
            {/* Tab Navigation */}
            <div className="flex border-b border-[var(--border)]">
              <button
                onClick={() => setActiveTab('objects')}
                className={`flex-1 px-4 py-2 text-sm transition-colors ${
                  activeTab === 'objects' ? 'bg-[var(--dark1)] text-[var(--gold)] border-b border-[var(--gold)]' : 'bg-[var(--dark2)] text-[var(--text-muted)] hover:text-[var(--text)]'
                }`}
              >
                Objects
              </button>
              <button
                onClick={() => setActiveTab('layers')}
                className={`flex-1 px-4 py-2 text-sm transition-colors ${
                  activeTab === 'layers' ? 'bg-[var(--dark1)] text-[var(--gold)] border-b border-[var(--gold)]' : 'bg-[var(--dark2)] text-[var(--text-muted)] hover:text-[var(--text)]'
                }`}
              >
                Layers
              </button>
              <button
                onClick={() => setActiveTab('settings')}
                className={`flex-1 px-4 py-2 text-sm transition-colors ${
                  activeTab === 'settings' ? 'bg-[var(--dark1)] text-[var(--gold)] border-b border-[var(--gold)]' : 'bg-[var(--dark2)] text-[var(--text-muted)] hover:text-[var(--text)]'
                }`}
              >
                Settings
              </button>
            </div>

            {/* Tab Content */}
            <div className="flex-1 overflow-y-auto p-4">
              {activeTab === 'objects' && (
                <div className="space-y-4">
                  {/* Add Objects */}
                  <div>
                    <h3 className="text-sm font-medium mb-3">Add Object</h3>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        { type: 'box', icon: <BoxIcon className="w-4 h-4" /> },
                        { type: 'sphere', icon: <Globe className="w-4 h-4" /> },
                        { type: 'cylinder', icon: <BoxIcon className="w-4 h-4" /> },
                        { type: 'cone', icon: <BoxIcon className="w-4 h-4" /> },
                        { type: 'torus', icon: <BoxIcon className="w-4 h-4" /> },
                        { type: 'text', icon: <Sparkles className="w-4 h-4" /> },
                        { type: 'ai-agent', icon: <Bot className="w-4 h-4" /> }
                      ].map(({ type, icon }) => (
                        <button
                          key={type}
                          onClick={() => addObject(type as any)}
                          className="flex items-center gap-2 px-3 py-2 bg-[var(--dark1)] hover:bg-[var(--mid)] rounded text-sm transition-colors border border-[var(--border)]"
                        >
                          {icon}
                          <span className="capitalize">{type}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Objects List */}
                  <div>
                    <h3 className="text-sm font-medium mb-3">Objects ({currentScene.objects.length})</h3>
                    <div className="space-y-2">
                      {currentScene.objects.map(object => (
                        <div
                          key={object.id}
                          className={`p-3 rounded cursor-pointer transition-all border ${
                            selectedObject === object.id 
                              ? 'bg-[var(--dark1)] border-[var(--gold)]/50' 
                              : 'bg-[var(--dark2)] border-[var(--border)] hover:border-[var(--gold)]/20'
                          }`}
                          onClick={() => setSelectedObject(object.id === selectedObject ? null : object.id)}
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-sm">{object.name}</span>
                            <div className="flex items-center space-x-1">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation()
                                  updateObject(object.id, { visible: !object.visible })
                                }}
                                className="text-xs"
                              >
                                {object.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                              </button>
                              
                              <button
                                onClick={(e) => {
                                  e.stopPropagation()
                                  updateObject(object.id, { locked: !object.locked })
                                }}
                                className={`p-1 rounded transition-colors ${object.locked ? 'text-[var(--gold)] bg-[var(--gold)]/10' : 'text-[var(--text-muted)] hover:text-[var(--text)]'}`}
                              >
                                {object.locked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                              </button>
                              
                              <button
                                onClick={(e) => {
                                  e.stopPropagation()
                                  deleteObject(object.id)
                                }}
                                className="text-xs text-red-400"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'layers' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-medium">Layers</h3>
                    <button
                      onClick={addLayer}
                      className="px-2 py-1 bg-blue-600 hover:bg-blue-700 rounded text-xs"
                    >
                      Add Layer
                    </button>
                  </div>

                  <div className="space-y-2">
                    {currentScene.layers.map(layer => (
                      <div
                        key={layer.id}
                        className={`p-3 rounded cursor-pointer border transition-all ${
                          selectedLayer === layer.id 
                            ? 'bg-[var(--dark1)] border-[var(--gold)]/50' 
                            : 'bg-[var(--dark2)] border-[var(--border)] hover:border-[var(--gold)]/20'
                        }`}
                        onClick={() => setSelectedLayer(layer.id === selectedLayer ? null : layer.id)}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-sm">{layer.name}</span>
                          <div className="flex items-center space-x-1">
                            <button
                              onClick={(e) => {
                                e.stopPropagation()
                                updateLayer(layer.id, { visible: !layer.visible })
                              }}
                              className={`p-1 rounded transition-colors ${layer.visible ? 'text-[var(--gold)]' : 'text-[var(--text-muted)]'}`}
                            >
                              {layer.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                            </button>
                            
                            <button
                              onClick={(e) => {
                                e.stopPropagation()
                                updateLayer(layer.id, { locked: !layer.locked })
                              }}
                              className={`p-1 rounded transition-colors ${layer.locked ? 'text-[var(--gold)] bg-[var(--gold)]/10' : 'text-[var(--text-muted)] hover:text-[var(--text)]'}`}
                            >
                              {layer.locked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                            </button>
                            
                            <button
                              onClick={(e) => {
                                e.stopPropagation()
                                deleteLayer(layer.id)
                              }}
                              className="p-1 rounded hover:bg-rose-500/10 text-rose-500 transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'settings' && (
                <div className="space-y-4">
                  <div>
                    <h3 className="text-sm font-medium mb-3 flex items-center gap-2">
                       <Monitor className="w-4 h-4 text-[var(--gold)]" />
                       Graphics Performance
                    </h3>
                    <div className="space-y-3 p-3 bg-[var(--dark1)] border border-[var(--border)] rounded-lg">
                       <div className="flex items-center justify-between">
                          <span className="text-xs text-[var(--text-muted)]">Device Tier</span>
                          <span className="text-xs font-bold uppercase text-[var(--gold)]">
                            {usePerformance.getState().qualityTier}
                          </span>
                       </div>
                       <div className="grid grid-cols-3 gap-1">
                          {(['low', 'medium', 'high'] as const).map(tier => (
                            <button
                              key={tier}
                              onClick={() => usePerformance.getState().setQualityTier(tier)}
                              className={`px-2 py-1 text-[10px] rounded border transition-all ${
                                usePerformance.getState().qualityTier === tier 
                                  ? 'bg-[var(--gold)] text-[var(--dark)] border-[var(--gold)]' 
                                  : 'bg-[var(--dark2)] text-[var(--text-muted)] border-[var(--border)] hover:border-[var(--gold)]/50'
                              }`}
                            >
                              {tier.toUpperCase()}
                            </button>
                          ))}
                       </div>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <div>
                      <h3 className="text-sm font-medium mb-3 flex items-center gap-2">
                        <Globe className="w-4 h-4 text-[var(--gold)]" />
                        Environment
                      </h3>
                      
                      <div className="space-y-4 pl-4 border-l border-[var(--border)]">
                        <div>
                          <h4 className="text-xs font-bold uppercase tracking-widest text-[var(--text-muted)] mb-3">Lighting</h4>
                          <select
                            value={currentScene.lighting}
                            onChange={(e) => updateScene({ lighting: e.target.value as any })}
                            className="w-full px-3 py-2 bg-[var(--dark)] border border-[var(--border)] text-[var(--text)] rounded-lg text-sm"
                          >
                            <option value="basic">Basic Lighting</option>
                            <option value="three-point">Three Point Studio</option>
                            <option value="studio">Production Studio</option>
                            <option value="natural">Natural Daylight</option>
                          </select>
                        </div>

                        <div>
                          <h4 className="text-xs font-bold uppercase tracking-widest text-[var(--text-muted)] mb-3">Grid System</h4>
                          <div className="space-y-3">
                            <label className="flex items-center space-x-3 cursor-pointer group">
                              <input
                                type="checkbox"
                                checked={currentScene.grid.visible}
                                onChange={(e) => updateScene({
                                  grid: { ...currentScene.grid, visible: e.target.checked }
                                })}
                                className="w-4 h-4 rounded border-[var(--border)] bg-[var(--dark)] text-[var(--gold)] focus:ring-[var(--gold)]"
                              />
                              <span className="text-sm group-hover:text-[var(--gold)] transition-colors">Show Grid Helper</span>
                            </label>
                            
                            <div className="grid grid-cols-2 gap-3">
                              <div>
                                <label className="block text-[10px] uppercase font-black tracking-widest text-[var(--text-muted)] mb-1">Scale</label>
                                <input
                                  type="number"
                                  value={currentScene.grid.size}
                                  onChange={(e) => updateScene({
                                    grid: { ...currentScene.grid, size: parseFloat(e.target.value) }
                                  })}
                                  className="w-full px-3 py-2 bg-[var(--dark)] border border-[var(--border)] text-[var(--text)] rounded-lg text-sm"
                                  min="1"
                                  max="50"
                                />
                              </div>
                              
                              <div>
                                <label className="block text-[10px] uppercase font-black tracking-widest text-[var(--text-muted)] mb-1">Chroma</label>
                                <input
                                  type="color"
                                  value={currentScene.grid.color}
                                  onChange={(e) => updateScene({
                                    grid: { ...currentScene.grid, color: e.target.value }
                                  })}
                                  className="w-full h-9 bg-[var(--dark1)] border border-[var(--border)] rounded-lg cursor-pointer"
                                />
                              </div>
                            </div>
                          </div>
                        </div>

                        <div>
                          <h4 className="text-xs font-bold uppercase tracking-widest text-[var(--text-muted)] mb-3">Optics</h4>
                          <div>
                            <label className="block text-[10px] uppercase font-black tracking-widest text-[var(--text-muted)] mb-1 text-center">FOV: {currentScene.camera.fov}°</label>
                            <input
                              type="range"
                              value={currentScene.camera.fov}
                              onChange={(e) => updateScene({
                                camera: { ...currentScene.camera, fov: parseFloat(e.target.value) }
                              })}
                              className="w-full accent-[var(--gold)] h-1.5 bg-[var(--dark1)] rounded-lg appearance-none cursor-pointer"
                              min="30"
                              max="120"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* 3D Canvas */}
        <div className="flex-1 relative">
          {currentScene && currentScene.camera ? (
            <Suspense fallback={
              <div className="absolute inset-0 flex items-center justify-center bg-gray-900 text-[var(--gold)]">
                <div className="flex flex-col items-center gap-4">
                  <div className="w-8 h-8 border-4 border-[var(--gold)] border-t-transparent rounded-full animate-spin" />
                  <p className="text-sm font-medium animate-pulse">Initializing Neural Engine...</p>
                </div>
              </div>
            }>
              <Canvas
                shadows
                camera={{ 
                  position: currentScene.camera.position || [5, 5, 5], 
                  fov: currentScene.camera.fov || 75 
                }}
                gl={{ 
                  antialias: true, 
                  alpha: true, 
                  powerPreference: 'high-performance',
                  preserveDrawingBuffer: true
                }}
                className="bg-gradient-to-b from-gray-900 to-gray-800"
                onCreated={({ gl }) => {
                  gl.setClearColor('#0a0806', 0)
                }}
              >
                <SpatialScene3D
                  scene={currentScene}
                  selectedObject={selectedObject}
                  onSelect={setSelectedObject}
                  onUpdate={updateObject}
                  transformMode={transformMode}
                />
              </Canvas>
            </Suspense>
          ) : (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-900">
              <p className="text-red-400">Error: Scene data corrupted.</p>
            </div>
          )}

          {/* Canvas Controls */}
          <div className="absolute top-4 left-4 bg-[var(--dark2)] bg-opacity-90 rounded-lg p-3">
            <div className="text-xs text-gray-300 space-y-1">
              <div>🖱️ Left Click: Select object</div>
              <div>🖱️ Right Drag: Rotate camera</div>
              <div>🖱️ Scroll: Zoom in/out</div>
              <div>⌨️ Shift + Drag: Pan camera</div>
            </div>
          </div>
        </div>

        {/* Right Sidebar - Properties */}
        {showProperties && selectedObject && (
          <div className="w-80 bg-[var(--dark2)] border-l border-gray-700 p-4">
            <h3 className="text-sm font-medium mb-4">Object Properties</h3>
            
            {(() => {
              const object = currentScene.objects.find(obj => obj.id === selectedObject)
              if (!object) return null

              return (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs text-[var(--text-muted)] mb-1">Name</label>
                    <input
                      type="text"
                      value={object.name}
                      onChange={(e) => updateObject(object.id, { name: e.target.value })}
                      className="w-full px-2 py-1 bg-[var(--dark)] border-[var(--border)] text-[var(--text)]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-[var(--text-muted)] mb-1">Type</label>
                    <select
                      value={object.type}
                      onChange={(e) => updateObject(object.id, { type: e.target.value as any })}
                      className="w-full px-2 py-1 bg-[var(--dark)] border-[var(--border)] text-[var(--text)]"
                    >
                      <option value="box">Box</option>
                      <option value="sphere">Sphere</option>
                      <option value="cylinder">Cylinder</option>
                      <option value="cone">Cone</option>
                      <option value="torus">Torus</option>
                      <option value="text">Text</option>
                      <option value="ai-agent">AI Agent Object</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs text-[var(--text-muted)] mb-1">Material</label>
                    <select
                      value={object.material}
                      onChange={(e) => updateObject(object.id, { material: e.target.value as any })}
                      className="w-full px-2 py-1 bg-[var(--dark)] border-[var(--border)] text-[var(--text)]"
                    >
                      <option value="basic">Basic</option>
                      <option value="standard">Standard</option>
                      <option value="physical">Physical</option>
                      <option value="toon">Toon</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs text-[var(--text-muted)] mb-1">Color</label>
                    <input
                      type="color"
                      value={object.color}
                      onChange={(e) => updateObject(object.id, { color: e.target.value })}
                      className="w-full h-8 bg-gray-700 border border-gray-600 rounded"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-[var(--text-muted)] mb-1">Opacity</label>
                    <input
                      type="range"
                      value={object.opacity}
                      onChange={(e) => updateObject(object.id, { opacity: parseFloat(e.target.value) })}
                      className="w-full"
                      min="0"
                      max="1"
                      step="0.1"
                    />
                    <div className="text-xs text-[var(--text-muted)] text-center">{Math.round(object.opacity * 100)}%</div>
                  </div>

                  <div>
                    <label className="block text-xs text-[var(--text-muted)] mb-1">Wireframe</label>
                    <label className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={object.wireframe}
                        onChange={(e) => updateObject(object.id, { wireframe: e.target.checked })}
                        className="rounded"
                      />
                      <span className="text-sm">Enable wireframe</span>
                    </label>
                  </div>

                  {object.type === 'text' && (
                    <div>
                      <label className="block text-xs text-[var(--text-muted)] mb-1">Text Content</label>
                      <input
                        type="text"
                        value={object.text || ''}
                        onChange={(e) => updateObject(object.id, { text: e.target.value })}
                        className="w-full px-2 py-1 bg-[var(--dark)] border-[var(--border)] text-[var(--text)]"
                      />
                    </div>
                  )}

                  <div>
                    <h4 className="text-sm font-medium mb-2">Position</h4>
                    <div className="grid grid-cols-3 gap-2">
                      {['x', 'y', 'z'].map((axis, index) => (
                        <div key={axis}>
                          <label className="block text-xs text-[var(--text-muted)] mb-1">{axis.toUpperCase()}</label>
                          <input
                            type="number"
                            value={object.position[index]}
                            onChange={(e) => {
                              const newPosition = [...object.position] as [number, number, number]
                              newPosition[index] = parseFloat(e.target.value)
                              updateObject(object.id, { position: newPosition })
                            }}
                            className="w-full px-2 py-1 bg-[var(--dark)] border-[var(--border)] text-[var(--text)]"
                            step="0.1"
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h4 className="text-sm font-medium mb-2">Rotation</h4>
                    <div className="grid grid-cols-3 gap-2">
                      {['x', 'y', 'z'].map((axis, index) => (
                        <div key={axis}>
                          <label className="block text-xs text-[var(--text-muted)] mb-1">{axis.toUpperCase()}</label>
                          <input
                            type="number"
                            value={object.rotation[index]}
                            onChange={(e) => {
                              const newRotation = [...object.rotation] as [number, number, number]
                              newRotation[index] = parseFloat(e.target.value)
                              updateObject(object.id, { rotation: newRotation })
                            }}
                            className="w-full px-2 py-1 bg-[var(--dark)] border-[var(--border)] text-[var(--text)]"
                            step="0.1"
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h4 className="text-sm font-medium mb-2">Scale</h4>
                    <div className="grid grid-cols-3 gap-2">
                      {['x', 'y', 'z'].map((axis, index) => (
                        <div key={axis}>
                          <label className="block text-xs text-[var(--text-muted)] mb-1">{axis.toUpperCase()}</label>
                          <input
                            type="number"
                            value={object.scale[index]}
                            onChange={(e) => {
                              const newScale = [...object.scale] as [number, number, number]
                              newScale[index] = parseFloat(e.target.value)
                              updateObject(object.id, { scale: newScale })
                            }}
                            className="w-full px-2 py-1 bg-[var(--dark)] border-[var(--border)] text-[var(--text)]"
                            step="0.1"
                            min="0.1"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )
            })()}
          </div>
        )}
      </div>

      {/* Accessibility */}
      <div className="sr-only" role="status" aria-live="polite">
        3D Spatial Workspace loaded. Use mouse to navigate and interact with 3D objects.
        {selectedObject && `Selected: ${currentScene.objects.find(obj => obj.id === selectedObject)?.name}`}
      </div>
    </div>
  )
}

