'use client'

import React, { Suspense, useRef, useMemo, useCallback } from 'react'
import { Canvas, useFrame, useThree, ThreeEvent } from '@react-three/fiber'
import {
  OrbitControls, PerspectiveCamera, OrthographicCamera, Environment, Grid,
  TransformControls, GizmoHelper, GizmoViewport, ContactShadows
} from '@react-three/drei'
import { EffectComposer, Bloom, Noise, Vignette } from '@react-three/postprocessing'
import { Geometry as CSG, Base, Subtraction, Addition, Intersection } from '@react-three/csg'
import * as THREE from 'three'
import { useWorkspaceStore, SceneObject, ModifierData, AnimationTrack } from '../store/workspace-store'
import { Physics, RigidBody } from '@react-three/rapier'

// ─── Mesh Geometry Factory ──────────────────────────────────────────────

function getGeometry(meshType: string): THREE.BufferGeometry {
  switch (meshType) {
    case 'cube': return new THREE.BoxGeometry(1, 1, 1)
    case 'sphere': return new THREE.SphereGeometry(0.5, 32, 32)
    case 'uvsphere': return new THREE.SphereGeometry(0.5, 32, 16)
    case 'icosphere': return new THREE.IcosahedronGeometry(0.5, 2)
    case 'cylinder': return new THREE.CylinderGeometry(0.5, 0.5, 1, 32)
    case 'cone': return new THREE.ConeGeometry(0.5, 1, 32)
    case 'torus': return new THREE.TorusGeometry(0.5, 0.2, 16, 48)
    case 'plane': return new THREE.PlaneGeometry(2, 2)
    case 'circle': return new THREE.CircleGeometry(0.5, 32)
    case 'grid': return new THREE.PlaneGeometry(2, 2, 10, 10)
    case 'monkey': return new THREE.TorusKnotGeometry(0.4, 0.15, 100, 16)
    default: return new THREE.BoxGeometry(1, 1, 1)
  }
}

function interpolateTrack(track: AnimationTrack, currentFrame: number) {
  if (!track || track.keyframes.length === 0) return null
  
  let prevKf = track.keyframes[0]
  let nextKf = track.keyframes[track.keyframes.length - 1]
  
  if (currentFrame <= prevKf.frame) return prevKf.value
  if (currentFrame >= nextKf.frame) return nextKf.value
  
  for (let i = 0; i < track.keyframes.length - 1; i++) {
    if (track.keyframes[i].frame <= currentFrame && track.keyframes[i+1].frame >= currentFrame) {
      prevKf = track.keyframes[i]
      nextKf = track.keyframes[i+1]
      break
    }
  }
  
  const t = (currentFrame - prevKf.frame) / (nextKf.frame - prevKf.frame)
  if (typeof prevKf.value === 'number') {
    return prevKf.value + (nextKf.value - prevKf.value) * t
  } else if (typeof prevKf.value === 'string' && prevKf.value.startsWith('#')) {
    const c1 = new THREE.Color(prevKf.value)
    const c2 = new THREE.Color(nextKf.value)
    return '#' + c1.lerp(c2, t).getHexString()
  }
  return prevKf.value
}

// ─── Scene Object Renderer (Mesh) ───────────────────────────────────────

