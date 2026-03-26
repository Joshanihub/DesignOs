"use client"

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useUser } from '@clerk/nextjs'
import { Button } from '@/components/ui/button'
import { UserProfileDropdown } from '@/components/user-profile-dropdown'
import { 
  Home, 
  Layout, 
  Sparkles, 
  Settings, 
  LogOut,
  Plus,
  FolderOpen
} from 'lucide-react'
import { useFlowManager } from '@/lib/flow-system'

export function Navigation() {
  const pathname = usePathname()
  const { user, isSignedIn } = useUser()
  const { hasCompletedOnboarding } = useFlowManager()

  return (
    <nav className="bg-[var(--dark)]/80 backdrop-blur-md border-b border-[var(--border)] sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-to-br from-[var(--gold)] to-[var(--gold-light)] rounded-lg flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-[var(--dark)]" />
            </div>
            <span className="text-xl font-bold text-[var(--text)]">
              DesignOS
            </span>
          </Link>

          {/* Navigation Links */}
          <div className="hidden md:flex items-center space-x-8">
            <Link
              href="/"
              className={`text-sm font-medium transition-colors hover:text-[var(--gold)] ${
                pathname === '/' ? 'text-[var(--gold)]' : 'text-[var(--text-muted)]'
              }`}
            >
              Home
            </Link>
            {isSignedIn && hasCompletedOnboarding() && (
              <>
                <Link
                  href="/dashboard"
                  className={`text-sm font-medium transition-colors hover:text-[var(--gold)] ${
                    pathname === '/dashboard' ? 'text-[var(--gold)]' : 'text-[var(--text-muted)]'
                  }`}
                >
                  Dashboard
                </Link>
                <Link
                  href="/projects"
                  className={`text-sm font-medium transition-colors hover:text-[var(--gold)] ${
                    pathname === '/projects' ? 'text-[var(--gold)]' : 'text-[var(--text-muted)]'
                  }`}
                >
                  Projects
                </Link>
                <Link
                  href="/ai-generator"
                  className={`text-sm font-medium transition-colors hover:text-[var(--gold)] ${
                    pathname === '/ai-generator' ? 'text-[var(--gold)]' : 'text-[var(--text-muted)]'
                  }`}
                >
                  AI Generator
                </Link>
                <Link
                  href="/billing"
                  className={`text-sm font-medium transition-colors hover:text-[var(--gold)] ${
                    pathname === '/billing' ? 'text-[var(--gold)]' : 'text-[var(--text-muted)]'
                  }`}
                >
                  Billing
                </Link>
                <Link
                  href="/settings"
                  className={`text-sm font-medium transition-colors hover:text-[var(--gold)] ${
                    pathname === '/settings' ? 'text-[var(--gold)]' : 'text-[var(--text-muted)]'
                  }`}
                >
                  Settings
                </Link>
              </>
            )}
          </div>

          {/* User Actions */}
          <div className="flex items-center space-x-4">
            {isSignedIn ? (
              <>
                {hasCompletedOnboarding() ? (
                  <Link href="/ai-generator">
                    <Button variant="outline" size="sm" className="border-[var(--border)] bg-[var(--dark2)]/50 text-[var(--text)] hover:bg-[var(--mid)]/50 hover:text-[var(--gold)]">
                      <Plus className="w-4 h-4 mr-2" />
                      New Project
                    </Button>
                  </Link>
                ) : (
                  <Link href="/onboarding">
                    <Button variant="outline" size="sm" className="border-[var(--border)] bg-[var(--dark2)]/50 text-[var(--text)] hover:bg-[var(--mid)]/50 hover:text-[var(--gold)]">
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
                      {user?.firstName?.charAt(0) || user?.primaryEmailAddress?.emailAddress?.charAt(0) || 'U'}
                    </div>
                    <span className="text-sm font-medium text-[var(--text-muted)]">
                      {user?.firstName || user?.primaryEmailAddress?.emailAddress?.split('@')[0]}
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
        </div>
      </div>
    </nav>
  )
}
