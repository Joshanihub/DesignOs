'use client'

import Link from 'next/link'
import { useEffect, useRef, useState, useMemo, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { SkipLink } from '@/components/accessibility/skip-link'
import { useScreenReader, useReducedMotion, useFocusManagement } from '@/hooks/use-accessibility'
import { useDebounce, useThrottle, usePerformanceMonitor } from '@/hooks/use-performance'
import { useUnifiedAuth } from '@/hooks/use-unified-auth'
import { Sparkles } from 'lucide-react'
import { useFlowManager } from '@/lib/flow-system'
import type { ProjectData } from '@/lib/flow-system'
import { clearHardcodedRedirects } from '@/lib/redirect-utils'
import { 
  getFeaturedProjects, 
  getDesignTools, 
  getGalleryItems, 
  getFeatures, 
  getCompanyData 
} from '@/lib/dynamic-data'

export default function HomePage() {
  const { isSignedIn, user, isLoading: authLoading } = useUnifiedAuth()
  const router = useRouter()
  const { navigateToFlow, navigateToDesignFlow, hasCompletedOnboarding, isOnboardingLoading } = useFlowManager()
  
  // State management with hydration prevention
  const [mounted, setMounted] = useState(false)
  const [isLoaded, setIsLoaded] = useState(false)
  const [eyeContactTriggered, setEyeContactTriggered] = useState(false)
  const [selectedProject, setSelectedProject] = useState<string | null>(null)
  const [newsletterEmail, setNewsletterEmail] = useState('')
  const [isSubscribing, setIsSubscribing] = useState(false)
  const [subscribeStatus, setSubscribeStatus] = useState<'idle' | 'success' | 'error'>('idle')
  
  // Data state with proper initialization
  const [featuredProjects, setFeaturedProjects] = useState<Partial<ProjectData>[]>([])
  const [galleryItems, setGalleryItems] = useState<any[]>([])
  const [designTools, setDesignTools] = useState<any[]>([])
  const [features, setFeatures] = useState<any[]>([])
  const [companyData, setCompanyData] = useState<any>({})
  const [dataLoading, setDataLoading] = useState(false)
  
  // Accessibility hooks
  const { announce, announcement } = useScreenReader()
  const prefersReducedMotion = useReducedMotion()
  const { containerRef: navRef } = useFocusManagement(false)
  
  // Performance monitoring
  const performanceMonitor = usePerformanceMonitor('HomePage Data Load')
  
  // Set mounted state to prevent hydration mismatches
  useEffect(() => {
    setMounted(true)
    setIsLoaded(true)
    announce('DesignOS homepage loaded')
  }, [])

  // Load data only after component is mounted
  useEffect(() => {
    if (!mounted) return
    
    const loadData = async () => {
      performanceMonitor.start()
      
      // Clear any hardcoded redirects to ensure proper flow
      clearHardcodedRedirects()
      
      try {
        setDataLoading(true)
        const [projects, gallery, tools, featureData, company] = await Promise.all([
          getFeaturedProjects(),
          getGalleryItems(),
          getDesignTools(),
          getFeatures(),
          getCompanyData()
        ])
        setFeaturedProjects(projects)
        setGalleryItems(gallery)
        setDesignTools(tools)
        setFeatures(featureData)
        setCompanyData(company)
      } catch (error) {
        console.error('Failed to load data:', error)
        setFeaturedProjects([])
        setGalleryItems([])
        setDesignTools([])
        setFeatures([])
        setCompanyData({})
      } finally {
        setDataLoading(false)
        performanceMonitor.end()
      }
    }
    
    loadData()
  }, [mounted])

  // Memoize expensive calculations
  const memoizedDesignTools = useMemo(() => designTools, [])
  const memoizedFeatures = useMemo(() => features, [])
  const memoizedCompanyData = useMemo(() => companyData, [])
  
  // Memoize event handlers
  const handleProjectClick = useCallback((projectId: string) => {
    const wasSelected = selectedProject === projectId
    setSelectedProject(wasSelected ? null : projectId)
    
    const project = featuredProjects.find(p => p.id === projectId)
    if (project && project.id) {
      if (wasSelected) {
        announce(`Collapsed ${project.name} details`)
      } else {
        announce(`Expanded ${project.name} details`)
      }
    }
  }, [selectedProject, featuredProjects])
  
  const filmFrameRef = useRef<HTMLDivElement>(null)
  const heroOverlayRef = useRef<HTMLDivElement>(null)
  const dofRingRef = useRef<HTMLDivElement>(null)
  const figureEyesRef = useRef<HTMLDivElement>(null)
  const progressFillRef = useRef<HTMLDivElement>(null)
  const [windowState, setWindowState] = useState<'closed' | 'opening' | 'open' | 'closing'>('closed')

  useEffect(() => {
    // Set loaded state immediately since content is static
    setIsLoaded(true)
    announce('DesignOS homepage loaded')

    // Letterbox opening animation
    setTimeout(() => {
      const letterboxTop = document.getElementById('letterbox-top')
      const letterboxBottom = document.getElementById('letterbox-bottom')
      if (letterboxTop) letterboxTop.classList.add('open')
      if (letterboxBottom) letterboxBottom.classList.add('open')
      
      // Start background animation after letterbox opens
      setTimeout(() => {
        if (filmFrameRef.current) {
          filmFrameRef.current.classList.add('loaded')
          setWindowState('open')
        }
      }, 300)
    }, 300)
  }, [announce])

  // Separate useEffect for cursor initialization after DOM is ready
  useEffect(() => {
    if (prefersReducedMotion) return

    const cursor = document.getElementById('cursor') as HTMLElement
    const ring = document.getElementById('cursor-ring') as HTMLElement
    
    if (!cursor || !ring) return

    let mx = 0
    let my = 0
    let rx = 0
    let ry = 0
    let isMouseInWindow = false
    let animationId: number
    let hasMouseMoved = false

    // Initially hide cursor until mouse moves
    cursor.style.opacity = '0'
    ring.style.opacity = '0'

    const handleMouseMove = (e: MouseEvent) => {
      mx = e.clientX
      my = e.clientY
      
      if (!hasMouseMoved) {
        hasMouseMoved = true
        isMouseInWindow = true
        cursor.style.opacity = '1'
        ring.style.opacity = '1'
      }
      
      cursor.style.left = mx + 'px'
      cursor.style.top = my + 'px'
    }

    const handleMouseLeave = () => {
      isMouseInWindow = false
      cursor.style.opacity = '0'
      ring.style.opacity = '0'
    }

    const animateRing = () => {
      if (isMouseInWindow && hasMouseMoved) {
        rx += (mx - rx) * 0.12
        ry += (my - ry) * 0.12
        ring.style.left = rx + 'px'
        ring.style.top = ry + 'px'
      }
      animationId = requestAnimationFrame(animateRing)
    }

    // Add event listeners
    document.addEventListener('mousemove', handleMouseMove)
    document.addEventListener('mouseleave', handleMouseLeave)
    
    // Start animation loop
    animateRing()

    // Cursor hover effects
    const interactiveElements = document.querySelectorAll('a, button, .interactive')
    interactiveElements.forEach(el => {
      el.addEventListener('mouseenter', () => {
        if (isMouseInWindow && hasMouseMoved) {
          cursor.style.width = '16px'
          cursor.style.height = '16px'
          ring.style.width = '56px'
          ring.style.height = '56px'
          ring.style.opacity = '0.6'
        }
      })
      el.addEventListener('mouseleave', () => {
        if (isMouseInWindow && hasMouseMoved) {
          cursor.style.width = '10px'
          cursor.style.height = '10px'
          ring.style.width = '36px'
          ring.style.height = '36px'
          ring.style.opacity = '1'
        }
      })
    })

    return () => {
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseleave', handleMouseLeave)
      cancelAnimationFrame(animationId)
    }
  }, [prefersReducedMotion])

  useEffect(() => {
    // Navigation scroll effect
    const nav = document.querySelector('nav')
    let lastScrollY = window.scrollY
    let isScrollingDown = false
    
    const handleScroll = () => {
      const currentScrollY = window.scrollY
      
      // Determine scroll direction
      isScrollingDown = currentScrollY > lastScrollY
      lastScrollY = currentScrollY
      
      if (nav) {
        nav.classList.toggle('scrolled', window.scrollY > 60)
      }

      // Cinematic scroll effects
      const scrollY = window.scrollY
      const hero = document.querySelector('.hero') as HTMLElement
      const heroH = hero?.offsetHeight || 0

      // Progress bar
      if (progressFillRef.current) {
        const totalH = document.body.offsetHeight - window.innerHeight
        const pct = scrollY / totalH
        progressFillRef.current.style.transform = `scaleX(${pct})`
      }

      // Only animate within hero scroll zone
      const progress = Math.min(scrollY / heroH, 1)

      // Camera zoom
      if (filmFrameRef.current) {
        const scale = 1 + progress * 1.4
        filmFrameRef.current.style.transform = `scale(${scale})`
      }

      // Fade out hero title
      if (heroOverlayRef.current) {
        heroOverlayRef.current.style.opacity = Math.max(0, 1 - progress * 3).toString()
      }

      // Depth of field
      if (dofRingRef.current) {
        const dofOpacity = Math.max(0, 1 - progress * 2)
        dofRingRef.current.style.opacity = dofOpacity.toString()
      }

      // Window closing/opening effect for figure
      if (filmFrameRef.current) {
        const windowCloseThreshold = 0.3 // Start closing at 30% scroll
        const windowOpenThreshold = 0.1 // Start opening when back to 10% scroll
        
        if (progress > windowCloseThreshold && windowState === 'open') {
          // Start closing window
          setWindowState('closing')
          filmFrameRef.current?.classList.remove('loaded', 'window-opening')
          filmFrameRef.current?.classList.add('window-closing')
          
          setTimeout(() => {
            setWindowState('closed')
            filmFrameRef.current?.classList.remove('window-closing')
          }, 300)
        } else if (progress < windowOpenThreshold && windowState === 'closed' && !isScrollingDown) {
          // Start opening window (only when scrolling up)
          setWindowState('opening')
          filmFrameRef.current.classList.add('window-opening')
          
          setTimeout(() => {
            setWindowState('open')
            filmFrameRef.current?.classList.remove('window-opening')
            filmFrameRef.current?.classList.add('loaded')
          }, 300)
        }
      }

      // Eye contact moment
      if (progress > 0.72 && !eyeContactTriggered) {
        setEyeContactTriggered(true)
        if (figureEyesRef.current) {
          figureEyesRef.current.classList.add('revealed')
        }
        // Brief golden flash
        const eyeFlash = document.getElementById('eye-flash')
        if (eyeFlash) {
          eyeFlash.style.opacity = '1'
          setTimeout(() => {
            eyeFlash.style.opacity = '0'
          }, 200)
        }
      } else if (progress < 0.65 && eyeContactTriggered) {
        setEyeContactTriggered(false)
        if (figureEyesRef.current) {
          figureEyesRef.current.classList.remove('revealed')
        }
      }
    }

    window.addEventListener('scroll', handleScroll, { passive: true })

    // Reveal animations
    const reveals = document.querySelectorAll('.reveal')
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible')
          const parent = entry.target.closest('.cinematic-transition')
          if (parent) parent.classList.add('revealed')
        }
      })
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' })

    reveals.forEach(el => observer.observe(el))

    // Watch transition section
    const ctBlock = document.getElementById('ct-block')
    if (ctBlock) {
      const ctObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.closest('.cinematic-transition')?.classList.add('revealed')
          }
        })
      }, { threshold: 0.3 })
      ctObserver.observe(ctBlock)
    }

    return () => {
      window.removeEventListener('scroll', handleScroll)
    }
  }, [eyeContactTriggered])

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newsletterEmail) return
    
    setIsSubscribing(true)
    setSubscribeStatus('idle')
    announce('Subscribing to newsletter...')
    
    // Simulate API call
    try {
      await new Promise(resolve => setTimeout(resolve, 800))
      setSubscribeStatus('success')
      announce('Successfully subscribed to newsletter!')
      setNewsletterEmail('')
      setTimeout(() => setSubscribeStatus('idle'), 1500)
    } catch (error) {
      setSubscribeStatus('error')
      announce('Failed to subscribe. Please try again.')
      setTimeout(() => setSubscribeStatus('idle'), 1500)
    } finally {
      setIsSubscribing(false)
    }
  }

  const handleSmoothScroll = (e: React.MouseEvent<HTMLAnchorElement>, targetId: string) => {
    e.preventDefault()
    const element = document.querySelector(targetId)
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  
  // Get appropriate button text based on user state
  const getButtonText = () => {
    return "Start Creating"
  }

  // Get appropriate button destination
  const getButtonDestination = () => {
    if (!hasCompletedOnboarding()) {
      return isSignedIn ? "/onboarding" : "/sign-up"
    }
    
    return "/ai-generator"
  }

  // Don't render until mounted to prevent hydration mismatch
  if (!mounted) {
    return (
      <div className="pt-20 min-h-screen bg-[var(--dark)] text-[var(--text)]">
        <div className="flex items-center justify-center h-screen">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[var(--gold)]"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="pt-20 min-h-screen bg-[var(--dark)] text-[var(--text)]" data-page="homepage">
      {/* Skip Navigation Link for keyboard users */}
      <SkipLink />

      
      {/* Screen reader announcements */}
      <div aria-live="polite" aria-atomic="true" className="sr-only">
        {announcement}
      </div>

      {/* Grain overlay */}
      <div className="grain" />

      {/* Custom cursor - disabled for accessibility */}
      {!prefersReducedMotion && (
        <>
          <div className="cursor" id="cursor" aria-hidden="true" />
          <div className="cursor-ring" id="cursor-ring" aria-hidden="true" />
        </>
      )}

      {/* Scroll progress */}
      <div className="fixed top-0 left-0 right-0 h-0.5 bg-border z-200">
        <div className="h-full bg-gradient-to-r from-gold to-gold-light w-full transform scale-x-0 origin-left transition-transform duration-100" id="progress-fill" ref={progressFillRef} />
      </div>

      {/* Eye contact flash */}
      <div className="fixed inset-0 bg-gold/10 pointer-events-none z-50 opacity-0 transition-opacity duration-400" id="eye-flash" />

      {/* Navigation */}
      <nav ref={navRef} className="navigation">
        <Link href="/" className="nav-logo" aria-label="DesignOS homepage">
          DesignOS
        </Link>
        <ul className="nav-links" role="menubar">
          <li><a href="#projects" onClick={(e) => handleSmoothScroll(e, '#projects')} className="interactive" role="menuitem">Projects</a></li>
          <li><a href="#features" onClick={(e) => handleSmoothScroll(e, '#features')} className="interactive" role="menuitem">Features</a></li>
          <li><a href="#tools" onClick={(e) => handleSmoothScroll(e, '#tools')} className="interactive" role="menuitem">Tools</a></li>
          <li><a href="#gallery" onClick={(e) => handleSmoothScroll(e, '#gallery')} className="interactive" role="menuitem">Gallery</a></li>
          <li><Link href="/build-spec" className="interactive" role="menuitem">Build Spec</Link></li>
          <li><Link href="/ai-generator" className="interactive" role="menuitem">AI Generator</Link></li>
          <li><Link href="/dashboard" className="interactive" role="menuitem">Dashboard</Link></li>
          <li><Link href="/projects" className="interactive" role="menuitem">My Projects</Link></li>
          <li><Link href="/billing" className="interactive" role="menuitem">Billing</Link></li>
          <li><Link href="/settings" className="interactive" role="menuitem">Settings</Link></li>
          <li><a href="#about" onClick={(e) => handleSmoothScroll(e, '#about')} className="interactive" role="menuitem">About</a></li>
        </ul>
        <button 
          onClick={navigateToDesignFlow}
          className="nav-cta" 
          aria-label={
            isSignedIn ? 
              `Go to ${getButtonText().toLowerCase()}` : 
              "Loading navigation options"
          }
          disabled={!isLoaded}
        >
          {isOnboardingLoading() ? (
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            getButtonText()
          )}
        </button>
      </nav>

      {/* Profile Completion Banner - REMOVED */}
      {/* <ProfileCompletionBanner /> */}

      {/* Cinematic Hero */}
      <section className="hero" role="banner">
        <div className="letterbox-top" id="letterbox-top" aria-hidden="true" />
        <div className="letterbox-bottom" id="letterbox-bottom" aria-hidden="true" />

        <div className="film-frame" ref={filmFrameRef} aria-hidden="true">
          <div className="scene">
            <div className="scene-wall" />
            <div className="scene-light" />
            <div className="figure-spotlight" />
            <div className="figure-wrap">
              <div className="figure">
                <div className="figure-hair" />
                <div className="figure-face" />
                <div className="figure-eyes" ref={figureEyesRef}>
                  <div className="eye" />
                  <div className="eye" />
                </div>
                <div className="figure-shoulder" />
                <div className="figure-body" />
                <div className="figure-shadow" />
              </div>
            </div>
          </div>
        </div>

        <div className="vignette" aria-hidden="true" />
        <div className="dof-ring" ref={dofRingRef} aria-hidden="true" />

        <div className="hero-title-overlay" ref={heroOverlayRef}>
          <h1 className="hero-name">DesignOS</h1>
          <p className="hero-sub">AI-Powered Design Studio</p>
        </div>

        <div className="scroll-hint" aria-hidden="true">
          <div className="scroll-line" />
          <span>Scroll</span>
        </div>
      </section>

      {/* Cinematic Transition */}
      <section className="cinematic-transition">
        <div className="ct-text reveal" id="ct-block">
          <div className="ct-eyebrow">New Era</div>
          <span className="gold-line" />
          <div className="ct-headline">"Design Without Limits."</div>
          <div className="ct-sub">Create stunning designs with AI. Generate, edit, and export production-ready websites and applications in minutes, not hours.</div>
        </div>
      </section>

      {/* Latest Project Showcase */}
      <section className="latest-release">
        <div className="release-visual reveal">
          <div className="album-cover">
            <div className="album-cover-text">
              <div className="alb-title">Design<br/>Studio</div>
              <div className="alb-name">DesignOS</div>
            </div>
          </div>
          <div className="vinyl-shadow" />
        </div>
        
        <div className="release-info reveal reveal-delay-2">
          <div className="release-eyebrow">Latest Platform</div>
          <div className="release-title">Design<br/>Studio</div>
          <div className="release-desc">
            A revolutionary design platform that combines AI-powered generation with professional-grade tools. Create, customize, and export your projects with unprecedented speed and quality.
          </div>
          <div className="release-actions">
            <button onClick={navigateToDesignFlow} className="btn-primary-gold interactive" disabled={isOnboardingLoading()}>
              {isOnboardingLoading() ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                getButtonText()
              )}
            </button>
            <Link href="#features" className="btn-ghost-gold interactive">Learn More</Link>
          </div>
        </div>
      </section>

      {/* Featured Projects Section */}
      <section id="projects" className="tour-section">
        <div className="section-header reveal">
          <div>
            <div className="section-eyebrow">Featured Projects</div>
            <div className="section-title">Recent Work</div>
          </div>
          <Link href="#all-projects" className="see-all interactive">All Projects</Link>
        </div>
        <div className="tour-grid">
          {dataLoading ? (
            // Loading skeleton for featured projects
            Array.from({ length: 3 }).map((_, i) => (
              <div key={`skeleton-project-${i}`} className="tour-date reveal reveal-delay-${i}">
                <div>
                  <div className="td-date h-4 bg-[var(--mid)] rounded animate-pulse w-16" />
                  <div className="td-day h-4 bg-[var(--mid)] rounded animate-pulse w-20 mt-1" />
                </div>
                <div>
                  <div className="td-venue h-4 bg-[var(--mid)] rounded animate-pulse w-32" />
                  <div className="td-city h-3 bg-[var(--mid)] rounded animate-pulse w-24 mt-1" />
                </div>
                <div className="td-sold">
                  <div className="h-6 w-16 bg-[var(--mid)] rounded animate-pulse" />
                </div>
                <button className="btn-tickets" disabled>
                  Loading...
                </button>
              </div>
            ))
          ) : featuredProjects.length > 0 ? (
            featuredProjects.slice(0, 3).map((project: any, i: number) => (
              <div 
                key={project.id} 
                className={`tour-date reveal reveal-delay-${i} interactive ${selectedProject === project.id ? 'expanded' : ''}`}
                onClick={() => project.id && handleProjectClick(project.id)}
              >
                <div>
                  <div className="td-date">{project.lastModified ? new Date(project.lastModified).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : ''}</div>
                  <div className="td-day">{project.lastModified ? new Date(project.lastModified).toLocaleDateString('en-US', { weekday: 'long' }) : ''}</div>
                </div>
                <div>
                  <div className="td-venue">{project.name}</div>
                  <div className="td-city">{project.framework} • {project.status}</div>
                  {selectedProject === project.id && (
                    <div className="mt-2 text-text-muted text-sm">
                      {project.description}
                    </div>
                  )}
                  {selectedProject === project.id && (
                    <div className="mt-2 flex flex-wrap gap-1">
                      <span className="text-xs bg-gold/20 text-gold px-2 py-1 rounded">
                        {project.framework}
                      </span>
                    </div>
                  )}
                </div>
                <div className="td-sold">
                  {project.status === 'published' && <span className="sold-out-badge">Published</span>}
                </div>
                <button className="btn-tickets">
                  {project.status === 'published' ? 'View Project' : 'In Development'}
                </button>
              </div>
            ))
          ) : (
            // Empty state
            <div className="col-span-full text-center py-12">
              <p className="text-[var(--text-muted)]">No featured projects yet. Create your first project to see it here!</p>
            </div>
          )}
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="features-section">
        <div className="features-header reveal">
          <div className="section-eyebrow">Platform Features</div>
          <div className="section-title">Everything You Need</div>
          <div className="features-subtitle reveal reveal-delay-1">
            Powerful features designed to accelerate your design workflow and unleash your creativity
          </div>
        </div>

        <div className="features-grid">
          {dataLoading ? (
            // Loading skeleton for features
            Array.from({ length: 6 }).map((_, i) => (
              <div key={`skeleton-feature-${i}`} className={`feature-card skeleton reveal reveal-delay-${i}`}>
                <div className="feature-icon-wrapper">
                  <div className="feature-icon skeleton-shimmer"></div>
                </div>
                <div className="feature-content">
                  <div className="feature-title skeleton-shimmer"></div>
                  <div className="feature-description skeleton-shimmer"></div>
                  <div className="feature-list skeleton-shimmer"></div>
                </div>
              </div>
            ))
          ) : features.map((feature, i) => (
            <div 
              key={feature.id} 
              className={`feature-card reveal reveal-delay-${i} ${feature.highlight ? 'highlight' : ''} interactive`}
            >
              <div className="feature-icon-wrapper">
                <div className="feature-icon">
                  {feature.icon}
                </div>
                {feature.highlight && <div className="feature-icon-glow" />}
              </div>
              
              <div className="feature-content">
                <h3 className="feature-title">{feature.title}</h3>
                <p className="feature-description">{feature.description}</p>
                
                <div className="feature-list">
                  {feature.features.map((item: string, idx: number) => (
                    <div key={idx} className="feature-item">
                      <div className="feature-bullet" />
                      <span className="feature-text">{item}</span>
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="feature-card-border" />
            </div>
          ))}
        </div>

        <div className="features-cta reveal reveal-delay-8">
          <div className="cta-content">
            <h3 className="cta-title">Ready to transform your design process?</h3>
            <p className="cta-description">
              Join thousands of designers who are already using DesignOS to create amazing work faster than ever.
            </p>
            <div className="cta-actions">
              <button onClick={navigateToDesignFlow} className="btn-primary-gold interactive" disabled={!isLoaded}>
                {!isLoaded ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  getButtonText()
                )}
              </button>
              <Link href="/build-spec" className="btn-ghost-gold interactive">Read Build Spec</Link>
              <Link href="#tools" onClick={(e) => handleSmoothScroll(e, '#tools')} className="btn-ghost-gold interactive">Explore Tools</Link>
            </div>
          </div>
        </div>
      </section>

      {/* Design Tools Section */}
      <section id="tools" className="tools-section">
        <div className="tools-header reveal">
          <div className="section-eyebrow">Design Tools</div>
          <div className="section-title">Professional Features</div>
          <div className="tools-subtitle reveal reveal-delay-1">
            Everything you need to create stunning designs with AI-powered precision
          </div>
        </div>
        
        <div className="tools-grid">
          {designTools.map((tool, i) => (
            <div key={i} className={`tool-card reveal reveal-delay-${i + 2} interactive`}>
              <div className="tool-icon-wrapper">
                <div className="tool-icon">
                  {tool.icon}
                </div>
                <div className="tool-icon-glow" />
              </div>
              
              <div className="tool-content">
                <h3 className="tool-title">{tool.title}</h3>
                <p className="tool-description">{tool.description}</p>
                
                <div className="tool-features">
                  {tool.features.map((feature: string, idx: number) => (
                    <div key={idx} className="feature-item">
                      <div className="feature-dot" />
                      <span className="feature-text">{feature}</span>
                    </div>
                  ))}
                </div>
                
                <Link href={tool.link} className="tool-link">
                  <span className="link-text">Explore Tool</span>
                  <div className="link-arrow">→</div>
                </Link>
              </div>
              
              <div className="tool-card-border" />
            </div>
          ))}
        </div>
      </section>

      {/* Gallery Section */}
      <section id="gallery" className="gallery-section">
        <div className="gallery-header reveal">
          <div className="section-eyebrow">Design Gallery</div>
          <div className="section-title">Featured Work</div>
        </div>
        <div className="gallery-grid">
          {dataLoading ? (
            // Loading skeleton
            Array.from({ length: 6 }).map((_, i) => (
              <div key={`skeleton-${i}`} className="gallery-item reveal reveal-delay-${i}">
                <div className="bg-[var(--mid)] h-64 rounded-lg animate-pulse" />
                <div className="mt-2 h-4 bg-[var(--mid)] rounded animate-pulse" />
              </div>
            ))
          ) : galleryItems.length > 0 ? (
            galleryItems.map((item: any, i: number) => (
              <div key={item.id} className={`gallery-item reveal reveal-delay-${i} interactive`}>
                <div className={`gallery-img ${item.gradient}`} />
                <div className="gallery-overlay">
                  <div className="gallery-label">{item.title}</div>
                  <div className="text-text-muted text-sm mt-1">{item.category}</div>
                  <div className="text-text text-xs mt-2 opacity-80">{item.description}</div>
                </div>
              </div>
            ))
          ) : (
            // Empty state
            <div className="col-span-full text-center py-12">
              <p className="text-[var(--text-muted)]">No projects to display yet. Create your first project to see it here!</p>
            </div>
          )}
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="about-section">
        <div className="about-header reveal">
          <div className="section-eyebrow">About DesignOS</div>
          <div className="section-title">Design Without Limits</div>
          <div className="about-subtitle reveal reveal-delay-1">
            We're building the future of design with AI-powered tools that empower creators to bring their visions to life.
          </div>
        </div>

        {/* Company Story */}
        <div className="about-story reveal reveal-delay-2">
          <div className="story-content">
            <h3 className="story-title">Our Story</h3>
            <p className="story-text">
              Founded in 2024, DesignOS emerged from a simple vision: to democratize design through artificial intelligence. 
              We believe that great design shouldn't be limited by technical skills or budget constraints. Our platform combines 
              cutting-edge AI technology with intuitive tools to help anyone create professional-grade designs.
            </p>
            <p className="story-text">
              What started as a small team of designers and engineers has grown into a global platform serving thousands of 
              creators, from freelancers to enterprise teams. Our commitment to innovation and user experience drives everything we do.
            </p>
          </div>
          <div className="story-visual">
            <div className="story-stats">
              <div className="stat-item">
                <div className="stat-number">50K+</div>
                <div className="stat-label">Active Users</div>
              </div>
              <div className="stat-item">
                <div className="stat-number">1M+</div>
                <div className="stat-label">Designs Created</div>
              </div>
              <div className="stat-item">
                <div className="stat-number">150+</div>
                <div className="stat-label">Countries</div>
              </div>
            </div>
          </div>
        </div>

        {/* Core Values */}
        <div className="about-values">
          <h3 className="values-title reveal reveal-delay-3">Our Values</h3>
          <div className="values-grid">
            <div className="value-card reveal reveal-delay-4">
              <div className="value-icon">🚀</div>
              <h4 className="value-title">Innovation First</h4>
              <p className="value-desc">
                We push the boundaries of what's possible with AI and design technology, 
                constantly exploring new frontiers in creative tools.
              </p>
            </div>
            <div className="value-card reveal reveal-delay-5">
              <div className="value-icon">🎨</div>
              <h4 className="value-title">Design Excellence</h4>
              <p className="value-desc">
                Every feature we build is crafted with meticulous attention to detail and 
                a deep understanding of design principles.
              </p>
            </div>
            <div className="value-card reveal reveal-delay-6">
              <div className="value-icon">🤝</div>
              <h4 className="value-title">User-Centric</h4>
              <p className="value-desc">
                Our users are at the heart of everything we do. We listen, learn, and 
                iterate based on real feedback and needs.
              </p>
            </div>
            <div className="value-card reveal reveal-delay-7">
              <div className="value-icon">⚡</div>
              <h4 className="value-title">Speed & Efficiency</h4>
              <p className="value-desc">
                We believe great design should be fast. Our tools are optimized to 
                deliver professional results in minutes, not hours.
              </p>
            </div>
          </div>
        </div>

        {/* Team Section */}
        <div className="about-team">
          <h3 className="team-title reveal reveal-delay-8">Meet Our Team</h3>
          <div className="team-grid">
            <div className="team-member reveal reveal-delay-9">
              <div className="member-avatar">
                <div className="avatar-gradient avatar-1" />
              </div>
              <h4 className="member-name">Alex Chen</h4>
              <p className="member-role">CEO & Founder</p>
              <p className="member-bio">
                Visionary leader with 15+ years in design and AI. Previously led design teams at major tech companies.
              </p>
              <div className="member-social">
                <a href="#linkedin" className="social-link interactive">LinkedIn</a>
                <a href="#twitter" className="social-link interactive">Twitter</a>
              </div>
            </div>
            <div className="team-member reveal reveal-delay-10">
              <div className="member-avatar">
                <div className="avatar-gradient avatar-2" />
              </div>
              <h4 className="member-name">Sarah Martinez</h4>
              <p className="member-role">Head of Design</p>
              <p className="member-bio">
                Award-winning designer passionate about creating intuitive interfaces and beautiful user experiences.
              </p>
              <div className="member-social">
                <a href="#linkedin" className="social-link interactive">LinkedIn</a>
                <a href="#dribbble" className="social-link interactive">Dribbble</a>
              </div>
            </div>
            <div className="team-member reveal reveal-delay-11">
              <div className="member-avatar">
                <div className="avatar-gradient avatar-3" />
              </div>
              <h4 className="member-name">David Kim</h4>
              <p className="member-role">CTO</p>
              <p className="member-bio">
                AI research specialist and full-stack architect. Expert in machine learning and scalable systems.
              </p>
              <div className="member-social">
                <a href="#github" className="social-link interactive">GitHub</a>
                <a href="#twitter" className="social-link interactive">Twitter</a>
              </div>
            </div>
          </div>
        </div>

        {/* Mission Statement */}
        <div className="about-mission reveal reveal-delay-12">
          <div className="mission-content">
            <h3 className="mission-title">Our Mission</h3>
            <p className="mission-text">
              "To empower every person and organization on the planet to create professional designs 
              through the power of artificial intelligence, making design accessible, efficient, and delightful."
            </p>
            <div className="mission-actions">
              <button onClick={navigateToDesignFlow} className="btn-primary-gold interactive" disabled={!isLoaded}>
                {!isLoaded ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  getButtonText()
                )}
              </button>
              <Link href="#careers" className="btn-ghost-gold interactive">Join Our Team</Link>
            </div>
          </div>
        </div>
      </section>

      {/* Newsletter Section */}
      <section className="newsletter">
        <div className="newsletter-eyebrow reveal">Stay Connected</div>
        <div className="newsletter-title reveal reveal-delay-1">Get design inspiration.</div>
        <div className="newsletter-sub reveal reveal-delay-2">
          New design trends, exclusive templates, AI-powered features — straight to your inbox. No spam, just design goodness.
        </div>
        <form className="newsletter-form reveal reveal-delay-3" onSubmit={handleNewsletterSubmit}>
          <label htmlFor="newsletter-email" className="sr-only">
            Email address for newsletter
          </label>
          <input 
            id="newsletter-email"
            type="email" 
            className="newsletter-input" 
            placeholder="Your email address" 
            value={newsletterEmail}
            onChange={(e) => setNewsletterEmail(e.target.value)}
            required
            disabled={isSubscribing}
            aria-describedby={subscribeStatus !== 'idle' ? 'newsletter-status' : undefined}
          />
          <button 
            type="submit" 
            className="newsletter-btn" 
            disabled={isSubscribing}
            aria-describedby={subscribeStatus !== 'idle' ? 'newsletter-status' : undefined}
          >
            {isSubscribing ? 'Subscribing...' : 'Subscribe'}
          </button>
        </form>
        <div id="newsletter-status" aria-live="polite" className="sr-only">
          {subscribeStatus === 'success' && 'Successfully subscribed to newsletter!'}
          {subscribeStatus === 'error' && 'Failed to subscribe. Please try again.'}
        </div>
        {subscribeStatus === 'success' && (
          <div className="mt-4 text-gold text-sm reveal" role="status">
            ✓ Successfully subscribed! Check your email for confirmation.
          </div>
        )}
        {subscribeStatus === 'error' && (
          <div className="mt-4 text-red-400 text-sm reveal" role="alert">
            ✗ Something went wrong. Please try again.
          </div>
        )}
      </section>

      {/* Footer */}
      <footer>
        <div className="footer-top">
          <div>
            <div className="footer-brand">DesignOS</div>
            <div className="footer-brand-sub">
              © 2024 DesignOS. All rights reserved.<br />
              Powered by AI technology.
            </div>
          </div>
          <div>
            <div className="footer-col-title">Products</div>
            <ul className="footer-links">
              <li><Link href="/ai-generator" className="interactive">AI Generator</Link></li>
              <li><Link href="#projects" className="interactive">Design Templates</Link></li>
              <li><Link href="#tools" className="interactive">Design Tools</Link></li>
              <li><Link href="#gallery" className="interactive">Gallery</Link></li>
            </ul>
          </div>
          <div>
            <div className="footer-col-title">Resources</div>
            <ul className="footer-links">
              <li><Link href="#docs" className="interactive">Documentation</Link></li>
              <li><Link href="#tutorials" className="interactive">Tutorials</Link></li>
              <li><Link href="#blog" className="interactive">Design Blog</Link></li>
              <li><Link href="#support" className="interactive">Support</Link></li>
            </ul>
          </div>
          <div>
            <div className="footer-col-title">Connect</div>
            <ul className="footer-links">
              <li><Link href="#twitter" className="interactive">Twitter / X</Link></li>
              <li><Link href="#github" className="interactive">GitHub</Link></li>
              <li><Link href="#discord" className="interactive">Discord</Link></li>
              <li><Link href="#linkedin" className="interactive">LinkedIn</Link></li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <div className="footer-copy">Built with passion for designers worldwide.</div>
          <div className="footer-legal">
            <Link href="/privacy-policy" className="interactive">Privacy Policy</Link>
            <Link href="/terms-of-service" className="interactive">Terms of Service</Link>
            <Link href="#cookies" className="interactive">Cookie Settings</Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
