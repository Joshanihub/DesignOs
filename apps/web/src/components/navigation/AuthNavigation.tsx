"use client"

import Link from 'next/link'
import { Sparkles } from 'lucide-react'

/**
 * Minimal navigation for authentication pages
 * Only shows logo and back to home
 */
export function AuthNavigation() {
  return (
    <nav className="fixed top-0 w-full z-50 bg-[var(--dark)]/80 backdrop-blur-md border-b border-[var(--border)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo - links back to home */}
          <Link href="/" className="flex items-center gap-2 text-[var(--text)] hover:text-[var(--gold)] transition-colors" aria-label="Back to homepage">
            <div className="w-8 h-8 bg-gradient-to-br from-[var(--gold)] to-[var(--gold-light)] rounded-lg flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-[var(--dark)]" />
            </div>
            <span className="font-bold text-xl">DesignOS</span>
          </Link>

          {/* Empty space for balance */}
          <div className="w-32"></div>
        </div>
      </div>
    </nav>
  )
}
