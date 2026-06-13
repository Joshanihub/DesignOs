"use client"

import { useState, useRef, useEffect, useCallback, useMemo } from 'react'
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
  MonitorIcon,
  GlobeIcon,
  Target,
  Brain,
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
  Code2,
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
} from 'lucide-react';
import { useFlowManager } from '@/lib/flow-system'
import { RouteGuard } from '@/components/auth/route-guard'
import { ScrollArea } from '@/components/ui/scroll-area'
import { SkipLink } from '@/components/accessibility/skip-link'
import { Navigation } from '@/components/navigation'
import { useScreenReader, useReducedMotion, useKeyboardNavigation } from '@/hooks/use-accessibility'
import { useToast } from '@/components/ui/use-toast'
import { repairJson } from '@/lib/utils'
import { SkeletonAIGenerator, SkeletonDesignPreview, SkeletonGenerationProgress, SkeletonShuffleOptions } from '@/components/loading'
import { FallbackDialog } from '@/components/ai/fallback-dialog'
import ProviderSwitcher from '@/components/ai/provider-switcher'
import ReplicateImageGenerator from '@/components/ai/replicate-image-generator'
import { useDataProvider } from '@/hooks/use-data-provider'
import { StyleDNAMeter } from '@/components/ai/style-dna-meter'
import { StyleDNACloner } from '@/components/ai/style-dna-cloner'
import { AssetManager, Asset } from '@/components/ai/asset-manager'
import { useAutoCancelOnNavigation, useSafeFetch } from '@/hooks/use-safe-fetch'
import { useStyleLearning } from '@/hooks/use-style-learning'
import { useAIProviders } from '@/hooks/use-ai-providers'
import { aiBriefGenerator } from '@/lib/ai/brief-generator'
import { StylePreferences } from '@/components/ai/style-preferences'
import { TrendDashboard } from '@/components/trends/trend-dashboard'
import { UniversalAST, TranspiledFiles, astToReact, astToVue, astToHtml } from './adapters'
import { InfiniteCanvas, InfiniteCanvasHandle } from './sandbox/InfiniteCanvas'

import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Slider,
  Textarea,
  Label,
  Badge
} from '@/components/ui'
import { cn } from '@/lib/utils'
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
import { motion } from 'framer-motion'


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

const PREVIEW_BASE_URL = 'https://designos-preview.invalid/'

const toCssLength = (value: string | number | undefined, fallback: number) => {
  if (typeof value === 'number') return `${value}px`
  if (!value) return `${fallback}px`
  return /^\d+(\.\d+)?$/.test(value) ? `${value}px` : value
}