function SceneObjectMesh({ obj: baseObj }: { obj: SceneObject }) {
  const meshRef = useRef<THREE.Mesh>(null)
  const selectObject = useWorkspaceStore(s => s.selectObject)
  const viewport = useWorkspaceStore(s => s.viewport)
  const interactionMode = useWorkspaceStore(s => s.interactionMode)
  const currentFrame = useWorkspaceStore(s => s.currentFrame)
  const [hovered, setHovered] = React.useState(false)

  const obj = useMemo(() => {
    if (!baseObj.animationTracks || baseObj.animationTracks.length === 0) return baseObj
    const cloned = { 
      ...baseObj, 
      position: [...baseObj.position], rotation: [...baseObj.rotation], scale: [...baseObj.scale],
      material: { ...baseObj.material },
      modifiers: baseObj.modifiers?.map(m => ({ ...m, relativeOffset: m.relativeOffset ? [...m.relativeOffset] : undefined })),
      constraints: baseObj.constraints?.map(c => ({ ...c }))
    }
    baseObj.animationTracks.forEach(track => {
      const val = interpolateTrack(track, currentFrame)
      if (val !== null) {
        const parts = track.property.split('.')
        let curr: any = cloned
        for (let i = 0; i < parts.length - 1; i++) {
          if (!curr[parts[i]]) curr[parts[i]] = {}
          curr = curr[parts[i]]
        }
        curr[parts[parts.length - 1]] = val
      }
    })
    return cloned as SceneObject
  }, [baseObj, currentFrame])

  const handleClick = useCallback((e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation()
    selectObject(obj.id, e.shiftKey)
  }, [obj.id, selectObject])

  const geometry = useMemo(() => {
    const geom = getGeometry(obj.meshType || 'cube').clone()
    
    // Subdivision basic implementation: parameterize segments if supported
    if (obj.modifiers?.some(m => m.enabled && m.type === 'subdivision')) {
      const levels = obj.modifiers.find(m => m.type === 'subdivision')?.levels || 1
      if (obj.meshType === 'cube') return new THREE.BoxGeometry(1,1,1, levels*2, levels*2, levels*2)
      if (obj.meshType === 'sphere') return new THREE.SphereGeometry(0.5, 32 * levels, 32 * levels)
    }

    if (obj.customData?.positions) {
      geom.setAttribute('position', new THREE.BufferAttribute(obj.customData.positions, 3))
    }
    if (obj.customData?.colors) {
      geom.setAttribute('color', new THREE.BufferAttribute(obj.customData.colors, 3))
    } else {
      const count = geom.attributes.position.count
      const colors = new Float32Array(count * 3)
      colors.fill(1) // default white
      geom.setAttribute('color', new THREE.BufferAttribute(colors, 3))
    }
    geom.computeVertexNormals()
    return geom
  }, [obj.meshType, obj.customData?.positions, obj.customData?.colors, obj.modifiers])

  if (!obj.visible) return null

  const flatShading = !obj.shadeSmooth

  // ─── Constraints ───
  const objects = useWorkspaceStore(s => s.objects)
  
  useFrame(() => {
    if (!meshRef.current) return
    let finalPos = [...obj.position]
    let finalRot = [...obj.rotation]

    if (obj.constraints && obj.constraints.length > 0) {
      obj.constraints.forEach(c => {
        if (!c.enabled || !c.targetId) return
        const targetBase = objects.find(o => o.id === c.targetId)
        if (!targetBase) return
        
        // Target might also be animated, but for constraints, we can approximate by reading targetBase directly
        // or fully resolve target's animations. For simplicity, we just read targetBase.position.
        const target = targetBase

        if (c.type === 'copy-location') {
          if (c.useX) finalPos[0] += (target.position[0] - finalPos[0]) * c.influence
          if (c.useY) finalPos[1] += (target.position[1] - finalPos[1]) * c.influence
          if (c.useZ) finalPos[2] += (target.position[2] - finalPos[2]) * c.influence
        }
        if (c.type === 'copy-rotation') {
          if (c.useX) finalRot[0] += (target.rotation[0] - finalRot[0]) * c.influence
          if (c.useY) finalRot[1] += (target.rotation[1] - finalRot[1]) * c.influence
          if (c.useZ) finalRot[2] += (target.rotation[2] - finalRot[2]) * c.influence
        }
        if (c.type === 'track-to') {
          // Temporarily set position to lookAt
          meshRef.current!.position.set(finalPos[0], finalPos[1], finalPos[2])
          meshRef.current!.lookAt(target.position[0], target.position[1], target.position[2])
          finalRot = [meshRef.current!.rotation.x, meshRef.current!.rotation.y, meshRef.current!.rotation.z]
        }
      })
    }
    
    meshRef.current.position.set(finalPos[0], finalPos[1], finalPos[2])
    meshRef.current.rotation.set(finalRot[0], finalRot[1], finalRot[2])
  })

  // ─── Materials ───
  const materialProps = {
    color: obj.selected && viewport.shadingMode === 'wireframe' ? '#c9a96e' : obj.material.color,
    wireframe: viewport.shadingMode === 'wireframe' || obj.wireframe,
    transparent: viewport.shadingMode === 'wireframe' ? true : obj.material.transparent,
    opacity: viewport.shadingMode === 'wireframe' ? 0.6 : obj.material.opacity,
    vertexColors: interactionMode === 'vertex-paint' || obj.customData?.colors !== undefined,
    flatShading
  }

  const renderMaterial = () => {
    if (viewport.shadingMode === 'wireframe') return <meshBasicMaterial {...materialProps} />
    if (viewport.shadingMode === 'solid') return <meshStandardMaterial {...materialProps} metalness={0.1} roughness={0.8} />
    return (
      <meshPhysicalMaterial 
        {...materialProps} 
        metalness={obj.material.metalness} roughness={obj.material.roughness}
        emissive={obj.material.emissive} emissiveIntensity={obj.material.emissiveIntensity}
        clearcoat={obj.material.clearcoat} clearcoatRoughness={obj.material.clearcoatRoughness}
        ior={obj.material.ior} transmission={obj.material.transmission}
      />
    )
  }

  // ─── Modifiers ───
  const activeModifiers = (obj.modifiers || []).filter(m => m.enabled)
  const arrayMod = activeModifiers.find(m => m.type === 'array')
  const mirrorMod = activeModifiers.find(m => m.type === 'mirror')
  const solidifyMod = activeModifiers.find(m => m.type === 'solidify')
  const booleanMod = activeModifiers.find(m => m.type === 'boolean')
  const booleanTarget = booleanMod?.targetId ? objects.find(o => o.id === booleanMod.targetId) : null

  const renderMeshContent = () => {
    if (booleanMod && booleanTarget) {
      const CsgOp = booleanMod.operation === 'union' ? Addition : booleanMod.operation === 'intersect' ? Intersection : Subtraction
      return (
        <CSG>
          <Base geometry={geometry} />
          <CsgOp position={booleanTarget.position} rotation={booleanTarget.rotation} scale={booleanTarget.scale}>
            <mesh geometry={getGeometry(booleanTarget.meshType || 'cube')} />
          </CsgOp>
          {renderMaterial()}
        </CSG>
      )
    }
    return (
      <>
        <primitive object={geometry} attach="geometry" />
        {renderMaterial()}
      </>
    )
  }

  // ─── Sculpting & Painting Logic ───
  const isSculptingOrPainting = obj.selected && (interactionMode === 'sculpt' || interactionMode === 'vertex-paint')
  const brush = useWorkspaceStore(s => s.brush)
  const updateObject = useWorkspaceStore(s => s.updateObject)
  const isDrawing = useRef(false)
  const ringRef = useRef<THREE.Mesh>(null)
  
  const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
    if (!isSculptingOrPainting) return
    if (e.button !== 0) return
    e.stopPropagation()
    isDrawing.current = true
    applyBrush(e)
  }

  const handlePointerMove = (e: ThreeEvent<PointerEvent>) => {
    if (!isSculptingOrPainting) return
    e.stopPropagation()

    if (ringRef.current) {
      ringRef.current.position.copy(meshRef.current!.worldToLocal(e.point.clone()))
      if (e.face) {
        ringRef.current.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), e.face.normal)
      }
    }

    if (isDrawing.current) {
      applyBrush(e)
    }
  }

  const handlePointerUp = () => {
    if (!isDrawing.current) return
    isDrawing.current = false
    
    // Persist to store
    const posAttr = geometry.attributes.position as THREE.BufferAttribute
    const colAttr = geometry.attributes.color as THREE.BufferAttribute
    
    updateObject(obj.id, {
      customData: {
        positions: new Float32Array(posAttr.array),
        colors: new Float32Array(colAttr.array)
      }
    })
  }

  const applyBrush = (e: ThreeEvent<PointerEvent>) => {
    if (!meshRef.current) return
    const localPoint = meshRef.current.worldToLocal(e.point.clone())
    
    const posAttr = geometry.attributes.position as THREE.BufferAttribute
    const colAttr = geometry.attributes.color as THREE.BufferAttribute
    const normAttr = geometry.attributes.normal as THREE.BufferAttribute
    
    // Scale radius by world scale roughly
    const radiusSq = (brush.radius * 0.01) ** 2
    const strength = brush.strength

    let positionsModified = false
    let colorsModified = false
    const hexColor = new THREE.Color(brush.color)

    for (let i = 0; i < posAttr.count; i++) {
      const vx = posAttr.getX(i)
      const vy = posAttr.getY(i)
      const vz = posAttr.getZ(i)
      
      const v = new THREE.Vector3(vx, vy, vz)
      const distSq = v.distanceToSquared(localPoint)

      if (distSq < radiusSq) {
        const falloff = 1 - Math.sqrt(distSq / radiusSq) // linear
        const impact = falloff * strength

        if (interactionMode === 'sculpt') {
          positionsModified = true
          const nx = normAttr.getX(i)
          const ny = normAttr.getY(i)
          const nz = normAttr.getZ(i)
          
          if (brush.tool === 'draw') {
            const pull = 0.02
            posAttr.setXYZ(i, vx + nx * pull * impact, vy + ny * pull * impact, vz + nz * pull * impact)
          } else if (brush.tool === 'inflate') {
            const pull = 0.04
            posAttr.setXYZ(i, vx + nx * pull * impact, vy + ny * pull * impact, vz + nz * pull * impact)
          } else if (brush.tool === 'smooth') {
             // simplified smoothing: average towards zero or local origin (real smooth requires half-edge graph)
             posAttr.setXYZ(i, vx * (1 - impact * 0.1), vy * (1 - impact * 0.1), vz * (1 - impact * 0.1))
          } else if (brush.tool === 'flatten') {
            const pull = -0.02
            posAttr.setXYZ(i, vx + nx * pull * impact, vy + ny * pull * impact, vz + nz * pull * impact)
          }
        } else if (interactionMode === 'vertex-paint') {
          colorsModified = true
          if (brush.tool === 'draw') {
            const cr = colAttr.getX(i)
            const cg = colAttr.getY(i)
            const cb = colAttr.getZ(i)
            colAttr.setXYZ(
              i,
              cr + (hexColor.r - cr) * impact,
              cg + (hexColor.g - cg) * impact,
              cb + (hexColor.b - cb) * impact
            )
          }
        }
      }
    }

    if (positionsModified) {
      posAttr.needsUpdate = true
      geometry.computeVertexNormals()
    }
    if (colorsModified) {
      colAttr.needsUpdate = true
    }
  }

  const renderSingleMesh = (posOffset: [number,number,number], scaleMultiplier: [number,number,number] = [1,1,1], key: string) => (
    <mesh
      key={key}
      position={posOffset}
      scale={[obj.scale[0] * scaleMultiplier[0], obj.scale[1] * scaleMultiplier[1], obj.scale[2] * scaleMultiplier[2]]}
      castShadow={obj.castShadow}
      receiveShadow={obj.receiveShadow}
      onPointerDown={key === 'base' ? handlePointerDown : undefined}
      onPointerMove={key === 'base' ? handlePointerMove : undefined}
      onPointerUp={key === 'base' ? handlePointerUp : undefined}
      onPointerOut={key === 'base' ? handlePointerUp : undefined}
    >
      {renderMeshContent()}
    </mesh>
  )

  const meshes = []
  
  if (arrayMod && arrayMod.count && arrayMod.count > 1) {
    for (let i = 0; i < arrayMod.count; i++) {
      const rel = arrayMod.relativeOffset || [0,0,0]
      // simplified relative offset assuming size 1
      const offset: [number,number,number] = [i * rel[0] * obj.scale[0], i * rel[1] * obj.scale[1], i * rel[2] * obj.scale[2]]
      meshes.push(renderSingleMesh(offset, [1,1,1], `array-${i}`))
    }
  } else {
    meshes.push(renderSingleMesh([0,0,0], [1,1,1], 'base'))
  }

  if (mirrorMod) {
    const mirrorScale: [number,number,number] = [
      mirrorMod.axis === 'x' ? -1 : 1,
      mirrorMod.axis === 'y' ? -1 : 1,
      mirrorMod.axis === 'z' ? -1 : 1
    ]
    if (arrayMod && arrayMod.count && arrayMod.count > 1) {
       for (let i = 0; i < arrayMod.count; i++) {
        const rel = arrayMod.relativeOffset || [0,0,0]
        const offset: [number,number,number] = [i * rel[0] * obj.scale[0], i * rel[1] * obj.scale[1], i * rel[2] * obj.scale[2]]
        meshes.push(renderSingleMesh(offset, mirrorScale, `mirror-array-${i}`))
      }
    } else {
      meshes.push(renderSingleMesh([0,0,0], mirrorScale, 'mirror'))
    }
  }

  if (solidifyMod) {
    const thickness = solidifyMod.thickness || 0.1
    const solidScale: [number,number,number] = [1 + thickness, 1 + thickness, 1 + thickness]
    meshes.push(
      <mesh key="solidify" scale={[obj.scale[0]*solidScale[0], obj.scale[1]*solidScale[1], obj.scale[2]*solidScale[2]]}>
        <primitive object={geometry} attach="geometry" />
        <meshBasicMaterial color="#000" side={THREE.BackSide} />
      </mesh>
    )
  }

  const physicsPlaying = useWorkspaceStore(s => s.physicsPlaying)

  const content = (
    <group
      ref={meshRef as any}
      position={obj.position}
      rotation={obj.rotation}
      onClick={handleClick}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => {
        setHovered(false)
        if (ringRef.current) ringRef.current.visible = false
      }}
      onPointerEnter={() => {
        if (ringRef.current) ringRef.current.visible = true
      }}
    >
      {meshes}
      {isSculptingOrPainting && (
        <mesh ref={ringRef} visible={hovered}>
          <ringGeometry args={[brush.radius * 0.01 - 0.01, brush.radius * 0.01, 32]} />
          <meshBasicMaterial color={interactionMode === 'vertex-paint' ? brush.color : '#ffffff'} transparent opacity={0.8} depthTest={false} side={THREE.DoubleSide} />
        </mesh>
      )}
    </group>
  )

  if (physicsPlaying && obj.physics?.enabled) {
    const pType = obj.physics.type || 'dynamic'
    const pMass = obj.physics.mass || 1
    const pFric = obj.physics.friction || 0.5
    const pRest = obj.physics.restitution || 0.5
    const colliderType = obj.meshType === 'sphere' ? 'ball' : obj.meshType === 'cube' ? 'cuboid' : 'hull'
    return (
      <RigidBody 
        key={obj.id}
        type={pType as any} 
        mass={pMass} 
        friction={pFric} 
        restitution={pRest} 
        colliders={colliderType as any}
      >
        {content}
      </RigidBody>
    )
  }

  return content
}

