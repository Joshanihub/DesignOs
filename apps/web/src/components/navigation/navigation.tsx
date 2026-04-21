"use client"

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useState, useEffect } from 'react'
import { useUnifiedAuth } from '@/hooks/use-unified-auth'
import { Button } from '@/components/ui/button'
import { UserProfileDropdown } from '@/components/user-profile-dropdown'
import { useFlowManager } from '@/lib/flow-system'
import { BookOpen, Code, HelpCircle, Plus, Layout, Sparkles, Folder, CreditCard, Settings } from 'lucide-react'

interface NavigationProps {
  isScrolled?: boolean
}

export function Navigation({ isScrolled }: NavigationProps) {
  const pathname = usePathname()
  const router = useRouter()
  const { user, isSignedIn } = useUnifiedAuth()
  const { hasCompletedOnboarding, navigateToDesignFlow, isOnboardingLoading } = useFlowManager()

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

  return (
    <nav className={`navigation ${isScrolled ? 'scrolled' : ''}`}>
      <Link href="/" className="nav-logo" aria-label="DesignOS homepage">
        DesignOS
      </Link>
      
      <ul className="nav-links" role="menubar">
        {!isSignedIn ? (
          <>
            <li><Link href="/" className={`interactive ${pathname === '/' ? 'active' : ''}`}>Home</Link></li>
            <li><Link href="#features" className="interactive">Features</Link></li>
            <li><Link href="#tools" className="interactive">Tools</Link></li>
            <li><Link href="#gallery" className="interactive">Gallery</Link></li>
          </>
        ) : (
          <>
            <li><Link href="/" className={`interactive ${pathname === '/' ? 'active' : ''}`}>Home</Link></li>
            <li><Link href="/dashboard" className={`interactive ${pathname === '/dashboard' ? 'active' : ''}`}>Dashboard</Link></li>
            <li><Link href="/projects" className={`interactive ${pathname === '/projects' ? 'active' : ''}`}>Projects</Link></li>
            <li><Link href="/billing" className={`interactive ${pathname === '/billing' ? 'active' : ''}`}>Billing</Link></li>
            <li><Link href="/settings" className={`interactive ${pathname === '/settings' ? 'active' : ''}`}>Settings</Link></li>
          </>
        )}
      </ul>
      
      <div className="nav-actions">
        {isSignedIn && <UserProfileDropdown />}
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
      </div>
    </nav>
  )
}

