"use client"

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useUnifiedAuth } from '@/hooks/use-unified-auth'
import { Button } from '@/components/ui/button'
import { UserProfileDropdown } from '@/components/user-profile-dropdown'
import { useFlowManager } from '@/lib/flow-system'
import { Plus } from 'lucide-react'

export function AuthenticatedNavigation() {
  const pathname = usePathname()
  const { user, isSignedIn } = useUnifiedAuth()
  const { hasCompletedOnboarding, navigateToDesignFlow, isOnboardingLoading } = useFlowManager()

  const getButtonText = () => {
    if (!hasCompletedOnboarding()) {
      return "Start Creating"
    }
    
    return "Go to Dashboard"
  }

  if (!isSignedIn) return null

  return (
    <nav className="navigation">
      <Link href="/" className="nav-logo" aria-label="DesignOS homepage">
        DesignOS
      </Link>
      <ul className="nav-links" role="menubar">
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
        <UserProfileDropdown />
      </div>
    </nav>
  )
}