// ─── Light Object Renderer ──────────────────────────────────────────────

function SceneLightObject({ obj: baseObj }: { obj: SceneObject }) {
  const selectObject = useWorkspaceStore(s => s.selectObject)
  const currentFrame = useWorkspaceStore(s => s.currentFrame)
  
  const obj = useMemo(() => {
    if (!baseObj.animationTracks || baseObj.animationTracks.length === 0) return baseObj
    const cloned = { ...baseObj, position: [...baseObj.position], rotation: [...baseObj.rotation], scale: [...baseObj.scale] }
    baseObj.animationTracks.forEach(track => {
      const val = interpolateTrack(track, currentFrame)
      if (val !== null) {
        const parts = track.property.split('.')
        let curr: any = cloned
        for (let i = 0; i < parts.length - 1; i++) {
          if (!curr[parts[i]]) curr[parts[i]] = {}
          curr = curr[parts[i]]
        }
        curr[parts[parts.length - 1]] = val
      }
    })
    return cloned as SceneObject
  }, [baseObj, currentFrame])

  const handleClick = useCallback((e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation()
    selectObject(obj.id, e.shiftKey)
  }, [obj.id, selectObject])

  if (!obj.visible) return null

  const lightColor = obj.lightColor || '#ffffff'
  const power = obj.lightPower || 10

  return (
    <group position={obj.position} rotation={obj.rotation}>
      {/* Actual light */}
      {obj.lightType === 'point' && (
        <pointLight color={lightColor} intensity={power} castShadow={obj.castShadow} distance={20} />
      )}
      {obj.lightType === 'sun' && (
        <directionalLight color={lightColor} intensity={power / 3} castShadow={obj.castShadow} />
      )}
      {obj.lightType === 'spot' && (
        <spotLight
          color={lightColor}
          intensity={power}
          castShadow={obj.castShadow}
          angle={(obj.spotAngle || 45) * Math.PI / 180}
          penumbra={obj.spotBlend || 0.15}
          distance={30}
        />
      )}
      {obj.lightType === 'area' && (
        <rectAreaLight color={lightColor} intensity={power} width={2} height={2} />
      )}
      {/* Visual indicator: small sphere for the light in viewport */}
      <mesh onClick={handleClick}>
        <sphereGeometry args={[0.12, 8, 8]} />
        <meshBasicMaterial color={lightColor} />
      </mesh>
      {/* Dashed line showing light direction for sun/spot */}
      {(obj.lightType === 'sun' || obj.lightType === 'spot') && (
        <line>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[new Float32Array([0,0,0, 0,-2,0]), 3]} />
          </bufferGeometry>
          <lineBasicMaterial color={lightColor} opacity={0.4} transparent />
        </line>
      )}
      {/* Cone visual for spot light */}
      {obj.lightType === 'spot' && (
        <mesh rotation={[Math.PI, 0, 0]} position={[0, -1, 0]}>
          <coneGeometry args={[Math.tan((obj.spotAngle || 45) * Math.PI / 180), 2, 16, 1, true]} />
          <meshBasicMaterial color={lightColor} wireframe transparent opacity={0.15} />
        </mesh>
      )}
    </group>
  )
}

