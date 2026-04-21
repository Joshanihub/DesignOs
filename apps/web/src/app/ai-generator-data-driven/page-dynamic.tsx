'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { useUnifiedAuth } from '@/hooks/use-unified-auth'
import { useComprehensiveData } from '@/hooks/use-comprehensive-data'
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

interface Design {
  id: string
  prompt: string
  html: string
  timestamp: Date
  mode: string
  styles: string[]
  name: string
}

interface ShuffleVersion {
  id: string
  label: string
  html: string
  color: string
  time: Date
}

export default function AIGeneratorDataDrivenPage() {
  const { isSignedIn } = useUnifiedAuth()
  const router = useRouter()
  const { toast } = useToast()
  const { hasCompletedOnboarding, isOnboardingLoading, navigateToFlow } = useFlowManager()
  
  // Add cancellation hooks
  useAutoCancelOnNavigation('ai-generator-data-driven')
  const { safeStreamFetch } = useSafeFetch('ai-generator-data-driven')
  
  // Data provider hook
  const { 
    saveDesign, 
    loadDesigns, 
    deleteDesign, 
    updateDesign, 
    saveProject,
    getContent,
    loading: dataLoading,
    error: dataError 
  } = useDataProvider()
  const iframeRef = useRef<HTMLIFrameElement>(null)
  
  // Accessibility hooks
  const { announce, announcement } = useScreenReader()
  const prefersReducedMotion = useReducedMotion()
  
  // Comprehensive data hook - fully dynamic
  const {
    designFrameworks,
    designStyles,
    designModes,
    industries,
    colorThemes,
    devicePresets,
    quickPrompts,
    aiProviders,
    shuffleOptions,
    exportOptions,
    deploymentPlatforms,
    loading: configLoading,
    providerError: configError
  } = useComprehensiveData()
  
  // Load async data on mount
  useEffect(() => {
    if (!configLoading && configError) {
      console.error('Failed to load configuration data:', configError)
      toast({
        title: "Configuration Error",
        description: "Failed to load design options. Please refresh the page.",
        variant: "destructive"
      })
    }
  }, [configLoading, configError, toast])
  
  // All state hooks must be declared before any conditional returns
  const [prompt, setPrompt] = useState('')
  const [framework, setFramework] = useState('')
  const [style, setStyle] = useState('')
  const [generatedCode, setGeneratedCode] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)
  const [activeTab, setActiveTab] = useState('ai')
  const [showPreview, setShowPreview] = useState(false)
  
  // NexaForge features state
  const [currentMode, setCurrentMode] = useState('')
  const [activeStyles, setActiveStyles] = useState<string[]>([])
  const [industry, setIndustry] = useState('')
  const [colorTheme, setColorTheme] = useState('')
  const [vibeValue, setVibeValue] = useState(50)
  const [complexityValue, setComplexityValue] = useState(70)
  const [designs, setDesigns] = useState<any[]>([])
  const [savedDesignsLoading, setSavedDesignsLoading] = useState(false)
  const [galleryLoaded, setGalleryLoaded] = useState(false)
  const [shuffleHistory, setShuffleHistory] = useState<ShuffleVersion[]>([])
  const [currentDesignId, setCurrentDesignId] = useState<string | null>(null)
  const [totalTokens, setTotalTokens] = useState(0)
  const [currentView, setCurrentView] = useState<'design' | 'code' | 'responsive'>('design')
  const [currentDevice, setCurrentDevice] = useState<any>(null)
  const [zoomLevel, setZoomLevel] = useState(80)
  const [conversationHistory, setConversationHistory] = useState<{role: string, content: string}[]>([])
  const [streamProgress, setStreamProgress] = useState(0)
  const [streamPreview, setStreamPreview] = useState('')
  const [selectedProvider, setSelectedProvider] = useState('anthropic')
  
  // Set default values when data loads
  useEffect(() => {
    if (designFrameworks.length > 0 && !framework) {
      setFramework(designFrameworks[0].value)
    }
    if (designStyles.length > 0 && !style) {
      setStyle(designStyles[0].value)
    }
    if (designModes.length > 0 && !currentMode) {
      setCurrentMode(designModes[0].value)
    }
    if (industries.length > 0 && !industry) {
      setIndustry(industries[0].value)
    }
    if (colorThemes.length > 0 && !colorTheme) {
      setColorTheme(colorThemes[0].value)
    }
    if (devicePresets.length > 0 && !currentDevice) {
      setCurrentDevice(devicePresets[0])
    }
  }, [designFrameworks, designStyles, designModes, industries, colorThemes, devicePresets, framework, style, currentMode, industry, colorTheme, currentDevice])
  
  // Function definitions with useCallback
  const handleCopy = useCallback(() => {
    if (typeof window !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(generatedCode)
      announce('Code copied to clipboard')
      toast({
        title: "Copied!",
        description: "HTML code copied to clipboard",
      })
    }
  }, [generatedCode, announce, toast])

  const handleDownload = useCallback(() => {
    if (typeof window !== 'undefined') {
      const blob = new Blob([generatedCode], { type: 'text/html' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `designos-design-${Date.now()}.html`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
      
      announce('Design downloaded')
      toast({
        title: "Downloaded!",
        description: "Design file downloaded successfully",
      })
    }
  }, [generatedCode, announce, toast])

  const handleGenerate = useCallback(async () => {
    if (!prompt.trim()) {
      toast({
        title: "Prompt Required",
        description: "Please enter a design prompt to generate.",
        variant: "destructive"
      })
      return
    }

    setIsGenerating(true)
    setStreamProgress(0)
    setStreamPreview('')
    
    announce('Starting design generation...')

    try {
      const response = await safeStreamFetch('/api/ai/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt,
          framework,
          style,
          mode: currentMode,
          industry,
          colorTheme,
          vibe: vibeValue,
          complexity: complexityValue,
          provider: selectedProvider
        })
      })

      if (!response) {
        throw new Error('Generation failed')
      }

      setGeneratedCode(response)
      setShowPreview(true)
      
      announce('Design generation completed')
      toast({
        title: "Generated!",
        description: "Your design has been created successfully.",
      })
    } catch (error) {
      console.error('Generation error:', error)
      announce('Design generation failed')
      toast({
        title: "Generation Failed",
        description: error instanceof Error ? error.message : "An error occurred during generation.",
        variant: "destructive"
      })
    } finally {
      setIsGenerating(false)
      setStreamProgress(0)
      setStreamPreview('')
    }
  }, [prompt, framework, style, currentMode, industry, colorTheme, vibeValue, complexityValue, selectedProvider, safeStreamFetch, saveDesign, announce, toast])

  const handleShuffle = useCallback(async (shuffleType: string) => {
    if (!generatedCode) {
      toast({
        title: "No Design",
        description: "Please generate a design first before shuffling.",
        variant: "destructive"
      })
      return
    }

    announce(`Shuffling ${shuffleType}...`)

    try {
      const response = await fetch('/api/ai/shuffle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          html: generatedCode,
          shuffleType,
          mode: currentMode,
          style
        })
      })

      if (!response.ok) {
        throw new Error('Shuffle failed')
      }

      const data = await response.json()
      
      if (data.html) {
        // Add to shuffle history
        const newVersion: ShuffleVersion = {
          id: Date.now().toString(),
          label: `${shuffleType} Shuffle`,
          html: data.html,
          color: shuffleType,
          time: new Date()
        }
        
        setShuffleHistory(prev => [newVersion, ...prev.slice(0, 9)]) // Keep last 10
        setGeneratedCode(data.html)
        
        announce(`${shuffleType} shuffle completed`)
        toast({
          title: "Shuffled!",
          description: `Design ${shuffleType} has been shuffled successfully.`,
        })
      }
    } catch (error) {
      console.error('Shuffle error:', error)
      announce('Shuffle failed')
      toast({
        title: "Shuffle Failed",
        description: "An error occurred during shuffle.",
        variant: "destructive"
      })
    }
  }, [generatedCode, currentMode, style, announce, toast])

  // Authentication check
  if (!isSignedIn) {
    return (
      <div className="min-h-screen bg-black text-gold flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-4xl font-bold mb-4">Sign In Required</h1>
          <p className="text-gold/70 mb-8">Please sign in to access the AI Generator.</p>
          <Button onClick={() => navigateToFlow('auth')} className="bg-gold text-black hover:bg-gold/90">
            Sign In
          </Button>
        </div>
      </div>
    )
  }

  if (isOnboardingLoading()) {
    return <SkeletonAIGenerator />
  }

  if (!hasCompletedOnboarding()) {
    return (
      <div className="min-h-screen bg-black text-gold flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-4xl font-bold mb-4">Complete Onboarding</h1>
          <p className="text-gold/70 mb-8">Please complete onboarding to access the AI Generator.</p>
          <Button onClick={() => navigateToFlow('onboarding')} className="bg-gold text-black hover:bg-gold/90">
            Complete Onboarding
          </Button>
        </div>
      </div>
    )
  }

  if (configLoading) {
    return <SkeletonAIGenerator />
  }

  if (configError) {
    return (
      <div className="min-h-screen bg-black text-gold flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-4xl font-bold mb-4">Configuration Error</h1>
          <p className="text-gold/70 mb-8">Failed to load design configuration. Please refresh the page.</p>
          <Button onClick={() => window.location.reload()} className="bg-gold text-black hover:bg-gold/90">
            Refresh
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-black text-gold">
      <SkipLink />
      
      {/* Header */}
      <header className="border-b border-gold/20">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <h1 className="text-2xl font-bold">AI Generator</h1>
              <span className="text-gold/70">Data-Driven</span>
            </div>
            <nav className="flex items-center space-x-4">
              <Button variant="ghost" onClick={() => router.push('/dashboard')}>
                <Layout className="w-4 h-4 mr-2" />
                Dashboard
              </Button>
              <Button variant="ghost" onClick={() => router.push('/settings')}>
                <Settings className="w-4 h-4 mr-2" />
                Settings
              </Button>
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Panel - Controls */}
          <div className="lg:col-span-1 space-y-6">
            
            {/* Generation Form */}
            <div className="bg-gold/10 rounded-lg p-6 border border-gold/20">
              <h2 className="text-xl font-semibold mb-4 flex items-center">
                <Wand2 className="w-5 h-5 mr-2" />
                Design Generation
              </h2>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Prompt</label>
                  <Textarea
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="Describe your design..."
                    className="bg-black/50 border-gold/30 text-gold placeholder-gold/50"
                    rows={4}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Framework</label>
                    <Select value={framework} onValueChange={setFramework}>
                      <SelectTrigger className="bg-black/50 border-gold/30 text-gold">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-black border-gold/30">
                        {designFrameworks.map((fw) => (
                          <SelectItem key={fw.value} value={fw.value} className="text-gold">
                            {fw.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Style</label>
                    <Select value={style} onValueChange={setStyle}>
                      <SelectTrigger className="bg-black/50 border-gold/30 text-gold">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-black border-gold/30">
                        {designStyles.map((s) => (
                          <SelectItem key={s.value} value={s.value} className="text-gold">
                            {s.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Mode</label>
                    <Select value={currentMode} onValueChange={setCurrentMode}>
                      <SelectTrigger className="bg-black/50 border-gold/30 text-gold">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-black border-gold/30">
                        {designModes.map((mode) => (
                          <SelectItem key={mode.value} value={mode.value} className="text-gold">
                            {mode.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Industry</label>
                    <Select value={industry} onValueChange={setIndustry}>
                      <SelectTrigger className="bg-black/50 border-gold/30 text-gold">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-black border-gold/30">
                        {industries.map((ind) => (
                          <SelectItem key={ind.value} value={ind.value} className="text-gold">
                            {ind.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Color Theme</label>
                  <Select value={colorTheme} onValueChange={setColorTheme}>
                    <SelectTrigger className="bg-black/50 border-gold/30 text-gold">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-black border-gold/30">
                      {colorThemes.map((theme) => (
                        <SelectItem key={theme.value} value={theme.value} className="text-gold">
                          {theme.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Vibe: {vibeValue}%
                  </label>
                  <Slider
                    value={[vibeValue]}
                    onValueChange={(value) => setVibeValue(value[0])}
                    max={100}
                    step={1}
                    className="w-full"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Complexity: {complexityValue}%
                  </label>
                  <Slider
                    value={[complexityValue]}
                    onValueChange={(value) => setComplexityValue(value[0])}
                    max={100}
                    step={1}
                    className="w-full"
                  />
                </div>

                <Button
                  onClick={handleGenerate}
                  disabled={isGenerating || !prompt.trim()}
                  className="w-full bg-gold text-black hover:bg-gold/90"
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 mr-2" />
                      Generate Design
                    </>
                  )}
                </Button>
              </div>
            </div>

            {/* Quick Prompts */}
            {quickPrompts.length > 0 && (
              <div className="bg-gold/10 rounded-lg p-6 border border-gold/20">
                <h3 className="text-lg font-semibold mb-4 flex items-center">
                  <Zap className="w-5 h-5 mr-2" />
                  Quick Prompts
                </h3>
                <div className="space-y-2">
                  {quickPrompts.slice(0, 3).map((promptItem, index) => (
                    <Button
                      key={index}
                      variant="ghost"
                      onClick={() => setPrompt(promptItem.prompt || promptItem)}
                      className="w-full justify-start text-left h-auto p-3 bg-black/30 hover:bg-gold/20"
                    >
                      <span className="text-sm text-gold/80">
                        {promptItem.prompt || promptItem}
                      </span>
                    </Button>
                  ))}
                </div>
              </div>
            )}

            {/* Shuffle Options */}
            {shuffleOptions.length > 0 && (
              <div className="bg-gold/10 rounded-lg p-6 border border-gold/20">
                <h3 className="text-lg font-semibold mb-4 flex items-center">
                  <Shuffle className="w-5 h-5 mr-2" />
                  Shuffle Options
                </h3>
                <div className="grid grid-cols-2 gap-2">
                  {shuffleOptions.map((option) => (
                    <Button
                      key={option.id}
                      variant="ghost"
                      onClick={() => handleShuffle(option.id)}
                      disabled={!generatedCode}
                      className="bg-black/30 hover:bg-gold/20"
                    >
                      {option.label}
                    </Button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Panel - Preview & Code */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Tabs */}
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="bg-gold/10 border border-gold/20">
                <TabsTrigger value="ai" className="data-[state=active]:bg-gold data-[state=active]:text-black">
                  <Eye className="w-4 h-4 mr-2" />
                  Preview
                </TabsTrigger>
                <TabsTrigger value="code" className="data-[state=active]:bg-gold data-[state=active]:text-black">
                  <Code className="w-4 h-4 mr-2" />
                  Code
                </TabsTrigger>
                <TabsTrigger value="responsive" className="data-[state=active]:bg-gold data-[state=active]:text-black">
                  <Smartphone className="w-4 h-4 mr-2" />
                  Responsive
                </TabsTrigger>
              </TabsList>

              <TabsContent value="ai" className="space-y-4">
                {isGenerating ? (
                  <SkeletonGenerationProgress />
                ) : generatedCode ? (
                  <div className="bg-gold/10 rounded-lg border border-gold/20">
                    <div className="p-4 border-b border-gold/20 flex items-center justify-between">
                      <span className="text-sm font-medium">Preview</span>
                      <div className="flex items-center space-x-2">
                        <Button variant="ghost" size="sm" onClick={handleCopy}>
                          <Copy className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="sm" onClick={handleDownload}>
                          <Download className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                    <iframe
                      ref={iframeRef}
                      srcDoc={generatedCode}
                      className="w-full h-96 bg-[var(--dark2)]"
                      title="Design Preview"
                    />
                  </div>
                ) : (
                  <div className="bg-gold/10 rounded-lg p-12 border border-gold/20 text-center">
                    <div className="w-16 h-16 bg-gold/20 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Sparkles className="w-8 h-8 text-gold/60" />
                    </div>
                    <h3 className="text-xl font-semibold mb-2">No Design Yet</h3>
                    <p className="text-gold/70 mb-6">
                      Generate a design to see the preview here
                    </p>
                  </div>
                )}
              </TabsContent>

              <TabsContent value="code" className="space-y-4">
                {generatedCode ? (
                  <div className="bg-gold/10 rounded-lg border border-gold/20">
                    <div className="p-4 border-b border-gold/20 flex items-center justify-between">
                      <span className="text-sm font-medium">HTML Code</span>
                      <div className="flex items-center space-x-2">
                        <Button variant="ghost" size="sm" onClick={handleCopy}>
                          <Copy className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="sm" onClick={handleDownload}>
                          <Download className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                    <ScrollArea className="h-96">
                      <pre className="p-4 text-sm text-gold/90 bg-black/50">
                        <code>{generatedCode}</code>
                      </pre>
                    </ScrollArea>
                  </div>
                ) : (
                  <div className="bg-gold/10 rounded-lg p-12 border border-gold/20 text-center">
                    <div className="w-16 h-16 bg-gold/20 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Code className="w-8 h-8 text-gold/60" />
                    </div>
                    <h3 className="text-xl font-semibold mb-2">No Code Yet</h3>
                    <p className="text-gold/70">
                      Generate a design to see the code here
                    </p>
                  </div>
                )}
              </TabsContent>

              <TabsContent value="responsive" className="space-y-4">
                {devicePresets.length > 0 && (
                  <div className="bg-gold/10 rounded-lg p-6 border border-gold/20">
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-sm font-medium">Device Preview</span>
                      <div className="flex items-center space-x-2">
                        <Select value={currentDevice?.name || ''} onValueChange={(value) => {
                          const device = devicePresets.find(d => d.name === value)
                          setCurrentDevice(device || null)
                        }}>
                          <SelectTrigger className="bg-black/50 border-gold/30 text-gold w-32">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent className="bg-black border-gold/30">
                            {devicePresets.map((device) => (
                              <SelectItem key={device.name} value={device.name} className="text-gold">
                                {device.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <div className="flex items-center space-x-1">
                          <Button variant="ghost" size="sm" onClick={() => setZoomLevel(Math.max(20, zoomLevel - 10))}>
                            <ZoomOut className="w-4 h-4" />
                          </Button>
                          <span className="text-sm text-gold/70 w-12 text-center">{zoomLevel}%</span>
                          <Button variant="ghost" size="sm" onClick={() => setZoomLevel(Math.min(150, zoomLevel + 10))}>
                            <ZoomIn className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                    
                    {generatedCode ? (
                      <div className="flex justify-center">
                        <div 
                          className="bg-[var(--dark2)] border border-gold/30 transition-all duration-300"
                          style={{
                            width: currentDevice?.width || '1280px',
                            height: currentDevice?.height || '720px',
                            transform: `scale(${zoomLevel / 100})`,
                            transformOrigin: 'top center'
                          }}
                        >
                          <iframe
                            srcDoc={generatedCode}
                            className="w-full h-full"
                            title="Responsive Preview"
                          />
                        </div>
                      </div>
                    ) : (
                      <div className="flex justify-center items-center h-64">
                        <div className="text-center">
                          <div className="w-16 h-16 bg-gold/20 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Smartphone className="w-8 h-8 text-gold/60" />
                          </div>
                          <p className="text-gold/70">
                            Generate a design to see responsive preview
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </TabsContent>
            </Tabs>

            {/* Export Options */}
            {exportOptions.length > 0 && generatedCode && (
              <div className="bg-gold/10 rounded-lg p-6 border border-gold/20">
                <h3 className="text-lg font-semibold mb-4 flex items-center">
                  <Download className="w-5 h-5 mr-2" />
                  Export Options
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                  {exportOptions.map((option) => (
                    <Button
                      key={option.id}
                      variant="ghost"
                      onClick={() => {
                        // Handle different export formats
                        handleDownload()
                      }}
                      className="bg-black/30 hover:bg-gold/20"
                    >
                      {option.label}
                    </Button>
                  ))}
                </div>
              </div>
            )}

            {/* Deployment Options */}
            {deploymentPlatforms.length > 0 && generatedCode && (
              <div className="bg-gold/10 rounded-lg p-6 border border-gold/20">
                <h3 className="text-lg font-semibold mb-4 flex items-center">
                  <Rocket className="w-5 h-5 mr-2" />
                  Deploy To
                </h3>
                <div className="grid grid-cols-2 gap-2">
                  {deploymentPlatforms.map((platform) => (
                    <Button
                      key={platform.platform_id}
                      variant="ghost"
                      onClick={() => {
                        window.open(platform.url, '_blank')
                      }}
                      className="bg-black/30 hover:bg-gold/20 justify-start"
                    >
                      <ExternalLink className="w-4 h-4 mr-2" />
                      {platform.name}
                    </Button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Screen reader announcements */}
      <div className="sr-only" role="status" aria-live="polite">
        {announcement}
      </div>
    </div>
  )
}

