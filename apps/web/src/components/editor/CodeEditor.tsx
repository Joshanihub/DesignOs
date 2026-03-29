"use client"

import React, { useState, useRef, useEffect, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { useScreenReader } from '@/hooks/use-accessibility'
import * as fabric from 'fabric'
import {
  Code,
  Play,
  RefreshCw,
  Copy,
  Download,
  Settings,
  Eye,
  EyeOff,
  FileText,
  Braces,
  Hash,
  Terminal,
  Check,
  X,
  ChevronDown,
  Zap,
  Save,
  Undo,
  Redo,
  Search,
  Replace,
  FileCode,
  Globe,
  Smartphone,
  Tablet,
  Monitor
} from "lucide-react"

interface CodeEditorProps {
  canvas: fabric.Canvas | null
  projectData?: any
  onCodeChange?: (code: { html: string; css: string; js: string }) => void
}

interface EditorTab {
  id: string
  name: string
  language: 'html' | 'css' | 'javascript'
  content: string
  icon: React.ReactNode
}

export function CodeEditor({ canvas, projectData, onCodeChange }: CodeEditorProps) {
  const { announce } = useScreenReader()
  const [activeTab, setActiveTab] = useState<string>('html')
  const [tabs, setTabs] = useState<EditorTab[]>([
    {
      id: 'html',
      name: 'HTML',
      language: 'html',
      content: '',
      icon: <FileCode className="w-4 h-4" />
    },
    {
      id: 'css',
      name: 'CSS',
      language: 'css',
      content: '',
      icon: <Hash className="w-4 h-4" />
    },
    {
      id: 'javascript',
      name: 'JavaScript',
      language: 'javascript',
      content: '',
      icon: <Braces className="w-4 h-4" />
    }
  ])
  const [isLivePreview, setIsLivePreview] = useState(false)
  const [showLineNumbers, setShowLineNumbers] = useState(true)
  const [wordWrap, setWordWrap] = useState(true)
  const [fontSize, setFontSize] = useState(14)
  const [theme, setTheme] = useState<'dark' | 'light'>('dark')
  const [isMinimapVisible, setIsMinimapVisible] = useState(true)
  const [isSyncing, setIsSyncing] = useState(false)
  
  const editorRef = useRef<HTMLTextAreaElement>(null)
  const previewRef = useRef<HTMLIFrameElement>(null)

  // Generate code from canvas
  const generateCodeFromCanvas = useCallback(() => {
    if (!canvas) return { html: '', css: '', js: '' }

    const objects = canvas.getObjects()
    let html = ''
    let css = ''
    let js = ''

    // Generate HTML structure
    html = `<div class="design-container">\n`
    
    objects.forEach((obj, index) => {
      const objType = obj.type || 'unknown'
      const objId = (obj as any).id || `element-${index}`
      const objClass = `element-${objType} element-${index}`
      
      switch (objType) {
        case 'rect':
        case 'rectangle':
          html += `  <div id="${objId}" class="${objClass}"></div>\n`
          break
        case 'circle':
          html += `  <div id="${objId}" class="${objClass}"></div>\n`
          break
        case 'text':
        case 'i-text':
          const textContent = (obj as any).text || 'Text'
          html += `  <div id="${objId}" class="${objClass}">${textContent}</div>\n`
          break
        case 'image':
          html += `  <img id="${objId}" class="${objClass}" src="" alt="Image" />\n`
          break
        default:
          html += `  <div id="${objId}" class="${objClass}"></div>\n`
      }

      // Generate CSS for this object
      css += `.${objClass} {\n`
      css += `  position: absolute;\n`
      css += `  left: ${Math.round(obj.left || 0)}px;\n`
      css += `  top: ${Math.round(obj.top || 0)}px;\n`
      css += `  width: ${Math.round(obj.width || 0)}px;\n`
      css += `  height: ${Math.round(obj.height || 0)}px;\n`
      
      if (obj.angle && obj.angle !== 0) {
        css += `  transform: rotate(${obj.angle}deg);\n`
      }
      
      if (obj.opacity && obj.opacity !== 1) {
        css += `  opacity: ${obj.opacity};\n`
      }
      
      // Background color
      if (obj.fill && typeof obj.fill === 'string') {
        css += `  background-color: ${obj.fill};\n`
      }
      
      // Border
      if (obj.stroke && typeof obj.stroke === 'string' && obj.strokeWidth) {
        css += `  border: ${obj.strokeWidth}px solid ${obj.stroke};\n`
      }
      
      // Border radius for rectangles
      if ((objType === 'rect' || objType === 'rectangle') && (obj as any).rx) {
        css += `  border-radius: ${(obj as any).rx}px;\n`
      }
      
      // Circle styling
      if (objType === 'circle') {
        css += `  border-radius: 50%;\n`
      }
      
      // Text styling
      if ((objType === 'text' || objType === 'i-text') && (obj as any).fontSize) {
        css += `  font-size: ${(obj as any).fontSize}px;\n`
        css += `  font-family: ${(obj as any).fontFamily || 'Inter'};\n`
        css += `  color: ${obj.fill || '#000000'};\n`
        css += `  display: flex;\n`
        css += `  align-items: center;\n`
        css += `  justify-content: center;\n`
        
        if ((obj as any).textAlign) {
          css += `  text-align: ${(obj as any).textAlign};\n`
        }
        
        if ((obj as any).fontWeight && (obj as any).fontWeight !== 'normal') {
          css += `  font-weight: ${(obj as any).fontWeight};\n`
        }
      }
      
      css += `}\n\n`
    })

    html += `</div>`

    // Generate JavaScript for interactions
    js = `// Generated JavaScript for design interactions
document.addEventListener('DOMContentLoaded', function() {
  const container = document.querySelector('.design-container');
  
  // Add click handlers for elements
  ${objects.map((obj, index) => {
    const objId = (obj as any).id || `element-${index}`
    return `
  const ${objId.replace(/[^a-zA-Z0-9]/g, '')} = document.getElementById('${objId}');
  if (${objId.replace(/[^a-zA-Z0-9]/g, '')}) {
    ${objId.replace(/[^a-zA-Z0-9]/g, '')}.addEventListener('click', function() {
      console.debug('${objId} clicked');
    });
  }`
  }).join('\n')}
});`

    return { html, css, js }
  }, [canvas])

  // Update tabs with generated code
  useEffect(() => {
    const generatedCode = generateCodeFromCanvas()
    setTabs(prev => prev.map(tab => ({
      ...tab,
      content: generatedCode[tab.id as keyof typeof generatedCode] || ''
    })))
  }, [canvas, generateCodeFromCanvas])

  // Sync canvas changes to code
  const syncCanvasToCode = useCallback(() => {
    setIsSyncing(true)
    const generatedCode = generateCodeFromCanvas()
    
    setTabs(prev => prev.map(tab => ({
      ...tab,
      content: generatedCode[tab.id as keyof typeof generatedCode] || ''
    })))
    
    onCodeChange?.(generatedCode)
    
    setTimeout(() => {
      setIsSyncing(false)
      announce('Canvas synced to code')
    }, 500)
  }, [canvas, generateCodeFromCanvas, onCodeChange, announce])

  // Sync code changes to canvas
  const syncCodeToCanvas = useCallback(() => {
    if (!canvas || !previewRef.current) return

    const activeTabContent = tabs.find(tab => tab.id === activeTab)?.content || ''
    
    // Update preview iframe
    const iframeDoc = previewRef.current.contentDocument || previewRef.current.contentWindow?.document
    if (iframeDoc) {
      const htmlContent = tabs.find(tab => tab.id === 'html')?.content || ''
      const cssContent = tabs.find(tab => tab.id === 'css')?.content || ''
      const jsContent = tabs.find(tab => tab.id === 'javascript')?.content || ''
      
      iframeDoc.open()
      iframeDoc.write(`
        <!DOCTYPE html>
        <html>
          <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>${projectData?.name || 'Code Preview'}</title>
            <style>
              body {
                margin: 0;
                padding: 20px;
                font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                background: #f5f5f5;
              }
              .design-container {
                position: relative;
                width: 100%;
                height: 600px;
                background: white;
                border: 1px solid #ddd;
                overflow: hidden;
              }
              ${cssContent}
            </style>
          </head>
          <body>
            ${htmlContent}
            <script>${jsContent}</script>
          </body>
        </html>
      `)
      iframeDoc.close()
    }
    
    announce('Code synced to preview')
  }, [tabs, activeTab, canvas, projectData])

  // Auto-sync when canvas changes
  useEffect(() => {
    if (isLivePreview && canvas) {
      const handleCanvasModified = () => {
        syncCanvasToCode()
      }
      
      canvas.on('object:modified', handleCanvasModified)
      canvas.on('object:added', handleCanvasModified)
      canvas.on('object:removed', handleCanvasModified)
      
      return () => {
        canvas.off('object:modified', handleCanvasModified)
        canvas.off('object:added', handleCanvasModified)
        canvas.off('object:removed', handleCanvasModified)
      }
    }
  }, [isLivePreview, canvas, syncCanvasToCode])

  // Update preview when code changes
  useEffect(() => {
    if (isLivePreview) {
      syncCodeToCanvas()
    }
  }, [tabs, activeTab, isLivePreview, syncCodeToCanvas])

  const handleTabChange = (tabId: string) => {
    setActiveTab(tabId)
    announce(`Switched to ${tabId.toUpperCase()} editor`)
  }

  const handleCodeChange = (value: string) => {
    setTabs(prev => prev.map(tab => 
      tab.id === activeTab ? { ...tab, content: value } : tab
    ))
    
    if (isLivePreview) {
      syncCodeToCanvas()
    }
  }

  const copyCode = () => {
    const activeTabContent = tabs.find(tab => tab.id === activeTab)?.content || ''
    navigator.clipboard.writeText(activeTabContent).then(() => {
      announce('Code copied to clipboard')
    })
  }

  const downloadCode = () => {
    const activeTabContent = tabs.find(tab => tab.id === activeTab)?.content || ''
    const blob = new Blob([activeTabContent], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${projectData?.name || 'design'}.${activeTab}`
    a.click()
    URL.revokeObjectURL(url)
    announce(`Downloaded ${activeTab.toUpperCase()} file`)
  }

  const formatCode = () => {
    // Basic code formatting (in a real implementation, you'd use a proper formatter)
    const activeTabContent = tabs.find(tab => tab.id === activeTab)?.content || ''
    const formatted = activeTabContent
      .replace(/}\s*{/g, '} {')
      .replace(/;\s*\n/g, ';\n')
      .replace(/\n\s*\n/g, '\n')
    
    handleCodeChange(formatted)
    announce('Code formatted')
  }

  return (
    <div className="bg-[var(--dark2)] border border-[var(--border)] rounded-lg h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-3 border-b border-[var(--border)]">
        <div className="flex items-center gap-3">
          <h3 className="text-sm font-medium text-[var(--text)] flex items-center gap-2">
            <Code className="w-4 h-4" />
            Code Editor
          </h3>
          
          {/* Tabs */}
          <div className="flex gap-1 bg-[var(--dark)] border border-[var(--border)] rounded-lg p-1">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => handleTabChange(tab.id)}
                className={`
                  flex items-center gap-2 px-3 py-1.5 text-xs rounded transition-colors
                  ${activeTab === tab.id ? 'bg-[var(--gold)] text-[var(--dark)]' : 'text-[var(--text-muted)] hover:text-[var(--text)]'}
                `}
                aria-label={`${tab.name} editor`}
                aria-selected={activeTab === tab.id}
                role="tab"
              >
                {tab.icon}
                {tab.name}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Live Sync Toggle */}
          <Button
            variant={isLivePreview ? 'default' : 'ghost'}
            size="sm"
            className={isLivePreview ? 'bg-[var(--gold)] text-[var(--dark)]' : 'text-[var(--text-muted)] hover:text-[var(--text)]'}
            onClick={() => {
              setIsLivePreview(!isLivePreview)
              announce(isLivePreview ? 'Live preview disabled' : 'Live preview enabled')
            }}
            aria-label={isLivePreview ? 'Disable live preview' : 'Enable live preview'}
            aria-pressed={isLivePreview}
          >
            <RefreshCw className="w-4 h-4 mr-1" />
            Live
          </Button>

          {/* Sync Button */}
          <Button
            variant="ghost"
            size="sm"
            className="text-[var(--text-muted)] hover:text-[var(--text)]"
            onClick={syncCanvasToCode}
            disabled={isSyncing}
            aria-label="Sync canvas to code"
          >
            <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} />
          </Button>

          {/* Format Code */}
          <Button
            variant="ghost"
            size="sm"
            className="text-[var(--text-muted)] hover:text-[var(--text)]"
            onClick={formatCode}
            aria-label="Format code"
          >
            <Braces className="w-4 h-4" />
          </Button>

          {/* Copy Code */}
          <Button
            variant="ghost"
            size="sm"
            className="text-[var(--text-muted)] hover:text-[var(--text)]"
            onClick={copyCode}
            aria-label="Copy code"
          >
            <Copy className="w-4 h-4" />
          </Button>

          {/* Download Code */}
          <Button
            variant="ghost"
            size="sm"
            className="text-[var(--text-muted)] hover:text-[var(--text)]"
            onClick={downloadCode}
            aria-label="Download code"
          >
            <Download className="w-4 h-4" />
          </Button>

          {/* Settings Dropdown */}
          <div className="relative">
            <Button
              variant="ghost"
              size="sm"
              className="text-[var(--text-muted)] hover:text-[var(--text)]"
              aria-label="Editor settings"
              aria-haspopup="menu"
            >
              <Settings className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Editor and Preview */}
      <div className="flex-1 flex">
        {/* Code Editor */}
        <div className="flex-1 flex flex-col">
          <div className="flex-1 relative">
            <textarea
              ref={editorRef}
              value={tabs.find(tab => tab.id === activeTab)?.content || ''}
              onChange={(e) => handleCodeChange(e.target.value)}
              className={`
                w-full h-full bg-[var(--dark)] text-[var(--text)] border-0 resize-none
                font-mono text-sm leading-relaxed p-4 focus:outline-none
                ${showLineNumbers ? 'pl-12' : 'pl-4'}
              `}
              style={{ 
                fontSize: `${fontSize}px`,
                fontFamily: 'Monaco, Menlo, Ubuntu Mono, monospace',
                lineHeight: wordWrap ? '1.5' : '1.2',
                whiteSpace: wordWrap ? 'pre-wrap' : 'pre',
                wordWrap: wordWrap ? 'break-word' : 'normal'
              }}
              spellCheck={false}
              placeholder={`Enter ${activeTab.toUpperCase()} code here...`}
              aria-label={`${activeTab} code editor`}
            />

            {/* Line Numbers */}
            {showLineNumbers && (
              <div className="absolute left-0 top-0 bottom-0 w-8 bg-[var(--dark)] border-r border-[var(--border)] text-[var(--text-muted)] text-xs p-4 text-right select-none">
                {tabs.find(tab => tab.id === activeTab)?.content.split('\n').map((_, i) => i + 1).join('\n') || ''}
              </div>
            )}

            {/* Sync Indicator */}
            {isSyncing && (
              <div className="absolute top-2 right-2 bg-[var(--gold)] text-[var(--dark)] px-2 py-1 rounded text-xs flex items-center gap-1">
                <RefreshCw className="w-3 h-3 animate-spin" />
                Syncing...
              </div>
            )}
          </div>

          {/* Status Bar */}
          <div className="flex items-center justify-between px-3 py-1 bg-[var(--dark)] border-t border-[var(--border)] text-xs text-[var(--text-muted)]">
            <div className="flex items-center gap-4">
              <span>{activeTab.toUpperCase()}</span>
              <span>•</span>
              <span>UTF-8</span>
              <span>•</span>
              <span>LF</span>
            </div>
            <div className="flex items-center gap-4">
              <span>{fontSize}px</span>
              <span>•</span>
              <span>{wordWrap ? 'Wrap' : 'No Wrap'}</span>
              <span>•</span>
              <span>{theme === 'dark' ? 'Dark' : 'Light'}</span>
            </div>
          </div>
        </div>

        {/* Preview Panel */}
        <div className="w-1/2 border-l border-[var(--border)] flex flex-col">
          <div className="flex items-center justify-between p-3 border-b border-[var(--border)] bg-[var(--dark)]">
            <h4 className="text-sm font-medium text-[var(--text)] flex items-center gap-2">
              <Eye className="w-4 h-4" />
              Live Preview
            </h4>
            <Button
              variant="ghost"
              size="sm"
              className="text-[var(--text-muted)] hover:text-[var(--text)]"
              onClick={syncCodeToCanvas}
              aria-label="Refresh preview"
            >
              <RefreshCw className="w-4 h-4" />
            </Button>
          </div>
          
          <div className="flex-1 bg-[var(--mid)]">
            <iframe
              ref={previewRef}
              className="w-full h-full border-0"
              title="Code Preview"
              sandbox="allow-scripts allow-same-origin"
            />
          </div>
        </div>
      </div>
    </div>
  )
}