// ─── Camera Object Renderer ─────────────────────────────────────────────

function SceneCameraObject({ obj: baseObj }: { obj: SceneObject }) {
  const selectObject = useWorkspaceStore(s => s.selectObject)
  const currentFrame = useWorkspaceStore(s => s.currentFrame)
  
  const obj = useMemo(() => {
    if (!baseObj.animationTracks || baseObj.animationTracks.length === 0) return baseObj
    const cloned = { ...baseObj, position: [...baseObj.position], rotation: [...baseObj.rotation], scale: [...baseObj.scale] }
    baseObj.animationTracks.forEach(track => {
      const val = interpolateTrack(track, currentFrame)
      if (val !== null) {
        const parts = track.property.split('.')
        let curr: any = cloned
        for (let i = 0; i < parts.length - 1; i++) {
          if (!curr[parts[i]]) curr[parts[i]] = {}
          curr = curr[parts[i]]
        }
        curr[parts[parts.length - 1]] = val
      }
    })
    return cloned as SceneObject
  }, [baseObj, currentFrame])

  const handleClick = useCallback((e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation()
    selectObject(obj.id, e.shiftKey)
  }, [obj.id, selectObject])

  if (!obj.visible) return null

  return (
    <group position={obj.position} rotation={obj.rotation}>
      {/* Camera body */}
      <mesh onClick={handleClick}>
        <boxGeometry args={[0.3, 0.2, 0.4]} />
        <meshBasicMaterial color={obj.selected ? '#c9a96e' : '#555'} wireframe />
      </mesh>
      {/* Camera frustum visualization */}
      <lineSegments>
        <edgesGeometry args={[new THREE.ConeGeometry(0.3, 0.6, 4)]} />
        <lineBasicMaterial color={obj.selected ? '#c9a96e' : '#666'} />
      </lineSegments>
      {/* Lens indicator */}
      <mesh position={[0, 0, -0.25]}>
        <circleGeometry args={[0.08, 12]} />
        <meshBasicMaterial color="#88aaff" />
      </mesh>
    </group>
  )
}

