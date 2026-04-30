// @ts-nocheck
'use client'

import React, { useRef, useMemo } from 'react'
import { Canvas, useFrame, extend } from '@react-three/fiber'
import { shaderMaterial } from '@react-three/drei'
import * as THREE from 'three'

// Aurora Borealis Shader
const AuroraShader = shaderMaterial(
  {
    time: 0,
    resolution: new THREE.Vector2(),
    intensity: 1.0,
    speed: 1.0,
    color1: new THREE.Color(0.0, 1.0, 0.5),
    color2: new THREE.Color(0.5, 0.0, 1.0),
    color3: new THREE.Color(1.0, 0.5, 0.0)
  },
  // Vertex Shader
  `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  // Fragment Shader
  `
    uniform float time;
    uniform vec2 resolution;
    uniform float intensity;
    uniform float speed;
    uniform vec3 color1;
    uniform vec3 color2;
    uniform vec3 color3;
    
    varying vec2 vUv;
    
    float noise(vec2 p) {
      return sin(p.x * 10.0) * sin(p.y * 10.0);
    }
    
    float fbm(vec2 p) {
      float value = 0.0;
      float amplitude = 0.5;
      for (int i = 0; i < 4; i++) {
        value += amplitude * noise(p);
        p *= 2.0;
        amplitude *= 0.5;
      }
      return value;
    }
    
    void main() {
      vec2 uv = vUv;
      vec2 p = uv * 2.0 - 1.0;
      
      float wave1 = sin(p.x * 3.0 + time * speed) * 0.5 + 0.5;
      float wave2 = sin(p.y * 2.0 + time * speed * 0.7) * 0.5 + 0.5;
      float wave3 = sin((p.x + p.y) * 1.5 + time * speed * 1.3) * 0.5 + 0.5;
      
      float noise1 = fbm(uv * 3.0 + time * speed * 0.1);
      float noise2 = fbm(uv * 5.0 - time * speed * 0.15);
      
      vec3 color = mix(color1, color2, wave1);
      color = mix(color, color3, wave2);
      color *= (wave3 + noise1 + noise2) * intensity;
      
      float alpha = (wave1 + wave2 + wave3) * 0.3 * intensity;
      
      gl_FragColor = vec4(color, alpha);
    }
  `
)

// Gradient Mesh (Voronoi Noise) Shader
const GradientMeshShader = shaderMaterial(
  {
    time: 0,
    resolution: new THREE.Vector2(),
    scale: 5.0,
    speed: 1.0,
    color1: new THREE.Color(0.1, 0.1, 0.2),
    color2: new THREE.Color(0.8, 0.4, 0.1),
    color3: new THREE.Color(0.2, 0.1, 0.4)
  },
  // Vertex Shader
  `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  // Fragment Shader
  `
    uniform float time;
    uniform vec2 resolution;
    uniform float scale;
    uniform float speed;
    uniform vec3 color1;
    uniform vec3 color2;
    uniform vec3 color3;
    
    varying vec2 vUv;
    
    vec2 random2(vec2 st) {
      st = vec2(dot(st, vec2(127.1, 311.7)), dot(st, vec2(269.5, 183.3)));
      return -1.0 + 2.0 * fract(sin(st) * 43758.5453123);
    }
    
    float voronoi(vec2 st, float time) {
      vec2 i_st = floor(st);
      vec2 f_st = fract(st);
      
      float m_dist = 1.0;
      
      for (int y = -1; y <= 1; y++) {
        for (int x = -1; x <= 1; x++) {
          vec2 neighbor = vec2(float(x), float(y));
          vec2 point = random2(i_st + neighbor);
          point = 0.5 + 0.5 * sin(time + 6.2831 * point);
          
          vec2 diff = neighbor + point - f_st;
          float dist = length(diff);
          m_dist = min(m_dist, m_dist * dist);
        }
      }
      
      return m_dist;
    }
    
    void main() {
      vec2 uv = vUv;
      vec2 st = uv * scale;
      
      float v = voronoi(st, time * speed);
      
      vec3 color = mix(color1, color2, v);
      color = mix(color, color3, v * v);
      
      gl_FragColor = vec4(color, 1.0);
    }
  `
)

