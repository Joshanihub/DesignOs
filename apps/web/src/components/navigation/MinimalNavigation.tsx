"use client"

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useUser } from '@clerk/nextjs'
import { Button } from '@/components/ui/button'
import { Sparkles } from 'lucide-react'

/**
 * Minimal navigation for homepage and landing pages
 * Only shows essential items: logo, sign in, and get started
 */
export function MinimalNavigation() {
  const pathname = usePathname()
  const { user, isSignedIn } = useUser()

  return (
    <nav className="fixed top-0 w-full z-50 bg-[var(--dark)]/80 backdrop-blur-md border-b border-[var(--border)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 text-[var(--text)] hover:text-[var(--gold)] transition-colors" aria-label="DesignOS homepage">
            <div className="w-8 h-8 bg-gradient-to-br from-[var(--gold)] to-[var(--gold-light)] rounded-lg flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-[var(--dark)]" />
            </div>
            <span className="font-bold text-xl">DesignOS</span>
          </Link>

          {/* Resource Links */}
          <div className="hidden md:flex items-center space-x-6">
            <Link 
              href="/documentation" 
              className={`text-sm font-medium transition-colors ${
                pathname === '/documentation' 
                  ? 'text-[var(--gold)]' 
                  : 'text-[var(--text-muted)] hover:text-[var(--gold)]'
              }`}
            >
              Documentation
            </Link>
            <Link 
              href="/tutorials" 
              className={`text-sm font-medium transition-colors ${
                pathname === '/tutorials' 
                  ? 'text-[var(--gold)]' 
                  : 'text-[var(--text-muted)] hover:text-[var(--gold)]'
              }`}
            >
              Tutorials
            </Link>
            <Link 
              href="/blog" 
              className={`text-sm font-medium transition-colors ${
                pathname === '/blog' 
                  ? 'text-[var(--gold)]' 
                  : 'text-[var(--text-muted)] hover:text-[var(--gold)]'
              }`}
            >
              Design Blog
            </Link>
            <Link 
              href="/support" 
              className={`text-sm font-medium transition-colors ${
                pathname === '/support' 
                  ? 'text-[var(--gold)]' 
                  : 'text-[var(--text-muted)] hover:text-[var(--gold)]'
              }`}
            >
              Support
            </Link>
          </div>

          {/* Auth Actions */}
          <div className="flex items-center space-x-4">
            {isSignedIn ? (
              <Link href="/dashboard">
                <Button className="bg-[var(--gold)] hover:bg-[var(--gold-light)] text-[var(--dark)]">
                  Go to Dashboard
                </Button>
              </Link>
            ) : (
              <>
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
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}