// ─── Empty Object Renderer ──────────────────────────────────────────────

function SceneEmptyObject({ obj }: { obj: SceneObject }) {
  const selectObject = useWorkspaceStore(s => s.selectObject)
  const handleClick = useCallback((e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation()
    selectObject(obj.id, e.shiftKey)
  }, [obj.id, selectObject])

  if (!obj.visible) return null

  const emptyColor = obj.selected ? '#c9a96e' : '#ff8800'
  const size = 0.5

  return (
    <group position={obj.position} rotation={obj.rotation} scale={obj.scale} onClick={handleClick}>
      {(!obj.emptyType || obj.emptyType === 'axes') && (
        <group>
          <line>
            <bufferGeometry>
              <bufferAttribute attach="attributes-position" args={[new Float32Array([-size,0,0, size,0,0]), 3]} />
            </bufferGeometry>
            <lineBasicMaterial color="#ff4444" />
          </line>
          <line>
            <bufferGeometry>
              <bufferAttribute attach="attributes-position" args={[new Float32Array([0,-size,0, 0,size,0]), 3]} />
            </bufferGeometry>
            <lineBasicMaterial color="#44ff44" />
          </line>
          <line>
            <bufferGeometry>
              <bufferAttribute attach="attributes-position" args={[new Float32Array([0,0,-size, 0,0,size]), 3]} />
            </bufferGeometry>
            <lineBasicMaterial color="#4488ff" />
          </line>
        </group>
      )}
      {obj.emptyType === 'cube' && (
        <lineSegments>
          <edgesGeometry args={[new THREE.BoxGeometry(size, size, size)]} />
          <lineBasicMaterial color={emptyColor} />
        </lineSegments>
      )}
      {obj.emptyType === 'sphere' && (
        <lineSegments>
          <edgesGeometry args={[new THREE.SphereGeometry(size * 0.5, 8, 6)]} />
          <lineBasicMaterial color={emptyColor} />
        </lineSegments>
      )}
      {obj.emptyType === 'circle' && (
        <line>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              args={[new Float32Array(Array.from({ length: 33 }, (_, i) => {
                const a = (i / 32) * Math.PI * 2
                return [Math.cos(a) * size * 0.5, Math.sin(a) * size * 0.5, 0]
              }).flat()), 3]}
            />
          </bufferGeometry>
          <lineBasicMaterial color={emptyColor} />
        </line>
      )}
      {(obj.emptyType === 'arrows' || obj.emptyType === 'single-arrow') && (
        <group>
          <line>
            <bufferGeometry>
              <bufferAttribute attach="attributes-position" args={[new Float32Array([0,0,0, 0,size,0]), 3]} />
            </bufferGeometry>
            <lineBasicMaterial color={emptyColor} />
          </line>
          <mesh position={[0, size, 0]}>
            <coneGeometry args={[0.04, 0.12, 6]} />
            <meshBasicMaterial color={emptyColor} />
          </mesh>
        </group>
      )}
    </group>
  )
}

