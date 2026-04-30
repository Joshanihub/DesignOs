"use client"

import { useState } from "react"
import { useUnifiedAuth } from "@/hooks/use-unified-auth"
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
  Menu,
  PanelsTopLeft
} from "lucide-react"
import type { NavigationItem } from '@/lib/flow-system'

interface DashboardSidebarProps {
  isOpen: boolean
  onToggle: () => void
}

export function DashboardSidebar({ isOpen, onToggle }: DashboardSidebarProps) {
  const { user } = useUnifiedAuth()
  const router = useRouter()
  const pathname = usePathname()
  const { announce } = useScreenReader()
  const { getAccessibleNavigation, createNewProject } = useFlowManager()
  const [orgDropdownOpen, setOrgDropdownOpen] = useState(false)
  const currentPlan = user?.plan || 'FREE'

  const navigationItems = getAccessibleNavigation()
  console.log('[Sidebar] Auth state:', { 
    isSignedIn: user ? true : false, 
    user: user?.email,
    hasCompletedOnboarding: user?.hasCompletedOnboarding 
  })
  console.log('[Sidebar] Navigation items:', navigationItems)

  const handleNavigation = (path: string, label: string, item?: NavigationItem) => {
    console.log(`[Sidebar] Navigating to: ${label} (${path})`)
    
    // Handle the "New Project" action
    if (item?.id === 'new-project') {
      announce('Creating new project...')
      createNewProject()
      return
    }
    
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
        <div className="flex items-center justify-between p-4 border-b border-[var(--border)] pt-16">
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

        {/* Unified Section - Navigation + User + Workspace */}
        <div className="flex-1 overflow-y-auto p-4">
          {/* Navigation Items */}
          <div className="space-y-2 mb-6">
            {navigationItems.map((item: NavigationItem) => {
              const Icon = item.icon === 'Home' ? Home :
                         item.icon === 'Layout' ? PanelsTopLeft :
                         item.icon === 'Sparkles' ? Sparkles :
                         item.icon === 'Folder' ? Folder :
                         item.icon === 'Settings' ? Settings :
                         item.icon === 'CreditCard' ? CreditCard :
                         item.icon === 'Plus' ? Plus :
                         PanelsTopLeft // fallback
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavigation(item.href, item.label, item)}
                  className={`
                    w-full flex items-center gap-3 px-3 py-2 text-sm rounded-lg transition-colors
                    ${item.isAction 
                      ? 'bg-[var(--gold)]/10 text-[var(--gold)] hover:bg-[var(--gold)]/20 border border-[var(--gold)]/30' 
                      : pathname === item.href 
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

          {/* User Section */}
          <div className="mb-6">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-8 h-8 bg-[var(--gold)]/20 rounded-full flex items-center justify-center">
                <span className="text-sm text-[var(--gold)] font-medium">
                  {(user?.name?.[0] || user?.email?.[0] || 'U').toUpperCase()}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm text-[var(--text)] truncate">
                  {user?.name || user?.email || 'User'}
                </div>
                <div className="text-xs text-[var(--text-muted)] truncate">
                  {String(currentPlan).toUpperCase()} Plan
                </div>
              </div>
            </div>
            
            <Button 
              variant="ghost" 
              className="w-full text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--mid)]"
              onClick={() => {
                announce('Signing out')
                router.push('/api/auth/logout')
              }}
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              Sign Out
            </Button>
          </div>

          {/* Organization Switcher */}
          <div className="relative">
            <Button
              variant="ghost"
              className="w-full justify-between text-[var(--text)] hover:bg-[var(--mid)]"
              onClick={() => {
                // setOrgDropdownOpen(!orgDropdownOpen)
                // announce(orgDropdownOpen ? 'Organization menu closed' : 'Organization menu opened')
              }}
              // aria-expanded={orgDropdownOpen}
              // aria-haspopup="menu"
            >
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 bg-[var(--gold)]/20 rounded flex items-center justify-center">
                  <Users className="w-3 h-3 text-[var(--gold)]" />
                </div>
                <span className="text-sm">Personal Workspace</span>
              </div>
              {/* <ChevronDown className={`w-4 h-4 transition-transform ${orgDropdownOpen ? 'rotate-180' : ''}`} /> */}
            </Button>
          </div>
        </div>
      </aside>
    </>
  )
}

