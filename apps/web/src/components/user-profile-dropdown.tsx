"use client"

import { useState, useRef, useEffect } from 'react'
import { createPortal } from 'react-dom'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useUnifiedAuth } from '@/hooks/use-unified-auth'
import { Button } from '@/components/ui/button'
import { 
  User, 
  Settings, 
  LogOut, 
  CreditCard, 
  FolderOpen,
  Layout,
  Sparkles,
  ChevronDown
} from 'lucide-react'
import { useFlowManager } from '@/lib/flow-system'

export function UserProfileDropdown() {
  const { user, isSignedIn, signOut } = useUnifiedAuth()
  const router = useRouter()
  const { hasCompletedOnboarding } = useFlowManager()
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleSignOut = async () => {
    setIsOpen(false)
    await signOut()
    router.push('/')
  }

  if (!isSignedIn || !hasCompletedOnboarding()) {
    return null
  }

  const userInitial = user?.name?.charAt(0) || 
                     user?.email?.charAt(0) || 
                     'U'

  const displayName = user?.name || 
                     user?.email?.split('@')[0] || 
                     'User'

  return (
    <>
      <div className="relative user-profile-dropdown" ref={dropdownRef}>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center space-x-2 p-2 hover:bg-[var(--mid)]/50 transition-colors duration-200"
          aria-label="User menu"
          aria-expanded={isOpen}
        >
          <div className="w-8 h-8 bg-gradient-to-br from-[var(--gold)] to-[var(--gold-light)] rounded-full flex items-center justify-center text-[var(--dark)] font-medium">
            {userInitial}
          </div>
          <ChevronDown className="w-4 h-4 text-[var(--text-muted)] transition-transform duration-200" 
                       style={{ transform: isOpen ? 'rotate(180deg)' : 'rotate(0)' }} />
        </Button>
      </div>

      {isOpen && createPortal(
        <div 
          className="fixed top-16 right-4 z-[9999] isolate"
          style={{ position: 'fixed', top: '60px', right: '20px' }}
        >
          <div className="w-64 bg-[var(--dark2)] border border-[var(--border)] rounded-lg shadow-lg">
            {/* User Info */}
            <div className="p-4 border-b border-[var(--border)]">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gradient-to-br from-[var(--gold)] to-[var(--gold-light)] rounded-full flex items-center justify-center text-[var(--dark)] font-medium">
                  {userInitial}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-[var(--text)] truncate">
                    {displayName}
                  </p>
                  <p className="text-xs text-[var(--text-muted)] truncate">
                    {user?.email}
                  </p>
                </div>
              </div>
            </div>

            {/* Navigation Links */}
            <div className="py-2">
              <Link
                href="/dashboard"
                className="flex items-center px-4 py-2 text-sm text-[var(--text)] hover:bg-[var(--mid)]/50 transition-colors duration-200"
                onClick={() => setIsOpen(false)}
              >
                <Layout className="w-4 h-4 mr-3 text-[var(--text-muted)]" />
                Dashboard
              </Link>
              <Link
                href="/ai-generator"
                className="flex items-center px-4 py-2 text-sm text-[var(--text)] hover:bg-[var(--mid)]/50 transition-colors duration-200"
                onClick={() => setIsOpen(false)}
              >
                <Sparkles className="w-4 h-4 mr-3 text-[var(--text-muted)]" />
                AI Generator
              </Link>
              <Link
                href="/projects"
                className="flex items-center px-4 py-2 text-sm text-[var(--text)] hover:bg-[var(--mid)]/50 transition-colors duration-200"
                onClick={() => setIsOpen(false)}
              >
                <FolderOpen className="w-4 h-4 mr-3 text-[var(--text-muted)]" />
                Projects
              </Link>
              <Link
                href="/billing"
                className="flex items-center px-4 py-2 text-sm text-[var(--text)] hover:bg-[var(--mid)]/50 transition-colors duration-200"
                onClick={() => setIsOpen(false)}
              >
                <CreditCard className="w-4 h-4 mr-3 text-[var(--text-muted)]" />
                Billing
              </Link>
              <Link
                href="/settings"
                className="flex items-center px-4 py-2 text-sm text-[var(--text)] hover:bg-[var(--mid)]/50 transition-colors duration-200"
                onClick={() => setIsOpen(false)}
              >
                <Settings className="w-4 h-4 mr-3 text-[var(--text-muted)]" />
                Settings
              </Link>
            </div>

            {/* Sign Out */}
            <div className="py-2 border-t border-[var(--border)]">
              <button
                onClick={handleSignOut}
                className="flex items-center w-full px-4 py-2 text-sm text-red-400 hover:bg-[var(--mid)]/50 transition-colors duration-200"
              >
                <LogOut className="w-4 h-4 mr-3" />
                Sign Out
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </>
  )
}