// ─── Unified Scene Object Dispatcher ─────────────────────────────────

function SceneObjectRenderer({ obj }: { obj: SceneObject }) {
  switch (obj.type) {
    case 'mesh': return <SceneObjectMesh obj={obj} />
    case 'light': return <SceneLightObject obj={obj} />
    case 'camera': return <SceneCameraObject obj={obj} />
    case 'empty': return <SceneEmptyObject obj={obj} />
    default: return <SceneObjectMesh obj={obj} />
  }
}

// ─── Selection Outline ──────────────────────────────────────────────

function SelectionOutline({ obj }: { obj: SceneObject }) {
  if (!obj.selected || !obj.visible || obj.type !== 'mesh') return null

  const geometry = useMemo(() => {
    const g = getGeometry(obj.meshType || 'cube')
    // Slightly scale up for outline
    const s = 1.02
    g.scale(s, s, s)
    return g
  }, [obj.meshType])

  return (
    <lineSegments position={obj.position} rotation={obj.rotation} scale={obj.scale}>
      <edgesGeometry args={[geometry]} />
      <lineBasicMaterial color="#c9a96e" linewidth={1} />
    </lineSegments>
  )
}

// ─── Object Origin Indicator ────────────────────────────────────────

function ObjectOrigin({ obj }: { obj: SceneObject }) {
  if (!obj.selected) return null
  return (
    <mesh position={obj.position}>
      <sphereGeometry args={[0.03, 8, 8]} />
      <meshBasicMaterial color="#ff8800" />
    </mesh>
  )
}

// ─── Edit Mode Wireframe Overlay ────────────────────────────────────

function EditModeOverlay({ obj }: { obj: SceneObject }) {
  const interactionMode = useWorkspaceStore(s => s.interactionMode)
  const selectionMode = useWorkspaceStore(s => s.selectionMode)
  const editOperation = useWorkspaceStore(s => s.editOperation)

  if (interactionMode !== 'edit' || !obj.selected || obj.type !== 'mesh') return null

  const geometry = useMemo(() => getGeometry(obj.meshType || 'cube'), [obj.meshType])

  return (
    <group position={obj.position} rotation={obj.rotation} scale={obj.scale}>
      {/* Wireframe overlay for edit mode */}
      <mesh geometry={geometry}>
        <meshBasicMaterial color="#c9a96e" wireframe transparent opacity={0.3} />
      </mesh>
      {/* Vertex dots (when in vertex selection mode) */}
      {selectionMode === 'vertex' && (
        <points geometry={geometry}>
          <pointsMaterial color="#ffffff" size={4} sizeAttenuation={false} />
        </points>
      )}
      {/* Edge overlay (when in edge mode) */}
      {selectionMode === 'edge' && (
        <lineSegments>
          <edgesGeometry args={[geometry]} />
          <lineBasicMaterial color="#55aaff" linewidth={1} />
        </lineSegments>
      )}
      {/* Face overlay tint (when in face mode) */}
      {selectionMode === 'face' && (
        <mesh geometry={geometry}>
          <meshBasicMaterial color="#4488ff" transparent opacity={0.15} side={THREE.DoubleSide} />
        </mesh>
      )}
      {/* Edit operation indicator */}
      {editOperation !== 'none' && (
        <mesh>
          <sphereGeometry args={[0.02, 4, 4]} />
          <meshBasicMaterial color="#ffaa00" />
        </mesh>
      )}
    </group>
  )
}