// Caustics (Water Light) Shader
const CausticsShader = shaderMaterial(
  {
    time: 0,
    resolution: new THREE.Vector2(),
    intensity: 1.0,
    speed: 1.0,
    color1: new THREE.Color(0.0, 0.3, 0.6),
    color2: new THREE.Color(0.0, 0.6, 0.9)
  },
  // Vertex Shader
  `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  // Fragment Shader
  `
    uniform float time;
    uniform vec2 resolution;
    uniform float intensity;
    uniform float speed;
    uniform vec3 color1;
    uniform vec3 color2;
    
    varying vec2 vUv;
    
    float caustic(vec2 uv, float time) {
      vec2 p = uv * 10.0;
      
      float sum = 0.0;
      for (int i = 0; i < 3; i++) {
        float angle = time * speed + float(i) * 2.094;
        vec2 offset = vec2(cos(angle), sin(angle)) * 0.3;
        sum += sin(p.x * 3.0 + offset.x) * sin(p.y * 3.0 + offset.y);
      }
      
      return sum * 0.3 + 0.5;
    }
    
    void main() {
      vec2 uv = vUv;
      
      float c1 = caustic(uv + vec2(0.0, time * speed * 0.1), time);
      float c2 = caustic(uv * 1.2 + vec2(time * speed * 0.05, 0.0), time * 1.3);
      float c3 = caustic(uv * 0.8, time * 0.7);
      
      float caustic_pattern = c1 * c2 * c3;
      
      vec3 color = mix(color1, color2, caustic_pattern);
      color *= intensity;
      
      gl_FragColor = vec4(color, caustic_pattern * 0.8);
    }
  `
)

// Plasma (Sine Wave Composite) Shader
const PlasmaShader = shaderMaterial(
  {
    time: 0,
    resolution: new THREE.Vector2(),
    intensity: 1.0,
    speed: 1.0,
    color1: new THREE.Color(1.0, 0.0, 0.5),
    color2: new THREE.Color(0.0, 1.0, 0.5),
    color3: new THREE.Color(0.5, 0.0, 1.0)
  },
  // Vertex Shader
  `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  // Fragment Shader
  `
    uniform float time;
    uniform vec2 resolution;
    uniform float intensity;
    uniform float speed;
    uniform vec3 color1;
    uniform vec3 color2;
    uniform vec3 color3;
    
    varying vec2 vUv;
    
    void main() {
      vec2 uv = vUv;
      
      float v1 = sin(uv.x * 10.0 + time * speed);
      float v2 = sin(10.0 * (uv.x * sin(time * speed * 0.2) + uv.y * cos(time * speed * 0.3)) + time * speed);
      float v3 = sin(sqrt(100.0 * (uv.x * uv.x + uv.y * uv.y) + 1.0) + time * speed);
      float v = v1 + v2 + v3;
      
      vec3 color = mix(color1, color2, sin(v * 3.14159) * 0.5 + 0.5);
      color = mix(color, color3, cos(v * 6.28318) * 0.5 + 0.5);
      color *= intensity;
      
      gl_FragColor = vec4(color, 0.8);
    }
  `
)

