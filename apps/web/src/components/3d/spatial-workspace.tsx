'use client'

import React, { useState, useCallback, useRef, useEffect, useMemo, Suspense } from 'react'
import { Canvas, useFrame, useThree, ThreeEvent } from '@react-three/fiber'
import { 
  OrbitControls, PerspectiveCamera, Environment, Grid, Box, Sphere, Cylinder, Cone, Torus, 
  Text3D, Center, TransformControls, GizmoHelper, GizmoViewport, ContactShadows, Float
} from '@react-three/drei'
import { EffectComposer, SelectiveBloom, Noise, Vignette } from '@react-three/postprocessing'
import { Physics, RigidBody, CuboidCollider } from '@react-three/rapier'
import { motion, AnimatePresence } from 'framer-motion'
import * as THREE from 'three'
import { useScreenReader } from '@/hooks/use-accessibility'
import { useToast } from '@/hooks/use-toast'
import { 
  Sparkles, Download, Box as BoxIcon, 
  Move, RotateCw, Maximize, MousePointer2,
  Trash2, Cpu,
  PanelLeftClose, PanelRightClose, PanelLeft, PanelRight
} from 'lucide-react'
import { Navigation } from '@/components/navigation'
import { SkipLink } from '@/components/accessibility/skip-link'
import { usePerformance } from '@/lib/performance-manager'
import { Component3DLibrary } from './Component3DLibrary'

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
  const [leftSidebarCollapsed, setLeftSidebarCollapsed] = useState(false)
  const [rightSidebarCollapsed, setRightSidebarCollapsed] = useState(false)
  const [activeTab, setActiveTab] = useState<'objects' | 'layers' | 'settings'>('objects')
  
  const { announce } = useScreenReader()

  useEffect(() => {
    const handleGlobalCommand = (e: any) => {
      const { action, params } = e.detail || {}
      if (!action) return
      switch (action) {
        case 'addObject':
          addObject(params?.type || 'box')
          break
        case 'deleteSelected':
          if (selectedObject) deleteObject(selectedObject)
          break
      }
    }
    window.addEventListener('designos-command', handleGlobalCommand)
    return () => window.removeEventListener('designos-command', handleGlobalCommand)
  }, [selectedObject, currentScene.objects.length])

  const updateScene = useCallback((updates: Partial<SpatialScene>) => {
    const updatedScene = { ...currentScene, ...updates }
    setCurrentScene(updatedScene)
    onSceneUpdate?.(updatedScene)
  }, [currentScene, onSceneUpdate])

  const addObject = useCallback((type: SpatialObject['type']) => {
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
    updateScene({ objects: [...currentScene.objects, newObject] })
    setSelectedObject(newObject.id)
  }, [currentScene.objects, updateScene])

  const updateObject = useCallback((objectId: string, updates: Partial<SpatialObject>) => {
    updateScene({
      objects: currentScene.objects.map(obj => obj.id === objectId ? { ...obj, ...updates } : obj)
    })
  }, [currentScene.objects, updateScene])

  const deleteObject = useCallback((objectId: string) => {
    updateScene({ objects: currentScene.objects.filter(obj => obj.id !== objectId) })
    setSelectedObject(null)
  }, [currentScene.objects, updateScene])

  const handleCloudSave = async () => {
    setIsSaving(true)
    try {
      const response = await fetch('/api/ai-docs/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: docId || undefined, title: currentScene.name, type: 'spatial_3d', content: currentScene })
      })
      const data = await response.json()
      if (data.success) {
        setDocId(data.id)
        toast({ title: 'Scene Secured', description: 'Your 3D spatial intelligence has been backed up.' })
      }
    } catch (error) {
      toast({ title: 'Save Failed', variant: 'destructive' })
    } finally { setIsSaving(false) }
  }

  const exportScene = () => {
    const blob = new Blob([JSON.stringify(currentScene, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `scene.json`
    a.click()
  }

  return (
    <div className="h-screen bg-[var(--dark)] text-[var(--text)] flex flex-col overflow-hidden">
      <SkipLink />
      <Navigation />

      <div className="bg-[var(--dark2)] border-b border-[var(--border)] p-4 mt-16 z-30">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <h1 className="text-xl font-bold flex items-center gap-2 text-[var(--gold)]">
              <BoxIcon className="w-6 h-6" />
              Spatial Studio
            </h1>
            <input
              type="text"
              value={currentScene.name}
              onChange={(e) => updateScene({ name: e.target.value })}
              className="px-3 py-1 bg-[var(--dark)] border border-[var(--border)] rounded text-sm text-[var(--text)] focus:border-[var(--gold)] outline-none"
            />
          </div>

          <div className="flex items-center gap-1 bg-[var(--dark)]/50 p-1 rounded-lg border border-[var(--border)]">
             <TransformButton icon={<MousePointer2 className="w-4 h-4" />} active={transformMode === 'none'} onClick={() => setTransformMode('none')} label="Select" />
             <TransformButton icon={<Move className="w-4 h-4" />} active={transformMode === 'translate'} onClick={() => setTransformMode('translate')} label="Move" />
             <TransformButton icon={<RotateCw className="w-4 h-4" />} active={transformMode === 'rotate'} onClick={() => setTransformMode('rotate')} label="Rotate" />
             <TransformButton icon={<Maximize className="w-4 h-4" />} active={transformMode === 'scale'} onClick={() => setTransformMode('scale')} label="Scale" />
             <div className="w-px h-4 bg-[var(--border)] mx-1" />
             <button onClick={() => setLeftSidebarCollapsed(!leftSidebarCollapsed)} className="p-2 rounded text-[var(--gold)]">
               {!leftSidebarCollapsed ? <PanelLeftClose className="w-4 h-4" /> : <PanelLeft className="w-4 h-4" />}
             </button>
             <button onClick={() => setRightSidebarCollapsed(!rightSidebarCollapsed)} className="p-2 rounded text-[var(--gold)]">
               {!rightSidebarCollapsed ? <PanelRightClose className="w-4 h-4" /> : <PanelRight className="w-4 h-4" />}
             </button>
          </div>

          <div className="flex items-center space-x-2">
            <button onClick={handleCloudSave} disabled={isSaving} className="flex items-center gap-2 px-4 py-2 bg-[var(--gold)] text-[var(--dark)] rounded shadow-lg">
              <Sparkles className="w-4 h-4" /> Sync Cloud
            </button>
            <button onClick={exportScene} className="px-4 py-2 bg-[var(--dark1)] border border-[var(--border)] rounded">Export</button>
          </div>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden relative">
        <motion.div animate={{ width: leftSidebarCollapsed ? 0 : 300, opacity: leftSidebarCollapsed ? 0 : 1 }} className="bg-[var(--dark2)] border-r border-[var(--border)] flex flex-col z-20">
          <div className="flex border-b border-[var(--border)] bg-black">
            {['objects', 'layers', 'settings'].map(tab => (
              <button key={tab} onClick={() => setActiveTab(tab as any)} className={`flex-1 p-3 text-[10px] font-black uppercase tracking-widest ${activeTab === tab ? 'text-[var(--gold)] border-b-2 border-[var(--gold)]' : 'text-gray-500'}`}>{tab}</button>
            ))}
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-6">
            {activeTab === 'objects' && (
              <>
                <div className="grid grid-cols-2 gap-2">
                  {['box', 'sphere', 'cone', 'torus'].map(type => (
                    <button key={type} onClick={() => addObject(type as any)} className="p-4 bg-white/5 border border-white/5 rounded-xl hover:border-[var(--gold)]">{type}</button>
                  ))}
                </div>
                <div className="space-y-1">
                  {currentScene.objects.map(obj => (
                    <div key={obj.id} onClick={() => setSelectedObject(obj.id)} className={`p-2 rounded flex justify-between ${selectedObject === obj.id ? 'bg-[var(--gold)]/10 text-[var(--gold)] border border-[var(--gold)]/20' : ''}`}>
                      <span>{obj.name}</span>
                      <button onClick={() => deleteObject(obj.id)}><Trash2 className="w-3 h-3 text-red-500" /></button>
                    </div>
                  ))}
                </div>
              </>
            )}
            {activeTab === 'settings' && (
               <div className="space-y-4">
                 <div><label className="text-[10px] text-gray-500">Grid Size</label><input type="number" value={currentScene.grid.size} onChange={e => updateScene({ grid: { ...currentScene.grid, size: +e.target.value } })} className="w-full bg-black p-2 border border-white/10" /></div>
               </div>
            )}
          </div>
        </motion.div>

        <div className="flex-1 relative bg-[#050505]">
          <Suspense fallback={<div className="h-full flex items-center justify-center">Loading...</div>}>
            <Canvas shadows gl={{ antialias: true }}>
              <SpatialScene3D scene={currentScene} selectedObject={selectedObject} onSelect={setSelectedObject} onUpdate={updateObject} transformMode={transformMode} />
            </Canvas>
          </Suspense>
        </div>

        <motion.div animate={{ width: rightSidebarCollapsed ? 0 : 300, opacity: rightSidebarCollapsed ? 0 : 1 }} className="bg-[var(--dark2)] border-l border-[var(--border)] flex flex-col z-20">
          <div className="p-4 border-b border-[var(--border)] bg-black font-black text-[10px] uppercase text-[var(--gold)]">Inspector</div>
          <div className="flex-1 overflow-y-auto p-4">
            {!selectedObject ? <div className="h-full flex items-center justify-center opacity-40 text-[10px]">Select an entity</div> : (
              (() => {
                const obj = currentScene.objects.find(o => o.id === selectedObject)
                if (!obj) return null
                return (
                  <div className="space-y-6">
                    <div><label className="text-[8px] text-gray-500">Name</label><input type="text" value={obj.name} onChange={e => updateObject(obj.id, { name: e.target.value })} className="w-full bg-black p-2 border border-white/5" /></div>
                    <div className="grid grid-cols-3 gap-2">
                      {['X', 'Y', 'Z'].map((axis, i) => (
                        <div key={axis}><label className="text-[8px] text-gray-500">{axis}</label><input type="number" value={obj.position[i]} onChange={e => { const p = [...obj.position]; p[i] = +e.target.value; updateObject(obj.id, { position: p as any }) }} className="w-full bg-black p-2 border border-white/5" /></div>
                      ))}
                    </div>
                  </div>
                )
              })()
            )}
          </div>
        </motion.div>
      </div>
    </div>
  )
}
