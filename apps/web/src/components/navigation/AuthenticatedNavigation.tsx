"use client"

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useAuth } from '@/hooks/use-auth'
import { Button } from '@/components/ui/button'
import { UserProfileDropdown } from '@/components/user-profile-dropdown'
import { useFlowManager } from '@/lib/flow-system'
import { Plus, Sparkles } from 'lucide-react'

/**
 * Navigation for authenticated users
 * Shows relevant items based on user flow and current page
 */
export function AuthenticatedNavigation() {
  const pathname = usePathname()
  const { user, isSignedIn } = useAuth()
  const { hasCompletedOnboarding } = useFlowManager()

  if (!isSignedIn) return null

  const getRelevantNavItems = () => {
    const items = []
    
    // Always show dashboard
    items.push({
      href: '/dashboard',
      label: 'Dashboard',
      active: pathname === '/dashboard'
    })

    // Show AI Generator if onboarding completed
    if (hasCompletedOnboarding()) {
      items.push({
        href: '/ai-generator',
        label: 'AI Generator',
        active: pathname === '/ai-generator'
      })
    }

    // Show Projects if not on dashboard (to avoid duplication)
    if (pathname !== '/dashboard') {
      items.push({
        href: '/projects',
        label: 'Projects',
        active: pathname === '/projects'
      })
    }

    // Show Settings on relevant pages
    if (['/billing', '/settings'].includes(pathname)) {
      items.push({
        href: '/settings',
        label: 'Settings',
        active: pathname === '/settings'
      })
    }

    // Always show documentation and resources
    items.push({
      href: '/documentation',
      label: 'Documentation',
      active: pathname === '/documentation'
    })

    items.push({
      href: '/tutorials',
      label: 'Tutorials',
      active: pathname === '/tutorials'
    })

    items.push({
      href: '/blog',
      label: 'Design Blog',
      active: pathname === '/blog'
    })

    items.push({
      href: '/support',
      label: 'Support',
      active: pathname === '/support'
    })

    return items
  }

  const getActionButton = () => {
    if (!hasCompletedOnboarding()) {
      return (
        <Link href="/onboarding">
          <Button className="bg-[var(--gold)] hover:bg-[var(--gold-light)] text-[var(--dark)]">
            <Plus className="w-4 h-4 mr-2" />
            Complete Setup
          </Button>
        </Link>
      )
    }

    if (pathname !== '/ai-generator') {
      return (
        <Link href="/ai-generator">
          <Button className="bg-[var(--gold)] hover:bg-[var(--gold-light)] text-[var(--dark)]">
            <Plus className="w-4 h-4 mr-2" />
            New Project
          </Button>
        </Link>
      )
    }

    return null
  }

  const navItems = getRelevantNavItems()

  return (
    <nav className="fixed top-0 w-full z-50 bg-[var(--dark)]/80 backdrop-blur-md border-b border-[var(--border)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/dashboard" className="flex items-center gap-2 text-[var(--text)] hover:text-[var(--gold)] transition-colors" aria-label="Dashboard">
            <div className="w-8 h-8 bg-gradient-to-br from-[var(--gold)] to-[var(--gold-light)] rounded-lg flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-[var(--dark)]" />
            </div>
            <span className="font-bold text-xl">DesignOS</span>
          </Link>

          {/* Navigation Items */}
          <div className="hidden md:flex items-center space-x-8">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`text-sm font-medium transition-colors ${
                  item.active 
                    ? 'text-[var(--gold)]' 
                    : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </div>

          {/* Actions */}
          <div className="flex items-center space-x-4">
            {getActionButton()}
            <UserProfileDropdown />
          </div>
        </div>
      </div>
    </nav>
  )
}