// Galaxy (Spiral Particle Field) Shader
const GalaxyShader = shaderMaterial(
  {
    time: 0,
    resolution: new THREE.Vector2(),
    intensity: 1.0,
    speed: 1.0,
    spiralArms: 4.0,
    spread: 0.5,
    color1: new THREE.Color(0.8, 0.8, 1.0),
    color2: new THREE.Color(1.0, 0.8, 0.6),
    color3: new THREE.Color(0.6, 0.8, 1.0)
  },
  // Vertex Shader
  `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  // Fragment Shader
  `
    uniform float time;
    uniform vec2 resolution;
    uniform float intensity;
    uniform float speed;
    uniform float spiralArms;
    uniform float spread;
    uniform vec3 color1;
    uniform vec3 color2;
    uniform vec3 color3;
    
    varying vec2 vUv;
    
    float spiral(vec2 uv, float time) {
      vec2 p = uv * 2.0 - 1.0;
      float angle = atan(p.y, p.x);
      float radius = length(p);
      
      float spiral = sin(angle * spiralArms + radius * 10.0 - time * speed * 2.0);
      float core = 1.0 / (radius * 3.0 + 1.0);
      
      return spiral * core * exp(-radius * spread);
    }
    
    float stars(vec2 uv, float time) {
      vec2 p = uv * 100.0;
      vec2 ip = floor(p);
      vec2 fp = fract(p);
      
      float star = 0.0;
      for (int i = -1; i <= 1; i++) {
        for (int j = -1; j <= 1; j++) {
          vec2 neighbor = vec2(float(i), float(j));
          vec2 point = sin(neighbor * 3.0 + time * speed * 0.1) * 0.5 + 0.5;
          
          vec2 diff = neighbor + point - fp;
          float dist = length(diff);
          star += 1.0 / (dist * dist) * 0.01;
        }
      }
      
      return star;
    }
    
    void main() {
      vec2 uv = vUv;
      
      float s = spiral(uv, time);
      float st = stars(uv, time);
      
      vec3 color = mix(color1, color2, s);
      color = mix(color, color3, st);
      color *= intensity;
      
      float alpha = (s + st) * 0.8;
      
      gl_FragColor = vec4(color, alpha);
    }
  `
)

extend({ AuroraShader, GradientMeshShader, CausticsShader, PlasmaShader, GalaxyShader })

interface ShaderBackgroundProps {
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

function ShaderMesh({ type, intensity = 1.0, speed = 1.0, scale = 5.0, colors = {} }: ShaderBackgroundProps) {
  const meshRef = useRef<THREE.Mesh>(null!)
  const materialRef = useRef<any>(null!)

  const shaderProps = useMemo(() => ({
    time: 0,
    resolution: new THREE.Vector2(window.innerWidth, window.innerHeight),
    intensity,
    speed,
    scale,
    color1: new THREE.Color(colors.color1 || '#FFD700'),
    color2: new THREE.Color(colors.color2 || '#FFA500'),
    color3: new THREE.Color(colors.color3 || '#FF6347')
  }), [intensity, speed, scale, colors])

  useFrame((state) => {
    if (materialRef.current) {
      materialRef.current.time = state.clock.getElapsedTime()
    }
  })

  const getShaderComponent = () => {
    const materialProps = {
      ref: materialRef,
      time: shaderProps.time,
      resolution: shaderProps.resolution,
      intensity: shaderProps.intensity,
      speed: shaderProps.speed,
      scale: shaderProps.scale,
      color1: shaderProps.color1,
      color2: shaderProps.color2,
      color3: shaderProps.color3
    }

    switch (type) {
      case 'aurora':
        return React.createElement('auroraShader' as any, materialProps)
      case 'gradient-mesh':
        return React.createElement('gradientMeshShader' as any, materialProps)
      case 'caustics':
        return React.createElement('causticsShader' as any, materialProps)
      case 'plasma':
        return React.createElement('plasmaShader' as any, materialProps)
      case 'galaxy':
        return React.createElement('galaxyShader' as any, materialProps)
      default:
        return React.createElement('auroraShader' as any, materialProps)
    }
  }

  return (
    <mesh ref={meshRef} scale={[window.innerWidth, window.innerHeight, 1]}>
      <planeGeometry args={[1, 1]} />
      {getShaderComponent()}
    </mesh>
  )
}

export default function ShaderBackground({ type, ...props }: ShaderBackgroundProps) {
  return (
    <div className="w-full h-full">
      <Canvas
        camera={{ position: [0, 0, 1], fov: 75 }}
        gl={{ alpha: true, antialias: true }}
        className="w-full h-full"
      >
        <ShaderMesh type={type} {...props} />
      </Canvas>
    </div>
  )
}

// Preset configurations
export const ShaderPresets = {
  aurora: {
    type: 'aurora' as const,
    intensity: 0.8,
    speed: 0.5,
    colors: {
      color1: '#00FF88',
      color2: '#0088FF',
      color3: '#FF00FF'
    }
  },
  goldMesh: {
    type: 'gradient-mesh' as const,
    intensity: 1.0,
    speed: 0.3,
    scale: 8.0,
    colors: {
      color1: '#1a1a1a',
      color2: '#FFD700',
      color3: '#FFA500'
    }
  },
  waterLight: {
    type: 'caustics' as const,
    intensity: 0.7,
    speed: 0.8,
    colors: {
      color1: '#001830',
      color2: '#0066CC'
    }
  },
  plasmaGold: {
    type: 'plasma' as const,
    intensity: 0.9,
    speed: 1.2,
    colors: {
      color1: '#FFD700',
      color2: '#FFA500',
      color3: '#FF6347'
    }
  },
  galaxyGold: {
    type: 'galaxy' as const,
    intensity: 0.6,
    speed: 0.4,
    colors: {
      color1: '#FFD700',
      color2: '#FFA500',
      color3: '#FFFFFF'
    }
  }
}

