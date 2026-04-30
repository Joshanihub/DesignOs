'use client'

// Force dynamic rendering to prevent build-time Supabase client creation
export const dynamic = 'force-dynamic'

import { useState, useEffect, useRef, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { useUnifiedAuth } from '@/hooks/use-unified-auth'
import { useComprehensiveDataSSR } from '@/hooks/use-comprehensive-data-ssr'
import { useFlowManager } from '@/lib/flow-system-dynamic'
import { SkipLink } from '@/components/accessibility/skip-link'
import { useScreenReader, useFocusManagement, useReducedMotion } from '@/hooks/use-accessibility'
import { Button } from '@/components/ui/button'
import { 
  Wand2, 
  Download, 
  Copy, 
  RefreshCw, 
  Settings, 
  Play, 
  Pause, 
  Save,
  Share2,
  Eye,
  Code,
  Palette,
  Layout,
  Smartphone,
  Monitor,
  Tablet,
  ZoomIn,
  ZoomOut,
  Maximize2,
  History,
  Shuffle,
  Globe,
  Type,
  Sliders,
  Grid3x3,
  RotateCcw,
  ArrowRight,
  ExternalLink,
  Code2,
  Rocket,
  Zap,
  Cpu,
  FileCode,
  Image as ImageIcon,
  Users,
  MoreVertical,
  FolderOpen,
  Sparkles,
  ChevronDown,
  ChevronRight,
  Plus,
  X,
  Tag,
  Loader2,
  Check,
  AlertCircle,
  TrendingUp,
  Clock,
  Layers
} from 'lucide-react'
import { useToast } from '@/components/ui/use-toast'
import { SkeletonAIGenerator, SkeletonDesignPreview, SkeletonGenerationProgress, SkeletonShuffleOptions } from '@/components/loading'
import { 
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Slider,
  Textarea,
  ScrollArea
} from '@/components/ui'
import { useDataProvider } from '@/hooks/use-data-provider'
import { useAutoCancelOnNavigation, useSafeFetch } from '@/hooks/use-safe-fetch'

// Generation form component
function GenerationForm({ 
  designFrameworks, 
  designStyles, 
  designModes, 
  industries, 
  quickPrompts,
  onGenerate 
}: any) {
  const [formData, setFormData] = useState({
    prompt: '',
    framework: 'HTML',
    style: 'Modern',
    mode: 'Landing Page',
    industry: 'SaaS',
  })
  const [isGenerating, setIsGenerating] = useState(false)
  const { announce } = useScreenReader()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.prompt.trim()) return

    setIsGenerating(true)
    announce('Starting AI generation...')
    
    try {
      await onGenerate(formData)
      announce('AI generation completed successfully')
    } catch (error) {
      announce('AI generation failed')
      console.error('Generation error:', error)
    } finally {
      setIsGenerating(false)
    }
  }

  const handleQuickPrompt = (prompt: string) => {
    setFormData(prev => ({ ...prev, prompt }))
    announce('Quick prompt applied')
  }

  return (
    <div className="bg-[var(--dark2)] border border-[var(--border)] rounded-lg p-6">
      <h2 className="text-xl font-semibold text-[var(--text)] mb-6 flex items-center gap-2">
        <Wand2 className="w-5 h-5 text-[var(--gold)]" />
        AI Design Generator
      </h2>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Prompt */}
        <div>
          <label className="block text-sm font-medium text-[var(--text)] mb-2">
            Describe your design
          </label>
          <textarea
            value={formData.prompt}
            onChange={(e) => setFormData(prev => ({ ...prev, prompt: e.target.value }))}
            placeholder="E.g., Create a modern landing page for a SaaS product with hero section, features, and pricing..."
            className="w-full px-4 py-3 bg-[var(--dark)] border border-[var(--border)] rounded-lg text-[var(--text)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--gold)] resize-none"
            rows={4}
          />
        </div>

        {/* Quick prompts */}
        {quickPrompts.length > 0 && (
          <div>
            <label className="block text-sm font-medium text-[var(--text)] mb-2">
              Quick prompts
            </label>
            <div className="flex flex-wrap gap-2">
              {quickPrompts.slice(0, 6).map((prompt: any, index: number) => (
                <button
                  key={prompt.id || index}
                  type="button"
                  onClick={() => handleQuickPrompt(prompt.text)}
                  className="px-3 py-1 bg-[var(--gold)]/10 text-[var(--gold)] text-sm rounded-full hover:bg-[var(--gold)]/20 transition-colors"
                >
                  {prompt.text}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Design options */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-[var(--text)] mb-2">
              Framework
            </label>
            <select
              value={formData.framework}
              onChange={(e) => setFormData(prev => ({ ...prev, framework: e.target.value }))}
              className="w-full px-3 py-2 bg-[var(--dark)] border border-[var(--border)] rounded-lg text-[var(--text)] focus:outline-none focus:border-[var(--gold)]"
            >
              {designFrameworks.map((framework: any) => (
                <option key={framework.id} value={framework.name}>
                  {framework.display_name || framework.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-[var(--text)] mb-2">
              Style
            </label>
            <select
              value={formData.style}
              onChange={(e) => setFormData(prev => ({ ...prev, style: e.target.value }))}
              className="w-full px-3 py-2 bg-[var(--dark)] border border-[var(--border)] rounded-lg text-[var(--text)] focus:outline-none focus:border-[var(--gold)]"
            >
              {designStyles.map((style: any) => (
                <option key={style.id} value={style.name}>
                  {style.display_name || style.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-[var(--text)] mb-2">
              Mode
            </label>
            <select
              value={formData.mode}
              onChange={(e) => setFormData(prev => ({ ...prev, mode: e.target.value }))}
              className="w-full px-3 py-2 bg-[var(--dark)] border border-[var(--border)] rounded-lg text-[var(--text)] focus:outline-none focus:border-[var(--gold)]"
            >
              {designModes.map((mode: any) => (
                <option key={mode.id} value={mode.name}>
                  {mode.display_name || mode.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-[var(--text)] mb-2">
              Industry
            </label>
            <select
              value={formData.industry}
              onChange={(e) => setFormData(prev => ({ ...prev, industry: e.target.value }))}
              className="w-full px-3 py-2 bg-[var(--dark)] border border-[var(--border)] rounded-lg text-[var(--text)] focus:outline-none focus:border-[var(--gold)]"
            >
              {industries.map((industry: any) => (
                <option key={industry.id} value={industry.name}>
                  {industry.display_name || industry.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Generate button */}
        <button
          type="submit"
          disabled={isGenerating || !formData.prompt.trim()}
          className="w-full px-6 py-3 bg-[var(--gold)] text-[var(--dark)] font-semibold rounded-lg hover:bg-[var(--gold-light)] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {isGenerating ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" />
              Generating...
            </>
          ) : (
            <>
              <Wand2 className="w-4 h-4" />
              Generate Design
            </>
          )}
        </button>
      </form>
    </div>
  )
}

// Results display component
function GenerationResults({ 
  results, 
  onSave, 
  onExport, 
  onCopy, 
  onRegenerate 
}: any) {
  const [activeTab, setActiveTab] = useState<'preview' | 'code'>('preview')
  const [exportFormat, setExportFormat] = useState('html')
  const { announce } = useScreenReader()

  if (!results) {
    return (
      <div className="bg-[var(--dark2)] border border-[var(--border)] rounded-lg p-12 text-center">
        <div className="w-16 h-16 bg-[var(--gold)]/20 rounded-full flex items-center justify-center mx-auto mb-4">
          <Wand2 className="w-8 h-8 text-[var(--gold)]" />
        </div>
        <h3 className="text-xl font-semibold text-[var(--text)] mb-2">
          Ready to create amazing designs?
        </h3>
        <p className="text-[var(--text-muted)]">
          Fill in the form and click generate to see your AI-powered design
        </p>
      </div>
    )
  }

  const handleSave = async () => {
    try {
      await onSave(results)
      announce('Design saved successfully')
    } catch (error) {
      announce('Failed to save design')
      console.error('Save error:', error)
    }
  }

  const handleExport = () => {
    announce(`Exporting as ${exportFormat}`)
    onExport(results, exportFormat)
  }

  const handleCopy = () => {
    announce('Code copied to clipboard')
    onCopy(results.code)
  }

  return (
    <div className="bg-[var(--dark2)] border border-[var(--border)] rounded-lg overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-[var(--border)]">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('preview')}
              className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
                activeTab === 'preview'
                  ? 'bg-[var(--gold)] text-[var(--dark)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text)]'
              }`}
            >
              <Eye className="w-4 h-4 inline mr-1" />
              Preview
            </button>
            <button
              onClick={() => setActiveTab('code')}
              className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
                activeTab === 'code'
                  ? 'bg-[var(--gold)] text-[var(--dark)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text)]'
              }`}
            >
              <Code className="w-4 h-4 inline mr-1" />
              Code
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={exportFormat}
            onChange={(e) => setExportFormat(e.target.value)}
            className="px-2 py-1 bg-[var(--dark)] border border-[var(--border)] rounded text-sm text-[var(--text)]"
          >
            <option value="html">HTML</option>
            <option value="react">React</option>
            <option value="vue">Vue</option>
            <option value="css">CSS</option>
          </select>
          
          <button
            onClick={handleCopy}
            className="p-2 text-[var(--text-muted)] hover:text-[var(--text)] transition-colors"
            title="Copy code"
          >
            <Copy className="w-4 h-4" />
          </button>
          
          <button
            onClick={handleExport}
            className="p-2 text-[var(--text-muted)] hover:text-[var(--text)] transition-colors"
            title="Export"
          >
            <Download className="w-4 h-4" />
          </button>
          
          <button
            onClick={handleSave}
            className="p-2 text-[var(--text-muted)] hover:text-[var(--text)] transition-colors"
            title="Save to gallery"
          >
            <Save className="w-4 h-4" />
          </button>
          
          <button
            onClick={onRegenerate}
            className="p-2 text-[var(--text-muted)] hover:text-[var(--text)] transition-colors"
            title="Regenerate"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        {activeTab === 'preview' ? (
          <div className="bg-[var(--dark2)] rounded-lg overflow-hidden" style={{ height: '600px' }}>
            <iframe
              srcDoc={results.html}
              className="w-full h-full"
              title="Design preview"
              sandbox="allow-scripts"
            />
          </div>
        ) : (
          <div className="bg-[var(--dark)] rounded-lg p-4">
            <pre className="text-sm text-[var(--text)] overflow-x-auto">
              <code>{results.code}</code>
            </pre>
          </div>
        )}
      </div>

      {/* Metadata */}
      <div className="px-6 pb-4">
        <div className="flex items-center gap-4 text-sm text-[var(--text-muted)]">
          <span>Framework: {results.framework}</span>
          <span>Style: {results.style}</span>
          <span>Mode: {results.mode}</span>
          <span>Tokens: {results.tokens_used}</span>
        </div>
      </div>
    </div>
  )
}

// Device preview component
function DevicePreview({ html }: { html: string }) {
  const [device, setDevice] = useState<'desktop' | 'tablet' | 'mobile'>('desktop')

  const deviceSizes = {
    desktop: { width: '100%', height: '600px' },
    tablet: { width: '768px', height: '600px' },
    mobile: { width: '375px', height: '600px' },
  }

  return (
    <div className="bg-[var(--dark2)] border border-[var(--border)] rounded-lg p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-[var(--text)]">Device Preview</h3>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setDevice('desktop')}
            className={`p-2 rounded ${
              device === 'desktop'
                ? 'bg-[var(--gold)] text-[var(--dark)]'
                : 'text-[var(--text-muted)] hover:text-[var(--text)]'
            }`}
            title="Desktop"
          >
            <Monitor className="w-4 h-4" />
          </button>
          <button
            onClick={() => setDevice('tablet')}
            className={`p-2 rounded ${
              device === 'tablet'
                ? 'bg-[var(--gold)] text-[var(--dark)]'
                : 'text-[var(--text-muted)] hover:text-[var(--text)]'
            }`}
            title="Tablet"
          >
            <Tablet className="w-4 h-4" />
          </button>
          <button
            onClick={() => setDevice('mobile')}
            className={`p-2 rounded ${
              device === 'mobile'
                ? 'bg-[var(--gold)] text-[var(--dark)]'
                : 'text-[var(--text-muted)] hover:text-[var(--text)]'
            }`}
            title="Mobile"
          >
            <Smartphone className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="bg-[var(--dark2)] rounded-lg overflow-hidden mx-auto" style={deviceSizes[device]}>
        <iframe
          srcDoc={html}
          className="w-full h-full"
          title={`${device} preview`}
          sandbox="allow-scripts"
        />
      </div>
    </div>
  )
}

// Main AI generator page
export default function DataDrivenAIGeneratorPage() {
  const router = useRouter()
  const { isSignedIn, user, isLoading: authLoading } = useUnifiedAuth()
  const { 
    createEntity, 
    designFrameworks, 
    designStyles, 
    designModes, 
    industries, 
    quickPrompts,
    loading 
  } = useComprehensiveDataSSR()
  
  const { announce } = useScreenReader()
  const { containerRef } = useFocusManagement(false) as any

  // State
  const [generationResults, setGenerationResults] = useState<any>(null)
  const [isGenerating, setIsGenerating] = useState(false)
  const [generationHistory, setGenerationHistory] = useState<any[]>([])

  // Handlers
  const handleGenerate = async (formData: any) => {
    setIsGenerating(true)
    announce('Generating design...')

    try {
      // Simulate AI generation (replace with actual API call)
      await new Promise(resolve => setTimeout(resolve, 3000))
      
      const mockResults = {
        id: crypto.randomUUID(),
        html: `
          <!DOCTYPE html>
          <html lang="en">
          <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Generated Design</title>
            <style>
              body { font-family: Arial, sans-serif; margin: 0; padding: 20px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; }
              .container { max-width: 1200px; margin: 0 auto; }
              .hero { text-align: center; padding: 60px 0; }
              .hero h1 { font-size: 3rem; margin-bottom: 20px; }
              .features { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 30px; margin-top: 60px; }
              .feature { background: rgba(255,255,255,0.1); padding: 30px; border-radius: 10px; }
            </style>
          </head>
          <body>
            <div class="container">
              <div class="hero">
                <h1>${formData.prompt}</h1>
                <p>Generated with ${formData.framework} - ${formData.style} style</p>
              </div>
              <div class="features">
                <div class="feature">
                  <h3>Feature 1</h3>
                  <p>Description of the first feature</p>
                </div>
                <div class="feature">
                  <h3>Feature 2</h3>
                  <p>Description of the second feature</p>
                </div>
                <div class="feature">
                  <h3>Feature 3</h3>
                  <p>Description of the third feature</p>
                </div>
              </div>
            </div>
          </body>
          </html>
        `,
        code: `// Generated ${formData.framework} code
const design = {
  prompt: "${formData.prompt}",
  framework: "${formData.framework}",
  style: "${formData.style}",
  mode: "${formData.mode}",
  industry: "${formData.industry}",
  generated: new Date().toISOString()
};

export default function GeneratedDesign() {
  return (
    <div className="generated-design">
      <h1>{design.prompt}</h1>
      <p>Framework: {design.framework}</p>
      <p>Style: {design.style}</p>
    </div>
  );
}`,
        framework: formData.framework,
        style: formData.style,
        mode: formData.mode,
        industry: formData.industry,
        tokens_used: Math.floor(Math.random() * 1000) + 500,
        generation_time: 3.2,
        created_at: new Date().toISOString(),
      }

      setGenerationResults(mockResults)
      setGenerationHistory(prev => [mockResults, ...prev.slice(0, 9)]) // Keep last 10

      // Save to AI generations
      if (user) {
        await createEntity('aiGenerations', {
          prompt: formData.prompt,
          result: mockResults,
          framework: formData.framework,
          style: formData.style,
          mode: formData.mode,
          tokens_used: mockResults.tokens_used,
          generation_time: mockResults.generation_time,
          status: 'completed',
        })
      }
    } catch (error) {
      announce('Generation failed')
      console.error('Generation error:', error)
    } finally {
      setIsGenerating(false)
    }
  }

  const handleSave = async (results: any) => {
    if (!user) {
      router.push('/sign-in')
      return
    }

    try {
      await createEntity('galleryItems', {
        title: `Generated Design - ${results.framework}`,
        description: results.prompt,
        category: results.industry,
        tags: [results.framework, results.style, results.mode],
        thumbnail: '', // Could generate thumbnail
        featured: false,
      })
      announce('Design saved to gallery')
    } catch (error) {
      announce('Failed to save to gallery')
      console.error('Save error:', error)
    }
  }

  const handleExport = (results: any, format: string) => {
    // Check if we're in a browser environment
    if (typeof window === 'undefined' || typeof document === 'undefined') {
      console.warn('Export functionality is only available in the browser')
      return
    }

    let content = ''
    let filename = `design.${format}`
    
    switch (format) {
      case 'html':
        content = results.html
        break
      case 'react':
        content = results.code
        break
      case 'vue':
        content = results.code.replace('export default', 'export default').replace('React', 'Vue')
        break
      case 'css':
        content = `/* Generated CSS */\n${results.html.match(/<style>([\s\S]*?)<\/style>/)?.[1] || ''}`
        break
    }

    const blob = new Blob([content], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    a.click()
    URL.revokeObjectURL(url)
    
    announce(`Exported as ${format}`)
  }

  const handleCopy = (code: string) => {
    // Check if we're in a browser environment and clipboard API is available
    if (typeof window === 'undefined' || !navigator?.clipboard) {
      console.warn('Clipboard functionality is only available in the browser')
      return
    }
    navigator.clipboard.writeText(code)
  }

  const handleRegenerate = () => {
    announce('Regenerating design...')
    // Trigger regeneration with same parameters
  }

  // Loading state
  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--dark)]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[var(--gold)] mx-auto mb-4" />
          <p className="text-[var(--text)]">Loading...</p>
        </div>
      </div>
    )
  }

  if (!isSignedIn) {
    router.push('/sign-in')
    return null
  }

  return (
    <div className="min-h-screen bg-[var(--dark)]">
      <SkipLink />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8" ref={containerRef}>
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-[var(--text)] mb-2 flex items-center gap-3">
            <Wand2 className="w-8 h-8 text-[var(--gold)]" />
            AI Design Generator
          </h1>
          <p className="text-[var(--text-muted)]">
            Create stunning designs with artificial intelligence
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Generation form */}
          <div className="lg:col-span-1">
            <GenerationForm
              designFrameworks={designFrameworks}
              designStyles={designStyles}
              designModes={designModes}
              industries={industries}
              quickPrompts={quickPrompts}
              onGenerate={handleGenerate}
            />
          </div>

          {/* Results */}
          <div className="lg:col-span-2">
            <GenerationResults
              results={generationResults}
              onSave={handleSave}
              onExport={handleExport}
              onCopy={handleCopy}
              onRegenerate={handleRegenerate}
            />

            {/* Device preview */}
            {generationResults && (
              <div className="mt-8">
                <DevicePreview html={generationResults.html} />
              </div>
            )}
          </div>
        </div>

        {/* Generation history */}
        {generationHistory.length > 0 && (
          <div className="mt-12">
            <h2 className="text-xl font-semibold text-[var(--text)] mb-6">Recent Generations</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {generationHistory.map((item, index) => (
                <div
                  key={item.id || index}
                  className="bg-[var(--dark2)] border border-[var(--border)] rounded-lg p-4 cursor-pointer hover:border-[var(--gold)]/50 transition-colors"
                  onClick={() => setGenerationResults(item)}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-[var(--text)]">
                      {item.framework} - {item.style}
                    </span>
                    <span className="text-xs text-[var(--text-muted)]">
                      {item.tokens_used} tokens
                    </span>
                  </div>
                  <p className="text-sm text-[var(--text-muted)] truncate">
                    {item.prompt}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

