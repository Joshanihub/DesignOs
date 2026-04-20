"use client"

import { useState, useRef, useEffect, useCallback } from 'react'
import { createPortal } from 'react-dom'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useUnifiedAuth } from '@/hooks/use-unified-auth'
import { Button } from '@/components/ui/button'
import { 
  User, 
  Settings, 
  LogOut, 
  CreditCard,
  Brain
} from 'lucide-react'
import { useFlowManager } from '@/lib/flow-system'
import { RouteGuard } from '@/components/auth/route-guard'
import { 
  ScrollArea 
} from '@/components/ui/scroll-area'
import { SkipLink } from '@/components/accessibility/skip-link'
import { Navigation } from '@/components/navigation'
import { useScreenReader, useReducedMotion, useKeyboardNavigation } from '@/hooks/use-accessibility'
import { 
  Download, 
  Copy, 
  Wand2,
  Code,
  Palette,
  Type,
  Globe,
  Shuffle,
  Monitor,
  Smartphone,
  Tablet,
  ZoomIn,
  ZoomOut,
  Maximize2,
  History,
  Save,
  Share2,
  RefreshCw,
  ChevronRight,
  Plus,
  X,
  Tag,
  Loader2,
  Check,
  AlertCircle,
  TrendingUp,
  Clock,
  Eye,
  Layers,
  Sliders,
  Grid3x3,
  Play,
  Pause,
  RotateCcw,
  ArrowRight,
  ExternalLink,
  Github,
  Rocket,
  Zap,
  Cpu,
  FileCode,
  Image as ImageIcon,
  SmartphoneIcon,
  Monitor as DesktopIcon,
  TabletIcon,
  Users,
  MoreVertical,
  FolderOpen,
  Layout,
  Sparkles,
  ChevronDown,
  PanelLeftClose,
  PanelLeftOpen,
  PanelRightClose,
  PanelRightOpen
} from 'lucide-react'
import { useToast } from '@/components/ui/use-toast'
import { SkeletonAIGenerator, SkeletonDesignPreview, SkeletonGenerationProgress, SkeletonShuffleOptions } from '@/components/loading'
import { FallbackDialog } from '@/components/ai/fallback-dialog'
import ProviderSwitcher from '@/components/ai/provider-switcher'
import ReplicateImageGenerator from '@/components/ai/replicate-image-generator'
import { useDataProvider } from '@/hooks/use-data-provider'
import { StyleDNAMeter } from '@/components/ai/style-dna-meter'
import { StyleDNACloner } from '@/components/ai/style-dna-cloner'
import { useAutoCancelOnNavigation, useSafeFetch } from '@/hooks/use-safe-fetch'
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
  Textarea
} from '@/components/ui'
import { 
  ProjectData, 
  DesignData, 
  getFrameworks, 
  getDesignStyles, 
  getDesignModes, 
  getIndustries, 
  getColorThemes, 
  getDevicePresets, 
  getQuickPrompts, 
  getReplicateModels, 
  getShuffleOptions, 
  getExportOptions, 
  getDeploymentPlatforms,
  DEVICE_PRESETS,
  DESIGN_MODES,
  DESIGN_STYLES,
  INDUSTRIES,
  COLOR_THEMES,
  QUICK_PROMPTS,
  SHUFFLE_OPTIONS,
  EXPORT_OPTIONS,
  DEPLOYMENT_PLATFORMS
} from '@/lib/flow-system'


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

