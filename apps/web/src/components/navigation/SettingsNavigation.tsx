"use client"

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useUser } from '@clerk/nextjs'
import { Button } from '@/components/ui/button'
import { UserProfileDropdown } from '@/components/user-profile-dropdown'
import { Sparkles, ArrowLeft } from 'lucide-react'

/**
 * Minimal navigation for settings and billing pages
 * Focuses on task completion and easy return to dashboard
 */
export function SettingsNavigation() {
  const pathname = usePathname()
  const { user, isSignedIn } = useUser()

  if (!isSignedIn) return null

  const getSettingsNavItems = () => {
    const items = []
    
    if (pathname !== '/settings') {
      items.push({
        href: '/settings',
        label: 'General',
        active: false
      })
    }
    
    if (pathname !== '/billing') {
      items.push({
        href: '/billing',
        label: 'Billing',
        active: pathname === '/billing'
      })
    }

    return items
  }

  return (
    <nav className="fixed top-0 w-full z-50 bg-[var(--dark)]/80 backdrop-blur-md border-b border-[var(--border)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Back to Dashboard */}
          <div className="flex items-center space-x-4">
            <Link href="/dashboard">
              <Button variant="ghost" size="sm" className="text-[var(--text-muted)] hover:text-[var(--gold)]">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Dashboard
              </Button>
            </Link>
            
            {/* Settings Sub-navigation */}
            <div className="hidden md:flex items-center space-x-6">
              {getSettingsNavItems().map((item) => (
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
          </div>

          {/* Logo and Profile */}
          <div className="flex items-center space-x-4">
            <div className="flex items-center gap-2 text-[var(--text-muted)]">
              <div className="w-6 h-6 bg-gradient-to-br from-[var(--gold)] to-[var(--gold-light)] rounded-lg flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-[var(--dark)]" />
              </div>
              <span className="font-medium">Settings</span>
            </div>
            <UserProfileDropdown />
          </div>
        </div>
      </div>
    </nav>
  )
}
