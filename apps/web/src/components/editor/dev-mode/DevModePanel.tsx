'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useCanvasStore } from '@/store/canvas-store'
import { 
  Code2, 
  Copy, 
  Download, 
  Eye, 
  EyeOff, 
  Check, 
  X, 
  ChevronDown,
  Settings,
  Zap,
  Palette,
  Type,
  Box,
  Layers,
  Grid3X3,
  RefreshCw,
  FileCode,
  Smartphone,
  Tablet,
  Monitor,
  Globe
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { useToast } from '@/hooks/use-toast'

interface CodePreview {
  language: 'html' | 'css' | 'react' | 'tailwind' | 'vue' | 'typescript'
  code: string
  lines: number
  size: string
}

interface DevModePanelProps {
  isOpen: boolean
  onClose: () => void
}

export const DevModePanel: React.FC<DevModePanelProps> = ({ isOpen, onClose }) => {
  const currentPageId = useCanvasStore(state => state.currentPageId)
  const page = useCanvasStore(state => state.pages[currentPageId])
  const nodes = page.nodes
  const rootChildren = page.rootChildren
  const selection = useCanvasStore(state => state.selection)
  const { toast } = useToast()

  const [activeTab, setActiveTab] = useState<'inspect' | 'code' | 'tokens'>('inspect')
  const [selectedLanguage, setSelectedLanguage] = useState<'html' | 'css' | 'react' | 'tailwind' | 'vue' | 'typescript'>('react')
  const [codePreviews, setCodePreviews] = useState<CodePreview[]>([])
  const [isGenerating, setIsGenerating] = useState(false)
  const [selectedNodes, setSelectedNodes] = useState<string[]>([])
  const [showHiddenLayers, setShowHiddenLayers] = useState(false)
  const [viewport, setViewport] = useState({ width: 375, height: 812, device: 'mobile' })

  // Generate code for selected nodes
  const generateCode = useCallback(async () => {
    setIsGenerating(true)
    try {
      const selectedNodeIds = selectedNodes.length > 0 ? selectedNodes : rootChildren
      const selectedNodesData = selectedNodeIds.map(id => nodes[id]).filter(Boolean)

      const previews: CodePreview[] = []

      // Generate HTML
      const htmlCode = generateHTML(selectedNodesData)
      previews.push({
        language: 'html',
        code: htmlCode,
        lines: htmlCode.split('\n').length,
        size: `${(new Blob([htmlCode]).size / 1024).toFixed(1)} KB`
      })

      // Generate CSS
      const cssCode = generateCSS(selectedNodesData)
      previews.push({
        language: 'css',
        code: cssCode,
        lines: cssCode.split('\n').length,
        size: `${(new Blob([cssCode]).size / 1024).toFixed(1)} KB`
      })

      // Generate React
      const reactCode = generateReact(selectedNodesData)
      previews.push({
        language: 'react',
        code: reactCode,
        lines: reactCode.split('\n').length,
        size: `${(new Blob([reactCode]).size / 1024).toFixed(1)} KB`
      })

      // Generate Tailwind
      const tailwindCode = generateTailwind(selectedNodesData)
      previews.push({
        language: 'tailwind',
        code: tailwindCode,
        lines: tailwindCode.split('\n').length,
        size: `${(new Blob([tailwindCode]).size / 1024).toFixed(1)} KB`
      })

      // Generate Vue
      const vueCode = generateVue(selectedNodesData)
      previews.push({
        language: 'vue',
        code: vueCode,
        lines: vueCode.split('\n').length,
        size: `${(new Blob([vueCode]).size / 1024).toFixed(1)} KB`
      })

      // Generate TypeScript
      const tsCode = generateTypeScript(selectedNodesData)
      previews.push({
        language: 'typescript',
        code: tsCode,
        lines: tsCode.split('\n').length,
        size: `${(new Blob([tsCode]).size / 1024).toFixed(1)} KB`
      })

      setCodePreviews(previews)
    } catch (error) {
      console.error('Failed to generate code:', error)
      toast({
        title: 'Code Generation Failed',
        description: 'Unable to generate code from selected elements',
        variant: 'destructive'
      })
    } finally {
      setIsGenerating(false)
    }
  }, [selectedNodes, rootChildren, nodes])

  // Auto-generate code when selection changes
  useEffect(() => {
    if (isOpen && (selectedNodes.length > 0 || rootChildren.length > 0)) {
      generateCode()
    }
  }, [selectedNodes, rootChildren, isOpen, generateCode])

  // Copy code to clipboard
  const copyToClipboard = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code)
      toast({
        title: 'Copied to Clipboard',
        description: 'Code has been copied to your clipboard',
      })
    } catch (error) {
      toast({
        title: 'Copy Failed',
        description: 'Unable to copy code to clipboard',
        variant: 'destructive'
      })
    }
  }

  // Download code as file
  const downloadCode = (code: string, filename: string) => {
    const blob = new Blob([code], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  // Get language icon
  const getLanguageIcon = (language: string) => {
    switch (language) {
      case 'html': return <Globe className="w-4 h-4" />
      case 'css': return <Palette className="w-4 h-4" />
      case 'react': return <Code2 className="w-4 h-4" />
      case 'tailwind': return <Grid3X3 className="w-4 h-4" />
      case 'vue': return <FileCode className="w-4 h-4" />
      case 'typescript': return <Type className="w-4 h-4" />
      default: return <Code2 className="w-4 h-4" />
    }
  }

  // Get language color
  const getLanguageColor = (language: string) => {
    switch (language) {
      case 'html': return 'text-orange-400'
      case 'css': return 'text-blue-400'
      case 'react': return 'text-cyan-400'
      case 'tailwind': return 'text-teal-400'
      case 'vue': return 'text-green-400'
      case 'typescript': return 'text-blue-500'
      default: return 'text-gray-400'
    }
  }

  const selectedPreview = codePreviews.find(p => p.language === selectedLanguage)

  if (!isOpen) return null

  return (
    <motion.div
      initial={{ opacity: 0, x: 300 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 300 }}
      className="fixed right-0 top-0 h-full w-96 bg-[var(--dark2)] border-l border-[var(--border)] z-50 flex flex-col"
    >
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-[var(--border)]">
        <div className="flex items-center gap-3">
          <Zap className="w-5 h-5 text-[var(--gold)]" />
          <h2 className="text-lg font-bold text-[var(--text)]">Dev Mode</h2>
        </div>
        <Button variant="ghost" size="sm" onClick={onClose}>
          <X className="w-4 h-4" />
        </Button>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as any)} className="flex-1">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="inspect" className="flex items-center gap-2">
            <Eye className="w-4 h-4" />
            <span>Inspect</span>
          </TabsTrigger>
          <TabsTrigger value="code" className="flex items-center gap-2">
            <Code2 className="w-4 h-4" />
            <span>Code</span>
          </TabsTrigger>
          <TabsTrigger value="tokens" className="flex items-center gap-2">
            <Layers className="w-4 h-4" />
            <span>Tokens</span>
          </TabsTrigger>
        </TabsList>

        {/* Inspect Tab */}
        <TabsContent value="inspect" className="flex-1 p-4 overflow-hidden">
          <div className="space-y-4">
            {/* Node Selection */}
            <div>
              <h3 className="text-sm font-medium text-[var(--text)] mb-3">Selected Elements</h3>
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {rootChildren.length === 0 ? (
                  <div className="text-center py-8 text-[var(--text-muted)]">
                    <Box className="w-12 h-12 mx-auto mb-2 opacity-50" />
                    <p>No elements on canvas</p>
                    <p className="text-xs">Add elements to inspect their properties</p>
                  </div>
                ) : (
                  rootChildren.map(nodeId => {
                    const node = nodes[nodeId]
                    if (!node) return null
                    
                    const isSelected = selectedNodes.includes(nodeId)
                    return (
                      <div
                        key={nodeId}
                        className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                          isSelected 
                            ? 'border-[var(--gold)] bg-[var(--gold)]/10' 
                            : 'border-[var(--border)] hover:border-[var(--border)] hover:bg-[var(--mid)]'
                        }`}
                        onClick={() => {
                          setSelectedNodes(prev => 
                            isSelected 
                              ? prev.filter(id => id !== nodeId)
                              : [...prev, nodeId]
                          )
                        }}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <div className={`w-3 h-3 rounded ${
                              node.type === 'frame' ? 'bg-blue-500' :
                              node.type === 'text' ? 'bg-green-500' :
                              node.type === 'rectangle' ? 'bg-purple-500' :
                              node.type === 'ellipse' ? 'bg-orange-500' :
                              'bg-gray-500'
                            }`} />
                            <span className="text-sm text-[var(--text)]">{node.name || node.type}</span>
                          </div>
                          {isSelected && <Check className="w-4 h-4 text-[var(--gold)]" />}
                        </div>
                        
                        {/* Node Properties */}
                        {isSelected && (
                          <div className="mt-2 pt-2 border-t border-[var(--border)] text-xs text-[var(--text-muted)]">
                            <div>Type: {node.type}</div>
                            <div>Position: ({Math.round(node.x)}, {Math.round(node.y)})</div>
                            <div>Size: {Math.round(node.width)} × {Math.round(node.height)}</div>
                            {node.rotation && <div>Rotation: {node.rotation}°</div>}
                          </div>
                        )}
                      </div>
                    )
                  })
                )}
              </div>
            </div>

            {/* Viewport Controls */}
            <div>
              <h3 className="text-sm font-medium text-[var(--text)] mb-3">Viewport Preview</h3>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'mobile', width: 375, height: 812, icon: <Smartphone className="w-4 h-4" /> },
                  { id: 'tablet', width: 768, height: 1024, icon: <Tablet className="w-4 h-4" /> },
                  { id: 'desktop', width: 1920, height: 1080, icon: <Monitor className="w-4 h-4" /> }
                ].map(device => (
                  <Button
                    key={device.id}
                    variant={viewport.device === device.id ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setViewport({ ...device, device: device.id as any })}
                    className="flex items-center gap-2"
                  >
                    {device.icon}
                    <span className="text-xs">{device.id}</span>
                  </Button>
                ))}
              </div>
            </div>
          </div>
        </TabsContent>

        {/* Code Tab */}
        <TabsContent value="code" className="flex-1 flex flex-col">
          <div className="p-4 border-b border-[var(--border)]">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-medium text-[var(--text)]">Generated Code</h3>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={generateCode}
                  disabled={isGenerating}
                  className="flex items-center gap-2"
                >
                  <RefreshCw className={`w-4 h-4 ${isGenerating ? 'animate-spin' : ''}`} />
                  <span>Regenerate</span>
                </Button>
              </div>
            </div>
            
            {/* Language Selector */}
            <div className="flex gap-1">
              {(['html', 'css', 'react', 'tailwind', 'vue', 'typescript'] as const).map(lang => (
                <Button
                  key={lang}
                  variant={selectedLanguage === lang ? 'default' : 'ghost'}
                  size="sm"
                  onClick={() => setSelectedLanguage(lang as any)}
                  className={`flex items-center gap-2 ${selectedLanguage === lang ? 'bg-[var(--gold)] text-[var(--dark)]' : 'text-[var(--text-muted)]'}`}
                >
                  {getLanguageIcon(lang)}
                  <span className="text-xs uppercase">{lang}</span>
                </Button>
              ))}
            </div>
          </div>

          {/* Code Preview */}
          <div className="flex-1 p-4 overflow-hidden">
            {isGenerating ? (
              <div className="flex items-center justify-center h-full">
                <div className="text-center">
                  <div className="w-8 h-8 border-2 border-[var(--gold)] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                  <p className="text-[var(--text-muted)]">Generating code...</p>
                </div>
              </div>
            ) : selectedPreview ? (
              <div className="h-full flex flex-col">
                {/* Code Header */}
                <div className="flex items-center justify-between mb-3 pb-3 border-b border-[var(--border)]">
                  <div className="flex items-center gap-3">
                    {getLanguageIcon(selectedPreview.language)}
                    <span className={`text-sm font-medium ${getLanguageColor(selectedPreview.language)}`}>
                      {selectedPreview.language.toUpperCase()}
                    </span>
                    <Badge variant="secondary" className="text-xs">
                      {selectedPreview.lines} lines • {selectedPreview.size}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => copyToClipboard(selectedPreview.code)}
                      className="flex items-center gap-1"
                    >
                      <Copy className="w-3 h-3" />
                      <span className="text-xs">Copy</span>
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => downloadCode(selectedPreview.code, `design.${selectedPreview.language}`)}
                      className="flex items-center gap-1"
                    >
                      <Download className="w-3 h-3" />
                      <span className="text-xs">Download</span>
                    </Button>
                  </div>
                </div>

                {/* Code Content */}
                <ScrollArea className="flex-1">
                  <pre className="text-xs text-[var(--text)] bg-[var(--dark)] p-4 rounded border border-[var(--border)] overflow-x-auto">
                    <code className={getLanguageColor(selectedPreview.language)}>
                      {selectedPreview.code}
                    </code>
                  </pre>
                </ScrollArea>
              </div>
            ) : (
              <div className="flex items-center justify-center h-full text-[var(--text-muted)]">
                <div className="text-center">
                  <Code2 className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>Select elements to generate code</p>
                </div>
              </div>
            )}
          </div>
        </TabsContent>

        {/* Design Tokens Tab */}
        <TabsContent value="tokens" className="flex-1 p-4">
          <div className="space-y-6">
            {/* Colors */}
            <div>
              <h3 className="text-sm font-medium text-[var(--text)] mb-3 flex items-center gap-2">
                <Palette className="w-4 h-4" />
                Color Palette
              </h3>
              <div className="grid grid-cols-6 gap-2">
                {[
                  '#FFD700', '#FFA500', '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4',
                  '#FECA57', '#DA77F2', '#F8B500', '#6C5CE7', '#A8E6CF', '#FFEAA7'
                ].map((color, index) => (
                  <div
                    key={index}
                    className="w-full h-12 rounded border border-[var(--border)] cursor-pointer hover:border-[var(--gold)] transition-colors"
                    style={{ backgroundColor: color }}
                    onClick={() => copyToClipboard(color)}
                  />
                ))}
              </div>
            </div>

            {/* Typography */}
            <div>
              <h3 className="text-sm font-medium text-[var(--text)] mb-3 flex items-center gap-2">
                <Type className="w-4 h-4" />
                Typography
              </h3>
              <div className="space-y-2">
                {[
                  { name: 'Inter', weights: '400,500,600,700' },
                  { name: 'Roboto', weights: '300,400,500,700' },
                  { name: 'Open Sans', weights: '300,400,600,700' },
                  { name: 'Space Grotesk', weights: '300,400,500,600,700' }
                ].map((font, index) => (
                  <div key={index} className="p-3 border border-[var(--border)] rounded-lg">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-medium text-[var(--text)]">{font.name}</div>
                        <div className="text-xs text-[var(--text-muted)]">{font.weights}</div>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => copyToClipboard(font.name)}
                      >
                        <Copy className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Spacing */}
            <div>
              <h3 className="text-sm font-medium text-[var(--text)] mb-3 flex items-center gap-2">
                <Grid3X3 className="w-4 h-4" />
                Spacing Scale
              </h3>
              <div className="grid grid-cols-4 gap-2">
                {[4, 8, 12, 16, 20, 24, 32, 48].map(value => (
                  <div
                    key={value}
                    className="p-3 border border-[var(--border)] rounded-lg text-center cursor-pointer hover:border-[var(--gold)] transition-colors"
                    onClick={() => copyToClipboard(`${value}px`)}
                  >
                    <div className="text-lg font-bold text-[var(--text)]">{value}</div>
                    <div className="text-xs text-[var(--text-muted)]">px</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </motion.div>
  )
}

// Code Generation Functions
function generateHTML(nodes: any[]): string {
  if (nodes.length === 0) return '<div></div>'
  
  const generateNodeHTML = (node: any): string => {
    const styles = getNodeStyles(node)
    const content = node.type === 'text' ? node.characters : ''
    
    switch (node.type) {
      case 'rectangle':
        return `<div style="${styles}"></div>`
      case 'ellipse':
        return `<div style="${styles} border-radius: 50%;"></div>`
      case 'text':
        return `<div style="${styles}">${content}</div>`
      case 'frame':
        const childrenHTML = node.children?.map((childId: string) => generateNodeHTML(nodes.find(n => n.id === childId))).join('\n') || ''
        return `<div style="${styles}">\n${childrenHTML}\n</div>`
      default:
        return `<div style="${styles}"></div>`
    }
  }
  
  const html = nodes.map(generateNodeHTML).join('\n')
  return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>DesignOS Export</title>
    <style>
        body { margin: 0; padding: 20px; font-family: Inter, sans-serif; }
    </style>
</head>
<body>
    ${html}
</body>
</html>`
}

function generateCSS(nodes: any[]): string {
  if (nodes.length === 0) return '/* No elements selected */'
  
  const generateNodeCSS = (node: any, index: number): string => {
    const selector = node.type === 'text' ? `.text-${index}` : `.element-${index}`
    const styles = getNodeStyles(node, true)
    
    return `${selector} {
    ${styles}
}`
  }
  
  return `/* DesignOS Generated CSS */
${nodes.map(generateNodeCSS).join('\n\n')}`
}

function generateReact(nodes: any[]): string {
  if (nodes.length === 0) return 'export default function Design() { return <div></div> }'
  
  const generateNodeJSX = (node: any): string => {
    const props = getNodeProps(node)
    const content = node.type === 'text' ? node.characters : ''
    
    switch (node.type) {
      case 'rectangle':
        return `<div ${props} />`
      case 'ellipse':
        return `<div ${props} style={{ borderRadius: '50%' }} />`
      case 'text':
        return `<div ${props}>${content}</div>`
      case 'frame':
        const childrenJSX = node.children?.map((childId: string) => generateNodeJSX(nodes.find(n => n.id === childId))).join('\n        ') || ''
        return `<div ${props}>\n        ${childrenJSX}\n      </div>`
      default:
        return `<div ${props} />`
    }
  }
  
  const imports = `import React from 'react'`
  const elements = nodes.map(generateNodeJSX).join('\n      ')
  
  return `${imports}

export default function Design() {
  return (
    <div>
      ${elements}
    </div>
  )
}`
}

function generateTailwind(nodes: any[]): string {
  if (nodes.length === 0) return '<div class="p-4"></div>'
  
  const generateNodeTailwind = (node: any): string => {
    const classes = getNodeTailwindClasses(node)
    const content = node.type === 'text' ? node.characters : ''
    
    switch (node.type) {
      case 'rectangle':
        return `<div class="${classes}"></div>`
      case 'ellipse':
        return `<div class="${classes} rounded-full"></div>`
      case 'text':
        return `<div class="${classes}">${content}</div>`
      case 'frame':
        const childrenHTML = node.children?.map((childId: string) => generateNodeTailwind(nodes.find(n => n.id === childId))).join('\n        ') || ''
        return `<div class="${classes}">\n        ${childrenHTML}\n      </div>`
      default:
        return `<div class="${classes}"></div>`
    }
  }
  
  const elements = nodes.map(generateNodeTailwind).join('\n      ')
  
  return `<div class="p-4">
      ${elements}
    </div>`
}

function generateVue(nodes: any[]): string {
  if (nodes.length === 0) return '<template><div></div></template>'
  
  const generateNodeVue = (node: any): string => {
    const props = getNodeProps(node, true)
    const content = node.type === 'text' ? node.characters : ''
    
    switch (node.type) {
      case 'rectangle':
        return `<div ${props}></div>`
      case 'ellipse':
        return `<div ${props} style="border-radius: 50%"></div>`
      case 'text':
        return `<div ${props}>${content}</div>`
      case 'frame':
        const childrenHTML = node.children?.map((childId: string) => generateNodeVue(nodes.find(n => n.id === childId))).join('\n        ') || ''
        return `<div ${props}>\n        ${childrenHTML}\n      </div>`
      default:
        return `<div ${props}></div>`
    }
  }
  
  const elements = nodes.map(generateNodeVue).join('\n      ')
  
  return `<template>
    <div class="p-4">
      ${elements}
    </div>
  </template>

<script>
export default {
  name: 'Design'
}
</script>`
}

function generateTypeScript(nodes: any[]): string {
  if (nodes.length === 0) return 'export interface DesignProps {}'
  
  const generateNodeTS = (node: any, index: number): string => {
    const interfaceName = `${node.type.charAt(0).toUpperCase() + node.type.slice(1)}${index}`
    const props = getNodeProps(node, true, true)
    
    return `interface ${interfaceName} {
    ${props}
}`
  }
  
  const interfaces = nodes.map(generateNodeTS).join('\n\n')
  
  return `// DesignOS Generated TypeScript Interfaces
${interfaces}

export type DesignElement = ${nodes.length > 0 ? interfaces.split('\n\n').map((_, i) => `Element${i}`).join(' | ') : 'never'}`
}

// Helper Functions
function getNodeStyles(node: any, cssFormat = false): string | Record<string, any> {
  const styles: string[] = []
  
  if (cssFormat) {
    styles.push(`position: absolute;`)
    styles.push(`left: ${Math.round(node.x)}px;`)
    styles.push(`top: ${Math.round(node.y)}px;`)
    styles.push(`width: ${Math.round(node.width)}px;`)
    styles.push(`height: ${Math.round(node.height)}px;`)
    
    if (node.rotation) {
      styles.push(`transform: rotate(${node.rotation}deg);`)
    }
    
    if (node.fills && node.fills.length > 0) {
      const fill = node.fills.find((f: any) => f.visible)
      if (fill && fill.type === 'solid') {
        styles.push(`background-color: ${fill.color};`)
      }
    }
    
    if (node.strokes && node.strokes.length > 0) {
      const stroke = node.strokes.find((s: any) => s.visible)
      if (stroke) {
        styles.push(`border: ${stroke.width}px solid ${stroke.color};`)
      }
    }
    
    if (node.cornerRadius) {
      styles.push(`border-radius: ${node.cornerRadius}px;`)
    }
    
    return styles.join('\n    ')
  } else {
    return {
      position: 'absolute',
      left: Math.round(node.x),
      top: Math.round(node.y),
      width: Math.round(node.width),
      height: Math.round(node.height),
      transform: node.rotation ? `rotate(${node.rotation}deg)` : undefined,
      backgroundColor: node.fills?.find((f: any) => f.visible)?.color,
      border: node.strokes?.find((s: any) => s.visible) ? `${node.strokes[0].width}px solid ${node.strokes[0].color}` : undefined,
      borderRadius: node.cornerRadius
    }
  }
}

function getNodeProps(node: any, vueFormat = false, tsFormat = false): string {
  const styles = getNodeStyles(node)
  const props: string[] = []
  
  if (vueFormat) {
    Object.entries(styles as Record<string, any>).forEach(([key, value]) => {
      if (value !== undefined) {
        props.push(`${key}: "${value}"`)
      }
    })
  } else if (tsFormat) {
    Object.entries(styles as Record<string, any>).forEach(([key, value]) => {
      if (value !== undefined) {
        const propName = key.replace(/-([a-z])/g, (g) => g[1].toUpperCase())
        const propType = typeof value === 'string' ? 'string' : 'number'
        props.push(`${propName}?: ${propType}`)
      }
    })
  } else {
    Object.entries(styles as Record<string, any>).forEach(([key, value]) => {
      if (value !== undefined) {
        const propName = key.replace(/-([a-z])/g, (g) => g[1].toUpperCase())
        props.push(`${propName}={${JSON.stringify(value)}}`)
      }
    })
  }
  
  return props.join(' ')
}

function getNodeTailwindClasses(node: any): string {
  const classes: string[] = []
  
  classes.push(`absolute`)
  classes.push(`left-[${Math.round(node.x)}px]`)
  classes.push(`top-[${Math.round(node.y)}px]`)
  classes.push(`w-[${Math.round(node.width)}px]`)
  classes.push(`h-[${Math.round(node.height)}px]`)
  
  if (node.rotation) {
    classes.push(`rotate-[${node.rotation}deg]`)
  }
  
  if (node.fills && node.fills.length > 0) {
    const fill = node.fills.find((f: any) => f.visible)
    if (fill && fill.type === 'solid') {
      // Convert hex to Tailwind color if possible
      const color = fill.color.toLowerCase()
      if (color.includes('#ffd700')) classes.push('bg-yellow-400')
      else if (color.includes('#000000')) classes.push('bg-black')
      else if (color.includes('#ffffff')) classes.push('bg-white')
      else classes.push(`bg-[${fill.color}]`)
    }
  }
  
  if (node.cornerRadius) {
    classes.push(`rounded-[${node.cornerRadius}px]`)
  }
  
  return classes.join(' ')
}