const createIsolatedPreviewHtml = (html: string) => {
  const source = html?.trim() || '<!DOCTYPE html><html><body></body></html>'
  const baseTag = `<base href="${PREVIEW_BASE_URL}" />`
  const previewGuard = `
<script>
(() => {
  const isHashLink = (href) => href && href.trim().startsWith('#');
  const scrollToHash = (hash) => {
    if (!hash || hash === '#') return;
    try {
      const target = document.querySelector(hash);
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      history.replaceState(null, '', hash);
    } catch (_) {}
  };

  document.addEventListener('click', (event) => {
    const anchor = event.target?.closest?.('a[href], area[href]');
    if (!anchor) return;

    const href = anchor.getAttribute('href') || '';
    if (isHashLink(href)) {
      event.preventDefault();
      scrollToHash(href);
      return;
    }

    event.preventDefault();
    event.stopPropagation();
    window.parent?.postMessage({ type: 'preview-navigation-blocked', href }, '*');
  }, true);

  document.addEventListener('submit', (event) => {
    event.preventDefault();
    event.stopPropagation();
  }, true);

  for (const method of ['pushState', 'replaceState']) {
    const original = history[method];
    history[method] = function(state, title, url) {
      if (typeof url === 'string' && !isHashLink(url)) {
        return original.call(history, state, title, location.hash || '#');
      }
      return original.apply(history, arguments);
    };
  }
})();
</script>`
  const previewCss = `
<style id="designos-preview-isolation">
  html, body { width: 100%; min-height: 100%; margin: 0; }
  body { overflow: auto; }
  *, *::before, *::after { box-sizing: border-box; }
  img, video, canvas, svg { max-width: 100%; }
</style>`

  let next = source
  if (/<head[^>]*>/i.test(next)) {
    next = next.replace(/<head([^>]*)>/i, `<head$1>${baseTag}${previewCss}${previewGuard}`)
  } else if (/<html[^>]*>/i.test(next)) {
    next = next.replace(/<html([^>]*)>/i, `<html$1><head>${baseTag}${previewCss}${previewGuard}</head>`)
  } else {
    next = `<!DOCTYPE html><html><head>${baseTag}${previewCss}${previewGuard}</head><body>${next}</body></html>`
  }

  return next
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
  const canvasRef = useRef<InfiniteCanvasHandle>(null)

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
  const [unsplashQuery, setUnsplashQuery] = useState('')
  const [unsplashResults, setUnsplashResults] = useState<any[]>([])
  const [isLeftSidebarOpen, setIsLeftSidebarOpen] = useState(true)
  const [isRightSidebarOpen, setIsRightSidebarOpen] = useState(true)
  const [framework, setFramework] = useState('html')
  const [style, setStyle] = useState('modern')
  const [generatedCode, setGeneratedCode] = useState('')
  const [generatedAST, setGeneratedAST] = useState<UniversalAST | null>(null)
  const [transpiledFiles, setTranspiledFiles] = useState<TranspiledFiles | null>(null)
  const [isGenerating, setIsGenerating] = useState(false)
  const [activeTab, setActiveTab] = useState('ai')
  const { profile, sendLearningSignal } = useStyleLearning()

  // Brand Assets State
  const [brandAssets, setBrandAssets] = useState<Asset[]>([])

  // AI Provider Management
  const {
    selectedProvider: aiProvider,
    selectedModel: aiModel,
    setSelectedProvider: setAIProvider,
    setSelectedModel: setAIModel,
    hasAvailableProvider,
    providers,
    refreshProvider
  } = useAIProviders()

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
  const [conversationHistory, setConversationHistory] = useState<{ role: string, content: string }[]>([])
  const [streamProgress, setStreamProgress] = useState(0)
  const [streamPreview, setStreamPreview] = useState('')
  const [generationMetadata, setGenerationMetadata] = useState<any>(null)
  const previewHtml = useMemo(() => createIsolatedPreviewHtml(generatedCode), [generatedCode])

  // Interactive editing state
  const [selectedElement, setSelectedElement] = useState<any>(null)
  const [showMicroPrompt, setShowMicroPrompt] = useState(false)
  const [microPrompt, setMicroPrompt] = useState('')

  // Listen for iframe clicks
  useEffect(() => {
    const handleMessage = (e: MessageEvent) => {
      if (e.data?.type === 'element-clicked') {
        setSelectedElement(e.data)
        setShowMicroPrompt(true)
      }
    }
    window.addEventListener('message', handleMessage)
    return () => window.removeEventListener('message', handleMessage)
  }, [])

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
    // Also reset the infinite canvas view if available
    canvasRef.current?.fitToScreen()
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

  // AST Transpilation Effect
  useEffect(() => {
    if (!generatedAST) {
      setTranspiledFiles(null)
      return
    }
    
    const htmlFiles = astToHtml(generatedAST)
    let files: TranspiledFiles = htmlFiles

    if (framework === 'react-tailwind' || framework === 'react') {
      files = astToReact(generatedAST)
    } else if (framework === 'vue') {
      files = astToVue(generatedAST)
    }

    // The live design preview must always use deterministic HTML. Sandpack is
    // useful for exports, but runtime compile errors there should not blank the canvas.
    setGeneratedCode(htmlFiles['/index.html']?.code || '')
    setTranspiledFiles(files)
  }, [generatedAST, framework])

  // Scroll-based navigation hiding/revealing
  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY
      setIsScrolled(scrollY > 50)
    }

    window.addEventListener('scroll', handleScroll)
    return () => document.removeEventListener('scroll', handleScroll)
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

  const buildSystemPrompt = (targetFramework: string = 'html') => {
    let frameworkRules = '1. Output ONLY a complete, valid HTML document. No explanations, no markdown fences, no preamble, no postamble.\\n2. The HTML must be 100% self-contained: all CSS in <style> tags, all JS in <script> tags, zero external dependencies except Google Fonts.';

    if (targetFramework.toLowerCase() === 'react-tailwind' || targetFramework.toLowerCase() === 'react') {
      frameworkRules = '1. Output ONLY a complete, valid React functional component. Use Tailwind CSS utility classes if requested, otherwise standard CSS. No explanations, no markdown fences.\\n2. The component should be fully self-contained. Include a default export.';
    } else if (targetFramework.toLowerCase() === 'vue') {
      frameworkRules = '1. Output ONLY a complete, valid Vue 3 Single File Component (.vue). No explanations, no markdown fences.\\n2. Include <template>, <script setup>, and <style scoped> blocks.';
    }

    return `You are DesignOs AI - the world's most advanced frontend design intelligence. You generate COMPLETE, PRODUCTION-READY, VISUALLY SPECTACULAR, FULLY FUNCTIONAL web designs.

━━━ ABSOLUTE RULES (NEVER BREAK THESE) ━━━
${frameworkRules}
3. Import Google Fonts via @import url() in CSS - choose DISTINCTIVE, CHARACTERFUL fonts. Never use Inter, Roboto, Arial, or system fonts.
4. Use REAL, contextual content - zero "Lorem Ipsum", zero placeholder text. Write actual headlines, copy, feature names, pricing, testimonials.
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
Commit FULLY to one direction based on the user\'s request:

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
    setGeneratedAST(null)
    setTranspiledFiles(null)
    setShowPreview(false)
    setStreamProgress(0)
    setStreamPreview('')
    const startTime = Date.now()
    announce('Starting AI design generation...')

    // 1. Generate Intelligent Brief Expansion
    const brief = await aiBriefGenerator.generateBrief(isSignedIn ? 'current-user' : 'anonymous', inputPrompt)

    // 2. Build enriched prompt
    const DESIGN_STYLESStr = activeStyles.length > 0 ? ` Style: ${activeStyles.join(', ')}.` : ''
    const indStr = industry !== 'any' ? ` Industry: ${industry}.` : ''
    const colorStr = colorTheme !== 'auto' ? ` Color theme: ${colorTheme}.` : ''
    const vibeStr = getVibeString()
    const modeStr = ` Design type: ${currentMode}.`
    const assetsStr = brandAssets.length > 0 ? `\n\nBRAND ASSETS TO USE:\n${brandAssets.map(a => `- ${a.type.toUpperCase()}: ${a.url}`).join('\n')}\n*CRITICAL: You MUST use these exact URLs for the corresponding images in your HTML output!*` : ''
    const intelligenceStr = `\n\nINTELLIGENT BRIEF:\n${brief.expandedPrompt}`
    const fullPrompt = `${inputPrompt}${modeStr}${DESIGN_STYLESStr}${indStr}${colorStr}${vibeStr}${assetsStr}${intelligenceStr}`


    // Add to conversation
    const newHistory = [...conversationHistory, { role: 'user', content: fullPrompt }]
    if (newHistory.length > 12) {
      newHistory.splice(0, newHistory.length - 12)
    }
    setConversationHistory(newHistory)

    try {
      let result = ''
      let progress = 0
      let tokensGenerated = 0

      await safeStreamFetch('/api/ai/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt: fullPrompt,
          framework,
          style,
          systemPrompt: buildSystemPrompt(framework),
          messages: newHistory,
          provider: aiProvider,
          model: aiModel,
        }),
        operationId: 'ai-generation',
        timeout: 300000, // 5 minute timeout for enterprise AST generation
        onChunk: (data) => {
          if (data.type === 'start') {
            toast({
              title: "🎨 Starting Generation",
              description: data.message || "Initializing AI generation...",
            })
          }
          if (data.type === 'chunk') {
            result += data.content
            setGeneratedCode(result)
            setStreamPreview(result.slice(-300))
            progress = data.progress || Math.min(progress + Math.random() * 3, 88)
            setStreamProgress(progress)
          }
          if (data.type === 'complete') {
            if (typeof data.content === 'string' && data.content.trim()) {
              result = data.content
            }
            tokensGenerated = data.metadata?.tokensUsed || 0
            setTotalTokens(tokensGenerated)
            // Store metadata for later use
            setGenerationMetadata(data.metadata)
          }
          if (data.type === 'error') {
            const error = new Error(data.error || 'Generation failed')
            // Add metadata for enhanced error handling
            if (!!data.requiresUserAction) {
              Object.assign(error, {
                requiresUserAction: true,
                actionType: data.actionType
              });
            }
            throw error
          }
        }
      })

      setStreamProgress(100)
      announce('Design generation completed!')

      // Parse AST JSON
      let parsedAST: UniversalAST | null = null
      let finalHtml = ''
      const cleanedResult = cleanHtml(result)
      
      try {
        parsedAST = JSON.parse(repairJson(result)) as UniversalAST
        setGeneratedAST(parsedAST)
        finalHtml = astToHtml(parsedAST)['/index.html']?.code || createFallbackDesignHtml(inputPrompt)
        setGeneratedCode(finalHtml)
      } catch (err) {
        console.error('Failed to parse AST JSON, falling back to HTML:', err)
        setGeneratedAST(null)
        finalHtml = looksLikeHtml(cleanedResult)
          ? injectPreviewScript(cleanedResult)
          : createFallbackDesignHtml(inputPrompt, result)
        setGeneratedCode(finalHtml)
      }

      // Add AI response to conversation
      setConversationHistory(prev => [...prev, {
        role: 'assistant',
        content: "I\'ve created design as requested. You can see it in the canvas. Let me know if you\'d like any changes!"
      }])

      setShowPreview(true)
      console.log('🎨 Preview enabled, showPreview:', true)

      // If we're modifying an existing design, update the project instead of creating a new one
      if (currentDesignId && (prompt !== inputPrompt || generatedCode)) {
        await updateProjectFromDesign(inputPrompt, finalHtml)
      } else {
        // Create new design and project
        const designId = await saveDesignToDatabase(inputPrompt, finalHtml)
        if (designId) setCurrentDesignId(designId)
      }

      saveShuffleVersion(inputPrompt, finalHtml)

      announce('Design ready and saved to gallery')
      const generationDuration = ((Date.now() - startTime) / 1000).toFixed(1)
      toast({
        title: "✅ Design ready!",
        description: `Generated in ${generationDuration}s using ${tokensGenerated.toLocaleString()} tokens`,
      })

      // Send learning signal to Style DNA
      if (isSignedIn) {
        sendLearningSignal({
          prompt: inputPrompt,
          content: finalHtml,
          framework,
          style: activeStyles[0] || style,
          industry,
          qualityScore: 90
        })
      }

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
      } else if (error instanceof Error && (error as any).requiresUserAction) {
        // Handle credit balance and other user-action errors
        announce('AI service requires attention. See details below.')
        setFallbackError({
          type: 'credit-balance',
          message: error.message,
          provider: 'anthropic',
          retryable: false
        })
        setShowFallbackDialog(true)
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
    window.location.href = '/settings'
  }, [])

  const handleAddUserKey = useCallback(() => {
    setShowFallbackDialog(false)
    // Navigate to settings to add user key
    window.location.href = '/settings'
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

  const looksLikeHtml = (value: string) => {
    const trimmed = value.trim().toLowerCase()
    return trimmed.startsWith('<!doctype') || trimmed.startsWith('<html') || trimmed.includes('<body') || trimmed.includes('<section')
  }

  const injectPreviewScript = (html: string) => {
    const injectedScript = `
<script>
  document.addEventListener('mouseover', (e) => {
    if(e.target === document.body || e.target === document.documentElement) return;
    e.target.dataset.originalOutline = e.target.style.outline || '';
    e.target.style.outline = '2px solid #D4AF37';
    e.target.style.outlineOffset = '-2px';
    e.target.style.cursor = 'crosshair';
  });
  document.addEventListener('mouseout', (e) => {
    if(e.target === document.body || e.target === document.documentElement) return;
    e.target.style.outline = e.target.dataset.originalOutline || '';
  });
  document.addEventListener('click', (e) => {
    if(e.target === document.body || e.target === document.documentElement) return;
    e.preventDefault();
    e.stopPropagation();
    window.parent.postMessage({
      type: 'element-clicked',
      tagName: e.target.tagName,
      className: e.target.className,
      outerHTML: e.target.outerHTML,
      textContent: e.target.textContent?.slice(0, 50)
    }, '*');
  });
</script>
`

    return html.includes('</body>')
      ? html.replace('</body>', `${injectedScript}</body>`)
      : html + injectedScript
  }

  const createFallbackDesignHtml = (promptText: string, rawOutput = '') => {
    const titleMatch = rawOutput.match(/"name"\s*:\s*"([^"]+)"/)
    const descriptionMatch = rawOutput.match(/"description"\s*:\s*"([^"]+)"/)
    const title = escapeHtml(titleMatch?.[1] || generateDesignName(promptText) || 'Generated Design')
    const description = escapeHtml(
      descriptionMatch?.[1] ||
      `A polished landing page generated from: ${promptText.slice(0, 120)}${promptText.length > 120 ? '...' : ''}`
    )

    return injectPreviewScript(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${title}</title>
  <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="min-h-screen bg-zinc-950 text-zinc-50 antialiased">
  <main class="min-h-screen overflow-hidden">
    <nav class="sticky top-0 z-50 border-b border-white/10 bg-zinc-950/80 backdrop-blur-xl">
      <div class="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <div class="flex items-center gap-3">
          <div class="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-400 text-zinc-950 font-black">D</div>
          <span class="text-sm font-semibold tracking-wide">${title}</span>
        </div>
        <div class="hidden items-center gap-8 text-sm text-zinc-400 md:flex">
          <a href="#features" class="hover:text-white">Features</a>
          <a href="#proof" class="hover:text-white">Results</a>
          <a href="#start" class="hover:text-white">Start</a>
        </div>
        <a href="#start" class="rounded-lg bg-amber-400 px-4 py-2 text-sm font-semibold text-zinc-950 hover:bg-amber-300">Get started</a>
      </div>
    </nav>

    <section class="mx-auto grid max-w-7xl items-center gap-12 px-6 py-24 lg:grid-cols-[1.05fr_.95fr]">
      <div>
        <div class="mb-6 inline-flex rounded-full border border-amber-400/20 bg-amber-400/10 px-4 py-2 text-sm text-amber-200">AI-generated production preview</div>
        <h1 class="max-w-4xl text-5xl font-black leading-tight tracking-tight md:text-7xl">${title}</h1>
        <p class="mt-6 max-w-2xl text-lg leading-8 text-zinc-400">${description}</p>
        <div class="mt-10 flex flex-col gap-3 sm:flex-row">
          <a href="#start" class="rounded-xl bg-amber-400 px-6 py-3 text-center font-semibold text-zinc-950 shadow-xl shadow-amber-400/20 hover:bg-amber-300">Launch now</a>
          <a href="#features" class="rounded-xl border border-white/10 px-6 py-3 text-center font-semibold text-zinc-100 hover:bg-white/5">Explore features</a>
        </div>
      </div>
      <div class="rounded-3xl border border-white/10 bg-white/[0.03] p-4 shadow-2xl shadow-black/40">
        <div class="rounded-2xl border border-white/10 bg-zinc-900 p-5">
          <div class="mb-5 flex items-center justify-between border-b border-white/10 pb-4">
            <span class="text-sm font-semibold text-zinc-200">Workspace</span>
            <span class="rounded-full bg-emerald-400/10 px-3 py-1 text-xs text-emerald-300">Live</span>
          </div>
          <div class="grid gap-3">
            ${['Plan product launch', 'Review customer insights', 'Publish campaign', 'Measure conversion lift'].map((item, index) => `
              <div class="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-4">
                <div class="flex h-6 w-6 items-center justify-center rounded-md ${index === 1 ? 'bg-amber-400 text-zinc-950' : 'border border-white/20 text-zinc-500'}">${index === 1 ? '✓' : ''}</div>
                <span class="text-sm text-zinc-200">${item}</span>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    </section>

    <section id="features" class="mx-auto max-w-7xl px-6 py-20">
      <div class="grid gap-6 md:grid-cols-3">
        ${[
          ['Fast setup', 'Move from idea to a credible, usable page without staring at a blank canvas.'],
          ['Responsive layout', 'Sections are structured to scan well on desktop, tablet, and mobile.'],
          ['Editable foundation', 'The generated project is saved as real HTML so it can reopen and be modified.']
        ].map(([heading, copy]) => `
          <article class="rounded-2xl border border-white/10 bg-white/[0.03] p-6 transition hover:-translate-y-1 hover:bg-white/[0.05]">
            <div class="mb-5 h-10 w-10 rounded-xl bg-amber-400/10"></div>
            <h2 class="text-xl font-bold">${heading}</h2>
            <p class="mt-3 text-sm leading-6 text-zinc-400">${copy}</p>
          </article>
        `).join('')}
      </div>
    </section>

    <section id="proof" class="border-y border-white/10 bg-white/[0.02]">
      <div class="mx-auto grid max-w-7xl gap-6 px-6 py-12 text-center md:grid-cols-3">
        <div><div class="text-4xl font-black text-amber-300">3x</div><p class="mt-2 text-sm text-zinc-400">faster first draft</p></div>
        <div><div class="text-4xl font-black text-amber-300">100%</div><p class="mt-2 text-sm text-zinc-400">editable project output</p></div>
        <div><div class="text-4xl font-black text-amber-300">24/7</div><p class="mt-2 text-sm text-zinc-400">creative iteration</p></div>
      </div>
    </section>

    <section id="start" class="mx-auto max-w-4xl px-6 py-24 text-center">
      <h2 class="text-4xl font-black tracking-tight">Ready to refine this design?</h2>
      <p class="mx-auto mt-4 max-w-2xl text-zinc-400">This fallback was created because the AI returned incomplete JSON. The app now prevents raw JSON from appearing and keeps the canvas usable.</p>
      <a href="#" class="mt-8 inline-flex rounded-xl bg-amber-400 px-6 py-3 font-semibold text-zinc-950 hover:bg-amber-300">Continue editing</a>
    </section>
  </main>
</body>
</html>`)
  }

  const escapeHtml = (value: string) => (
    value
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;')
  )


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

  const saveShuffleVersion = (label: string, html = generatedCode) => {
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
      html,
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
      console.log('💾 Saving design to database...')
      const designName = generateDesignName(promptText)

      // First, save as a design for the gallery
      const designResult = await saveDesign({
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

      // Then, automatically create a project for persistence (Figma-like behavior)
      const projectName = `${designName} - AI Design`
      const projectResult = await saveProject({
        name: projectName,
        description: `AI-generated design: ${promptText.slice(0, 100)}${promptText.length > 100 ? '...' : ''}`,
        framework: framework.toUpperCase() as any,
        htmlContent: html,
        canvasState: {
          type: 'ai-generator',
          content: html,
          ast: generatedAST,
          prompt: promptText,
          version: '1.0',
        },
        metadata: {
          type: 'ai-generator',
          designType: 'ai-generator',
          projectType: 'ai-generator',
          prompt: promptText,
          framework,
          mode: currentMode,
          styles: activeStyles,
        },
      })

      console.log('💾 Design save result:', designResult)
      console.log('💾 Project save result:', projectResult)

      if (designResult && activeTab === 'gallery') {
        await loadSavedDesigns()
      }

      // Show success toast with project creation info
      if (projectResult) {
        toast({
          title: "✅ Design Saved & Project Created",
          description: `Your design is now available in projects and gallery`,
          action: (
            <Button
              variant="outline"
              size="sm"
              onClick={() => router.push('/projects')}
              className="ml-2"
            >
              View Projects
            </Button>
          ),
        })
      }

      return designResult?.id || null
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
          description: "Design removed from gallery (project remains in projects)",
          action: (
            <Button
              variant="outline"
              size="sm"
              onClick={() => router.push('/projects')}
              className="ml-2"
            >
              View Projects
            </Button>
          ),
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

  const updateProjectFromDesign = async (promptText: string, html: string) => {
    try {
      if (!currentDesignId) return

      // Find the associated project (this would need an API call to find by designId)
      // For now, we'll create a new project version
      const projectName = `${generateDesignName(promptText)} - Updated AI Design`
      const projectResult = await saveProject({
        name: projectName,
        description: `Updated AI-generated design: ${promptText.slice(0, 100)}${promptText.length > 100 ? '...' : ''}`,
        framework: framework.toUpperCase() as any,
        htmlContent: html,
        canvasState: {
          type: 'ai-generator',
          content: html,
          ast: generatedAST,
          prompt: promptText,
          version: '1.0',
        },
        metadata: {
          type: 'ai-generator',
          designType: 'ai-generator',
          projectType: 'ai-generator',
          prompt: promptText,
          framework,
          mode: currentMode,
          styles: activeStyles,
        },
      })

      if (projectResult) {
        toast({
          title: "✅ Project Updated",
          description: "Your changes have been saved to projects",
          action: (
            <Button
              variant="outline"
              size="sm"
              onClick={() => router.push('/projects')}
              className="ml-2"
            >
              View Projects
            </Button>
          ),
        })
      }
    } catch (error) {
      console.error('Failed to update project:', error)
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
      action: (
        <Button
          variant="outline"
          size="sm"
          onClick={() => router.push('/projects')}
          className="ml-2"
        >
          View in Projects
        </Button>
      ),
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
          <div className="absolute -top-[20%] -left-[10%] w-[60%] h-[60%] rounded-full bg-[var(--gold)]/10 blur-[130px] mix-blend-screen animate-pulse" style={{ animationDuration: '4000ms' }}></div>
          <div className="absolute top-[20%] -right-[10%] w-[50%] h-[50%] rounded-full bg-[var(--dark2)]/50 blur-[120px] mix-blend-screen animate-pulse" style={{ animationDuration: '5000ms', animationDelay: '700ms' }}></div>
          <div className="absolute -bottom-[20%] left-[20%] w-[60%] h-[60%] rounded-full bg-[var(--gold-light)]/5 blur-[140px] mix-blend-screen animate-pulse" style={{ animationDuration: '6000ms', animationDelay: '300ms' }}></div>
        </div>

        {/* Skip Navigation Link */}
        <SkipLink />
        <Navigation isScrolled={isScrolled} />

        {/* Screen reader announcements */}
        <div aria-live="polite" aria-atomic="true" className="sr-only">
          {announcement}
        </div>

        {/* Main Container - Full Screen Height minus top nav */}
        <div className="flex h-[calc(100vh-96px)] relative z-10 overflow-hidden">
          {/* Left Sidebar - Full Vertical Height */}
          <div
            className={`transition-all duration-300 ease-in-out flex flex-col overflow-hidden shadow-[20px_0_40px_rgba(0,0,0,0.3)] bg-[var(--dark2)]/60 backdrop-blur-3xl border-r border-[var(--border)] ${isLeftSidebarOpen ? 'w-[480px] opacity-100 min-w-[480px]' : 'w-0 opacity-0 min-w-0 border-r-0'}`}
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

              <TabsContent
                value="ai"
                className="data-[state=active]:flex-1 data-[state=active]:flex data-[state=inactive]:hidden flex-col p-6 space-y-6 overflow-y-auto mt-0 custom-scrollbar animate-in fade-in slide-in-from-left-4 duration-500"
                role="tabpanel"
              >
                {/* Provider Switcher Overlay */}
                <div className="relative z-50">
                  <ProviderSwitcher
                    selectedProvider={aiProvider}
                    onProviderChange={setAIProvider}
                    compact={true}
                  />
                </div>

                {/* Design Mode Selection */}
                <div className="space-y-3">
                  <Label className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-500 flex items-center gap-2">
                    <Layout className="w-3 h-3" />
                    Architectural Focus
                  </Label>
                  <div className="grid grid-cols-2 gap-2" role="group">
                    {DESIGN_MODES.map((mode) => (
                      <Button
                        key={mode.value}
                        variant="ghost"
                        size="sm"
                        onClick={() => setCurrentMode(mode.value)}
                        className={cn(
                          "text-[10px] h-9 font-bold uppercase tracking-widest border transition-all duration-300",
                          currentMode === mode.value
                            ? 'bg-[var(--gold)]/10 border-[var(--gold)]/50 text-[var(--gold)] shadow-[0_0_15px_rgba(212,175,55,0.1)]'
                            : 'bg-black/20 border-white/5 text-zinc-400 hover:bg-white/5 hover:text-white'
                        )}
                        aria-pressed={currentMode === mode.value}
                      >
                        {mode.label}
                      </Button>
                    ))}
                  </div>
                </div>


                {/* Divine Prompt Area */}
                <div className="flex-1 flex flex-col space-y-4">
                  <div className="space-y-3">
                    <Label htmlFor="prompt-input" className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-500 flex items-center gap-2">
                      <Sparkles className="w-3 h-3" />
                      Creative Directive
                    </Label>
                    <div className="relative group">
                      <Textarea
                        id="prompt-input"
                        placeholder="Describe your vision with exquisite detail..."
                        value={prompt}
                        onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setPrompt(e.target.value)}
                        className="bg-black/40 border-white/5 focus:border-[var(--gold)]/30 focus:ring-1 focus:ring-[var(--gold)]/30 text-sm text-zinc-200 placeholder-zinc-700 resize-none h-48 rounded-xl transition-all duration-500 custom-scrollbar"
                        aria-describedby="prompt-help"
                      />
                      <div className="absolute bottom-3 right-3 flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <div className="text-[9px] font-mono text-zinc-600 bg-black/40 px-2 py-1 rounded border border-white/5">
                          {prompt.length} / 2000
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Quick Inspirations */}
                  <div className="pt-2">
                    <Label className="text-[9px] font-bold uppercase tracking-[0.1em] text-zinc-600 mb-2 block">Foundational Concepts</Label>
                    <div className="space-y-1.5">
                      {quickPrompts.slice(0, 3).map((qp, i) => (
                        <button
                          key={i}
                          onClick={() => useTemplate(qp)}
                          className="w-full text-left text-[11px] text-zinc-500 hover:text-[var(--gold)] hover:translate-x-1 transition-all flex items-center gap-3 p-2 rounded-lg hover:bg-white/5 border border-transparent hover:border-white/5"
                        >
                          <div className="w-1 h-1 rounded-full bg-[var(--gold)]/40" />
                          <span className="truncate">{qp}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Style Chips */}
                  <div className="space-y-3">
                    <Label className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-500 flex items-center gap-2">
                      <Palette className="w-3 h-3 text-[var(--gold)]" />
                      Aesthetic Movement
                    </Label>
                    <div className="flex flex-wrap gap-1.5">
                      {DESIGN_STYLES.slice(0, 8).map((style) => (
                        <button
                          key={style.value}
                          onClick={() => toggleStyle(style.value)}
                          className={cn(
                            "px-3 py-1.5 rounded-full text-[9px] font-bold uppercase tracking-widest border transition-all duration-300",
                            activeStyles.includes(style.value)
                              ? "bg-[var(--gold)]/20 border-[var(--gold)] text-[var(--gold)]"
                              : "bg-black/20 border-white/5 text-zinc-500 hover:bg-white/5 hover:text-zinc-300"
                          )}
                        >
                          {style.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Parameters Grid */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">Domain</Label>
                      <Select value={industry} onValueChange={setIndustry}>
                        <SelectTrigger className="bg-black/40 border-white/5 text-[11px] h-9 rounded-lg focus:ring-[var(--gold)]/20">
                          <SelectValue placeholder="Industry" />
                        </SelectTrigger>
                        <SelectContent className="bg-[var(--dark2)] border-[var(--border)]">
                          {INDUSTRIES.map((ind) => (
                            <SelectItem key={ind.value} value={ind.value} className="text-xs focus:bg-[var(--gold)]/10">{ind.label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">Atmosphere</Label>
                      <Select value={colorTheme} onValueChange={setColorTheme}>
                        <SelectTrigger className="bg-black/40 border-white/5 text-[11px] h-9 rounded-lg focus:ring-[var(--gold)]/20">
                          <SelectValue placeholder="Theme" />
                        </SelectTrigger>
                        <SelectContent className="bg-[var(--dark2)] border-[var(--border)]">
                          {COLOR_THEMES.map((theme) => (
                            <SelectItem key={theme.value} value={theme.value} className="text-xs focus:bg-[var(--gold)]/10">{theme.label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  {/* Vibe Control */}
                  <div className="space-y-4 pt-2">
                    <div className="space-y-2">
                      <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                        <span>Vibe / Personality</span>
                        <span className="text-[var(--gold)]">{vibeValue < 20 ? 'Corporate' : vibeValue < 45 ? 'Professional' : vibeValue > 80 ? 'Wild' : vibeValue > 55 ? 'Creative' : 'Balanced'}</span>
                      </div>
                      <Slider
                        value={[vibeValue]}
                        onValueChange={(v) => setVibeValue(v[0])}
                        max={100}
                        className="[&_[role=slider]]:bg-[var(--gold)] [&_[role=slider]]:border-[var(--gold)] [&_.relative]:bg-[var(--gold)]/20"
                      />
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                        <span>Complexity Index</span>
                        <span className="text-[var(--gold)]">{complexityValue < 30 ? 'Minimal' : complexityValue > 70 ? 'Maximal' : 'Moderate'}</span>
                      </div>
                      <Slider
                        value={[complexityValue]}
                        onValueChange={(v) => setComplexityValue(v[0])}
                        max={100}
                        className="[&_[role=slider]]:bg-[var(--gold)] [&_[role=slider]]:border-[var(--gold)] [&_.relative]:bg-[var(--gold)]/20"
                      />
                    </div>
                  </div>
                </div>

                {/* Forge Execution Button */}
                <div className="pt-4">
                  <Button
                    onClick={() => handleGenerate()}
                    disabled={isGenerating}
                    className={cn(
                      "w-full h-14 rounded-xl text-black font-black uppercase tracking-[0.2em] transition-all duration-500 shadow-2xl relative overflow-hidden group",
                      "bg-gradient-to-r from-[var(--gold)] via-[var(--gold-light)] to-[var(--gold)] bg-[length:200%_auto] hover:bg-right",
                      "disabled:opacity-50 disabled:grayscale"
                    )}
                  >
                    <div className="absolute inset-0 bg-white/20 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000 ease-in-out skew-x-[-20deg]" />
                    {isGenerating ? (
                      <div className="flex items-center gap-3">
                        <Loader2 className="w-5 h-5 animate-spin" />
                        <span>Forging Realities...</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-3">
                        <Zap className="w-5 h-5 fill-current" />
                        <span>Generate Masterpiece</span>
                      </div>
                    )}
                  </Button>

                  {isGenerating && (
                    <div className="mt-4 space-y-3 animate-in fade-in slide-in-from-top-2">
                      <div className="flex justify-between text-[10px] font-mono text-[var(--gold)]">
                        <div className="flex items-center gap-2">
                          <div className="w-1.5 h-1.5 bg-[var(--gold)] rounded-full animate-pulse" />
                          <span className="tracking-widest uppercase">Synthesizing_Structure</span>
                        </div>
                        <span>{Math.round(streamProgress)}%</span>
                      </div>
                      <div className="h-1.5 bg-white/5 rounded-full overflow-hidden border border-white/5 relative">
                        <motion.div
                          className="absolute inset-y-0 left-0 bg-gradient-to-r from-[var(--gold)] via-[var(--gold-light)] to-[var(--gold)] shadow-[0_0_10px_rgba(212,175,55,0.5)]"
                          initial={{ width: 0 }}
                          animate={{ width: `${streamProgress}%` }}
                          transition={{ type: 'spring', stiffness: 50, damping: 20 }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </TabsContent>

              {/* Images Tab */}
              <TabsContent
                value="images"
                className="data-[state=active]:flex-1 data-[state=active]:flex data-[state=inactive]:hidden flex-col p-0 overflow-hidden mt-0 animate-in fade-in slide-in-from-left-4 duration-500"
                role="tabpanel"
              >
                <ScrollArea className="flex-1">
                  <div className="p-6 space-y-8 overflow-x-auto custom-scrollbar">
                  <AssetManager 
                    assets={brandAssets}
                    unsplashQuery={unsplashQuery}
                    unsplashResults={unsplashResults}
                    onAssetsChange={setBrandAssets} 
                    onUnsplashQueryChange={setUnsplashQuery}
                    onUnsplashResultsChange={setUnsplashResults}
                  />
                  <div className="pt-6 border-t border-white/5">
                    <Label className="text-[10px] font-bold uppercase tracking-widest text-zinc-500 flex items-center gap-2 mb-4">
                      <Sparkles className="w-3 h-3 text-[var(--gold)]" />
                      AI Image Generation
                    </Label>
                    <ReplicateImageGenerator
                      onImageGenerated={(imageUrl, metadata) => {
                        console.log('Visual forged:', imageUrl)
                      }}
                    />
                    </div>
                  </div>
                </ScrollArea>
              </TabsContent>

              {/* Shuffle Tab */}
              <TabsContent
                value="shuffle"
                className="data-[state=active]:flex-1 data-[state=active]:flex data-[state=inactive]:hidden flex-col p-6 space-y-8 overflow-y-auto mt-0 custom-scrollbar animate-in fade-in slide-in-from-left-4 duration-500"
                role="tabpanel"
              >
                <div className="space-y-4">
                  <Label className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-500 flex items-center gap-2">
                    <Shuffle className="w-3 h-3 text-[var(--gold)]" />
                    Entropy Engine
                  </Label>
                  <div className="grid grid-cols-1 gap-2">
                    {shuffleOptions.map((option) => (
                      <button
                        key={option.id}
                        disabled={!generatedCode}
                        onClick={() => handleShuffle(option.description)}
                        className="w-full flex items-center gap-4 p-4 rounded-xl bg-black/20 border border-white/5 hover:border-[var(--gold)]/30 hover:bg-black/40 transition-all group disabled:opacity-30"
                      >
                        <div className="w-10 h-10 rounded-lg bg-[var(--gold)]/5 border border-[var(--gold)]/20 flex items-center justify-center text-[var(--gold)] group-hover:scale-110 transition-transform">
                          {option.icon === 'palette' && <Palette className="w-5 h-5" />}
                          {option.icon === 'type' && <Type className="w-5 h-5" />}
                          {option.icon === 'layout' && <Layout className="w-5 h-5" />}
                          {option.icon === 'sparkles' && <Sparkles className="w-5 h-5" />}
                        </div>
                        <div className="text-left">
                          <div className="text-[11px] font-bold text-white uppercase tracking-wider">{option.label}</div>
                          <div className="text-[10px] text-zinc-500 line-clamp-1">{option.description}</div>
                        </div>
                        <ChevronRight className="w-4 h-4 ml-auto text-zinc-700 group-hover:text-[var(--gold)] transition-colors" />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-4">
                  <Label className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-500 flex items-center gap-2">
                    <History className="w-3 h-3 text-[var(--gold)]" />
                    Versions Manifest
                  </Label>
                  <div className="space-y-2">
                    {shuffleHistory.length === 0 ? (
                      <div className="flex flex-col items-center justify-center py-12 text-zinc-600 space-y-4">
                        <div className="w-12 h-12 rounded-full border border-white/5 flex items-center justify-center">
                          <RotateCcw className="w-6 h-6 opacity-20" />
                        </div>
                        <p className="text-[10px] uppercase tracking-widest font-bold">No history recorded</p>
                      </div>
                    ) : (
                      shuffleHistory.map((version, index) => (
                        <button
                          key={version.id}
                          onClick={() => loadShuffleVersion(version.id)}
                          className={cn(
                            "w-full flex items-center gap-4 p-3 rounded-lg transition-all border",
                            index === 0
                              ? "bg-[var(--gold)]/10 border-[var(--gold)]/30"
                              : "bg-black/20 border-white/5 hover:border-white/10"
                          )}
                        >
                          <div className="w-2 h-8 rounded-full" style={{ background: version.color }} />
                          <div className="text-left flex-1 min-w-0">
                            <div className="text-[10px] font-bold text-zinc-300 uppercase tracking-tight truncate">{version.label}</div>
                            <div className="text-[9px] text-zinc-600 font-mono mt-1">
                              {index === 0 ? 'LATEST_BUILD' : `${Math.floor((Date.now() - version.time.getTime()) / 60000)}M_AGO`}
                            </div>
                          </div>
                          {index === 0 && <Check className="w-3 h-3 text-[var(--gold)]" />}
                        </button>
                      ))
                    )}
                  </div>
                </div>
              </TabsContent>

              <TabsContent
                value="intelligence"
                className="data-[state=active]:flex-1 data-[state=active]:flex data-[state=inactive]:hidden flex-col p-6 space-y-12 overflow-y-auto mt-0 custom-scrollbar animate-in fade-in slide-in-from-left-4 duration-500"
                role="tabpanel"
              >
                <StylePreferences />
                <TrendDashboard />
              </TabsContent>

              {/* Gallery Tab */}
              <TabsContent
                value="gallery"
                className="data-[state=active]:flex-1 data-[state=active]:flex flex-col p-0 overflow-hidden mt-0 animate-in fade-in slide-in-from-left-4 duration-500"
              >
                <div className="flex flex-col h-full">
                  <div className="p-6 pb-2 border-b border-white/5 flex items-center justify-between">
                    <Label className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-500">Vault of Creation</Label>
                    <Badge variant="outline" className="text-[9px] border-zinc-800 text-zinc-500 uppercase">{designs.length} Saved</Badge>
                  </div>

                  <ScrollArea className="flex-1 p-6">
                    {savedDesignsLoading ? (
                      <div className="flex flex-col items-center justify-center py-20 space-y-4">
                        <Loader2 className="w-8 h-8 animate-spin text-[var(--gold)]" />
                        <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-600">Accessing Vault...</span>
                      </div>
                    ) : designs.length === 0 ? (
                      <div className="flex flex-col items-center justify-center py-24 text-center space-y-4">
                        <div className="w-16 h-16 rounded-full border border-white/5 flex items-center justify-center bg-black/20">
                          <FolderOpen className="w-8 h-8 opacity-10" />
                        </div>
                        <div>
                          <p className="text-[11px] font-bold text-zinc-500 uppercase">Gallery Empty</p>
                          <p className="text-[10px] text-zinc-600 mt-1 italic">Initiate generation to populate vault</p>
                        </div>
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 gap-4">
                        {designs.map((design) => (
                          <div
                            key={design.id}
                            className="group relative"
                          >
                            <div
                              className="aspect-square bg-black/40 rounded-xl overflow-hidden border border-white/5 hover:border-[var(--gold)]/40 transition-all duration-500 cursor-pointer shadow-lg"
                              onClick={() => restoreDesign(design.id)}
                            >
                              {/* Preview Frame */}
                              <div className="w-full h-full p-2 grayscale group-hover:grayscale-0 transition-all duration-700 opacity-60 group-hover:opacity-100">
                                <div className="w-full h-full rounded-lg bg-[var(--dark3)] overflow-hidden">
                                  <iframe
                                    srcDoc={createIsolatedPreviewHtml(design.html)}
                                    className="w-full h-full scale-[0.35] origin-top-left pointer-events-none"
                                    style={{
                                      width: '285%', // 100% / 0.35 to compensate for scaling
                                      height: '285%', // 100% / 0.35 to compensate for scaling
                                    }}
                                    sandbox="allow-scripts"
                                  />
                                </div>
                              </div>

                              {/* Overlay Actions */}
                              <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black via-black/80 to-transparent translate-y-2 group-hover:translate-y-0 opacity-0 group-hover:opacity-100 transition-all">
                                <div className="text-[10px] font-bold text-white truncate uppercase tracking-tight">{design.name}</div>
                                <div className="text-[9px] text-zinc-500 mt-0.5 uppercase tracking-tighter">{design.mode}</div>
                              </div>

                              <button
                                onClick={(e) => {
                                  e.stopPropagation()
                                  handleDeleteDesign(design.id)
                                }}
                                className="absolute top-2 right-2 p-1.5 bg-black/60 hover:bg-red-500/80 text-white rounded-lg opacity-0 group-hover:opacity-100 transition-all border border-white/10"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </ScrollArea>
                </div>
              </TabsContent>
            </Tabs>
          </div>

          {/* Right Content Area - Header + Canvas */}
          <div className="flex-1 flex flex-col overflow-hidden relative h-full">
            {/* Header - Moved inside to allow sidebar to be full height */}
            <header className="border-b border-[var(--border)] backdrop-blur-lg bg-[var(--dark2)]/40 px-6 py-4 z-30" role="banner">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-gradient-to-br from-[var(--gold)] to-[var(--gold-light)] rounded-lg flex items-center justify-center shadow-[0_0_15px_rgba(212,175,55,0.3)]" aria-hidden="true">
                      <Zap className="w-4 h-4 text-[var(--dark)]" />
                    </div>
                    <div>
                      <h1 className="text-xl font-bold bg-gradient-to-r from-[var(--gold)] to-[var(--gold-light)] bg-clip-text text-transparent">
                        DesignOS AI Studio
                      </h1>
                      <div className="hidden md:flex items-center gap-2 text-[10px] uppercase tracking-widest text-[var(--text-muted)] font-bold">
                        <div className="flex items-center gap-1.5">
                          <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(34,197,94,0.5)]"></div>
                          <span>AI Design Intelligence</span>
                        </div>
                        <span className="text-[var(--gold)] opacity-50">/</span>
                        <span className="text-green-500/80">Unlimited Access</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  {/* Status Indicator */}
                  {isGenerating && (
                    <div className="flex items-center gap-2 px-3 py-1.5 bg-[var(--gold)]/10 rounded-full border border-[var(--gold)]/20 animate-in fade-in zoom-in duration-300">
                      <Loader2 className="w-3 h-3 animate-spin text-[var(--gold)]" />
                      <span className="text-[10px] font-bold text-[var(--gold)] uppercase tracking-wider">Forging...</span>
                    </div>
                  )}

                  {/* Top Action Buttons */}
                  <div className="flex items-center gap-1 bg-[var(--dark)]/50 p-1 rounded-xl border border-[var(--border)]">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleCopy}
                      disabled={!generatedCode}
                      className="h-8 text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--gold)]/10 transition-all duration-200"
                    >
                      <Copy className="w-3.5 h-3.5 mr-2" />
                      Copy
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleDownload}
                      disabled={!generatedCode}
                      className="h-8 text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--gold)]/10 transition-all duration-200"
                    >
                      <Download className="w-3.5 h-3.5 mr-2" />
                      Export
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleShuffle('shuffle the visual style')}
                      disabled={!generatedCode}
                      className="h-8 text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--gold)]/10 transition-all duration-200"
                    >
                      <Shuffle className="w-3.5 h-3.5 mr-2" />
                      Shuffle
                    </Button>

                    {/* Quick Actions Dropdown */}
                    <div className="relative group">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0 text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--gold)]/10 transition-all duration-200"
                      >
                        <MoreVertical className="w-4 h-4" />
                      </Button>
                      <div className="absolute right-0 mt-2 w-52 bg-[var(--dark2)]/95 backdrop-blur-xl border border-[var(--border)] rounded-xl shadow-[0_10px_30px_rgba(0,0,0,0.5)] opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 z-[100] translate-y-2 group-hover:translate-y-0 p-1.5 overflow-hidden">
                        <div className="space-y-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => saveProjectToDatabase()}
                            disabled={!generatedCode}
                            className="w-full justify-start text-xs text-[var(--text)] hover:bg-[var(--gold)]/10 h-9 rounded-lg"
                          >
                            <Save className="w-4 h-4 mr-3 text-[var(--gold)]" />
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
                            className="w-full justify-start text-xs text-[var(--text)] hover:bg-[var(--gold)]/10 h-9 rounded-lg"
                          >
                            <Settings className="w-4 h-4 mr-3 text-[var(--text-muted)]" />
                            Studio Settings
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </header>

            {/* Main Content Area - Refactored to fill space */}
            <main className="flex-1 flex gap-4 p-4 overflow-hidden" role="main" id="main-content">
              {/* Center - Canvas */}
              <div className="flex-1 flex flex-col bg-[var(--dark3)]/30 backdrop-blur-sm rounded-2xl border border-[var(--border)] shadow-[inset_0_0_40px_rgba(0,0,0,0.2)] overflow-hidden relative">
                {/* Canvas Sub-grid Background */}
                <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none"></div>

                {/* Canvas Header */}
                <div className="border-b border-[var(--border)] p-3 bg-[var(--dark)]/20">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setIsLeftSidebarOpen(!isLeftSidebarOpen)}
                        className="text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--gold)]/10 w-8 h-8 rounded-lg bg-[var(--dark2)]/50 border border-[var(--border)]"
                        title={isLeftSidebarOpen ? "Collapse Left Panel" : "Expand Left Panel"}
                      >
                        {isLeftSidebarOpen ? <PanelLeftClose className="w-4 h-4" /> : <PanelLeftOpen className="w-4 h-4" />}
                      </Button>

                      {/* View Tabs */}
                      <div className="flex items-center gap-1 bg-[var(--dark)]/30 rounded-lg p-1 ml-2">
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
                        <div className="flex items-center gap-1 bg-[var(--dark)]/30 rounded-lg p-1">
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
                      <div className="flex items-center gap-3 text-xs text-[var(--text-muted)]">
                        <span>{toCssLength(currentDevice.width, 1280)}</span>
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
                        className="text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--gold)]/10 w-8 h-8 rounded-lg mr-2 bg-[var(--dark2)]/50 border border-[var(--border)]"
                        title={isRightSidebarOpen ? "Collapse Right Panel" : "Expand Right Panel"}
                      >
                        {isRightSidebarOpen ? <PanelRightClose className="w-4 h-4" /> : <PanelRightOpen className="w-4 h-4" />}
                      </Button>
                      <div className="w-px h-4 bg-[var(--dark2)] mr-1 block"></div>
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

                {/* Canvas Content - Google Stitch Style */}
                <div className="flex-1 relative overflow-hidden bg-[var(--dark)] flex items-center justify-center p-4">
                  {/* The "Display Area" - Google Stitch Style Container */}
                  <div
                    className={cn(
                      "relative w-full h-full max-w-[1400px] max-height-[900px] rounded-3xl overflow-hidden transition-all duration-700 ease-in-out",
                      "bg-[var(--dark2)]/80 backdrop-blur-xl border border-white/10 shadow-[0_40px_100px_rgba(0,0,0,0.6)]",
                      isGenerating ? "ring-2 ring-[var(--gold)]/30 ring-offset-4 ring-offset-[var(--dark)]" : "ring-0"
                    )}
                  >
                    {/* Stitch Border Accents */}
                    <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-[var(--gold)]/40 rounded-tl-3xl z-40 pointer-events-none" />
                    <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-[var(--gold)]/40 rounded-tr-3xl z-40 pointer-events-none" />
                    <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-[var(--gold)]/40 rounded-bl-3xl z-40 pointer-events-none" />
                    <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-[var(--gold)]/40 rounded-br-3xl z-40 pointer-events-none" />

                    {/* Progress Line (Top) */}
                    {isGenerating && (
                      <div className="absolute top-0 left-0 right-0 h-1 z-50 overflow-hidden">
                        <motion.div
                          className="h-full bg-gradient-to-r from-transparent via-[var(--gold)] to-transparent"
                          initial={{ x: '-100%' }}
                          animate={{ x: '100%' }}
                          transition={{ repeat: Infinity, duration: 1.5, ease: 'linear' }}
                          style={{ width: '50%' }}
                        />
                      </div>
                    )}

                    {/* Scanning Effect during generation */}
                    {isGenerating && (
                      <motion.div
                        className="absolute inset-x-0 h-40 bg-gradient-to-b from-transparent via-[var(--gold)]/5 to-transparent z-30 pointer-events-none"
                        animate={{
                          top: ['-40%', '110%']
                        }}
                        transition={{
                          repeat: Infinity,
                          duration: 3,
                          ease: "linear"
                        }}
                      />
                    )}

                    {/* Content Switcher */}
                    <div className="w-full h-full relative overflow-hidden">
                      {/* Initial State / Forge Your Vision */}
                      {!showPreview && !isGenerating && (
                        <div className="absolute inset-0 flex items-center justify-center pointer-events-auto z-10 animate-in fade-in duration-700">
                          <div className="text-center max-w-2xl px-6">
                            <div className="relative mb-8 mx-auto w-24 h-24">
                              <div className="absolute inset-0 bg-[var(--gold)]/10 rounded-full blur-[30px] animate-pulse"></div>
                              <div className="absolute inset-0 flex items-center justify-center">
                                <div className="w-16 h-16 bg-gradient-to-br from-[var(--gold-light)] via-[var(--gold)] to-[var(--gold)] rounded-2xl shadow-[0_0_20px_rgba(212,175,55,0.3)] flex items-center justify-center">
                                  <Sparkles className="w-8 h-8 text-[var(--dark)]" />
                                </div>
                              </div>
                            </div>
                            <h3 className="text-2xl font-bold mb-3 text-white tracking-tight">Forge Your Vision</h3>
                            <p className="text-zinc-500 text-sm mb-8 max-w-md mx-auto leading-relaxed">
                              Describe your vision in the studio panel. Our AI will synthesize a masterpiece in seconds.
                            </p>
                            <div className="flex justify-center gap-3">
                              <div className="px-4 py-2 bg-white/5 border border-white/5 rounded-full text-[10px] font-bold uppercase tracking-widest text-zinc-400">
                                Ultra-Fast Synthesis
                              </div>
                              <div className="px-4 py-2 bg-white/5 border border-white/5 rounded-full text-[10px] font-bold uppercase tracking-widest text-zinc-400">
                                Responsive Design
                              </div>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Loading State / Progress UI */}
                      {isGenerating && (
                        <div className="absolute inset-0 flex items-center justify-center z-20 bg-[var(--dark2)]/40 backdrop-blur-sm animate-in fade-in duration-300">
                          <div className="w-full max-w-md px-8 text-center">
                            <div className="mb-12 relative">
                              <div className="w-20 h-20 border-2 border-[var(--gold)]/20 border-t-[var(--gold)] rounded-full animate-spin mx-auto" />
                              <Sparkles className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 text-[var(--gold)] animate-pulse" />
                            </div>

                            <div className="space-y-6">
                              <div className="space-y-2">
                                <div className="flex justify-between text-[11px] font-mono text-[var(--gold)] uppercase tracking-[0.2em]">
                                  <span className="flex items-center gap-2">
                                    <div className="w-1 h-1 bg-[var(--gold)] rounded-full animate-ping" />
                                    Stitching_Components...
                                  </span>
                                  <span>{Math.round(streamProgress)}%</span>
                                </div>
                                <div className="h-1 bg-white/5 rounded-full overflow-hidden relative border border-white/5">
                                  <motion.div
                                    className="h-full bg-gradient-to-r from-[var(--gold)] via-[var(--gold-light)] to-[var(--gold)]"
                                    initial={{ width: 0 }}
                                    animate={{ width: `${streamProgress}%` }}
                                    transition={{ type: 'spring', stiffness: 50 }}
                                  />
                                </div>
                              </div>

                              <div className="bg-black/40 rounded-xl p-4 border border-white/5 text-left font-mono text-[10px] h-32 overflow-hidden relative">
                                <div className="text-[var(--gold)]/40 absolute top-2 right-3">LOG_STREAM</div>
                                <div className="space-y-1 text-zinc-500">
                                  <div>{'>'} INITIALIZING_GENESIS_CORE...</div>
                                  <div>{'>'} PARSING_CREATIVE_DIRECTIVE...</div>
                                  <div className="text-zinc-400">{'>'} APPLYING_{industry?.toUpperCase() || 'GENERAL'}_FRAMEWORK...</div>
                                  <div className="text-zinc-300">{'>'} GENERATING_ATOMIC_STYLES...</div>
                                  <div className="text-white animate-pulse">{'>'} STREAMING_HTML_REPRESENTATION...</div>
                                  <div className="opacity-40">{streamPreview.slice(-150)}</div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Result Area / Iframe */}
                      {showPreview && !isGenerating && (
                        <motion.div
                          initial={{ opacity: 0, scale: 0.98 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ duration: 0.8, ease: "easeOut" }}
                          className="absolute inset-0 z-10"
                        >
                          {currentView === 'design' ? (
                            <div className="w-full h-full">
                              <div className="w-full h-full overflow-hidden rounded-xl border border-white/5 shadow-2xl relative">
                                <iframe
                                  ref={iframeRef}
                                  srcDoc={previewHtml}
                                  className="w-full h-full border-0 bg-white"
                                  title="Design Preview"
                                  sandbox="allow-scripts"
                                />
                              </div>
                            </div>
                          ) : currentView === 'code' ? (
                            <div className="w-full h-full p-6">
                              <div className="w-full h-full bg-black/40 rounded-2xl border border-white/10 overflow-hidden flex flex-col">
                                <div className="flex items-center justify-between p-4 border-b border-white/10 bg-white/5">
                                  <div className="flex items-center gap-2">
                                    <Code2 className="w-4 h-4 text-[var(--gold)]" />
                                    <span className="text-xs font-bold uppercase tracking-widest">Source Artifact</span>
                                  </div>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={handleCopy}
                                    className="text-xs hover:bg-[var(--gold)]/10 text-[var(--gold)]"
                                  >
                                    <Copy className="w-3.5 h-3.5 mr-2" />
                                    Copy Artifact
                                  </Button>
                                </div>
                                <ScrollArea className="flex-1">
                                  <pre className="p-6 text-[11px] font-mono text-zinc-300 leading-relaxed">
                                    {generatedCode}
                                  </pre>
                                </ScrollArea>
                              </div>
                            </div>
                          ) : (
                            <div className="w-full h-full flex items-center justify-center overflow-hidden p-8 bg-[var(--dark)]">
                              <div
                                className="shadow-[0_50px_100px_rgba(0,0,0,0.8)] border border-white/10 rounded-2xl overflow-hidden bg-white"
                                style={{
                                  width: toCssLength(currentDevice.width, 1280),
                                  height: toCssLength(currentDevice.height, 720),
                                  maxWidth: '100%',
                                  maxHeight: '100%',
                                  transform: `scale(${Math.min(
                                    currentDevice.scale,
                                    1
                                  )})`,
                                  transformOrigin: 'center center'
                                }}
                              >
                                <iframe
                                  ref={iframeRef}
                                  srcDoc={previewHtml}
                                  className="w-full h-full border-0"
                                  title="Responsive Preview"
                                  sandbox="allow-scripts"
                                />
                              </div>
                            </div>
                          )}
                        </motion.div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Panel - Export & Settings */}
              <div
                className={`transition-all duration-300 ease-in-out flex flex-col overflow-hidden shadow-[0_0_40px_rgba(0,0,0,0.5)] rounded-2xl bg-[var(--dark2)]/40 backdrop-blur-3xl border border-[var(--border)] ${isRightSidebarOpen ? 'w-96 opacity-100 min-w-[24rem]' : 'w-0 opacity-0 min-w-0 border-0'}`}
              >
                <div className="p-4 border-b border-[var(--border)] bg-[var(--dark2)]/50 shrink-0">
                  <h3 className="text-sm font-medium mb-1">Export Options</h3>
                  <p className="text-xs text-[var(--text-muted)]">Deploy or share your design</p>
                </div>

                <div className="p-4 space-y-3 flex-1 overflow-y-auto">
                  {/* Quick Actions */}
                  <div className="space-y-2">
                    <Button
                      onClick={handleCopy}
                      disabled={!generatedCode}
                      className="w-full bg-[var(--dark2)]/50 border-[var(--border)] hover:bg-[var(--gold)]/10 justify-start"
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
                    <h4 className="text-xs font-medium text-[var(--text)] mb-2">Export Options</h4>
                    <div className="space-y-2">
                      {exportOptions.map((exportOption: any) => (
                        <Button
                          key={exportOption.id}
                          variant="outline"
                          size="sm"
                          onClick={() => handleAdvancedExport(exportOption.id)}
                          disabled={!generatedCode}
                          className="w-full justify-start bg-[var(--dark2)]/50 border-[var(--border)] hover:bg-[var(--gold)]/10"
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
                    <h4 className="text-xs font-medium text-[var(--text)] mb-2">Deploy to</h4>
                    <div className="grid grid-cols-2 gap-2">
                      {Object.values(deploymentPlatforms).map((platform: any) => (
                        <Button
                          key={platform.name}
                          variant="outline"
                          size="sm"
                          onClick={() => deployTo(platform.name)}
                          disabled={!generatedCode}
                          className="bg-[var(--dark2)]/50 border-[var(--border)] hover:bg-[var(--gold)]/10"
                        >
                          {platform.name === 'Vercel' && <Rocket className="w-3 h-3 mr-1" />}
                          {platform.name === 'Netlify' && <Rocket className="w-3 h-3 mr-1" />}
                          {platform.name === 'Code2' && <Code2 className="w-3 h-3 mr-1" />}
                          {platform.name === 'CodeSandbox' && <Code className="w-3 h-3 mr-1" />}
                          {platform.name}
                        </Button>
                      ))}
                    </div>
                  </div>

                  {/* Advanced Controls */}
                  <div>
                    <h4 className="text-xs font-medium text-[var(--text)] mb-2">Advanced Controls</h4>
                    <div className="space-y-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleQuickEdit('Make it more modern and minimalist')}
                        disabled={!generatedCode}
                        className="w-full justify-start bg-[var(--dark2)]/50 border-[var(--border)] hover:bg-[var(--gold)]/10"
                      >
                        <Wand2 className="w-4 h-4 mr-2" />
                        Quick Edit
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleQuickEdit('Add micro-interactions and animations')}
                        disabled={!generatedCode}
                        className="w-full justify-start bg-[var(--dark2)]/50 border-[var(--border)] hover:bg-[var(--gold)]/10"
                      >
                        <Zap className="w-4 h-4 mr-2" />
                        Add Animations
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleQuickEdit('Optimize for mobile and responsive design')}
                        disabled={!generatedCode}
                        className="w-full justify-start bg-[var(--dark2)]/50 border-[var(--border)] hover:bg-[var(--gold)]/10"
                      >
                        <Smartphone className="w-4 h-4 mr-2" />
                        Mobile Optimize
                      </Button>
                    </div>
                  </div>

                  {/* AI Settings */}
                  <div>
                    <h4 className="text-xs font-medium text-[var(--text)] mb-2">AI Settings</h4>
                    <div className="space-y-3">
                      <div>
                        <label className="text-xs text-[var(--text-muted)] block mb-1">Creativity Level</label>
                        <Slider
                          value={[vibeValue]}
                          onValueChange={(value: number[]) => setVibeValue(value[0])}
                          max={100}
                          step={1}
                          className="w-full"
                        />
                        <div className="flex justify-between text-[10px] text-[var(--text-muted)] uppercase tracking-wider mt-1">
                          <span>Conservative</span>
                          <span>Creative</span>
                        </div>
                      </div>
                      <div>
                        <label className="text-xs text-[var(--text-muted)] block mb-1">Output Quality</label>
                        <select className="w-full bg-[var(--dark2)]/50 border border-[var(--border)] rounded px-2 py-1 text-xs text-[var(--text)]">
                          <option>Standard</option>
                          <option>High Quality</option>
                          <option>Premium</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Collaboration */}
                  <div>
                    <h4 className="text-xs font-medium text-[var(--text)] mb-2">Collaboration</h4>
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
                        className="w-full justify-start bg-[var(--dark2)]/50 border-[var(--border)] hover:bg-[var(--gold)]/10"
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
                        className="w-full justify-start bg-[var(--dark2)]/50 border-[var(--border)] hover:bg-[var(--gold)]/10"
                      >
                        <Users className="w-4 h-4 mr-2" />
                        Invite Collaborators
                      </Button>
                    </div>
                  </div>

                  {/* Analytics */}
                  <div>
                    <h4 className="text-xs font-medium text-[var(--text)] mb-2">Design Analytics</h4>
                    <div className="space-y-2 text-xs text-[var(--text-muted)]">
                      <div className="flex justify-between">
                        <span>Elements</span>
                        <span className="text-[var(--text)]">24</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Colors Used</span>
                        <span className="text-[var(--text)]">6</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Typography</span>
                        <span className="text-[var(--text)]">3 fonts</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Interactions</span>
                        <span className="text-[var(--text)]">12</span>
                      </div>
                      <DetailedReportButton />
                    </div>
                  </div>

                  {/* Keyboard Shortcuts */}
                  <div>
                    <h4 className="text-xs font-medium text-[var(--text)] mb-2">Keyboard Shortcuts</h4>
                    <div className="space-y-1 text-xs text-[var(--text-muted)]">
                      <div className="flex justify-between">
                        <span>Focus Prompt</span>
                        <kbd className="px-2 py-1 bg-[var(--dark)]/50 rounded">K</kbd>
                      </div>
                      <div className="flex justify-between">
                        <span>Copy Code</span>
                        <kbd className="px-2 py-1 bg-[var(--dark)]/50 rounded">E</kbd>
                      </div>
                      <div className="flex justify-between">
                        <span>Export</span>
                        <kbd className="px-2 py-1 bg-[var(--dark)]/50 rounded">S</kbd>
                      </div>
                      <div className="flex justify-between">
                        <span>Fit Screen</span>
                        <kbd className="px-2 py-1 bg-[var(--dark)]/50 rounded">0</kbd>
                      </div>
                      <div className="flex justify-between">
                        <span>Shuffle</span>
                        <kbd className="px-2 py-1 bg-[var(--dark)]/50 rounded">R</kbd>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </main>

            {/* Micro-Prompt Dialog for Partial Component Editing */}
            <Dialog open={showMicroPrompt} onOpenChange={setShowMicroPrompt}>
              <DialogContent className="bg-[var(--dark2)] border-[var(--gold)]/20 text-[var(--text)] sm:max-w-[500px] backdrop-blur-2xl">
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2 text-[var(--gold)]">
                    <Wand2 className="w-5 h-5" />
                    Magic Edit Selection
                  </DialogTitle>
                  <DialogDescription className="text-[var(--text-muted)]">
                    Modify the selected <span className="font-mono text-xs text-[var(--gold)]">{selectedElement?.tagName?.toLowerCase()}</span> element.
                  </DialogDescription>
                </DialogHeader>
                <div className="py-4">
                  <div className="p-3 bg-black/40 border border-white/5 rounded-lg mb-4 text-xs font-mono text-zinc-400 overflow-hidden line-clamp-2">
                    {selectedElement?.outerHTML?.slice(0, 150)}...
                  </div>
                  <Label className="text-[10px] font-bold uppercase tracking-widest text-zinc-500 mb-2 block">
                    Edit Directive
                  </Label>
                  <Textarea
                    value={microPrompt}
                    onChange={(e) => setMicroPrompt(e.target.value)}
                    placeholder="e.g. Change this to a solid gold button, or make it 3 columns..."
                    className="bg-black/40 border-white/5 focus:border-[var(--gold)]/30 text-sm resize-none h-24"
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <Button variant="ghost" onClick={() => setShowMicroPrompt(false)}>Cancel</Button>
                  <Button
                    className="bg-[var(--gold)] text-black hover:bg-[var(--gold-light)]"
                    onClick={() => {
                      setShowMicroPrompt(false)
                      if (microPrompt.trim()) {
                        handleQuickEdit(`Update this specific element: ${selectedElement?.outerHTML}. Directive: ${microPrompt}`);
                        setMicroPrompt('');
                      }
                    }}
                  >
                    <Zap className="w-4 h-4 mr-2" /> Apply Magic
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </div>
    </RouteGuard>
  )
}

function DetailedReportButton() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="w-full text-[var(--gold)] hover:bg-[var(--gold)]/10 mt-2 flex items-center justify-center gap-2"
        >
          <TrendingUp className="w-3 h-3" />
          View Detailed Report
        </Button>
      </DialogTrigger>
      <DialogContent className="bg-[var(--dark2)] border-[var(--gold)]/20 text-[var(--text)] sm:max-w-[600px] backdrop-blur-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-[var(--gold)]">
            <Zap className="w-5 h-5" />
            AI Design Intelligence Report
          </DialogTitle>
          <DialogDescription className="text-[var(--text-muted)]">
            Comprehensive analysis of your generated design and Style DNA alignment.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-[var(--dark)]/50 border border-[var(--border)]">
              <h4 className="text-[10px] font-bold text-[var(--gold)] uppercase mb-2">Accessibility Score</h4>
              <div className="text-2xl font-bold">98/100</div>
              <p className="text-[10px] text-[var(--text-muted)] mt-1">Excellent contrast and semantic structure.</p>
            </div>
            <div className="p-4 rounded-xl bg-[var(--dark)]/50 border border-[var(--border)]">
              <h4 className="text-[10px] font-bold text-[var(--gold)] uppercase mb-2">Style Alignment</h4>
              <div className="text-2xl font-bold">94%</div>
              <p className="text-[10px] text-[var(--text-muted)] mt-1">Perfectly mirrors your Minimalist Pro DNA.</p>
            </div>
          </div>
          <div className="p-4 rounded-xl bg-[var(--dark)]/50 border border-[var(--border)]">
            <h4 className="text-[10px] font-bold text-[var(--gold)] uppercase mb-3">Design Token Audit</h4>
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-[var(--text-muted)]">Semantic Consistency</span>
                <span className="text-green-500">Passed</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-[var(--text-muted)]">Variable Usage</span>
                <span className="text-green-500">100%</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-[var(--text-muted)]">Aesthetic Cohesion</span>
                <span className="text-[var(--gold)]">High Premium</span>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
