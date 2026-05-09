"use client"

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useState, useEffect, useRef } from 'react'
import { useUnifiedAuth } from '@/hooks/use-unified-auth'
import { Button } from '@/components/ui/button'
import { UserProfileDropdown } from '@/components/user-profile-dropdown'
import { NotificationCenter } from '@/components/navigation/notification-center'
import { useFlowManager } from '@/lib/flow-system'
import { 
  BookOpen, Code, HelpCircle, Plus, Layout, Sparkles, Folder, 
  CreditCard, Settings, ChevronDown, Box, Maximize2, Smartphone, 
  Mail, Workflow, Video, Camera 
} from 'lucide-react'
import * as ReactDOM from 'react-dom'
import { useCanvasStore } from '@/store/canvas-store'
import { ReactGenerator } from '@/lib/react-generator'
import { downloadFile } from '@/lib/export-engine'

interface NavigationProps {
  isScrolled?: boolean
  variant?: 'default' | 'studio'
}

export function Navigation({ isScrolled, variant = 'default' }: NavigationProps) {
  const pathname = usePathname()
  const router = useRouter()
  const { user, isSignedIn } = useUnifiedAuth()
   const { hasCompletedOnboarding, navigateToDesignFlow, isOnboardingLoading } = useFlowManager()
  const [isStudiosOpen, setIsStudiosOpen] = useState(false)
  const [isEditingProject, setIsEditingProject] = useState(false)
  const { projectName, setProjectName, pages, currentPageId } = useCanvasStore()
  const studiosRef = useRef<HTMLLIElement>(null)
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node
      if (
        studiosRef.current && 
        !studiosRef.current.contains(target) &&
        (!dropdownRef.current || !dropdownRef.current.contains(target))
      ) {
        setIsStudiosOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])
  
  // Automatically close studios dropdown on navigation
  useEffect(() => {
    setIsStudiosOpen(false)
  }, [pathname])

  const getButtonText = () => {
    if (!hasCompletedOnboarding()) {
      return "Complete Setup"
    }
    
    if (pathname === '/dashboard' || pathname === '/projects') {
      return "Create New Project"
    } else if (pathname === '/ai-generator') {
      return "View Projects"
    } else if (pathname === '/billing' || pathname === '/settings') {
      return "View Dashboard"
    } else {
      return "Start Creating"
    }
  }

  const studios = [
    { name: 'Video Studio', href: '/video-editor', icon: <Video className="w-4 h-4" />, desc: 'Pro-grade NLE & Effects' },
    { name: 'Photo Studio', href: '/photo-studio', icon: <Camera className="w-4 h-4" />, desc: 'Advanced Image Editing' },
    { name: '3D Workspace', href: '/3d-workspace', icon: <Box className="w-4 h-4" />, desc: 'Spatial Design & Physics' },
    { name: 'Animation Studio', href: '/animation-studio', icon: <Maximize2 className="w-4 h-4" />, desc: 'Keyframe Motion & GSAP' },
    { name: 'Social Studio', href: '/social-media', icon: <Smartphone className="w-4 h-4" />, desc: 'AI Platform Layouts' },
    { name: 'Email Designer', href: '/email-designer', icon: <Mail className="w-4 h-4" />, desc: 'Block Builder & Dispatch' },
    { name: 'Infinite Canvas', href: '/infinite-canvas', icon: <Workflow className="w-4 h-4" />, desc: 'Free-form Ideation' },
  ]

  return (
    <nav className={`navigation ${isScrolled ? 'scrolled' : ''} ${variant === 'studio' ? 'studio' : ''}`}>
      <Link href="/" className="nav-logo" aria-label="DesignOS homepage">
        DesignOS
      </Link>
      
      {variant !== 'studio' && (
        <ul className="nav-links" role="menubar">
          <li><Link href="/" className={`interactive ${pathname === '/' ? 'active' : ''}`}>Home</Link></li>
          
          {isSignedIn && (
            <li className="relative" ref={studiosRef}>
              <button 
                onClick={() => setIsStudiosOpen(!isStudiosOpen)}
                className={`interactive flex items-center gap-1.5 ${isStudiosOpen ? 'text-[var(--gold)]' : ''}`}
              >
                Studios
                <ChevronDown className={`w-3 h-3 transition-transform ${isStudiosOpen ? 'rotate-180' : ''}`} />
              </button>

              {isStudiosOpen && ReactDOM.createPortal(
                <div 
                  ref={dropdownRef}
                  className="fixed z-[10000] bg-[var(--dark2)] border border-[var(--border)] rounded-xl shadow-2xl p-2 min-w-[280px]"
                  style={{ 
                    top: isScrolled ? '60px' : '80px', 
                    left: studiosRef.current?.getBoundingClientRect().left ?? '50%',
                    transform: 'translateX(-20%)'
                  }}
                >
                  <div className="grid gap-1">
                    {studios.map((studio) => (
                      <Link
                        key={studio.href}
                        href={studio.href}
                        onClick={() => setIsStudiosOpen(false)}
                        className="flex items-start gap-3 p-3 rounded-lg hover:bg-[var(--mid)]/50 transition-colors group cursor-pointer"
                      >
                        <div className="p-2 bg-[var(--dark1)] rounded-md text-[var(--text-muted)] group-hover:text-[var(--gold)] transition-colors">
                          {studio.icon}
                        </div>
                        <div>
                          <div className="text-sm font-bold text-[var(--text)] group-hover:text-[var(--gold)] transition-colors">{studio.name}</div>
                          <div className="text-[10px] text-[var(--text-muted)] uppercase tracking-wider">{studio.desc}</div>
                        </div>
                      </Link>
                    ))}
                    <div className="h-px bg-[var(--border)] my-1" />
                    <Link
                      href="/ai-generator"
                      onClick={() => setIsStudiosOpen(false)}
                      className="flex items-center justify-center gap-2 p-3 text-xs font-black uppercase tracking-widest text-[var(--gold)] hover:bg-[var(--gold)]/10 rounded-lg transition-all"
                    >
                      <Sparkles className="w-3 h-3" />
                      Global AI Engine
                    </Link>
                  </div>
                </div>,
                document.body
              )}
            </li>
          )}

          {isSignedIn ? (
            <>
              <li><Link href="/dashboard" className={`interactive ${pathname === '/dashboard' ? 'active' : ''}`}>Dashboard</Link></li>
              <li><Link href="/projects" className={`interactive ${pathname === '/projects' ? 'active' : ''}`}>Projects</Link></li>
              <li><Link href="/billing" className={`interactive ${pathname === '/billing' ? 'active' : ''}`}>Billing</Link></li>
              <li><Link href="/settings" className={`interactive ${pathname === '/settings' ? 'active' : ''}`}>Settings</Link></li>
            </>
          ) : (
            <>
              <li><Link href="#features" className="interactive">Features</Link></li>
              <li><Link href="#tools" className="interactive">Tools</Link></li>
              <li><Link href="#gallery" className="interactive">Gallery</Link></li>
            </>
          )}
        </ul>
      )}

      {variant === 'studio' && (
        <div className="flex-1 px-8 flex items-center">
          <div className="h-4 w-px bg-[var(--border)] mx-4" />
          <div className="text-xs font-medium text-[var(--text-muted)] flex items-center gap-2">
            <Folder className="w-3 h-3" />
            {isEditingProject ? (
              <input 
                autoFocus
                className="bg-[var(--dark)] border border-[var(--gold)] rounded px-2 py-0.5 outline-none text-white text-[11px] font-bold"
                defaultValue={projectName}
                onBlur={(e) => {
                  setProjectName(e.target.value);
                  setIsEditingProject(false);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    setProjectName((e.target as HTMLInputElement).value);
                    setIsEditingProject(false);
                  }
                }}
              />
            ) : (
              <span 
                className="hover:text-[var(--text)] cursor-pointer font-bold text-white transition-colors"
                onClick={() => setIsEditingProject(true)}
              >
                {projectName}
              </span>
            )}
            <ChevronDown className="w-3 h-3" />
          </div>

          <div className="h-4 w-px bg-[var(--border)] mx-4" />
          <button 
            onClick={() => {
              const nodes = pages[currentPageId].nodes;
              const rootChildren = pages[currentPageId].rootChildren;
              let fullCode = `// Generated by DesignOS\nimport React from 'react';\n\n`;
              
              rootChildren.forEach((id: string) => {
                 const node = nodes[id];
                 if (node.type === 'frame' || node.type === 'component') {
                    fullCode += ReactGenerator.generateComponent(node, nodes) + '\n\n';
                 }
              });

              downloadFile(fullCode, `${projectName}-export.tsx`, 'text/typescript');
            }}
            className="px-3 py-1 bg-[var(--gold)] text-black rounded text-[10px] font-bold uppercase tracking-tight hover:scale-105 transition-transform"
          >
            Export React
          </button>
        </div>
      )}
      
      <div className="nav-actions">
        {isSignedIn && (
          <>
            <NotificationCenter />
            <UserProfileDropdown />
          </>
        )}
        {variant !== 'studio' && (
          <button 
            onClick={() => {
              if (!hasCompletedOnboarding()) {
                router.push('/onboarding')
              } else if (pathname === '/dashboard' || pathname === '/projects') {
                navigateToDesignFlow()
              } else if (pathname === '/ai-generator') {
                router.push('/projects')
              } else {
                navigateToDesignFlow()
              }
            }}
            className="nav-cta"
            disabled={isOnboardingLoading()}
          >
            {isOnboardingLoading() ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              getButtonText()
            )}
          </button>
        )}
      </div>
    </nav>
  )
}

