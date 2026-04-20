"use client"

import { useState, useCallback, useRef, useEffect } from 'react'

// Types for WebGL shader backgrounds
export type ShaderType = 
  | 'aurora'
  | 'gradient-mesh'
  | 'noise'
  | 'liquid'
  | 'caustics'
  | 'voronoi'
  | 'plasma'
  | 'wave'
  | 'fractal'
  | 'particle-field'

export interface ShaderConfig {
  type: ShaderType
  name: string
  description: string
  vertexShader: string
  fragmentShader: string
  uniforms: ShaderUniform[]
  parameters: ShaderParameters
  preview: string
}

export interface ShaderUniform {
  name: string
  type: 'float' | 'vec2' | 'vec3' | 'vec4' | 'int' | 'bool'
  value: any
  min?: number
  max?: number
  step?: number
  label: string
  description?: string
}

export interface ShaderParameters {
  speed: number
  intensity: number
  scale: number
  color1: string
  color2: string
  color3?: string
  time: number
  resolution: [number, number]
  mouse?: [number, number]
  custom?: Record<string, any>
}

export interface ShaderPreset {
  id: string
  name: string
  type: ShaderType
  config: Partial<ShaderParameters>
  thumbnail: string
}

// WebGL Shader Library
export class WebGLShaderLibrary {
  private shaders: Map<ShaderType, ShaderConfig> = new Map()
  private presets: Map<string, ShaderPreset> = new Map()

  constructor() {
    this.initializeShaders()
    this.initializePresets()
  }

