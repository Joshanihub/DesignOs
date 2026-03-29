"use client"

import { useState } from "react"
import { useUser, SignOutButton } from "@clerk/nextjs"
import { usePathname, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { useScreenReader } from '@/hooks/use-accessibility'
import { useFlowManager } from '@/lib/flow-system'
import {
  Home,
  Layout,
  Sparkles,
  Folder,
  Settings,
  CreditCard,
  LogOut,
  ChevronDown,
  Users,
  Plus,
  Menu
} from "lucide-react"
import type { NavigationItem } from '@/lib/flow-system'

interface DashboardSidebarProps {
  isOpen: boolean
  onToggle: () => void
}

export function DashboardSidebar({ isOpen, onToggle }: DashboardSidebarProps) {
  const { user } = useUser()
  const router = useRouter()
  const pathname = usePathname()
  const { announce } = useScreenReader()
  const { getAccessibleNavigation } = useFlowManager()
  const [orgDropdownOpen, setOrgDropdownOpen] = useState(false)
  const currentPlan = typeof user?.publicMetadata?.plan === 'string' ? user.publicMetadata.plan : 'FREE'

  const navigationItems = getAccessibleNavigation()

  const handleNavigation = (path: string, label: string) => {
    announce(`Navigating to ${label}`)
    router.push(path)
  }

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={onToggle}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed lg:static inset-y-0 left-0 z-50 w-64 bg-[var(--dark2)] border-r border-[var(--border)]
        transform transition-transform duration-200 ease-in-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        flex flex-col
      `}>
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-[var(--border)]">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-[var(--gold)] to-[var(--gold-light)] rounded-lg flex items-center justify-center" aria-hidden="true">
              <Sparkles className="w-5 h-5 text-[var(--dark)]" />
            </div>
            <span className="font-semibold text-[var(--text)]">DesignOS</span>
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="lg:hidden text-[var(--text-muted)] hover:text-[var(--text)]"
            onClick={onToggle}
            aria-label="Close sidebar"
          >
            <Menu className="w-4 h-4" />
          </Button>
        </div>

        {/* Organization Switcher */}
        <div className="p-4 border-b border-[var(--border)]">
          <div className="relative">
            <Button
              variant="ghost"
              className="w-full justify-between text-[var(--text)] hover:bg-[var(--mid)]"
              onClick={() => {
                setOrgDropdownOpen(!orgDropdownOpen)
                announce(orgDropdownOpen ? 'Organization menu closed' : 'Organization menu opened')
              }}
              aria-expanded={orgDropdownOpen}
              aria-haspopup="menu"
            >
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 bg-[var(--gold)]/20 rounded flex items-center justify-center">
                  <Users className="w-3 h-3 text-[var(--gold)]" />
                </div>
                <span className="text-sm">Personal Workspace</span>
              </div>
              <ChevronDown className={`w-4 h-4 transition-transform ${orgDropdownOpen ? 'rotate-180' : ''}`} />
            </Button>
            
            {orgDropdownOpen && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-[var(--dark)] border border-[var(--border)] rounded-lg shadow-lg z-10">
                <div className="p-2">
                  <button
                    className="w-full text-left px-3 py-2 text-sm text-[var(--text)] hover:bg-[var(--mid)] rounded"
                    onClick={() => {
                      setOrgDropdownOpen(false)
                      announce('Switched to Personal Workspace')
                    }}
                  >
                    Personal Workspace
                  </button>
                  <button
                    className="w-full text-left px-3 py-2 text-sm text-[var(--text-muted)] opacity-60 cursor-not-allowed rounded"
                    onClick={() => {
                      setOrgDropdownOpen(false)
                      announce('Workspace creation is not available yet')
                    }}
                    disabled
                    aria-disabled="true"
                  >
                    <Plus className="w-3 h-3 inline mr-2" />
                    Workspace Creation Soon
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto p-4" role="navigation" aria-label="Main navigation">
          <div className="space-y-1">
            {navigationItems.map((item: NavigationItem) => {
              const Icon = item.icon === 'Home' ? Home :
                         item.icon === 'Layout' ? Layout :
                         item.icon === 'Sparkles' ? Sparkles :
                         item.icon === 'Folder' ? Folder :
                         item.icon === 'Settings' ? Settings :
                         item.icon === 'CreditCard' ? CreditCard :
                         Layout // fallback
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavigation(item.href, item.label)}
                  className={`
                    w-full flex items-center gap-3 px-3 py-2 text-sm rounded-lg transition-colors
                    ${pathname === item.href 
                      ? 'bg-[var(--mid)] text-[var(--text)]' 
                      : 'text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--dark)]'
                    }
                  `}
                  aria-current={pathname === item.href ? 'page' : undefined}
                >
                  <Icon className="w-4 h-4" aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              )
            })}
          </div>

          <div className="mt-8 pt-8 border-t border-[var(--border)]">
            <div className="space-y-1">
              <button
                onClick={() => handleNavigation('/settings', 'Settings')}
                className="w-full flex items-center gap-3 px-3 py-2 text-sm text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--dark)] rounded-lg transition-colors"
              >
                <Settings className="w-4 h-4" aria-hidden="true" />
                <span>Settings</span>
              </button>
              <button
                onClick={() => handleNavigation('/billing', 'Billing')}
                className="w-full flex items-center gap-3 px-3 py-2 text-sm text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--dark)] rounded-lg transition-colors"
              >
                <CreditCard className="w-4 h-4" aria-hidden="true" />
                <span>Billing</span>
              </button>
            </div>
          </div>
        </nav>

        {/* User Section */}
        <div className="p-4 border-t border-[var(--border)]">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-8 h-8 bg-[var(--gold)]/20 rounded-full flex items-center justify-center">
              <span className="text-sm text-[var(--gold)] font-medium">
                {(user?.firstName?.[0] || user?.emailAddresses?.[0]?.emailAddress?.[0] || 'U').toUpperCase()}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm text-[var(--text)] truncate">
                {user?.firstName || user?.emailAddresses?.[0]?.emailAddress || 'User'}
              </div>
              <div className="text-xs text-[var(--text-muted)] truncate">
                {String(currentPlan).toUpperCase()} Plan
              </div>
            </div>
          </div>
          
          <SignOutButton>
            <Button
              variant="ghost"
              size="sm"
              className="w-full justify-start text-[var(--text-muted)] hover:text-red-400 hover:bg-[var(--dark)]"
              onClick={() => announce('Signing out...')}
            >
              <LogOut className="w-4 h-4 mr-2" aria-hidden="true" />
              Sign Out
            </Button>
          </SignOutButton>
        </div>
      </aside>
    </>
  )
}
