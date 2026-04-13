"use client"

import Link from 'next/link'
import { usePathname } from 'next/navigation'
// Using custom useAuth hook
import { useUnifiedAuth } from '@/hooks/use-unified-auth'
import { Button } from '@/components/ui/button'
import { UserProfileDropdown } from '@/components/user-profile-dropdown'
import { useFlowManager } from '@/lib/flow-system'
import { Plus, Sparkles } from 'lucide-react'

export function Navigation() {
  const pathname = usePathname()
  const { user, isSignedIn } = useUnifiedAuth()
  const { hasCompletedOnboarding, navigateToDesignFlow, isOnboardingLoading } = useFlowManager()

  const getButtonText = () => {
    if (!hasCompletedOnboarding()) {
      return "Start Creating"
    }
    
    return "Go to Dashboard"
  }

  return (
    <nav className="navigation">
      <Link href="/" className="nav-logo" aria-label="DesignOS homepage">
        DesignOS
      </Link>
      <ul className="nav-links" role="menubar">
        <li>
          <Link 
            href="/" 
            className={`interactive ${pathname === '/' ? 'active' : ''}`} 
            role="menuitem"
          >
            Home
          </Link>
        </li>
        <li>
          <Link 
            href="/ai-generator" 
            className={`interactive ${pathname === '/ai-generator' ? 'active' : ''}`} 
            role="menuitem"
          >
            AI Generator
          </Link>
        </li>
        <li>
          <Link 
            href="/ai-brief" 
            className={`interactive ${pathname === '/ai-brief' ? 'active' : ''}`} 
            role="menuitem"
          >
            AI Brief
          </Link>
        </li>
        <li>
          <Link 
            href="/mood-board" 
            className={`interactive ${pathname === '/mood-board' ? 'active' : ''}`} 
            role="menuitem"
          >
            Mood Board
          </Link>
        </li>
        <li>
          <Link 
            href="/social-media" 
            className={`interactive ${pathname === '/social-media' ? 'active' : ''}`} 
            role="menuitem"
          >
            Social Media
          </Link>
        </li>
        <li>
          <Link 
            href="/email-designer" 
            className={`interactive ${pathname === '/email-designer' ? 'active' : ''}`} 
            role="menuitem"
          >
            Email Designer
          </Link>
        </li>
        <li>
          <Link 
            href="/dashboard" 
            className={`interactive ${pathname === '/dashboard' ? 'active' : ''}`} 
            role="menuitem"
          >
            Dashboard
          </Link>
        </li>
        <li>
          <Link 
            href="/projects" 
            className={`interactive ${pathname === '/projects' ? 'active' : ''}`} 
            role="menuitem"
          >
            Projects
          </Link>
        </li>
        <li>
          <Link 
            href="/billing" 
            className={`interactive ${pathname === '/billing' ? 'active' : ''}`} 
            role="menuitem"
          >
            Billing
          </Link>
        </li>
        <li>
          <Link 
            href="/settings" 
            className={`interactive ${pathname === '/settings' ? 'active' : ''}`} 
            role="menuitem"
          >
            Settings
          </Link>
        </li>
        <li>
          <Link 
            href="/documentation" 
            className={`interactive ${pathname === '/documentation' ? 'active' : ''}`} 
            role="menuitem"
          >
            Documentation
          </Link>
        </li>
        <li>
          <Link 
            href="/tutorials" 
            className={`interactive ${pathname === '/tutorials' ? 'active' : ''}`} 
            role="menuitem"
          >
            Tutorials
          </Link>
        </li>
        <li>
          <Link 
            href="/blog" 
            className={`interactive ${pathname === '/blog' ? 'active' : ''}`} 
            role="menuitem"
          >
            Design Blog
          </Link>
        </li>
        <li>
          <Link 
            href="/support" 
            className={`interactive ${pathname === '/support' ? 'active' : ''}`} 
            role="menuitem"
          >
            Support
          </Link>
        </li>
      </ul>
      <div className="nav-actions">
        {isSignedIn ? (
          <>
            {hasCompletedOnboarding() ? (
              <Link href="/ai-generator">
                <Button className="nav-cta">
                  <Plus className="w-4 h-4 mr-2" />
                  New Project
                </Button>
              </Link>
            ) : (
              <Link href="/onboarding">
                <Button className="nav-cta">
                  <Plus className="w-4 h-4 mr-2" />
                  Complete Setup
                </Button>
              </Link>
            )}
            {hasCompletedOnboarding() ? (
              <UserProfileDropdown />
            ) : (
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-[var(--mid)] rounded-full flex items-center justify-center">
                  {user?.name?.charAt(0) || user?.email?.charAt(0) || 'U'}
                </div>
                <span className="text-sm font-medium text-[var(--text-muted)]">
                  {user?.name || user?.email?.split('@')[0]}
                </span>
              </div>
            )}
          </>
        ) : (
          <div className="flex items-center space-x-4">
            <Link href="/sign-in">
              <Button variant="ghost" size="sm" className="text-[var(--text-muted)] hover:text-[var(--gold)]">
                Sign In
              </Button>
            </Link>
            <Link href="/sign-up">
              <Button size="sm" className="bg-[var(--gold)] hover:bg-[var(--gold-light)] text-[var(--dark)]">
                Get Started
              </Button>
            </Link>
          </div>
        )}
      </div>
    </nav>
  )
}
