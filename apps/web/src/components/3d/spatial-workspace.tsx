// @ts-nocheck
'use client'

import React, { useState, useCallback, useRef, useEffect, useMemo } from 'react'
import { Canvas, useFrame, useThree, ThreeEvent } from '@react-three/fiber'
import { OrbitControls, PerspectiveCamera, Environment, Grid, Box, Sphere, Cylinder, Cone, Torus, Text3D, Center } from '@react-three/drei'
import { motion, AnimatePresence } from 'framer-motion'
import * as THREE from 'three'
import { useScreenReader } from '@/hooks/use-accessibility'
import { useToast } from '@/hooks/use-toast'
import { Sparkles, Save, Download, Settings as SettingsIcon, Layers, Box as BoxIcon, Info } from 'lucide-react'
import { Navigation } from '@/components/navigation'
import { SkipLink } from '@/components/accessibility/skip-link'

interface SpatialObject {
  id: string
  name: string
  type: 'box' | 'sphere' | 'cylinder' | 'cone' | 'torus' | 'text' | 'custom'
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
}

interface SpatialWorkspaceProps {
  scene?: SpatialScene
  onSceneUpdate?: (scene: SpatialScene) => void
  enableCollaboration?: boolean
  enableVR?: boolean
  maxObjects?: number
}

// 3D Object Component
function SpatialObject3D({ object, isSelected, onSelect, onUpdate }: {
  object: SpatialObject
  isSelected: boolean
  onSelect: (id: string) => void
  onUpdate: (id: string, updates: Partial<SpatialObject>) => void
}) {
  const meshRef = useRef<THREE.Mesh>(null)
  const [hovered, setHovered] = useState(false)

  useFrame((state) => {
    if (meshRef.current && !object.locked) {
      // Add subtle animation when selected
      if (isSelected) {
        meshRef.current.rotation.y += 0.01
      }
    }
  })

  const handleClick = useCallback((e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation()
    onSelect(object.id)
  }, [object.id, onSelect])

  const geometry = useMemo(() => {
    switch (object.type) {
      case 'box':
        return <boxGeometry args={[1, 1, 1]} />
      case 'sphere':
        return <sphereGeometry args={[0.5, 32, 32]} />
      case 'cylinder':
        return <cylinderGeometry args={[0.5, 0.5, 1, 32]} />
      case 'cone':
        return <coneGeometry args={[0.5, 1, 32]} />
      case 'torus':
        return <torusGeometry args={[0.5, 0.2, 16, 100]} />
      case 'text':
        return null // Text handled separately
      default:
        return <boxGeometry args={[1, 1, 1]} />
    }
  }, [object.type])

  const material = useMemo(() => {
    const materialProps = {
      color: object.color,
      opacity: object.opacity,
      transparent: object.opacity < 1,
      wireframe: object.wireframe
    }

    switch (object.material) {
      case 'basic':
        return <meshBasicMaterial {...materialProps} />
      case 'standard':
        return <meshStandardMaterial {...materialProps} />
      case 'physical':
        return <meshPhysicalMaterial {...materialProps} />
      case 'toon':
        return <meshToonMaterial {...materialProps} />
      default:
        return <meshStandardMaterial {...materialProps} />
    }
  }, [object.color, object.opacity, object.wireframe, object.material])

  if (!object.visible) return null

  if (object.type === 'text' && object.text) {
    return (
      <Center position={object.position}>
        <Text3D
          ref={meshRef}
          font="/fonts/helvetiker_regular.typeface.json"
          size={0.5}
          height={0.2}
          curveSegments={12}
          bevelEnabled
          bevelThickness={0.02}
          bevelSize={0.02}
          bevelOffset={0}
          bevelSegments={5}
          onClick={handleClick}
          onPointerOver={() => setHovered(true)}
          onPointerOut={() => setHovered(false)}
        >
          {object.text}
          {material}
        </Text3D>
      </Center>
    )
  }

  return (
    <mesh
      ref={meshRef}
      position={object.position}
      rotation={object.rotation}
      scale={object.scale}
      onClick={handleClick}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
    >
      {geometry}
      {material}
      {isSelected && (
        <lineSegments>
          <edgesGeometry args={[new THREE.BoxGeometry(1.1, 1.1, 1.1)]} />
          <lineBasicMaterial color="#c9a96e" linewidth={2} />
        </lineSegments>
      )}
    </mesh>
  )
}