  private initializeShaders() {
    // Aurora Shader
    this.addShader({
      type: 'aurora',
      name: 'Aurora Borealis',
      description: 'Northern lights effect with flowing colors',
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform float uSpeed;
        uniform float uIntensity;
        uniform vec3 uColor1;
        uniform vec3 uColor2;
        uniform vec3 uColor3;
        uniform vec2 uResolution;
        varying vec2 vUv;
        
        float noise(vec2 p) {
          return sin(p.x * 10.0) * sin(p.y * 10.0);
        }
        
        void main() {
          vec2 uv = vUv;
          float time = uTime * uSpeed;
          
          // Create flowing aurora patterns
          float n1 = noise(uv * 2.0 + time * 0.5);
          float n2 = noise(uv * 3.0 - time * 0.3);
          float n3 = noise(uv * 4.0 + time * 0.7);
          
          float aurora = (n1 + n2 * 0.5 + n3 * 0.25) * uIntensity;
          
          // Mix colors based on noise
          vec3 color = mix(uColor1, uColor2, aurora);
          color = mix(color, uColor3, n2 * 0.5);
          
          // Add glow effect
          float glow = exp(-aurora * 2.0);
          color += glow * uColor1 * 0.3;
          
          gl_FragColor = vec4(color, aurora * 0.8);
        }
      `,
      uniforms: [
        { name: 'uTime', type: 'float', value: 0, label: 'Time' },
        { name: 'uSpeed', type: 'float', value: 0.5, min: 0, max: 2, step: 0.1, label: 'Speed' },
        { name: 'uIntensity', type: 'float', value: 1.0, min: 0, max: 2, step: 0.1, label: 'Intensity' },
        { name: 'uColor1', type: 'vec3', value: [0.0, 1.0, 0.5], label: 'Primary Color' },
        { name: 'uColor2', type: 'vec3', value: [0.5, 0.0, 1.0], label: 'Secondary Color' },
        { name: 'uColor3', type: 'vec3', value: [1.0, 0.5, 0.0], label: 'Accent Color' },
        { name: 'uResolution', type: 'vec2', value: [1920, 1080], label: 'Resolution' }
      ],
      parameters: {
        speed: 0.5,
        intensity: 1.0,
        scale: 1.0,
        color1: '#00FF88',
        color2: '#8000FF',
        color3: '#FF8800',
        time: 0,
        resolution: [1920, 1080]
      },
      preview: '/shaders/previews/aurora.jpg'
    })

    // Gradient Mesh Shader
    this.addShader({
      type: 'gradient-mesh',
      name: 'Gradient Mesh',
      description: 'Animated gradient mesh with smooth transitions',
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform float uSpeed;
        uniform float uScale;
        uniform vec3 uColor1;
        uniform vec3 uColor2;
        uniform vec2 uResolution;
        varying vec2 vUv;
        
        void main() {
          vec2 uv = vUv * uScale;
          float time = uTime * uSpeed;
          
          // Create mesh gradient
          float wave1 = sin(uv.x * 3.0 + time) * 0.5 + 0.5;
          float wave2 = cos(uv.y * 3.0 - time * 0.7) * 0.5 + 0.5;
          float wave3 = sin((uv.x + uv.y) * 2.0 + time * 0.5) * 0.5 + 0.5;
          
          float gradient = (wave1 + wave2 + wave3) / 3.0;
          
          // Add noise for texture
          float noise = fract(sin(dot(uv, vec2(12.9898, 78.233))) * 43758.5453);
          gradient += noise * 0.1;
          
          vec3 color = mix(uColor1, uColor2, gradient);
          
          gl_FragColor = vec4(color, 1.0);
        }
      `,
      uniforms: [
        { name: 'uTime', type: 'float', value: 0, label: 'Time' },
        { name: 'uSpeed', type: 'float', value: 0.5, min: 0, max: 2, step: 0.1, label: 'Speed' },
        { name: 'uScale', type: 'float', value: 1.0, min: 0.5, max: 5, step: 0.1, label: 'Scale' },
        { name: 'uColor1', type: 'vec3', value: [1.0, 0.0, 0.5], label: 'Start Color' },
        { name: 'uColor2', type: 'vec3', value: [0.0, 0.5, 1.0], label: 'End Color' },
        { name: 'uResolution', type: 'vec2', value: [1920, 1080], label: 'Resolution' }
      ],
      parameters: {
        speed: 0.5,
        intensity: 1.0,
        scale: 1.0,
        color1: '#FF0088',
        color2: '#0088FF',
        time: 0,
        resolution: [1920, 1080]
      },
      preview: '/shaders/previews/gradient-mesh.jpg'
    })

    // Noise Shader
    this.addShader({
      type: 'noise',
      name: 'Perlin Noise',
      description: 'Animated Perlin noise with customizable patterns',
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform float uSpeed;
        uniform float uScale;
        uniform float uIntensity;
        uniform vec3 uColor1;
        uniform vec3 uColor2;
        uniform vec2 uResolution;
        varying vec2 vUv;
        
        // Simple noise function
        float random(vec2 st) {
          return fract(sin(dot(st.xy, vec2(12.9898,78.233))) * 43758.5453123);
        }
        
        float noise(vec2 st) {
          vec2 i = floor(st);
          vec2 f = fract(st);
          
          float a = random(i);
          float b = random(i + vec2(1.0, 0.0));
          float c = random(i + vec2(0.0, 1.0));
          float d = random(i + vec2(1.0, 1.0));
          
          vec2 u = f * f * (3.0 - 2.0 * f);
          
          return mix(a, b, u.x) + (c - a) * u.y * (1.0 - u.x) + (d - b) * u.x * u.y;
        }
        
        void main() {
          vec2 uv = vUv * uScale;
          float time = uTime * uSpeed;
          
          float n = noise(uv + time);
          n += noise(uv * 2.0 + time * 1.5) * 0.5;
          n += noise(uv * 4.0 + time * 2.0) * 0.25;
          
          n = n * uIntensity;
          
          vec3 color = mix(uColor1, uColor2, n);
          
          gl_FragColor = vec4(color, 1.0);
        }
      `,
      uniforms: [
        { name: 'uTime', type: 'float', value: 0, label: 'Time' },
        { name: 'uSpeed', type: 'float', value: 0.5, min: 0, max: 2, step: 0.1, label: 'Speed' },
        { name: 'uScale', type: 'float', value: 2.0, min: 0.5, max: 10, step: 0.1, label: 'Scale' },
        { name: 'uIntensity', type: 'float', value: 1.0, min: 0, max: 2, step: 0.1, label: 'Intensity' },
        { name: 'uColor1', type: 'vec3', value: [0.1, 0.1, 0.2], label: 'Shadow Color' },
        { name: 'uColor2', type: 'vec3', value: [0.9, 0.9, 1.0], label: 'Highlight Color' },
        { name: 'uResolution', type: 'vec2', value: [1920, 1080], label: 'Resolution' }
      ],
      parameters: {
        speed: 0.5,
        intensity: 1.0,
        scale: 2.0,
        color1: '#1A1A33',
        color2: '#E6E6FF',
        time: 0,
        resolution: [1920, 1080]
      },
      preview: '/shaders/previews/noise.jpg'
    })

    // Liquid Shader
    this.addShader({
      type: 'liquid',
      name: 'Liquid Metal',
      description: 'Liquid metal effect with reflective surface',
      vertexShader: `
        varying vec2 vUv;
        varying vec3 vPosition;
        void main() {
          vUv = uv;
          vPosition = position;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform float uSpeed;
        uniform float uIntensity;
        uniform vec3 uColor1;
        uniform vec3 uColor2;
        uniform vec2 uResolution;
        uniform vec2 uMouse;
        varying vec2 vUv;
        varying vec3 vPosition;
        
        void main() {
          vec2 uv = vUv;
          float time = uTime * uSpeed;
          
          // Create liquid distortion
          float distortion = sin(uv.x * 10.0 + time) * 0.02;
          distortion += cos(uv.y * 8.0 - time * 0.7) * 0.02;
          
          vec2 distortedUv = uv + vec2(distortion, distortion * 0.5);
          
          // Create metallic sheen
          float metallic = sin(dot(distortedUv, vec2(12.9898, 78.233)) * 10.0 + time) * 0.5 + 0.5;
          metallic = pow(metallic, 2.0) * uIntensity;
          
          // Mix colors with metallic effect
          vec3 color = mix(uColor1, uColor2, metallic);
          
          // Add highlight
          float highlight = pow(max(0.0, 1.0 - length(uv - 0.5)), 2.0);
          color += vec3(highlight) * 0.3;
          
          gl_FragColor = vec4(color, 1.0);
        }
      `,
      uniforms: [
        { name: 'uTime', type: 'float', value: 0, label: 'Time' },
        { name: 'uSpeed', type: 'float', value: 0.5, min: 0, max: 2, step: 0.1, label: 'Speed' },
        { name: 'uIntensity', type: 'float', value: 1.0, min: 0, max: 2, step: 0.1, label: 'Intensity' },
        { name: 'uColor1', type: 'vec3', value: [0.3, 0.3, 0.4], label: 'Base Color' },
        { name: 'uColor2', type: 'vec3', value: [0.9, 0.9, 1.0], label: 'Metallic Color' },
        { name: 'uResolution', type: 'vec2', value: [1920, 1080], label: 'Resolution' },
        { name: 'uMouse', type: 'vec2', value: [0.5, 0.5], label: 'Mouse Position' }
      ],
      parameters: {
        speed: 0.5,
        intensity: 1.0,
        scale: 1.0,
        color1: '#4D4D66',
        color2: '#E6E6FF',
        time: 0,
        resolution: [1920, 1080]
      },
      preview: '/shaders/previews/liquid.jpg'
    })

    // Caustics Shader
    this.addShader({
      type: 'caustics',
      name: 'Caustics',
      description: 'Underwater caustics light patterns',
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform float uSpeed;
        uniform float uIntensity;
        uniform vec3 uColor1;
        uniform vec3 uColor2;
        uniform vec2 uResolution;
        varying vec2 vUv;
        
        float caustics(vec2 uv, float time) {
          float pattern = 0.0;
          
          // Create caustic patterns
          for(float i = 0.0; i < 3.0; i++) {
            vec2 pos = uv * (2.0 + i) + time * (0.5 + i * 0.2);
            pos = rotate(pos, time * 0.1 * (i + 1.0));
            
            float caustic = sin(pos.x * 10.0) * cos(pos.y * 10.0);
            caustic += sin(pos.x * 20.0) * cos(pos.y * 20.0) * 0.5;
            
            pattern += caustic * pow(0.5, i);
          }
          
          return pattern;
        }
        
        mat2 rotate(float angle) {
          float s = sin(angle);
          float c = cos(angle);
          return mat2(c, -s, s, c);
        }
        
        void main() {
          vec2 uv = vUv;
          float time = uTime * uSpeed;
          
          float c = caustics(uv, time);
          c = smoothstep(-1.0, 1.0, c) * uIntensity;
          
          vec3 color = mix(uColor1, uColor2, c);
          
          // Add depth
          float depth = length(uv - 0.5);
          color *= 1.0 - depth * 0.3;
          
          gl_FragColor = vec4(color, 1.0);
        }
      `,
      uniforms: [
        { name: 'uTime', type: 'float', value: 0, label: 'Time' },
        { name: 'uSpeed', type: 'float', value: 0.3, min: 0, max: 2, step: 0.1, label: 'Speed' },
        { name: 'uIntensity', type: 'float', value: 1.0, min: 0, max: 2, step: 0.1, label: 'Intensity' },
        { name: 'uColor1', type: 'vec3', value: [0.0, 0.2, 0.4], label: 'Deep Water' },
        { name: 'uColor2', type: 'vec3', value: [0.8, 1.0, 1.0], label: 'Light Caustics' },
        { name: 'uResolution', type: 'vec2', value: [1920, 1080], label: 'Resolution' }
      ],
      parameters: {
        speed: 0.3,
        intensity: 1.0,
        scale: 1.0,
        color1: '#003366',
        color2: '#CCFFFF',
        time: 0,
        resolution: [1920, 1080]
      },
      preview: '/shaders/previews/caustics.jpg'
    })

    // Voronoi Shader
    this.addShader({
      type: 'voronoi',
      name: 'Voronoi Pattern',
      description: 'Voronoi cell pattern with animated cells',
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform float uSpeed;
        uniform float uScale;
        uniform vec3 uColor1;
        uniform vec3 uColor2;
        uniform vec2 uResolution;
        varying vec2 vUv;
        
        vec2 random2(vec2 st) {
          st = vec2(dot(st, vec2(127.1, 311.7)), dot(st, vec2(269.5, 183.3)));
          return -1.0 + 2.0 * fract(sin(st) * 43758.5453123);
        }
        
        float voronoi(vec2 st, float time) {
          vec2 i_st = floor(st);
          vec2 f_st = fract(st);
          
          float m_dist = 1.0;
          
          for(int y = -1; y <= 1; y++) {
            for(int x = -1; x <= 1; x++) {
              vec2 neighbor = vec2(float(x), float(y));
              vec2 point = random2(i_st + neighbor);
              point = 0.5 + 0.5 * sin(time + 6.2831 * point);
              
              vec2 diff = neighbor + point - f_st;
              float dist = length(diff);
              
              m_dist = min(m_dist, dist);
            }
          }
          
          return m_dist;
        }
        
        void main() {
          vec2 uv = vUv * uScale;
          float time = uTime * uSpeed;
          
          float v = voronoi(uv, time);
          
          vec3 color = mix(uColor1, uColor2, v);
          
          gl_FragColor = vec4(color, 1.0);
        }
      `,
      uniforms: [
        { name: 'uTime', type: 'float', value: 0, label: 'Time' },
        { name: 'uSpeed', type: 'float', value: 0.5, min: 0, max: 2, step: 0.1, label: 'Speed' },
        { name: 'uScale', type: 'float', value: 5.0, min: 1, max: 20, step: 0.5, label: 'Scale' },
        { name: 'uColor1', type: 'vec3', value: [0.1, 0.1, 0.2], label: 'Cell Color' },
        { name: 'uColor2', type: 'vec3', value: [0.9, 0.1, 0.3], label: 'Border Color' },
        { name: 'uResolution', type: 'vec2', value: [1920, 1080], label: 'Resolution' }
      ],
      parameters: {
        speed: 0.5,
        intensity: 1.0,
        scale: 5.0,
        color1: '#1A1A33',
        color2: '#E61A4D',
        time: 0,
        resolution: [1920, 1080]
      },
      preview: '/shaders/previews/voronoi.jpg'
    })
  }

  private initializePresets() {
    // Aurora presets
    this.addPreset({
      id: 'aurora-green',
      name: 'Green Aurora',
      type: 'aurora',
      config: {
        speed: 0.3,
        intensity: 1.2,
        color1: '#00FF00',
        color2: '#00AA00',
        color3: '#00FF88'
      },
      thumbnail: '/shaders/presets/aurora-green.jpg'
    })

    this.addPreset({
      id: 'aurora-purple',
      name: 'Purple Aurora',
      type: 'aurora',
      config: {
        speed: 0.4,
        intensity: 1.0,
        color1: '#AA00FF',
        color2: '#FF00AA',
        color3: '#00AAFF'
      },
      thumbnail: '/shaders/presets/aurora-purple.jpg'
    })

    // Gradient presets
    this.addPreset({
      id: 'gradient-sunset',
      name: 'Sunset Gradient',
      type: 'gradient-mesh',
      config: {
        speed: 0.2,
        scale: 1.5,
        color1: '#FF6B35',
        color2: '#F7931E'
      },
      thumbnail: '/shaders/presets/gradient-sunset.jpg'
    })

    this.addPreset({
      id: 'gradient-ocean',
      name: 'Ocean Gradient',
      type: 'gradient-mesh',
      config: {
        speed: 0.3,
        scale: 2.0,
        color1: '#006994',
        color2: '#00D9FF'
      },
      thumbnail: '/shaders/presets/gradient-ocean.jpg'
    })
  }

  addShader(shader: ShaderConfig) {
    this.shaders.set(shader.type, shader)
  }

  addPreset(preset: ShaderPreset) {
    this.presets.set(preset.id, preset)
  }

  getShader(type: ShaderType): ShaderConfig | undefined {
    return this.shaders.get(type)
  }

  getAllShaders(): ShaderConfig[] {
    return Array.from(this.shaders.values())
  }

  getPreset(id: string): ShaderPreset | undefined {
    return this.presets.get(id)
  }

  getAllPresets(): ShaderPreset[] {
    return Array.from(this.presets.values())
  }

  getPresetsByType(type: ShaderType): ShaderPreset[] {
    return this.getAllPresets().filter(preset => preset.type === type)
  }

  getShaderTypes(): ShaderType[] {
    return Array.from(this.shaders.keys())
  }

  // Generate shader code for export
  generateShaderCode(type: ShaderType, parameters: ShaderParameters): string | null {
    const shader = this.getShader(type)
    if (!shader) return null

    return `
// ${shader.name} Shader
// Generated by DesignOS WebGL Shader Library

const vertexShader = \`${shader.vertexShader}\`;

const fragmentShader = \`${shader.fragmentShader}\`;

const uniforms = ${JSON.stringify(shader.uniforms, null, 2)};

const parameters = ${JSON.stringify(parameters, null, 2)};

// Usage example:
// const material = new THREE.ShaderMaterial({
//   vertexShader,
//   fragmentShader,
//   uniforms: {
//     uTime: { value: 0 },
//     uSpeed: { value: parameters.speed },
//     // ... other uniforms
//   }
// });
    `
  }

  // Validate shader parameters
  validateParameters(type: ShaderType, parameters: Partial<ShaderParameters>): boolean {
    const shader = this.getShader(type)
    if (!shader) return false

    // Basic validation - check if required parameters exist
    const required = ['speed', 'intensity', 'scale', 'color1', 'color2']
    return required.every(param => param in parameters)
  }
}

// React hook for WebGL shaders
export function useWebGLShaders() {
  const libraryRef = useRef<WebGLShaderLibrary | undefined>(undefined)
  const [shaders, setShaders] = useState<ShaderConfig[]>([])
  const [presets, setPresets] = useState<ShaderPreset[]>([])
  const [selectedShader, setSelectedShader] = useState<ShaderConfig | null>(null)
  const [currentParameters, setCurrentParameters] = useState<ShaderParameters | null>(null)

  useEffect(() => {
    libraryRef.current = new WebGLShaderLibrary()
    setShaders(libraryRef.current.getAllShaders())
    setPresets(libraryRef.current.getAllPresets())
  }, [])

  const selectShader = useCallback((type: ShaderType) => {
    const shader = libraryRef.current?.getShader(type)
    if (shader) {
      setSelectedShader(shader)
      setCurrentParameters(shader.parameters)
    }
  }, [])

  const updateParameter = useCallback((name: keyof ShaderParameters, value: any) => {
    if (currentParameters) {
      setCurrentParameters({
        ...currentParameters,
        [name]: value
      })
    }
  }, [currentParameters])

  const applyPreset = useCallback((presetId: string) => {
    const preset = libraryRef.current?.getPreset(presetId)
    if (preset && selectedShader) {
      const updatedParameters = {
        ...selectedShader.parameters,
        ...preset.config
      }
      setCurrentParameters(updatedParameters)
    }
  }, [selectedShader])

  const exportShader = useCallback(() => {
    if (selectedShader && currentParameters) {
      return libraryRef.current?.generateShaderCode(selectedShader.type, currentParameters) || null
    }
    return null
  }, [selectedShader, currentParameters])

  const getPresetsForShader = useCallback((type: ShaderType) => {
    return libraryRef.current?.getPresetsByType(type) || []
  }, [])

  return {
    shaders,
    presets,
    selectedShader,
    currentParameters,
    setSelectedShader,
    selectShader,
    updateParameter,
    applyPreset,
    exportShader,
    getPresetsForShader
  }
}