// ─── Axis Lines ─────────────────────────────────────────────────────

function AxisLines() {
  const overlays = useWorkspaceStore(s => s.overlays)
  if (!overlays.axes) return null
  return (
    <group>
      <line>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[new Float32Array([-100,0,0, 100,0,0]), 3]} />
        </bufferGeometry>
        <lineBasicMaterial color="#ff4444" opacity={0.5} transparent />
      </line>
      <line>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[new Float32Array([0,-100,0, 0,100,0]), 3]} />
        </bufferGeometry>
        <lineBasicMaterial color="#44ff44" opacity={0.5} transparent />
      </line>
      <line>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[new Float32Array([0,0,-100, 0,0,100]), 3]} />
        </bufferGeometry>
        <lineBasicMaterial color="#4488ff" opacity={0.5} transparent />
      </line>
    </group>
  )
}

// ─── Stats & FPS ────────────────────────────────────────────────────

function StatsOverlay() {
  const objects = useWorkspaceStore(s => s.objects)
  const setStats = useWorkspaceStore(s => s.setStats)
  useFrame(() => {
    let verts = 0, faces = 0, tris = 0
    objects.forEach(obj => {
      if (obj.type !== 'mesh') return
      switch (obj.meshType) {
        case 'cube': verts += 8; faces += 6; tris += 12; break
        case 'sphere': case 'uvsphere': verts += 482; faces += 480; tris += 960; break
        case 'icosphere': verts += 42; faces += 80; tris += 80; break
        case 'cylinder': verts += 64; faces += 34; tris += 64; break
        case 'cone': verts += 33; faces += 33; tris += 62; break
        case 'torus': verts += 768; faces += 768; tris += 1536; break
        case 'plane': verts += 4; faces += 1; tris += 2; break
        case 'circle': verts += 32; faces += 1; tris += 30; break
        case 'grid': verts += 121; faces += 100; tris += 200; break
        case 'monkey': verts += 500; faces += 500; tris += 1000; break
        default: verts += 8; faces += 6; tris += 12; break
      }
    })
    setStats({ verts, faces, tris, objects: objects.length })
  })
  return null
}

function FPSCounter() {
  const setStats = useWorkspaceStore(s => s.setStats)
  const frameCount = useRef(0)
  const lastTime = useRef(performance.now())
  useFrame(() => {
    frameCount.current++
    const now = performance.now()
    if (now - lastTime.current >= 1000) {
      setStats({ fps: frameCount.current })
      frameCount.current = 0
      lastTime.current = now
    }
  })
  return null
}

// ─── Camera Manager ──────────────────────────────────────────────────

function CameraManager() {
  const cameraView = useWorkspaceStore(s => s.cameraView)
  const { camera } = useThree()
  React.useEffect(() => {
    const positions: Record<string, [number, number, number]> = {
      perspective: [7, 5, 7], front: [0, 0, 10], back: [0, 0, -10],
      right: [10, 0, 0], left: [-10, 0, 0], top: [0, 10, 0.001],
      bottom: [0, -10, 0.001], camera: [7, 5, 7],
    }
    const pos = positions[cameraView] || positions.perspective
    camera.position.set(...pos)
    camera.lookAt(0, 0, 0)
    camera.updateProjectionMatrix()
  }, [cameraView, camera])
  return null
}

// ─── Transform Controls ──────────────────────────────────────────────

function ActiveTransformControls() {
  const transformMode = useWorkspaceStore(s => s.transformMode)
  const activeObjectId = useWorkspaceStore(s => s.activeObjectId)
  const objects = useWorkspaceStore(s => s.objects)
  const updateObject = useWorkspaceStore(s => s.updateObject)

  const activeObj = objects.find(o => o.id === activeObjectId)
  if (!activeObj || transformMode === 'none') return null

  return (
    <TransformControls
      position={activeObj.position}
      rotation={activeObj.rotation}
      scale={activeObj.scale}
      mode={transformMode as any}
      onObjectChange={(e: any) => {
        if (e?.target?.object) {
          const { position, rotation, scale } = e.target.object
          updateObject(activeObj.id, {
            position: [position.x, position.y, position.z],
            rotation: [rotation.x, rotation.y, rotation.z],
            scale: [scale.x, scale.y, scale.z],
          })
        }
      }}
    />
  )
}

import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js'