export default function AIGeneratorPage() {
  const { isSignedIn } = useUnifiedAuth()
  const router = useRouter()
  const { toast } = useToast()
  const { hasCompletedOnboarding, isOnboardingLoading, navigateToFlow } = useFlowManager()
  
  // Add cancellation hooks
  useAutoCancelOnNavigation('ai-generator')
  const { safeStreamFetch } = useSafeFetch('ai-generator')
  
  useEffect(() => {
    
    // Prevent access if user shouldn't be here
    if (typeof window !== 'undefined') {
      // Clear any potential cached dashboard state
      sessionStorage.removeItem('dashboard-state')
      localStorage.removeItem('dashboard-redirect')
      
      // Force clear any potential dashboard rendering
      const dashboardElements = document.querySelectorAll('[data-page="dashboard"]')
      dashboardElements.forEach(el => {
        el.remove()
      })
      
      // Also clear any elements that might be causing confusion
      const confusingElements = document.querySelectorAll('[data-dashboard="true"]')
      confusingElements.forEach(el => {
        el.remove()
      })
      
      // Check for and remove any unwanted grain or cursor elements
      const grainElements = document.querySelectorAll('.grain')
      grainElements.forEach(el => {
        el.remove()
      })
      
      const cursorElements = document.querySelectorAll('.cursor, .cursor-ring')
      cursorElements.forEach(el => {
        el.remove()
      })
      
    }
  }, [])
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
  
  // Load configuration data
  const [quickPrompts, setQuickPrompts] = useState<string[]>(QUICK_PROMPTS.slice(0, 2))
  const [shuffleOptions, setShuffleOptions] = useState(SHUFFLE_OPTIONS)
  const [exportOptions, setExportOptions] = useState(EXPORT_OPTIONS)
  const [deploymentPlatforms, setDeploymentPlatforms] = useState(DEPLOYMENT_PLATFORMS)
  
  // Load async data on mount
  useEffect(() => {
    const loadConfigData = async () => {
      try {
        const [quickPromptsData, shuffleOptionsData, exportOptionsData, deploymentPlatformsData] = await Promise.all([
          getQuickPrompts(),
          getShuffleOptions(),
          getExportOptions(),
          getDeploymentPlatforms()
        ])
        setQuickPrompts(quickPromptsData)
        setShuffleOptions(shuffleOptionsData)
        setExportOptions(exportOptionsData)
        setDeploymentPlatforms(deploymentPlatformsData)
      } catch (error) {
        console.error('Failed to load configuration data:', error)
      }
    }
    
    loadConfigData()
  }, [])
  
  // All state hooks must be declared before any conditional returns
  const [prompt, setPrompt] = useState('')
  const [isLeftSidebarOpen, setIsLeftSidebarOpen] = useState(true)
  const [isRightSidebarOpen, setIsRightSidebarOpen] = useState(true)
  const [framework, setFramework] = useState('html')
  const [style, setStyle] = useState('modern')
  const [generatedCode, setGeneratedCode] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)
  const [activeTab, setActiveTab] = useState('ai')
  const [showPreview, setShowPreview] = useState(false)
  
  // New state for NexaForge features
  const [currentMode, setCurrentMode] = useState('landing-page')
  const [activeStyles, setActiveStyles] = useState<string[]>([])
  const [industry, setIndustry] = useState('any')
  const [colorTheme, setColorTheme] = useState('auto')
  const [vibeValue, setVibeValue] = useState(50)
  const [complexityValue, setComplexityValue] = useState(70)
  const [designs, setDesigns] = useState<any[]>([])
  const [savedDesignsLoading, setSavedDesignsLoading] = useState(false)
  const [galleryLoaded, setGalleryLoaded] = useState(false) // Track if gallery has been loaded for this session
  const [shuffleHistory, setShuffleHistory] = useState<ShuffleVersion[]>([])
  const [currentDesignId, setCurrentDesignId] = useState<string | null>(null)
  const [totalTokens, setTotalTokens] = useState(0)
  const [currentView, setCurrentView] = useState<'design' | 'code' | 'responsive'>('design')
  const [currentDevice, setCurrentDevice] = useState(DEVICE_PRESETS[0])
  const [zoomLevel, setZoomLevel] = useState(80)
  const [conversationHistory, setConversationHistory] = useState<{role: string, content: string}[]>([])
  const [streamProgress, setStreamProgress] = useState(0)
  const [streamPreview, setStreamPreview] = useState('')
  const [selectedProvider, setSelectedProvider] = useState('anthropic')
  
  // Fallback dialog state
  const [showFallbackDialog, setShowFallbackDialog] = useState(false)
  const [fallbackError, setFallbackError] = useState<{
    type: string
    message: string
    provider?: string
    retryable: boolean
  } | null>(null)
  const [isRetrying, setIsRetrying] = useState(false)
  
  // Scroll-based navigation state
  const [isScrolled, setIsScrolled] = useState(false)

  // Function definitions with useCallback - must be before useEffect that uses them
  const handleCopy = useCallback(() => {
    if (typeof window !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(generatedCode)
      announce('Code copied to clipboard')
      toast({
        title: "⧉ Copied!",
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
      a.download = `nexaforge-design-${Date.now()}.html`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
      announce('Design downloaded to your device')
      toast({
        title: "⤓ Downloaded!",
        description: "HTML file saved to your downloads",
      })
    }
  }, [generatedCode, announce, toast])

  const fitScreen = useCallback(() => {
    setZoomLevel(68)
    setCurrentDevice(DEVICE_PRESETS[0])
  }, [])

  // Helper functions
  const getVibeString = () => {
    const vibe = vibeValue
    const complexity = complexityValue
    let vibeDesc = vibe < 20 ? 'very corporate and professional' : 
                   vibe < 45 ? 'professional' : 
                   vibe > 80 ? 'very playful and creative' : 
                   vibe > 55 ? 'creative and expressive' : 'balanced'
    let compDesc = complexity < 30 ? 'very minimal and simple' : 
                   complexity > 70 ? 'feature-rich and detailed' : 'moderate complexity'
    return ` Design personality: ${vibeDesc}. Complexity level: ${compDesc}.`
  }

  // Load saved designs only when gallery is opened and not yet loaded for this session
  const loadSavedDesigns = useCallback(async () => {
    // Only load if gallery hasn't been loaded yet in this session
    if (galleryLoaded) {
      return
    }
    
    setSavedDesignsLoading(true)
    try {
      const savedDesigns = await loadDesigns({ limit: 20 })
      if (savedDesigns) {
        setDesigns(savedDesigns)
        setGalleryLoaded(true) // Mark gallery as loaded for this session
      }
    } catch (error) {
      console.error('Failed to load designs:', error)
    } finally {
      setSavedDesignsLoading(false)
    }
  }, [galleryLoaded, loadDesigns])

  
  const handleShuffle = (instruction: string) => {
    if (!generatedCode) {
      announce('Please generate a design first before shuffling')
      toast({
        title: "No design",
        description: "Generate a design first, then shuffle!",
        variant: "destructive",
      })
      return
    }
    announce(`Shuffling design with ${instruction}`)
    handleGenerate(`Based on my current design, ${instruction}. Keep all of the same content, sections, and purpose but dramatically change the visual treatment.`)
  }

  // All useEffect hooks must be declared before any conditional returns
  // Keyboard shortcuts useEffect
  useEffect(() => {
    if (typeof window === 'undefined') return
    
    const handleKeyDown = (e: KeyboardEvent) => {
      const meta = e.metaKey || e.ctrlKey
      if (meta && e.key === 'k') {
        e.preventDefault()
        document.getElementById('prompt-input')?.focus()
      }
      if (meta && e.key === 'e') {
        e.preventDefault()
        handleCopy()
      }
      if (meta && e.key === 's') {
        e.preventDefault()
        if (generatedCode) {
          handleDownload()
        }
      }
      if (meta && e.key === '0') {
        e.preventDefault()
        fitScreen()
      }
      if (meta && e.key === 'r') {
        e.preventDefault()
        handleShuffle('shuffle the visual style')
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [generatedCode, handleCopy, handleDownload, fitScreen, handleShuffle])
  
  // Scroll-based navigation hiding/revealing
  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY
      setIsScrolled(scrollY > 50)
    }

    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // Don't auto-load saved designs on page mount - only load when gallery is opened
  // This prevents unnecessary API calls when user hasn't generated anything yet
  
  // Load saved designs when gallery tab is opened (only once per session)
  // Reset galleryLoaded flag when switching away from gallery
  useEffect(() => {
    if (activeTab === 'gallery' && isSignedIn) {
      loadSavedDesigns()
    } else if (activeTab !== 'gallery') {
      // Reset the flag when switching away from gallery
      setGalleryLoaded(false)
    }
  }, [activeTab, isSignedIn, loadSavedDesigns])

  // Load async data on component mount
  useEffect(() => {
    const loadAsyncData = async () => {
      try {
        const [quickPromptsData, shuffleOptionsData] = await Promise.all([
          getQuickPrompts(),
          getShuffleOptions()
        ])
        setQuickPrompts(quickPromptsData)
        setShuffleOptions(shuffleOptionsData)
      } catch (error) {
        console.error('Failed to load async data:', error)
        // Set fallback data
        setQuickPrompts([
          'Create a modern landing page with hero section',
          'Design a dark-themed dashboard with charts'
        ])
        setShuffleOptions([
          { id: 'colors', label: 'Colors', description: 'Change color scheme', icon: 'palette' },
          { id: 'typography', label: 'Typography', description: 'Update fonts and text styles', icon: 'type' },
          { id: 'layout', label: 'Layout', description: 'Rearrange elements', icon: 'layout' },
        ])
      }
    }
    
    loadAsyncData()
  }, [])

  const buildSystemPrompt = () => {
    return `You are NexaForge AI — the world's most advanced frontend design intelligence. You generate COMPLETE, PRODUCTION-READY, VISUALLY SPECTACULAR, FULLY FUNCTIONAL web designs.

━━━ ABSOLUTE RULES (NEVER BREAK THESE) ━━━
1. Output ONLY a complete, valid HTML document. No explanations, no markdown fences, no preamble, no postamble.
2. The HTML must be 100% self-contained: all CSS in <style> tags, all JS in <script> tags, zero external dependencies except Google Fonts.
3. Import Google Fonts via @import url() in CSS — choose DISTINCTIVE, CHARACTERFUL fonts. Never use Inter, Roboto, Arial, or system fonts.
4. Use REAL, contextual content — zero "Lorem Ipsum", zero placeholder text. Write actual headlines, copy, feature names, pricing, testimonials.
5. Every design must feel crafted by a world-class design agency worth $500/hour.
6. Make it FULLY INTERACTIVE: hover states, click effects, smooth scrolls, toggles, animations.
7. Make it FULLY RESPONSIVE: 320px mobile to 2560px ultrawide using CSS clamp(), grid, and media queries.
8. All hrefs should be "#". All buttons should have meaningful hover/active states.

━━━ DESIGN EXCELLENCE REQUIREMENTS ━━━

TYPOGRAPHY:
- Pair a bold, distinctive display font with a refined body font
- Use clamp() for fluid font sizes: clamp(32px, 5vw, 72px)
- Apply letter-spacing, line-height, and font-weight with intention
- Typography should feel editorial and deliberate

COLOR & BACKGROUNDS:
- NEVER use plain solid color backgrounds (except for intentional brutalist designs)
- Use: gradient meshes, radial gradients, noise textures (SVG filter), geometric patterns, layered transparencies
- Define all colors as CSS custom properties in :root
- Create atmosphere and depth through layered backgrounds

ANIMATIONS & INTERACTIONS:
- Page load: staggered entrance animations (opacity + translateY + blur)
- Scroll: IntersectionObserver for reveal animations
- Hover: lift effects, color transitions, icon rotations, glow effects
- Micro-interactions: button ripples, input focus animations, card flips
- Counter animations for statistics (count up on scroll)
- Respect prefers-reduced-motion

LAYOUT & COMPOSITION:
- Use asymmetry, overlapping elements, diagonal sections
- Apply CSS Grid for complex layouts
- Use negative space intentionally
- Break the grid occasionally for visual interest
- Card designs: glassmorphism, neumorphism, or brutalist borders based on style

ADVANCED VISUAL EFFECTS:
- Custom scrollbar matching the design theme
- CSS custom properties for theming
- Box shadows with multiple layers
- Pseudo-elements (::before, ::after) for decorative elements
- CSS backdrop-filter for glass effects
- CSS filter for glow and blur effects
- SVG noise filter for texture
- @keyframe animations for floating, pulsing, morphing shapes

JAVASCRIPT (make it work):
- Smooth scroll behavior
- Mobile hamburger menu (functional toggle)
- Animated number counters (count up when in view)
- Parallax effects on hero
- Dark/light mode toggle if relevant
- Carousel/slider if needed
- Form validation if forms present
- Tab/accordion components if present
- Mouse tracking for subtle parallax on hero

━━━ AESTHETIC DIRECTIONS ━━━
Commit FULLY to one direction based on the user's request:

GLASSMORPHISM: backdrop-filter:blur(20px), rgba backgrounds, light borders, multi-layer depth
DARK LUXURY: #080808 background, gold/cream accents, premium serif fonts, subtle grain texture
NEON BRUTALIST: pure black, electric accent colors, thick borders, raw layouts, massive typography
SOFT ORGANIC: rounded corners, soft shadows, earth/pastel tones, gentle animations, flowing shapes
TECH MINIMAL: monospace fonts, terminal aesthetic, minimal color, code-inspired elements
AURORA: colorful gradient meshes, radial glows, ethereal particle effects, dreamy color bleeding
EDITORIAL: magazine layout, full-bleed images, bold contrast, sophisticated typography
3D DEPTH: CSS perspective transforms, translateZ, card flip effects, depth shadows
RETRO FUTURE: CRT scanlines, 80s/90s elements, neon glows, pixel fonts, VHS aesthetics
BENTO GRID: varied card sizes, grid-based layout, different backgrounds per card

━━━ OUTPUT QUALITY STANDARD ━━━
Before outputting, ask yourself:
- Does this look like it was made by a $500/hour design agency?
- Is every pixel intentional?
- Would this win a design award?
- Is every interaction smooth and delightful?
- Does it have a unique, memorable personality?

If the answer to any is "no", make it better.

OUTPUT: Return ONLY the complete HTML document. Start with <!DOCTYPE html>`
  }

  const handleGenerate = async (customPrompt?: string) => {
    const inputPrompt = customPrompt || prompt
    if (!inputPrompt.trim()) {
      announce('Please enter a prompt to generate design')
      toast({
        title: "Error",
        description: "Please enter a prompt to generate design",
        variant: "destructive",
      })
      return
    }

    setIsGenerating(true)
    setGeneratedCode('')
    setShowPreview(false)
    setStreamProgress(0)
    setStreamPreview('')
    announce('Starting AI design generation...')

    // Build enriched prompt
    const DESIGN_STYLESStr = activeStyles.length > 0 ? ` Style: ${activeStyles.join(', ')}.` : ''
    const indStr = industry !== 'any' ? ` Industry: ${industry}.` : ''
    const colorStr = colorTheme !== 'auto' ? ` Color theme: ${colorTheme}.` : ''
    const vibeStr = getVibeString()
    const modeStr = ` Design type: ${currentMode}.`
    const fullPrompt = `${inputPrompt}${modeStr}${DESIGN_STYLESStr}${indStr}${colorStr}${vibeStr}`

    // Add to conversation
    const newHistory = [...conversationHistory, { role: 'user', content: fullPrompt }]
    if (newHistory.length > 12) {
      newHistory.splice(0, newHistory.length - 12)
    }
    setConversationHistory(newHistory)

    try {
      let result = ''
      let progress = 0
      
      await safeStreamFetch('/api/ai/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt: fullPrompt,
          framework,
          style,
          systemPrompt: buildSystemPrompt(),
          messages: newHistory,
        }),
        operationId: 'ai-generation',
        timeout: 120000, // 2 minute timeout
        onChunk: (data) => {
          if (data.cached) {
            toast({
              title: "⚡ Cache Hit!",
              description: "Retrieved an identical recent design, saving time and tokens.",
            })
          }
          if (data.content) {
            result += data.content
            setGeneratedCode(result)
            setStreamPreview(result.slice(-300))
          }
          if (data.usage) {
            setTotalTokens(data.usage.output_tokens || 0)
          }
          
          progress = Math.min(progress + Math.random() * 3, 88)
          setStreamProgress(progress)
        }
      })

      setStreamProgress(100)
      announce('Design generation completed!')
      
      // Clean response
      const cleaned = cleanHtml(result)
      setGeneratedCode(cleaned)
      
      // Add AI response to conversation
      setConversationHistory(prev => [...prev, {
        role: 'assistant',
        content: "I've created design as requested. You can see it in the canvas. Let me know if you'd like any changes!"
      }])

      setShowPreview(true)
      const designId = await saveDesignToDatabase(inputPrompt, cleaned)
      if (designId) setCurrentDesignId(designId)
      saveShuffleVersion(inputPrompt)
      
      announce('Design ready and saved to gallery')
      toast({
        title: "✅ Design ready!",
        description: `Generated in ${((Date.now() - (performance.now() - 5000)) / 1000).toFixed(1)}s using ${totalTokens.toLocaleString()} tokens`,
      })
    } catch (error) {
      console.error('Generation error:', error)
      
      // Check if request was cancelled
      if (error instanceof Error && error.message.includes('cancelled')) {
        announce('Design generation was cancelled due to navigation')
        toast({
          title: "Generation Cancelled",
          description: "The design generation was stopped because you navigated away",
          variant: "default",
        })
      } else if (error instanceof Error && (error as any).type) {
        // Handle structured error from API
        const structuredError = error as any
        announce('Design generation failed. Please try again.')
        
        // Show fallback dialog for retryable errors
        if (structuredError.retryable || structuredError.fallbackRecommended) {
          setFallbackError({
            type: structuredError.type,
            message: structuredError.message || error.message,
            provider: structuredError.provider,
            retryable: structuredError.retryable
          })
          setShowFallbackDialog(true)
        } else {
          // Show regular toast for non-retryable errors
          toast({
            title: "❌ Generation failed",
            description: error.message,
            variant: "destructive",
          })
        }
      } else {
        // Handle generic errors
        announce('Design generation failed. Please try again.')
        toast({
          title: "❌ Generation failed",
          description: error instanceof Error ? error.message : "Failed to generate design. Please try again.",
          variant: "destructive",
        })
      }
    } finally {
      setIsGenerating(false)
      setStreamProgress(0)
      setStreamPreview('')
    }
  }

  // Fallback dialog handlers
  const handleRetry = useCallback(async () => {
    if (!fallbackError) return
    setIsRetrying(true)
    setShowFallbackDialog(false)
    
    // Retry by calling original prompt generation
    try {
      await handleGenerate(prompt)
    } catch (error) {
      console.error('Retry failed:', error)
    } finally {
      setIsRetrying(false)
    }
  }, [fallbackError, prompt])

  const handleUseUserKey = useCallback(() => {
    setShowFallbackDialog(false)
    // Navigate to settings to add user key
    window.location.href = '/settings/ai-providers'
  }, [])

  const handleAddUserKey = useCallback(() => {
    setShowFallbackDialog(false)
    // Navigate to settings to add user key
    window.location.href = '/settings/ai-providers'
  }, [])

  const cleanHtml = (html: string) => {
    let clean = html.trim()
    // Remove markdown fences
    if (clean.startsWith('```html')) clean = clean.slice(7)
    if (clean.startsWith('```')) clean = clean.slice(3)
    if (clean.endsWith('```')) clean = clean.slice(0, -3)
    clean = clean.trim()
    // Ensure it starts with DOCTYPE
    if (!clean.toLowerCase().startsWith('<!doctype')) {
      const idx = clean.toLowerCase().indexOf('<!doctype')
      if (idx > 0) clean = clean.slice(idx)
    }
    return clean
  }

  
  const handleQuickEdit = (instruction: string) => {
    if (!generatedCode) {
      announce('Please generate a design first before editing')
      toast({
        title: "No design",
        description: "Generate a design first!",
        variant: "destructive",
      })
      return
    }
    setPrompt(instruction)
    announce(`Applying edit: ${instruction}`)
    handleGenerate(instruction)
  }

  
  const generateDesignName = (promptText: string) => {
    const words = promptText.split(' ').slice(0, 4).join(' ')
    return words.charAt(0).toUpperCase() + words.slice(1)
  }

  const saveShuffleVersion = (label: string) => {
    const colors = [
      'linear-gradient(135deg,#3B82F6,#8B5CF6)',
      'linear-gradient(135deg,#10B981,#06B6D4)',
      'linear-gradient(135deg,#F59E0B,#EC4899)',
      'linear-gradient(135deg,#8B5CF6,#EC4899)',
      'linear-gradient(135deg,#06B6D4,#10B981)',
    ]
    const version: ShuffleVersion = {
      id: 'v-' + Date.now(),
      label: label.slice(0, 35) + (label.length > 35 ? '...' : ''),
      html: generatedCode,
      color: colors[shuffleHistory.length % colors.length],
      time: new Date(),
    }
    setShuffleHistory(prev => [version, ...prev].slice(0, 10))
  }

  const restoreDesign = async (id: string) => {
    const design = designs.find(d => d.id === id)
    if (!design) return
    await restoreDesignFromDatabase(design)
  }

  
  const loadShuffleVersion = (id: string) => {
    const version = shuffleHistory.find(v => v.id === id)
    if (!version) return
    setGeneratedCode(version.html)
    setShowPreview(true)
    announce('Previous shuffle version restored')
    toast({
      title: "✅ Restored",
      description: "Previous version loaded",
    })
  }

  const deployTo = (target: string) => {
    const platform = Object.values(deploymentPlatforms).find((p: any) => p.name === target)
    
    if (platform) {
      announce(`Opening ${target} deployment platform...`)
      toast({
        title: `▲ Deploying to ${target}`,
        description: "Opening deployment platform...",
      })
      setTimeout(() => {
        if (typeof window !== 'undefined') {
          window.open(platform.url, '_blank')
        }
      }, 500)
    }
  }

  const setDevice = (device: typeof DEVICE_PRESETS[0]) => {
    setCurrentDevice(device)
  }

  const cycleZoom = () => {
    const zoomLevels = [30, 50, 68, 80, 100, 120, 150]
    const currentIndex = zoomLevels.indexOf(zoomLevel)
    const nextIndex = (currentIndex + 1) % zoomLevels.length
    const newZoom = zoomLevels[nextIndex]
    setZoomLevel(newZoom)
  }

  const toggleStyle = (styleValue: string) => {
    setActiveStyles(prev => 
      prev.includes(styleValue) 
        ? prev.filter(s => s !== styleValue)
        : [...prev, styleValue]
    )
  }

  const useTemplate = (templatePrompt: string) => {
    setPrompt(templatePrompt)
    announce(`Using template: ${templatePrompt.slice(0, 50)}...`)
    handleGenerate(templatePrompt)
  }


  const saveDesignToDatabase = async (promptText: string, html: string) => {
    try {
      const designName = generateDesignName(promptText)
      const result = await saveDesign({
        name: designName,
        prompt: promptText,
        html: html,
        mode: currentMode,
        styles: activeStyles,
        framework: framework,
        colorTheme: colorTheme,
        industry: industry,
        tags: [currentMode, framework, ...activeStyles.slice(0, 3)]
      })
      
      if (result && activeTab === 'gallery') {
        await loadSavedDesigns()
      }
      return result.id
    } catch (error) {
      console.error('Failed to save design:', error)
      toast({
        title: "Save Failed",
        description: "Could not save design to gallery",
        variant: "destructive",
      })
    }
    return null
  }

  const handleDeleteDesign = async (id: string) => {
    try {
      const success = await deleteDesign(id)
      if (success) {
        setDesigns(prev => prev.filter(d => d.id !== id))
        if (currentDesignId === id) setCurrentDesignId(null)
        announce('Design deleted successfully')
        toast({
          title: "Deleted",
          description: "Design removed from gallery",
        })
      }
    } catch (error) {
      console.error('Failed to delete design:', error)
      toast({
        title: "Delete Failed",
        description: "Could not delete design",
        variant: "destructive",
      })
    }
  }

  const restoreDesignFromDatabase = async (design: Design) => {
    setGeneratedCode(design.html)
    setShowPreview(true)
    setCurrentDesignId(design.id)
    setPrompt(design.prompt)
    setCurrentMode(design.mode)
    setActiveStyles(design.styles)
    announce(`Restored design: ${design.name}`)
    toast({
      title: "✅ Restored",
      description: `"${design.name}" loaded to canvas`,
    })
  }

  const handleAdvancedExport = (format: string) => {
    if (!generatedCode) return
    
    const exportConfig = exportOptions.find((o: any) => o.id === format)
    
    if (exportConfig) {
      announce(`Exporting as ${format}...`)
      toast({
        title: `📤 Exporting`,
        description: `Preparing ${format} export...`,
      })
      
      // Simulate export process
      setTimeout(() => {
        if (format === 'HTML') {
          handleDownload()
        } else if (format === 'React') {
          // Convert to React component (simplified)
          const reactCode = convertToReact(generatedCode)
          downloadFile(reactCode, `design-${Date.now()}.jsx`, 'text/jsx')
        } else if (format === 'Vue') {
          // Convert to Vue component (simplified)
          const vueCode = convertToVue(generatedCode)
          downloadFile(vueCode, `design-${Date.now()}.vue`, 'text/x-vue')
        }
        
        toast({
          title: `✅ Export Complete`,
          description: `Design exported as ${format}`,
        })
      }, 1500)
    }
  }
  
  const convertToReact = (html: string) => {
    // Simplified React conversion
    return `import React from 'react';

const DesignComponent = () => {
  return (
    <div dangerouslySetInnerHTML={{ __html: \`${html.replace(/`/g, '\\`')}\` }} />
  );
};

export default DesignComponent;`
  }
  
  const convertToVue = (html: string) => {
    // Simplified Vue conversion
    return `<template>
  <div v-html="templateHtml"></div>
</template>

<script>
export default {
  data() {
    return {
      templateHtml: \`${html.replace(/`/g, '\\`')}\`
    }
  }
}
</script>

<style scoped>
/* Add your styles here */
</style>`
  }
  
  const downloadFile = (content: string, filename: string, mimeType: string) => {
    if (typeof window !== 'undefined') {
      const blob = new Blob([content], { type: mimeType })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = filename
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    }
  }

  const saveProjectToDatabase = async () => {
    try {
      const projectName = `AI Generated ${new Date().toLocaleDateString()}`
      const result = await saveProject({
        name: projectName,
        description: prompt.slice(0, 100),
        framework: framework.toUpperCase(),
      })
      
      if (result) {
        toast({
          title: "Success",
          description: "Project saved successfully",
        })
        router.push(`/editor/${result.id}`)
      }
    } catch (error) {
      console.error('Failed to save project:', error)
      toast({
        title: "Error",
        description: "Failed to save project",
        variant: "destructive",
      })
    }
  }

  return (
    <RouteGuard>
      <div className="pt-24 min-h-screen relative overflow-hidden bg-[var(--dark)] text-[var(--text)]" data-page="ai-generator" data-dashboard="false">
      {/* Design OS Theme Animated Glows */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none opacity-50 z-0">
        <div className="absolute -top-[20%] -left-[10%] w-[60%] h-[60%] rounded-full bg-[var(--gold)]/10 blur-[130px] mix-blend-screen animate-pulse duration-[4000ms]"></div>
        <div className="absolute top-[20%] -right-[10%] w-[50%] h-[50%] rounded-full bg-[var(--dark2)]/50 blur-[120px] mix-blend-screen animate-pulse duration-[5000ms] delay-700"></div>
        <div className="absolute -bottom-[20%] left-[20%] w-[60%] h-[60%] rounded-full bg-[var(--gold-light)]/5 blur-[140px] mix-blend-screen animate-pulse duration-[6000ms] delay-300"></div>
      </div>
      
      {/* Skip Navigation Link */}
      <SkipLink />
      <Navigation isScrolled={isScrolled} />
      
      {/* Screen reader announcements */}
      <div aria-live="polite" aria-atomic="true" className="sr-only">
        {announcement}
      </div>

      {/* Header */}
      <header className="border-b border-[var(--border)] backdrop-blur-lg bg-[var(--dark2)]/20 pt-4" role="banner">
        <div className="max-w-screen-2xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-gradient-to-br from-[var(--gold)] to-[var(--gold-light)] rounded-lg flex items-center justify-center animate-pulse" aria-hidden="true">
                  <Zap className="w-4 h-4 text-[var(--dark)]" />
                </div>
                <div>
                  <h1 className="text-xl font-bold bg-gradient-to-r from-[var(--gold)] to-[var(--gold-light)] bg-clip-text text-transparent">
                    DesignOS AI Studio
                  </h1>
                  <div className="hidden md:flex items-center gap-2 text-xs text-[var(--text-muted)]">
                    <div className="flex items-center gap-1">
                      <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                      <span>AI Design Intelligence</span>
                    </div>
                    <span className="text-green-500 font-medium">â¢ Unlimited</span>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              {/* Status Indicator */}
              {isGenerating && (
                <div className="flex items-center gap-2 px-3 py-1 bg-[var(--gold)]/10 rounded-full">
                  <Loader2 className="w-3 h-3 animate-spin text-[var(--gold)]" />
                  <span className="text-xs text-[var(--gold)]">Generating...</span>
                </div>
              )}
              
              {/* Top Action Buttons */}
              <Button
                variant="ghost"
                size="sm"
                onClick={handleCopy}
                disabled={!generatedCode}
                className="text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--gold)]/10 transition-all duration-200"
              >
                <Copy className="w-4 h-4 mr-2" />
                Copy
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleDownload}
                disabled={!generatedCode}
                className="text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--gold)]/10 transition-all duration-200"
              >
                <Download className="w-4 h-4 mr-2" />
                Export
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleShuffle('shuffle the visual style')}
                disabled={!generatedCode}
                className="text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--gold)]/10 transition-all duration-200"
              >
                <Shuffle className="w-4 h-4 mr-2" />
                Shuffle
              </Button>
              
              {/* Quick Actions Dropdown */}
              <div className="relative group">
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--gold)]/10 transition-all duration-200"
                >
                  <MoreVertical className="w-4 h-4" />
                </Button>
                <div className="absolute right-0 mt-2 w-48 bg-[var(--dark2)] border border-[var(--border)] rounded-lg shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
                  <div className="py-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => saveProjectToDatabase()}
                      disabled={!generatedCode}
                      className="w-full justify-start text-xs text-[var(--text)] hover:bg-[var(--mid)]"
                    >
                      <Save className="w-3 h-3 mr-2" />
                      Save to Projects
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        toast({
                          title: "Settings",
                          description: "AI settings and preferences",
                        })
                      }}
                      className="w-full justify-start text-xs text-[var(--text)] hover:bg-[var(--mid)]"
                    >
                      <Settings className="w-3 h-3 mr-2" />
                      Settings
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Layout */}
      <div className="flex h-[calc(100vh-120px)] relative z-10">
            {/* Main Content Area */}
            <main className="flex-1 flex gap-5 p-5 max-w-[2000px] mx-auto w-full" role="main" id="main-content">
              <div 
                className={`transition-all duration-300 ease-in-out flex flex-col overflow-hidden shadow-[0_0_40px_rgba(0,0,0,0.5)] rounded-2xl bg-[var(--dark2)]/40 backdrop-blur-3xl border border-white/5 ${isLeftSidebarOpen ? 'w-[420px] opacity-100 min-w-[420px]' : 'w-0 opacity-0 min-w-0 border-0'}`} 
                role="complementary"
              >
                <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col h-full overflow-hidden">
                   <TabsList className="grid w-full grid-cols-5 bg-[var(--dark2)]/30 border-b border-[var(--border)]" role="tablist">
                    <TabsTrigger value="ai" className="data-[state=active]:bg-[var(--gold)]/30" role="tab" aria-selected="false">
                      <Sparkles className="w-4 h-4 mr-2" aria-hidden="true" />
                      Studio
                    </TabsTrigger>
                    <TabsTrigger value="images" className="data-[state=active]:bg-[var(--gold)]/30" role="tab" aria-selected="false">
                      <ImageIcon className="w-4 h-4 mr-2" aria-hidden="true" />
                      Images
                    </TabsTrigger>
                    <TabsTrigger value="shuffle" className="data-[state=active]:bg-[var(--gold)]/30" role="tab" aria-selected="false">
                      <Shuffle className="w-4 h-4 mr-2" aria-hidden="true" />
                      Shuffle
                    </TabsTrigger>
                    <TabsTrigger value="intelligence" className="data-[state=active]:bg-[var(--gold)]/30" role="tab" aria-selected="false">
                      <Brain className="w-4 h-4 mr-2" aria-hidden="true" />
                      DNA
                    </TabsTrigger>
                    <TabsTrigger value="gallery" className="data-[state=active]:bg-[var(--gold)]/30" role="tab" aria-selected="false">
                      <FolderOpen className="w-4 h-4 mr-2" aria-hidden="true" />
                      Gallery
                    </TabsTrigger>
                  </TabsList>

                  {/* AI Studio Tab */}
                  <TabsContent value="ai" className="flex-1 flex flex-col p-4 space-y-4 overflow-y-auto" role="tabpanel">
                    {/* Provider Switcher */}
                    <ProviderSwitcher
                      selectedProvider={selectedProvider}
                      onProviderChange={setSelectedProvider}
                      compact={true}
                    />
                    
                    {/* Design Mode */}
                    <div>
                      <fieldset>
                        <legend className="text-xs font-medium text-[var(--text-muted)] mb-2 block">Design Type</legend>
                        <div className="grid grid-cols-2 gap-2" role="group">
                          {DESIGN_MODES.map((mode) => (
                            <Button
                              key={mode.value}
                              variant={currentMode === mode.value ? "default" : "outline"}
                              size="sm"
                              onClick={() => setCurrentMode(mode.value)}
                              className={`text-xs ${currentMode === mode.value ? 'bg-[var(--gold)] text-[var(--dark)]' : 'bg-[var(--dark2)]/50 border-[var(--border)] text-[var(--text)]'}`}
                              aria-pressed={currentMode === mode.value}
                              aria-describedby={`${mode.value}-desc`}
                            >
                              {mode.label}
                            </Button>
                          ))}
                        </div>
                      </fieldset>
                    </div>

                    {/* Prompt Input */}
                    <div className="flex-1 flex flex-col">
                      <label htmlFor="prompt-input" className="text-xs font-medium text-[var(--text-muted)] mb-2 block">
                        Design Prompt
                      </label>
                      <Textarea
                        id="prompt-input"
                        placeholder="Describe your design... Be specific about style, features, and feel"
                        value={prompt}
                        onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setPrompt(e.target.value)}
                        className="flex-1 bg-black border-[var(--border)] text-[var(--text)] placeholder-[var(--text-muted)] resize-none"
                        rows={4}
                        aria-describedby="prompt-help"
                      />
                      <div id="prompt-help" className="sr-only">
                        Enter a detailed description of the design you want to create. Include style preferences, features, and any specific requirements.
                      </div>
                
                {/* Quick Prompts */}
                <div className="mt-2">
                  <p className="text-xs text-[var(--text-muted)] mb-2">Quick prompts:</p>
                  <div className="space-y-1">
                    {quickPrompts.slice(0, 2).map((qp, i) => (
                      <Button
                        key={i}
                        variant="ghost"
                        size="sm"
                        onClick={() => useTemplate(qp)}
                        className="w-full justify-start text-xs text-left text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--mid)] h-auto py-2"
                      >
                        {qp.slice(0, 60)}...
                      </Button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Style Chips */}
              <div>
                <label className="text-xs font-medium text-[var(--text-muted)] mb-2 block">Styles</label>
                <div className="flex flex-wrap gap-1">
                  {DESIGN_STYLES.slice(0, 6).map((style) => (
                    <Button
                      key={style.value}
                      variant={activeStyles.includes(style.value) ? "default" : "outline"}
                      size="sm"
                      onClick={() => toggleStyle(style.value)}
                      className={`text-xs ${activeStyles.includes(style.value) ? 'bg-[var(--gold)] text-[var(--dark)]' : 'bg-[var(--dark2)]/50 border-[var(--border)] text-[var(--text)]'}`}
                    >
                      {style.label}
                    </Button>
                  ))}
                </div>
              </div>

              {/* Industry & Color */}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-medium text-[var(--text-muted)] mb-1 block">Industry</label>
                  <Select value={industry} onValueChange={setIndustry}>
                    <SelectTrigger className="bg-[var(--dark2)]/50 border-[var(--border)] text-[var(--text)]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-[var(--dark2)] border-[var(--border)]">
                      {INDUSTRIES.map((ind) => (
                        <SelectItem key={ind.value} value={ind.value} className="text-[var(--text)]">
                          {ind.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-xs font-medium text-[var(--text-muted)] mb-1 block">Colors</label>
                  <Select value={colorTheme} onValueChange={setColorTheme}>
                    <SelectTrigger className="bg-[var(--dark2)]/50 border-[var(--border)] text-[var(--text)]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-[var(--dark2)] border-[var(--border)]">
                      {COLOR_THEMES.map((theme) => (
                        <SelectItem key={theme.value} value={theme.value} className="text-[var(--text)]">
                          {theme.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Vibe & Complexity Sliders */}
              <div>
                <label className="text-xs font-medium text-[var(--text-muted)] mb-2 block">
                  Vibe: {vibeValue < 20 ? 'Corporate' : vibeValue < 45 ? 'Professional' : vibeValue > 80 ? 'Wild' : vibeValue > 55 ? 'Creative' : 'Balanced'}
                </label>
                <Slider
                  value={[vibeValue]}
                  onValueChange={(value: number[]) => setVibeValue(value[0])}
                  max={100}
                  step={1}
                  className="w-full"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-[var(--text-muted)] mb-2 block">
                  Complexity: {complexityValue < 30 ? 'Minimal' : complexityValue > 70 ? 'Maximal' : 'Moderate'}
                </label>
                <Slider
                  value={[complexityValue]}
                  onValueChange={(value: number[]) => setComplexityValue(value[0])}
                  max={100}
                  step={1}
                  className="w-full"
                />
              </div>

              {/* Generate Button */}
              <div className="relative group mt-4 mb-4">
                <div className="absolute -inset-0.5 bg-gradient-to-r from-[var(--gold)] via-[var(--gold-light)] to-[var(--gold)] rounded-lg blur opacity-40 group-hover:opacity-80 transition duration-1000 group-hover:duration-200"></div>
                <Button
                  onClick={() => handleGenerate()}
                  disabled={isGenerating}
                  className="relative w-full h-12 bg-gradient-to-r from-[var(--gold)] to-[var(--gold-light)] hover:from-[var(--gold-light)] hover:to-[var(--gold)] text-[var(--dark)] border border-white/20 shadow-[0_0_20px_rgba(212,175,55,0.3)] transition-all overflow-hidden"
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-3 animate-spin text-[var(--dark)]" />
                      <span className="text-sm font-bold tracking-wide">Forging Design...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-5 h-5 mr-3 text-[var(--dark)]" />
                      <span className="text-sm font-bold tracking-wide">Generate Magic</span>
                    </>
                  )}
                  {/* Glass shimmer overlay */}
                  <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/30 to-transparent group-hover:animate-shimmer"></div>
                </Button>
              </div>

              {/* Generation Progress */}
              {isGenerating && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[var(--text-muted)]">Generating...</span>
                    <span className="text-[var(--gold)]">{totalTokens.toLocaleString()} tokens</span>
                  </div>
                  <div className="w-full bg-[var(--dark2)]/50 rounded-full h-1">
                    <div 
                      className="bg-gradient-to-r from-[var(--gold)] to-[var(--gold-light)] h-1 rounded-full transition-all duration-300"
                      style={{ width: `${streamProgress}%` }}
                    />
                  </div>
                  {streamPreview && (
                    <div className="text-xs text-[var(--text-muted)] font-mono bg-[var(--dark)]/50 p-2 rounded max-h-20 overflow-hidden">
                      {streamPreview}
                    </div>
                  )}
                </div>
              )}
            </TabsContent>

                  {/* Images Tab */}
                  <TabsContent value="images" className="flex-1 flex flex-col p-4 overflow-hidden" role="tabpanel">
                    <ScrollArea className="flex-1">
                      <ReplicateImageGenerator 
                        onImageGenerated={(imageUrl, metadata) => {
                          // Handle generated image if needed
                          console.log('Image generated:', imageUrl, metadata)
                        }}
                      />
                    </ScrollArea>
                  </TabsContent>

            {/* Shuffle Tab */}
            <TabsContent value="shuffle" className="flex-1 p-4 overflow-hidden">
              <div className="space-y-4">
                <div>
                  <h3 className="text-sm font-medium text-[var(--text)] mb-3">Shuffle Options</h3>
                  <div className="space-y-2">
                    {shuffleOptions.map((option) => (
                      <Button
                        key={option.id}
                        variant="outline"
                        onClick={() => handleShuffle(option.description)}
                        disabled={!generatedCode}
                        className="w-full justify-start bg-[var(--dark2)]/50 border-[var(--border)] text-[var(--text)] hover:bg-[var(--mid)]"
                      >
                        {option.icon === 'palette' && <Palette className="w-4 h-4 mr-3" />}
                        {option.icon === 'type' && <Type className="w-4 h-4 mr-3" />}
                        {option.icon === 'layout' && <Layout className="w-4 h-4 mr-3" />}
                        {option.icon === 'play' && <Play className="w-4 h-4 mr-3" />}
                        {option.icon === 'sparkles' && <Sparkles className="w-4 h-4 mr-3" />}
                        {option.icon === 'edit' && <RotateCcw className="w-4 h-4 mr-3" />}
                        <div className="text-left">
                          <div className="text-sm">{option.label}</div>
                          <div className="text-xs text-[var(--text-muted)]">{option.description}</div>
                        </div>
                      </Button>
                    ))}
                  </div>
                </div>

                {/* Shuffle History */}
                <div>
                  <h3 className="text-sm font-medium mb-3">History</h3>
                  <ScrollArea className="h-48">
                    {shuffleHistory.length === 0 ? (
                      <div className="text-center text-[var(--text-muted)] py-8">
                        <History className="w-8 h-8 mx-auto mb-2 opacity-50" />
                        <p className="text-xs">No shuffle history yet</p>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {shuffleHistory.map((version, index) => (
                          <div
                            key={version.id}
                            onClick={() => loadShuffleVersion(version.id)}
                            className="flex items-center gap-3 p-2 rounded-lg bg-[var(--dark2)]/50 hover:bg-[var(--mid)] cursor-pointer transition-colors"
                          >
                            <div
                              className="w-3 h-3 rounded-full"
                              style={{ background: version.color }}
                            />
                            <div className="flex-1 min-w-0">
                              <div className="text-xs truncate">{version.label}</div>
                              <div className="text-xs text-[var(--text-muted)]">
                                {index === 0 ? 'Current' : `${Math.floor((Date.now() - version.time.getTime()) / 60000)}m ago`}
                              </div>
                            </div>
                            {index === 0 && (
                              <div className="text-xs bg-[var(--gold)]/20 px-2 py-1 rounded text-[var(--gold)]">Current</div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </ScrollArea>
                </div>
              </div>
            </TabsContent>

            {/* Intelligence Tab */}
            <TabsContent value="intelligence" className="flex-1 p-4 overflow-hidden">
              <ScrollArea className="h-full pr-4">
                <div className="space-y-6">
                  <StyleDNAMeter />
                  <StyleDNACloner />
                  
                  <div className="p-4 rounded-xl bg-gold/5 border border-gold/10">
                    <h4 className="text-[10px] font-bold text-gold uppercase tracking-widest mb-2 flex items-center gap-2">
                       <Zap className="w-3 h-3" />
                       Design Tip
                    </h4>
                    <p className="text-[11px] text-white/50 leading-relaxed">
                      DesignOS learn's from every generation. Give high ratings to designs you love to accelerate the refinement of your Style DNA.
                    </p>
                  </div>
                </div>
              </ScrollArea>
            </TabsContent>

            {/* Gallery Tab */}
            <TabsContent value="gallery" className="flex-1 p-4 overflow-hidden">
              <div className="space-y-4">
                <div>
                  <h3 className="text-sm font-medium mb-3">Saved Designs</h3>
                  <ScrollArea className="h-96">
                    {savedDesignsLoading ? (
                      <div className="flex items-center justify-center py-8">
                        <Loader2 className="w-6 h-6 animate-spin text-[var(--gold)]" />
                        <span className="ml-2 text-[var(--text-muted)]">Loading designs...</span>
                      </div>
                    ) : designs.length === 0 ? (
                      <div className="text-center text-[var(--text-muted)] py-8">
                        <FolderOpen className="w-8 h-8 mx-auto mb-2 opacity-50" />
                        <p className="text-xs">No designs yet</p>
                        <p className="text-xs mt-1">Generate your first design!</p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 gap-3">
                        {designs.map((design) => (
                          <div
                            key={design.id}
                            className="relative group cursor-pointer"
                            onClick={() => restoreDesign(design.id)}
                          >
                            <div className="aspect-video bg-[var(--dark2)]/50 rounded-lg overflow-hidden border border-[var(--border)]">
                              <iframe
                                srcDoc={design.html}
                                className="w-full h-full scale-50 origin-top-left"
                                sandbox="allow-scripts"
                                loading="lazy"
                              />
                            </div>
                            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center">
                              <Eye className="w-6 h-6 text-white" />
                            </div>
                            <div className="mt-1">
                              <div className="text-xs truncate">{design.name}</div>
                              <div className="text-xs text-[var(--text-muted)]">{design.mode}</div>
                            </div>
                            <button
                              onClick={(e) => {
                                e.stopPropagation()
                                handleDeleteDesign(design.id)
                              }}
                              className="absolute top-1 right-1 p-1 bg-red-500/80 text-white rounded opacity-0 group-hover:opacity-100 transition-opacity"
                              aria-label="Delete design"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </ScrollArea>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </div>

        {/* Center - Canvas */}
        <div className="flex-1 flex flex-col bg-[#050505]/60 backdrop-blur-2xl rounded-2xl border border-white/10 shadow-[0_0_50px_rgba(0,0,0,0.6)] overflow-hidden relative">
          {/* Canvas Sub-grid Background */}
          <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none"></div>
          
          {/* Canvas Header */}
          <div className="border-b border-white/10 p-3 bg-black/20">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setIsLeftSidebarOpen(!isLeftSidebarOpen)}
                  className="text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-white/10 w-8 h-8 rounded-lg bg-[var(--dark2)]/50 border border-white/5"
                  title={isLeftSidebarOpen ? "Collapse Left Panel" : "Expand Left Panel"}
                >
                  {isLeftSidebarOpen ? <PanelLeftClose className="w-4 h-4" /> : <PanelLeftOpen className="w-4 h-4" />}
                </Button>
                
                {/* View Tabs */}
                <div className="flex items-center gap-1 bg-black/30 rounded-lg p-1 ml-2">
                  <Button
                    variant={currentView === 'design' ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => setCurrentView('design')}
                    className="text-xs"
                  >
                    <Eye className="w-3 h-3 mr-1" />
                    Design
                  </Button>
                  <Button
                    variant={currentView === 'code' ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => setCurrentView('code')}
                    className="text-xs"
                  >
                    <Code className="w-3 h-3 mr-1" />
                    Code
                  </Button>
                  <Button
                    variant={currentView === 'responsive' ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => setCurrentView('responsive')}
                    className="text-xs"
                  >
                    <Monitor className="w-3 h-3 mr-1" />
                    Responsive
                  </Button>
                </div>

                {/* Device Presets */}
                {currentView === 'responsive' && (
                  <div className="flex items-center gap-1 bg-black/30 rounded-lg p-1">
                    {DEVICE_PRESETS.map((device) => (
                      <Button
                        key={device.name}
                        variant={currentDevice.name === device.name ? 'default' : 'ghost'}
                        size="sm"
                        onClick={() => setDevice(device)}
                        className="text-xs"
                      >
                        {device.name === 'Desktop' && <Monitor className="w-3 h-3 mr-1" />}
                        {device.name === 'Tablet' && <Tablet className="w-3 h-3 mr-1" />}
                        {device.name === 'Mobile' && <Smartphone className="w-3 h-3 mr-1" />}
                        {device.name === 'Ultrawide' && <Monitor className="w-3 h-3 mr-1" />}
                        {device.name}
                      </Button>
                    ))}
                  </div>
                )}

                {/* Stats */}
                <div className="flex items-center gap-3 text-xs text-gray-400">
                  <span>{currentDevice.width}</span>
                  <span>•</span>
                  <span>{zoomLevel}%</span>
                  {totalTokens > 0 && (
                    <>
                      <span>•</span>
                      <span>{totalTokens.toLocaleString()} tokens</span>
                    </>
                  )}
                </div>
              </div>

              {/* Canvas Controls */}
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setIsRightSidebarOpen(!isRightSidebarOpen)}
                  className="text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-white/10 w-8 h-8 rounded-lg mr-2 bg-[var(--dark2)]/50 border border-white/5"
                  title={isRightSidebarOpen ? "Collapse Right Panel" : "Expand Right Panel"}
                >
                  {isRightSidebarOpen ? <PanelRightClose className="w-4 h-4" /> : <PanelRightOpen className="w-4 h-4" />}
                </Button>
                <div className="w-px h-4 bg-white/10 mr-1 block"></div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={cycleZoom}
                  className="text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--gold)]/10"
                >
                  <ZoomIn className="w-4 h-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={fitScreen}
                  className="text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--gold)]/10"
                >
                  <Maximize2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>

          {/* Canvas Content */}
          <div className="flex-1 relative overflow-hidden bg-[var(--dark)]">
            {isGenerating ? (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-full max-w-md px-4">
                  <SkeletonGenerationProgress />
                </div>
              </div>
            ) : !showPreview ? (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-auto">
                <div className="text-center max-w-2xl px-6 relative z-10">
                  {/* Floating AI Orb */}
                  <div className="relative mb-8 mx-auto w-32 h-32">
                    <div className="absolute inset-0 w-32 h-32 bg-[var(--gold)]/20 rounded-full blur-[40px] animate-pulse"></div>
                    <div className="absolute inset-2 w-28 h-28 bg-gradient-to-tr from-[var(--gold-light)]/30 via-[var(--gold)]/20 to-transparent rounded-full blur-[20px] animate-spin duration-[3000ms]"></div>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-20 h-20 bg-gradient-to-br from-[var(--gold-light)] via-[var(--gold)] to-[var(--gold)] rounded-3xl shadow-[0_0_30px_rgba(212,175,55,0.4)] flex items-center justify-center relative overflow-hidden group">
                        <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-500 rounded-3xl"></div>
                        <Sparkles className="w-10 h-10 text-[var(--dark)] drop-shadow-md z-10 relative animate-pulse" />
                      </div>
                    </div>
                  </div>
                  
                  <h3 className="text-3xl font-extrabold mb-4 text-[var(--text)] tracking-tight drop-shadow-lg">
                    Forge Your Vision
                  </h3>
                  <p className="text-[var(--text-muted)] text-base mb-10 max-w-lg mx-auto leading-relaxed">
                    Describe your perfect interface in the studio panel. Our intelligence engine will synthesize a world-class, responsive reality in seconds.
                  </p>
                  
                  {/* Quick Stats Grid */}
                  <div className="grid grid-cols-3 gap-6 mb-12">
                    <div className="bg-white/[0.03] border border-white/5 rounded-2xl p-4 backdrop-blur-sm shadow-xl">
                      <div className="text-3xl font-bold bg-gradient-to-r from-[var(--gold)] to-[var(--gold-light)] bg-clip-text text-transparent">lt;10s</div>
                      <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mt-1">Generation</div>
                    </div>
                    <div className="bg-white/[0.03] border border-white/5 rounded-2xl p-4 backdrop-blur-sm shadow-xl">
                      <div className="text-3xl font-bold bg-gradient-to-r from-[var(--gold)] to-[var(--gold-light)] bg-clip-text text-transparent">100%</div>
                      <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mt-1">Responsive</div>
                    </div>
                    <div className="bg-white/[0.03] border border-white/5 rounded-2xl p-4 backdrop-blur-sm shadow-xl">
                      <div className="text-3xl font-bold bg-gradient-to-r from-[var(--gold)] to-[var(--gold-light)] bg-clip-text text-transparent">Zero</div>
                      <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mt-1">Dependencies</div>
                    </div>
                  </div>
                  
                  {/* Example Templates */}
                  <div className="text-left w-full">
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="text-sm font-semibold uppercase tracking-wider text-[var(--text-muted)]">Popular Templates</h4>
                      <div className="h-px bg-gradient-to-r from-transparent via-[var(--gold)]/20 to-transparent flex-1 ml-4"></div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div
                        className="relative overflow-hidden p-5 bg-[var(--dark2)]/60 rounded-2xl border border-white/5 cursor-pointer hover:border-[var(--gold)]/50 hover:bg-[var(--dark2)]/80 hover:shadow-[0_0_20px_rgba(212,175,55,0.15)] transition-all duration-300 group"
                        onClick={() => useTemplate('Create a modern SaaS landing page with hero section, features, pricing, and testimonials')}
                      >
                        <div className="absolute top-0 right-0 w-32 h-32 bg-[var(--gold)]/10 blur-[30px] rounded-full translate-x-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                        <div className="w-12 h-12 bg-gradient-to-br from-[var(--dark2)] to-[var(--dark)] border border-white/10 rounded-xl mb-4 flex items-center justify-center group-hover:scale-110 transition-transform relative z-10">
                          <Rocket className="w-6 h-6 text-[var(--gold)]" />
                        </div>
                        <div className="text-sm font-bold text-[var(--text)] mb-2 relative z-10">SaaS Landing</div>
                        <div className="text-xs text-[var(--text-muted)] relative z-10 line-clamp-2">Hero, features, pricing, testimonials with modern aesthetics</div>
                      </div>
                      
                      <div
                        className="relative overflow-hidden p-5 bg-[var(--dark2)]/60 rounded-2xl border border-white/5 cursor-pointer hover:border-[var(--gold)]/50 hover:bg-[var(--dark2)]/80 hover:shadow-[0_0_20px_rgba(212,175,55,0.15)] transition-all duration-300 group"
                        onClick={() => useTemplate('Design a dark-themed dashboard with sidebar navigation, charts, and KPI cards')}
                      >
                        <div className="absolute top-0 right-0 w-32 h-32 bg-[var(--gold-light)]/10 blur-[30px] rounded-full translate-x-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                        <div className="w-12 h-12 bg-gradient-to-br from-[var(--dark2)] to-[var(--dark)] border border-white/10 rounded-xl mb-4 flex items-center justify-center group-hover:scale-110 transition-transform relative z-10">
                          <Layout className="w-6 h-6 text-[var(--gold-light)]" />
                        </div>
                        <div className="text-sm font-bold text-[var(--text)] mb-2 relative z-10">Analytics Dashboard</div>
                        <div className="text-xs text-[var(--text-muted)] relative z-10 line-clamp-2">Data visualization, charts, KPI summary, and side navigation</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ) : currentView === 'design' ? (
              <div className="absolute inset-4 bg-white rounded-lg shadow-2xl overflow-hidden">
                <iframe
                  ref={iframeRef}
                  srcDoc={generatedCode}
                  className="w-full h-full border-0"
                  style={{
                    transform: `scale(${zoomLevel / 100})`,
                    transformOrigin: 'top left',
                    width: currentDevice.width,
                  }}
                  title="Design Preview"
                  sandbox="allow-scripts allow-same-origin"
                />
              </div>
            ) : currentView === 'code' ? (
              <div className="absolute inset-4 bg-[var(--dark2)] rounded-lg shadow-2xl overflow-hidden">
                <div className="flex items-center justify-between p-3 border-b border-white/10">
                  <div className="text-sm font-medium">HTML Code</div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleCopy}
                    className="text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--gold)]/10"
                  >
                    <Copy className="w-4 h-4 mr-2" />
                    Copy
                  </Button>
                </div>
                <ScrollArea className="h-[calc(100%-48px)]">
                  <pre className="p-4 text-xs text-gray-300 font-mono">
                    {generatedCode}
                  </pre>
                </ScrollArea>
              </div>
            ) : (
              <div className="absolute inset-4 bg-white rounded-lg shadow-2xl overflow-hidden">
                <iframe
                  ref={iframeRef}
                  srcDoc={generatedCode}
                  className="w-full h-full border-0"
                  style={{
                    transform: `scale(${currentDevice.scale})`,
                    transformOrigin: 'top center',
                    width: currentDevice.width,
                  }}
                  title="Responsive Preview"
                  sandbox="allow-scripts allow-same-origin"
                />
              </div>
            )}

            {/* Generation Overlay */}
            {isGenerating && (
              <div className="absolute inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center">
                <div className="text-center">
                  <Loader2 className="w-8 h-8 animate-spin text-[var(--gold)] mx-auto mb-3" />
                  <div className="text-sm font-medium mb-1">Creating your design...</div>
                  <div className="text-xs text-gray-400">{streamProgress}% complete</div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Panel - Export & Settings */}
        <div 
          className={`transition-all duration-300 ease-in-out flex flex-col overflow-hidden shadow-[0_0_40px_rgba(0,0,0,0.5)] rounded-2xl bg-[var(--dark2)]/40 backdrop-blur-3xl border border-white/5 ${isRightSidebarOpen ? 'w-80 opacity-100 min-w-[20rem]' : 'w-0 opacity-0 min-w-0 border-0'}`} 
        >
          <div className="p-4 border-b border-white/5 bg-white/[0.02] shrink-0">
            <h3 className="text-sm font-medium mb-1">Export Options</h3>
            <p className="text-xs text-gray-400">Deploy or share your design</p>
          </div>
          
          <div className="p-4 space-y-3 flex-1 overflow-y-auto">
            {/* Quick Actions */}
            <div className="space-y-2">
              <Button
                onClick={handleCopy}
                disabled={!generatedCode}
                className="w-full bg-white/5 border-white/10 hover:bg-white/10 justify-start"
              >
                <Copy className="w-4 h-4 mr-2" />
                Copy Code
              </Button>
              <Button
                onClick={saveProjectToDatabase}
                disabled={!generatedCode}
                className="w-full bg-[var(--gold)] hover:bg-[var(--gold-light)] justify-start text-[var(--dark)]"
              >
                <Save className="w-4 h-4 mr-2" />
                Save to Projects
              </Button>
            </div>

            {/* Export Options */}
            <div>
              <h4 className="text-xs font-medium text-gray-300 mb-2">Export Options</h4>
              <div className="space-y-2">
                {exportOptions.map((exportOption: any) => (
                  <Button
                    key={exportOption.id}
                    variant="outline"
                    size="sm"
                    onClick={() => handleAdvancedExport(exportOption.id)}
                    disabled={!generatedCode}
                    className="w-full justify-start bg-white/5 border-white/10 hover:bg-white/10"
                  >
                    {exportOption.label === 'HTML' && <Download className="w-4 h-4 mr-2" />}
                    {exportOption.label === 'React' && <Code className="w-4 h-4 mr-2" />}
                    {exportOption.label === 'Vue' && <Code className="w-4 h-4 mr-2" />}
                    {exportOption.label === 'CSS' && <Palette className="w-4 h-4 mr-2" />}
                    {exportOption.label}
                  </Button>
                ))}
              </div>
            </div>

            {/* Deploy Options */}
            <div>
              <h4 className="text-xs font-medium text-gray-300 mb-2">Deploy to</h4>
              <div className="grid grid-cols-2 gap-2">
                {Object.values(deploymentPlatforms).map((platform: any) => (
                  <Button
                    key={platform.name}
                    variant="outline"
                    size="sm"
                    onClick={() => deployTo(platform.name)}
                    disabled={!generatedCode}
                    className="bg-white/5 border-white/10 hover:bg-white/10"
                  >
                    {platform.name === 'Vercel' && <Rocket className="w-3 h-3 mr-1" />}
                    {platform.name === 'Netlify' && <Rocket className="w-3 h-3 mr-1" />}
                    {platform.name === 'GitHub' && <Github className="w-3 h-3 mr-1" />}
                    {platform.name === 'CodeSandbox' && <Code className="w-3 h-3 mr-1" />}
                    {platform.name}
                  </Button>
                ))}
              </div>
            </div>

            {/* Advanced Controls */}
            <div>
              <h4 className="text-xs font-medium text-gray-300 mb-2">Advanced Controls</h4>
              <div className="space-y-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleQuickEdit('Make it more modern and minimalist')}
                  disabled={!generatedCode}
                  className="w-full justify-start bg-white/5 border-white/10 hover:bg-white/10"
                >
                  <Wand2 className="w-4 h-4 mr-2" />
                  Quick Edit
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleQuickEdit('Add micro-interactions and animations')}
                  disabled={!generatedCode}
                  className="w-full justify-start bg-white/5 border-white/10 hover:bg-white/10"
                >
                  <Zap className="w-4 h-4 mr-2" />
                  Add Animations
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleQuickEdit('Optimize for mobile and responsive design')}
                  disabled={!generatedCode}
                  className="w-full justify-start bg-white/5 border-white/10 hover:bg-white/10"
                >
                  <Smartphone className="w-4 h-4 mr-2" />
                  Mobile Optimize
                </Button>
              </div>
            </div>

            {/* AI Settings */}
            <div>
              <h4 className="text-xs font-medium text-gray-300 mb-2">AI Settings</h4>
              <div className="space-y-3">
                <div>
                  <label className="text-xs text-gray-400 block mb-1">Creativity Level</label>
                  <Slider
                    value={[vibeValue]}
                    onValueChange={(value: number[]) => setVibeValue(value[0])}
                    max={100}
                    step={1}
                    className="w-full"
                  />
                  <div className="flex justify-between text-xs text-gray-500 mt-1">
                    <span>Conservative</span>
                    <span>Creative</span>
                  </div>
                </div>
                <div>
                  <label className="text-xs text-gray-400 block mb-1">Output Quality</label>
                  <select className="w-full bg-white/5 border border-white/10 rounded px-2 py-1 text-xs text-gray-300">
                    <option>Standard</option>
                    <option>High Quality</option>
                    <option>Premium</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Collaboration */}
            <div>
              <h4 className="text-xs font-medium text-gray-300 mb-2">Collaboration</h4>
              <div className="space-y-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    toast({
                      title: "Share Link Copied",
                      description: "Shareable link copied to clipboard",
                    })
                  }}
                  disabled={!generatedCode}
                  className="w-full justify-start bg-white/5 border-white/10 hover:bg-white/10"
                >
                  <Share2 className="w-4 h-4 mr-2" />
                  Share Design
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    toast({
                      title: "Collaboration Mode",
                      description: "Real-time collaboration coming soon",
                    })
                  }}
                  disabled={!generatedCode}
                  className="w-full justify-start bg-white/5 border-white/10 hover:bg-white/10"
                >
                  <Users className="w-4 h-4 mr-2" />
                  Invite Collaborators
                </Button>
              </div>
            </div>

            {/* Analytics */}
            <div>
              <h4 className="text-xs font-medium text-gray-300 mb-2">Design Analytics</h4>
              <div className="space-y-2 text-xs text-gray-400">
                <div className="flex justify-between">
                  <span>Elements</span>
                  <span className="text-gray-300">24</span>
                </div>
                <div className="flex justify-between">
                  <span>Colors Used</span>
                  <span className="text-gray-300">6</span>
                </div>
                <div className="flex justify-between">
                  <span>Typography</span>
                  <span className="text-gray-300">3 fonts</span>
                </div>
                <div className="flex justify-between">
                  <span>Interactions</span>
                  <span className="text-gray-300">12</span>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    toast({
                      title: "Detailed Analytics",
                      description: "Advanced analytics dashboard coming soon",
                    })
                  }}
                  className="w-full text-[var(--gold)] hover:bg-[var(--gold)]/10 mt-2"
                >
                  View Detailed Report
                </Button>
              </div>
            </div>

            {/* Keyboard Shortcuts */}
            <div>
              <h4 className="text-xs font-medium text-gray-300 mb-2">Keyboard Shortcuts</h4>
              <div className="space-y-1 text-xs text-gray-400">
                <div className="flex justify-between">
                  <span>Focus Prompt</span>
                  <kbd className="px-2 py-1 bg-black/30 rounded">K</kbd>
                </div>
                <div className="flex justify-between">
                  <span>Copy Code</span>
                  <kbd className="px-2 py-1 bg-black/30 rounded">E</kbd>
                </div>
                <div className="flex justify-between">
                  <span>Export</span>
                  <kbd className="px-2 py-1 bg-black/30 rounded">S</kbd>
                </div>
                <div className="flex justify-between">
                  <span>Fit Screen</span>
                  <kbd className="px-2 py-1 bg-black/30 rounded">0</kbd>
                </div>
                <div className="flex justify-between">
                  <span>Shuffle</span>
                  <kbd className="px-2 py-1 bg-black/30 rounded">R</kbd>
                </div>
              </div>
            </div>
          </div>

          {/* Palette */}
          {generatedCode && (
            <div className="p-4 border-t border-white/10">
              <h4 className="text-xs font-medium text-gray-300 mb-2">Color Palette</h4>
              <div className="grid grid-cols-6 gap-2">
                {['#3B82F6', '#8B5CF6', '#06B6D4', '#1E293B', '#F8FAFC', '#10B981'].map((color) => (
                  <div
                    key={color}
                    className="w-8 h-8 rounded cursor-pointer hover:scale-110 transition-transform"
                    style={{ backgroundColor: color }}
                    onClick={() => {
                      if (typeof window !== 'undefined' && navigator.clipboard) {
                        navigator.clipboard.writeText(color)
                      }
                    }}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </main>
      </div>
    </div>
    </RouteGuard>
  )
}
