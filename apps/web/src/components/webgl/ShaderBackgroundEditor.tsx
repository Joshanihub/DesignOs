"use client"

import { useState, useCallback, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Slider } from '@/components/ui/slider'
import { Input } from '@/components/ui/input'
import { 
  Play, 
  Pause, 
  Square, 
  RefreshCw,
  Download,
  Upload,
  Eye,
  Settings,
  Zap,
  Palette,
  Sliders,
  Copy,
  Save
} from 'lucide-react'
import { useWebGLShaders, ShaderConfig, ShaderParameters } from '@/lib/webgl-shaders'
import { useScreenReader } from '@/hooks/use-accessibility'

interface ShaderBackgroundEditorProps {
  onShaderUpdate?: (shader: ShaderConfig, parameters: ShaderParameters) => void
  className?: string
}

export function ShaderBackgroundEditor({ 
  onShaderUpdate,
  className = ""
}: ShaderBackgroundEditorProps) {
  const { announce } = useScreenReader()
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const animationRef = useRef<number | undefined>(undefined)
  const [isPlaying, setIsPlaying] = useState(true)
  const [showPresets, setShowPresets] = useState(false)
  const [showCode, setShowCode] = useState(false)
  const [exportCode, setExportCode] = useState('')

  const {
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
  } = useWebGLShaders()

  // Initialize with first shader
  useEffect(() => {
    if (shaders.length > 0 && !selectedShader) {
      selectShader(shaders[0].type)
    }
  }, [shaders, selectedShader, selectShader])

  // WebGL rendering
  useEffect(() => {
    if (!canvasRef.current || !selectedShader || !currentParameters) return

    const canvas = canvasRef.current
    const gl = canvas.getContext('webgl')
    if (!gl) return

    // Create shaders
    const vertexShader = gl.createShader(gl.VERTEX_SHADER)
    const fragmentShader = gl.createShader(gl.FRAGMENT_SHADER)

    if (!vertexShader || !fragmentShader) return

    gl.shaderSource(vertexShader, selectedShader.vertexShader)
    gl.compileShader(vertexShader)

    gl.shaderSource(fragmentShader, selectedShader.fragmentShader)
    gl.compileShader(fragmentShader)

    // Create program
    const program = gl.createProgram()
    if (!program) return

    gl.attachShader(program, vertexShader)
    gl.attachShader(program, fragmentShader)
    gl.linkProgram(program)
    gl.useProgram(program)

    // Set up uniforms
    const uniforms: Record<string, WebGLUniformLocation | null> = {}
    selectedShader.uniforms.forEach(uniform => {
      uniforms[uniform.name] = gl.getUniformLocation(program, uniform.name)
    })

    // Set up attributes
    const positionAttributeLocation = gl.getAttribLocation(program, 'position')
    const positionBuffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer)
    const positions = new Float32Array([
      -1, -1,
       1, -1,
      -1,  1,
       1,  1,
    ])
    gl.bufferData(gl.ARRAY_BUFFER, positions, gl.STATIC_DRAW)
    gl.enableVertexAttribArray(positionAttributeLocation)
    gl.vertexAttribPointer(positionAttributeLocation, 2, gl.FLOAT, false, 0, 0)

    // Animation loop
    let startTime = Date.now()
    const render = () => {
      if (!isPlaying) return

      const currentTime = (Date.now() - startTime) / 1000

      // Update canvas size
      canvas.width = canvas.clientWidth
      canvas.height = canvas.clientHeight
      gl.viewport(0, 0, canvas.width, canvas.height)

      // Update uniforms
      selectedShader.uniforms.forEach(uniform => {
        const location = uniforms[uniform.name]
        if (!location) return

        switch (uniform.name) {
          case 'uTime':
            gl.uniform1f(location, currentTime)
            break
          case 'uSpeed':
            gl.uniform1f(location, currentParameters.speed)
            break
          case 'uIntensity':
            gl.uniform1f(location, currentParameters.intensity)
            break
          case 'uScale':
            gl.uniform1f(location, currentParameters.scale)
            break
          case 'uColor1':
            const color1 = hexToRgb(currentParameters.color1)
            gl.uniform3f(location, color1.r, color1.g, color1.b)
            break
          case 'uColor2':
            const color2 = hexToRgb(currentParameters.color2)
            gl.uniform3f(location, color2.r, color2.g, color2.b)
            break
          case 'uColor3':
            if (currentParameters.color3) {
              const color3 = hexToRgb(currentParameters.color3)
              gl.uniform3f(location, color3.r, color3.g, color3.b)
            }
            break
          case 'uResolution':
            gl.uniform2f(location, canvas.width, canvas.height)
            break
        }
      })

      // Draw
      gl.clearColor(0, 0, 0, 1)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)

      animationRef.current = requestAnimationFrame(render)
    }

    if (isPlaying) {
      render()
    }

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
    }
  }, [selectedShader, currentParameters, isPlaying])

  const hexToRgb = (hex: string) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
    return result ? {
      r: parseInt(result[1], 16) / 255,
      g: parseInt(result[2], 16) / 255,
      b: parseInt(result[3], 16) / 255
    } : { r: 0, g: 0, b: 0 }
  }

  const handlePlayPause = useCallback(() => {
    setIsPlaying(!isPlaying)
    announce(isPlaying ? 'Shader animation paused' : 'Shader animation playing')
  }, [isPlaying, announce])

  const handleShaderSelect = useCallback((shader: ShaderConfig) => {
    setSelectedShader(shader)
    announce(`Selected shader: ${shader.name}`)
  }, [setSelectedShader, announce])

  const handleParameterChange = useCallback((name: keyof ShaderParameters, value: any) => {
    updateParameter(name, value)
    announce(`Updated ${name} to ${value}`)
  }, [updateParameter, announce])

  const handlePresetApply = useCallback((presetId: string) => {
    applyPreset(presetId)
    announce('Preset applied')
  }, [applyPreset, announce])

  const handleExport = useCallback(() => {
    const code = exportShader()
    if (code) {
      setExportCode(code)
      setShowCode(true)
      navigator.clipboard.writeText(code)
      announce('Shader code exported to clipboard')
    }
  }, [exportShader, announce])

  const currentPresets = selectedShader ? getPresetsForShader(selectedShader.type) : []

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Header */}
      <Card className="bg-[var(--dark2)] border-[var(--border)]">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-[var(--text)] flex items-center gap-2">
              <Zap className="w-5 h-5 text-[var(--gold)]" />
              WebGL Shader Backgrounds
            </CardTitle>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handlePlayPause}
                className="border-[var(--border)] text-[var(--text)]"
                aria-label={isPlaying ? "Pause animation" : "Play animation"}
              >
                {isPlaying ? (
                  <Pause className="w-4 h-4" />
                ) : (
                  <Play className="w-4 h-4" />
                )}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleExport}
                className="border-[var(--border)] text-[var(--text)]"
                aria-label="Export shader code"
              >
                <Download className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Shader Selection */}
      <Card className="bg-[var(--dark2)] border-[var(--border)]">
        <CardHeader className="pb-3">
          <CardTitle className="text-[var(--text)] text-sm">Select Shader</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {shaders.map((shader) => (
              <Button
                key={shader.type}
                variant={selectedShader?.type === shader.type ? "default" : "outline"}
                size="sm"
                className={`h-20 flex-col ${
                  selectedShader?.type === shader.type 
                    ? 'bg-[var(--gold)] text-[var(--dark)]' 
                    : 'border-[var(--border)] text-[var(--text)]'
                }`}
                onClick={() => handleShaderSelect(shader)}
                aria-label={`Select ${shader.name} shader`}
              >
                <div className="w-8 h-8 bg-[var(--dark)] rounded border border-[var(--border)] mb-2" />
                <div className="text-xs font-medium">{shader.name}</div>
                <div className="text-xs opacity-75">{shader.type.replace('-', ' ')}</div>
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Preview Canvas */}
      <Card className="bg-[var(--dark2)] border-[var(--border)]">
        <CardHeader className="pb-3">
          <CardTitle className="text-[var(--text)] text-sm">Preview</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="relative w-full h-64 bg-[var(--dark)] rounded border border-[var(--border)] overflow-hidden">
            <canvas
              ref={canvasRef}
              className="w-full h-full"
              width={800}
              height={400}
            />
            <div className="absolute top-2 right-2">
              <Badge variant="outline" className="border-[var(--border)] text-[var(--text-muted)]">
                {selectedShader?.name}
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Parameters */}
      {selectedShader && currentParameters && (
        <Card className="bg-[var(--dark2)] border-[var(--border)]">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-[var(--text)] text-sm flex items-center gap-2">
                <Sliders className="w-4 h-4" />
                Parameters
              </CardTitle>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowPresets(!showPresets)}
                className="border-[var(--border)] text-[var(--text)]"
                aria-label="Show presets"
              >
                <Palette className="w-4 h-4 mr-1" />
                Presets
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Speed */}
            <div className="space-y-2">
              <label className="text-sm text-[var(--text)]">Speed</label>
              <Slider
                value={[currentParameters.speed]}
                onValueChange={(value) => handleParameterChange('speed', value[0])}
                max={2}
                min={0}
                step={0.1}
                className="w-full"
                aria-label="Animation speed"
              />
              <div className="text-xs text-[var(--text-muted)]">{currentParameters.speed.toFixed(1)}</div>
            </div>

            {/* Intensity */}
            <div className="space-y-2">
              <label className="text-sm text-[var(--text)]">Intensity</label>
              <Slider
                value={[currentParameters.intensity]}
                onValueChange={(value) => handleParameterChange('intensity', value[0])}
                max={2}
                min={0}
                step={0.1}
                className="w-full"
                aria-label="Effect intensity"
              />
              <div className="text-xs text-[var(--text-muted)]">{currentParameters.intensity.toFixed(1)}</div>
            </div>

            {/* Scale */}
            <div className="space-y-2">
              <label className="text-sm text-[var(--text)]">Scale</label>
              <Slider
                value={[currentParameters.scale]}
                onValueChange={(value) => handleParameterChange('scale', value[0])}
                max={10}
                min={0.5}
                step={0.1}
                className="w-full"
                aria-label="Pattern scale"
              />
              <div className="text-xs text-[var(--text-muted)]">{currentParameters.scale.toFixed(1)}</div>
            </div>

            {/* Colors */}
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <label className="text-sm text-[var(--text)]">Color 1</label>
                <Input
                  type="color"
                  value={currentParameters.color1}
                  onChange={(e) => handleParameterChange('color1', e.target.value)}
                  className="h-10 bg-[var(--dark)] border-[var(--border)]"
                  aria-label="Primary color"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm text-[var(--text)]">Color 2</label>
                <Input
                  type="color"
                  value={currentParameters.color2}
                  onChange={(e) => handleParameterChange('color2', e.target.value)}
                  className="h-10 bg-[var(--dark)] border-[var(--border)]"
                  aria-label="Secondary color"
                />
              </div>
              {currentParameters.color3 && (
                <div className="space-y-2">
                  <label className="text-sm text-[var(--text)]">Color 3</label>
                  <Input
                    type="color"
                    value={currentParameters.color3}
                    onChange={(e) => handleParameterChange('color3', e.target.value)}
                    className="h-10 bg-[var(--dark)] border-[var(--border)]"
                    aria-label="Accent color"
                  />
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Presets */}
      {showPresets && currentPresets.length > 0 && (
        <Card className="bg-[var(--dark2)] border-[var(--border)]">
          <CardHeader className="pb-3">
            <CardTitle className="text-[var(--text)] text-sm">Presets</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {currentPresets.map((preset) => (
                <Button
                  key={preset.id}
                  variant="outline"
                  size="sm"
                  className="h-16 flex-col border-[var(--border)] text-[var(--text)]"
                  onClick={() => handlePresetApply(preset.id)}
                  aria-label={`Apply ${preset.name} preset`}
                >
                  <div className="w-6 h-6 bg-[var(--dark)] rounded border border-[var(--border)] mb-1" />
                  <div className="text-xs">{preset.name}</div>
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Export Code */}
      {showCode && (
        <Card className="bg-[var(--dark2)] border-[var(--border)]">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-[var(--text)] text-sm">Exported Code</CardTitle>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowCode(false)}
                className="border-[var(--border)] text-[var(--text)]"
              >
                Close
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <pre className="bg-[var(--dark)] border border-[var(--border)] rounded p-4 text-xs text-[var(--text)] overflow-x-auto">
              {exportCode}
            </pre>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