function SceneExporter() {
  const { scene } = useThree()
  React.useEffect(() => {
    const handleExport = () => {
      const exporter = new GLTFExporter()
      exporter.parse(scene, (gltf: any) => {
        const output = JSON.stringify(gltf, null, 2)
        const blob = new Blob([output], { type: 'application/json' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = 'designos-scene.gltf'
        a.click()
      }, (err: any) => {
        console.error('GLTF Export failed', err)
      })
    }
    window.addEventListener('export-gltf', handleExport)
    return () => window.removeEventListener('export-gltf', handleExport)
  }, [scene])
  return null
}

// ─── Main Viewport Canvas ────────────────────────────────────────────

export function ViewportCanvas() {
  const viewport = useWorkspaceStore(s => s.viewport)
  const overlays = useWorkspaceStore(s => s.overlays)
  const showNavigateGizmo = useWorkspaceStore(s => s.showNavigateGizmo)
  const deselectAll = useWorkspaceStore(s => s.deselectAll)
  const objects = useWorkspaceStore(s => s.objects)
  const isOrthographic = useWorkspaceStore(s => s.isOrthographic)
  const cameraFov = useWorkspaceStore(s => s.cameraFov)
  const interactionMode = useWorkspaceStore(s => s.interactionMode)
  const showContextMenu = useWorkspaceStore(s => s.showContextMenu)
  const physicsPlaying = useWorkspaceStore(s => s.physicsPlaying)

  const handleContextMenu = useCallback((e: React.MouseEvent) => {
    e.preventDefault()
    showContextMenu(e.clientX, e.clientY)
  }, [showContextMenu])

  return (
    <div style={{ width: '100%', height: '100%' }} onContextMenu={handleContextMenu}>
      <Canvas
        shadows
        dpr={Math.min(typeof window !== 'undefined' ? window.devicePixelRatio : 1, 2)}
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: viewport.exposure,
        }}
        onPointerMissed={() => deselectAll()}
        style={{ background: '#1a1a1a' }}
      >
        <Suspense fallback={null}>
          {/* Camera */}
          {isOrthographic ? (
            <OrthographicCamera makeDefault position={[7, 5, 7]} zoom={50} />
          ) : (
            <PerspectiveCamera makeDefault position={[7, 5, 7]} fov={cameraFov} />
          )}
          <CameraManager />
          <OrbitControls
            makeDefault
            enableDamping
            dampingFactor={0.05}
            minDistance={0.5}
            maxDistance={200}
          />

          {/* Default Lighting */}
          <ambientLight intensity={0.3} />
          <directionalLight
            position={[5, 8, 5]}
            intensity={1.5}
            castShadow
            shadow-mapSize-width={2048}
            shadow-mapSize-height={2048}
            shadow-camera-far={50}
            shadow-camera-near={0.1}
            shadow-camera-left={-10}
            shadow-camera-right={10}
            shadow-camera-top={10}
            shadow-camera-bottom={-10}
          />
          <pointLight position={[-5, 3, -5]} intensity={0.5} color="#ffcc88" />

          {/* Grid */}
          {overlays.grid && (
            <Grid
              infiniteGrid
              fadeDistance={50}
              fadeStrength={5}
              cellSize={1}
              sectionSize={5}
              sectionColor="#c9a96e"
              cellColor="#1a1510"
              position={[0, 0, 0]}
            />
          )}

          <SceneExporter />
          {/* Axes */}
          <AxisLines />

          {/* Scene Objects */}
          <Physics key={physicsPlaying ? 'physics-active' : 'physics-paused'} paused={!physicsPlaying}>
            {objects.map(obj => (
              <React.Fragment key={obj.id}>
                <SceneObjectRenderer obj={obj} />
                <SelectionOutline obj={obj} />
                <ObjectOrigin obj={obj} />
                <EditModeOverlay obj={obj} />
              </React.Fragment>
            ))}
          </Physics>

          {/* Transform Controls */}
          <ActiveTransformControls />

          {/* Contact Shadows */}
          {viewport.shadingMode !== 'wireframe' && (
            <ContactShadows resolution={1024} scale={30} blur={2} opacity={0.2} far={10} position={[0, -0.01, 0]} />
          )}

          {/* Environment */}
          {(viewport.shadingMode === 'material' || viewport.shadingMode === 'rendered') && (
            <Environment preset="studio" />
          )}

          {/* Post-processing */}
          {viewport.bloomEnabled && viewport.shadingMode !== 'wireframe' && (
            <EffectComposer>
              <Bloom intensity={viewport.bloomIntensity} luminanceThreshold={0.4} luminanceSmoothing={0.9} mipmapBlur />
              <Noise opacity={0.015} />
              <Vignette eskil={false} offset={0.1} darkness={0.8} />
            </EffectComposer>
          )}

          {/* Navigate Gizmo */}
          {showNavigateGizmo && (
            <GizmoHelper alignment="top-right" margin={[72, 72]}>
              <GizmoViewport axisColors={['#ff4444', '#44ff44', '#4488ff']} labelColor="white" />
            </GizmoHelper>
          )}

          <StatsOverlay />
          <FPSCounter />
        </Suspense>
      </Canvas>
    </div>
  )
}