// Scene Component
function SpatialScene3D({ scene, selectedObject, onSelect, onUpdate }: {
  scene: SpatialScene
  selectedObject: string | null
  onSelect: (id: string) => void
  onUpdate: (id: string, updates: Partial<SpatialObject>) => void
}) {
  const { camera } = useThree()

  useEffect(() => {
    if (camera && camera instanceof THREE.PerspectiveCamera) {
      camera.position.set(...scene.camera.position)
      camera.fov = scene.camera.fov
      camera.updateProjectionMatrix()
    }
  }, [camera, scene.camera])

  return (
    <>
      {/* Camera */}
      <PerspectiveCamera makeDefault position={scene.camera.position} fov={scene.camera.fov} />
      
      {/* Controls */}
      <OrbitControls target={scene.camera.target} enableDamping dampingFactor={0.05} />
      
      {/* Environment */}
      <Environment preset={scene.environment} />
      
      {/* Grid */}
      {scene.grid.visible && (
        <Grid
          args={[scene.grid.size, scene.grid.divisions]}
          cellColor={scene.grid.color}
          sectionColor={scene.grid.color}
          fadeDistance={50}
          fadeStrength={1}
          followCamera={false}
          infiniteGrid={true}
        />
      )}
      
      {/* Lighting */}
      {scene.lighting === 'basic' && (
        <>
          <ambientLight intensity={0.5} />
          <directionalLight position={[10, 10, 5]} intensity={1} />
        </>
      )}
      
      {scene.lighting === 'three-point' && (
        <>
          <ambientLight intensity={0.3} />
          <directionalLight position={[10, 10, 5]} intensity={0.8} />
          <directionalLight position={[-10, -10, -5]} intensity={0.4} />
          <directionalLight position={[0, 10, 0]} intensity={0.6} />
        </>
      )}
      
      {scene.lighting === 'studio' && (
        <>
          <ambientLight intensity={0.2} />
          <directionalLight position={[5, 5, 5]} intensity={1} castShadow />
          <directionalLight position={[-5, 5, -5]} intensity={0.5} />
          <pointLight position={[0, 10, 0]} intensity={0.8} />
        </>
      )}
      
      {scene.lighting === 'natural' && (
        <>
          <ambientLight intensity={0.4} />
          <directionalLight position={[10, 20, 10]} intensity={1.2} castShadow />
          <directionalLight position={[-10, 5, -10]} intensity={0.3} color="#87CEEB" />
        </>
      )}
      
      {/* Objects */}
      {scene.objects.map(object => (
        <SpatialObject3D
          key={object.id}
          object={object}
          isSelected={selectedObject === object.id}
          onSelect={onSelect}
          onUpdate={onUpdate}
        />
      ))}
    </>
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
      camera: {
        position: [5, 5, 5],
        target: [0, 0, 0],
        fov: 75
      },
      grid: {
        visible: true,
        size: 10,
        divisions: 10,
        color: '#444444'
      }
    }
  )

  const [isSaving, setIsSaving] = useState(false)
  const [docId, setDocId] = useState<string | null>(initialData?.id || null)
  const [selectedObject, setSelectedObject] = useState<string | null>(null)
  const { toast } = useToast()
  const [selectedLayer, setSelectedLayer] = useState<string | null>(null)
  const [showProperties, setShowProperties] = useState(true)
  const [showLayers, setShowLayers] = useState(true)
  const [showSettings, setShowSettings] = useState(false)
  const [activeTab, setActiveTab] = useState<'objects' | 'layers' | 'settings'>('objects')
  
  const { announce } = useScreenReader()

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
              className="px-3 py-1 bg-gray-700 border border-gray-600 rounded text-sm text-[var(--text)] focus:border-[var(--gold)] outline-none"
            />
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => setShowSettings(!showSettings)}
              className={`p-2 rounded transition-colors ${showSettings ? 'bg-[var(--gold)] text-[var(--dark)]' : 'bg-gray-700 text-gray-300 hover:bg-gray-650'}`}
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
              className="flex items-center gap-2 px-4 py-2 bg-gray-700 hover:bg-gray-600 text-[var(--text)] rounded text-sm transition-colors border border-gray-600"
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
          <div className="w-80 bg-gray-800 border-r border-gray-700 flex flex-col">
            {/* Tab Navigation */}
            <div className="flex border-b border-gray-700">
              <button
                onClick={() => setActiveTab('objects')}
                className={`flex-1 px-4 py-2 text-sm ${
                  activeTab === 'objects' ? 'bg-gray-700' : 'bg-gray-800'
                }`}
              >
                Objects
              </button>
              <button
                onClick={() => setActiveTab('layers')}
                className={`flex-1 px-4 py-2 text-sm ${
                  activeTab === 'layers' ? 'bg-gray-700' : 'bg-gray-800'
                }`}
              >
                Layers
              </button>
              <button
                onClick={() => setActiveTab('settings')}
                className={`flex-1 px-4 py-2 text-sm ${
                  activeTab === 'settings' ? 'bg-gray-700' : 'bg-gray-800'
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
                      {['box', 'sphere', 'cylinder', 'cone', 'torus', 'text'].map(type => (
                        <button
                          key={type}
                          onClick={() => addObject(type as SpatialObject['type'])}
                          className="px-3 py-2 bg-gray-700 hover:bg-gray-600 rounded text-sm"
                        >
                          {type.charAt(0).toUpperCase() + type.slice(1)}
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
                          className={`p-3 rounded cursor-pointer ${
                            selectedObject === object.id ? 'bg-gray-700' : 'bg-gray-800'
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
                                {object.visible ? '👁️' : '👁️‍🗨️'}
                              </button>
                              
                              <button
                                onClick={(e) => {
                                  e.stopPropagation()
                                  updateObject(object.id, { locked: !object.locked })
                                }}
                                className="text-xs"
                              >
                                {object.locked ? '🔒' : '🔓'}
                              </button>
                              
                              <button
                                onClick={(e) => {
                                  e.stopPropagation()
                                  deleteObject(object.id)
                                }}
                                className="text-xs text-red-400"
                              >
                                🗑️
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
                        className={`p-3 rounded cursor-pointer ${
                          selectedLayer === layer.id ? 'bg-gray-700' : 'bg-gray-800'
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
                              className="text-xs"
                            >
                              {layer.visible ? '👁️' : '👁️‍🗨️'}
                            </button>
                            
                            <button
                              onClick={(e) => {
                                e.stopPropagation()
                                updateLayer(layer.id, { locked: !layer.locked })
                              }}
                              className="text-xs"
                            >
                              {layer.locked ? '🔒' : '🔓'}
                            </button>
                            
                            <button
                              onClick={(e) => {
                                e.stopPropagation()
                                deleteLayer(layer.id)
                              }}
                              className="text-xs text-red-400"
                            >
                              🗑️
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
                    <h3 className="text-sm font-medium mb-3">Environment</h3>
                    <select
                      value={currentScene.environment}
                      onChange={(e) => updateScene({ environment: e.target.value as any })}
                      className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-sm"
                    >
                      <option value="studio">Studio</option>
                      <option value="city">City</option>
                      <option value="dawn">Dawn</option>
                      <option value="forest">Forest</option>
                      <option value="sunset">Sunset</option>
                      <option value="night">Night</option>
                    </select>
                  </div>

                  <div>
                    <h3 className="text-sm font-medium mb-3">Lighting</h3>
                    <select
                      value={currentScene.lighting}
                      onChange={(e) => updateScene({ lighting: e.target.value as any })}
                      className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-sm"
                    >
                      <option value="basic">Basic</option>
                      <option value="three-point">Three Point</option>
                      <option value="studio">Studio</option>
                      <option value="natural">Natural</option>
                    </select>
                  </div>

                  <div>
                    <h3 className="text-sm font-medium mb-3">Grid</h3>
                    <div className="space-y-2">
                      <label className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          checked={currentScene.grid.visible}
                          onChange={(e) => updateScene({
                            grid: { ...currentScene.grid, visible: e.target.checked }
                          })}
                          className="rounded"
                        />
                        <span className="text-sm">Show Grid</span>
                      </label>
                      
                      <div>
                        <label className="block text-xs text-gray-400 mb-1">Grid Size</label>
                        <input
                          type="number"
                          value={currentScene.grid.size}
                          onChange={(e) => updateScene({
                            grid: { ...currentScene.grid, size: parseFloat(e.target.value) }
                          })}
                          className="w-full px-2 py-1 bg-gray-700 border border-gray-600 rounded text-sm"
                          min="1"
                          max="50"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-xs text-gray-400 mb-1">Grid Color</label>
                        <input
                          type="color"
                          value={currentScene.grid.color}
                          onChange={(e) => updateScene({
                            grid: { ...currentScene.grid, color: e.target.value }
                          })}
                          className="w-full h-8 bg-gray-700 border border-gray-600 rounded"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-sm font-medium mb-3">Camera</h3>
                    <div className="space-y-2">
                      <div>
                        <label className="block text-xs text-gray-400 mb-1">Field of View</label>
                        <input
                          type="range"
                          value={currentScene.camera.fov}
                          onChange={(e) => updateScene({
                            camera: { ...currentScene.camera, fov: parseFloat(e.target.value) }
                          })}
                          className="w-full"
                          min="30"
                          max="120"
                        />
                        <div className="text-xs text-gray-400 text-center">{currentScene.camera.fov}°</div>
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
          <Canvas
            shadows
            camera={{ position: currentScene.camera.position, fov: currentScene.camera.fov }}
            className="bg-gradient-to-b from-gray-900 to-gray-800"
          >
            <SpatialScene3D
              scene={currentScene}
              selectedObject={selectedObject}
              onSelect={setSelectedObject}
              onUpdate={updateObject}
            />
          </Canvas>

          {/* Canvas Controls */}
          <div className="absolute top-4 left-4 bg-gray-800 bg-opacity-90 rounded-lg p-3">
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
          <div className="w-80 bg-gray-800 border-l border-gray-700 p-4">
            <h3 className="text-sm font-medium mb-4">Object Properties</h3>
            
            {(() => {
              const object = currentScene.objects.find(obj => obj.id === selectedObject)
              if (!object) return null

              return (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs text-gray-400 mb-1">Name</label>
                    <input
                      type="text"
                      value={object.name}
                      onChange={(e) => updateObject(object.id, { name: e.target.value })}
                      className="w-full px-2 py-1 bg-gray-700 border border-gray-600 rounded text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-gray-400 mb-1">Type</label>
                    <select
                      value={object.type}
                      onChange={(e) => updateObject(object.id, { type: e.target.value as any })}
                      className="w-full px-2 py-1 bg-gray-700 border border-gray-600 rounded text-sm"
                    >
                      <option value="box">Box</option>
                      <option value="sphere">Sphere</option>
                      <option value="cylinder">Cylinder</option>
                      <option value="cone">Cone</option>
                      <option value="torus">Torus</option>
                      <option value="text">Text</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs text-gray-400 mb-1">Material</label>
                    <select
                      value={object.material}
                      onChange={(e) => updateObject(object.id, { material: e.target.value as any })}
                      className="w-full px-2 py-1 bg-gray-700 border border-gray-600 rounded text-sm"
                    >
                      <option value="basic">Basic</option>
                      <option value="standard">Standard</option>
                      <option value="physical">Physical</option>
                      <option value="toon">Toon</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs text-gray-400 mb-1">Color</label>
                    <input
                      type="color"
                      value={object.color}
                      onChange={(e) => updateObject(object.id, { color: e.target.value })}
                      className="w-full h-8 bg-gray-700 border border-gray-600 rounded"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-gray-400 mb-1">Opacity</label>
                    <input
                      type="range"
                      value={object.opacity}
                      onChange={(e) => updateObject(object.id, { opacity: parseFloat(e.target.value) })}
                      className="w-full"
                      min="0"
                      max="1"
                      step="0.1"
                    />
                    <div className="text-xs text-gray-400 text-center">{Math.round(object.opacity * 100)}%</div>
                  </div>

                  <div>
                    <label className="block text-xs text-gray-400 mb-1">Wireframe</label>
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
                      <label className="block text-xs text-gray-400 mb-1">Text Content</label>
                      <input
                        type="text"
                        value={object.text || ''}
                        onChange={(e) => updateObject(object.id, { text: e.target.value })}
                        className="w-full px-2 py-1 bg-gray-700 border border-gray-600 rounded text-sm"
                      />
                    </div>
                  )}

                  <div>
                    <h4 className="text-sm font-medium mb-2">Position</h4>
                    <div className="grid grid-cols-3 gap-2">
                      {['x', 'y', 'z'].map((axis, index) => (
                        <div key={axis}>
                          <label className="block text-xs text-gray-400 mb-1">{axis.toUpperCase()}</label>
                          <input
                            type="number"
                            value={object.position[index]}
                            onChange={(e) => {
                              const newPosition = [...object.position] as [number, number, number]
                              newPosition[index] = parseFloat(e.target.value)
                              updateObject(object.id, { position: newPosition })
                            }}
                            className="w-full px-2 py-1 bg-gray-700 border border-gray-600 rounded text-sm"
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
                          <label className="block text-xs text-gray-400 mb-1">{axis.toUpperCase()}</label>
                          <input
                            type="number"
                            value={object.rotation[index]}
                            onChange={(e) => {
                              const newRotation = [...object.rotation] as [number, number, number]
                              newRotation[index] = parseFloat(e.target.value)
                              updateObject(object.id, { rotation: newRotation })
                            }}
                            className="w-full px-2 py-1 bg-gray-700 border border-gray-600 rounded text-sm"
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
                          <label className="block text-xs text-gray-400 mb-1">{axis.toUpperCase()}</label>
                          <input
                            type="number"
                            value={object.scale[index]}
                            onChange={(e) => {
                              const newScale = [...object.scale] as [number, number, number]
                              newScale[index] = parseFloat(e.target.value)
                              updateObject(object.id, { scale: newScale })
                            }}
                            className="w-full px-2 py-1 bg-gray-700 border border-gray-600 rounded text-sm"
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
