"use client"

import { useToast } from '@/components/ui/use-toast'
import { useScreenReader } from '@/hooks/use-accessibility'
import { useRouter } from 'next/navigation'
import {
  Sparkles,
  Layout,
  Zap,
  FolderPlus,
  Upload,
  BookOpen,
  Video,
  MessageCircle,
  ArrowRight
} from "lucide-react"

interface QuickStartPanelProps {
  onCreateProject: () => void
}

export function QuickStartPanel({ onCreateProject }: QuickStartPanelProps) {
  const { announce } = useScreenReader()
  const { toast } = useToast()
  const router = useRouter()

  const quickActions = [
    {
      id: 'ai-generator',
      title: 'Generate with AI',
      description: 'Create designs instantly with AI',
      icon: Sparkles,
      color: 'from-[var(--gold)] to-[var(--gold-light)]',
      action: () => {
        announce('Opening AI Generator...')
        router.push('/ai-generator')
      }
    },
    {
      id: 'blank-project',
      title: 'Start from Scratch',
      description: 'Create a blank canvas',
      icon: Layout,
      color: 'from-blue-500 to-purple-600',
      action: onCreateProject
    },
    {
      id: 'import-project',
      title: 'Import Project',
      description: 'Bring in existing designs',
      icon: Upload,
      color: 'from-green-500 to-teal-600',
      available: false,
      action: () => {
        announce('Project import is not available yet')
        toast({
          title: 'Import not available yet',
          description: 'Project import is still being wired to real backend support.',
        })
      }
    },
    {
      id: 'use-template',
      title: 'AI Templates',
      description: 'Start from working prompt templates',
      icon: FolderPlus,
      color: 'from-purple-500 to-pink-600',
      action: () => {
        announce('Opening AI templates...')
        router.push('/ai-generator')
      }
    }
  ]

  const resources = [
    {
      id: 'tutorial',
      title: 'Video Tutorial',
      description: 'Learn the basics in 5 minutes',
      icon: Video,
      action: () => {
        announce('Opening video tutorial...')
        window.open('https://docs.designos.ai/tutorial', '_blank')
      }
    },
    {
      id: 'documentation',
      title: 'Documentation',
      description: 'Comprehensive guide',
      icon: BookOpen,
      action: () => {
        announce('Opening documentation...')
        window.open('https://docs.designos.ai', '_blank')
      }
    },
    {
      id: 'community',
      title: 'Community',
      description: 'Join our Discord',
      icon: MessageCircle,
      action: () => {
        announce('Opening community...')
        window.open('https://discord.gg/designos', '_blank')
      }
    }
  ]

  return (
    <div className="space-y-6">
      {/* Quick Actions */}
      <section aria-labelledby="quick-actions-heading">
        <h2 id="quick-actions-heading" className="text-lg font-semibold text-[var(--text)] mb-4">
          Quick Start
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {quickActions.map((action) => {
            const Icon = action.icon
            return (
              <button
                key={action.id}
                onClick={action.action}
                disabled={action.available === false}
                className={`
                  group relative p-6 rounded-xl border border-[var(--border)] 
                  bg-[var(--dark2)] hover:bg-[var(--dark)] 
                  transition-all duration-200 hover:scale-[1.02] hover:border-[var(--gold)]
                  text-left disabled:cursor-not-allowed disabled:hover:scale-100 disabled:hover:border-[var(--border)] disabled:opacity-70
                `}
                aria-labelledby={`${action.id}-title ${action.id}-description`}
                aria-disabled={action.available === false}
              >
                <div className={`absolute inset-0 bg-gradient-to-br ${action.color} opacity-0 group-hover:opacity-10 rounded-xl transition-opacity ${action.available === false ? 'group-hover:opacity-0' : ''}`} />
                
                <div className="relative">
                  <div className={`w-12 h-12 bg-gradient-to-br ${action.color} rounded-lg flex items-center justify-center mb-4`}>
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <h3 id={`${action.id}-title`} className="font-semibold text-[var(--text)] group-hover:text-[var(--gold)] transition-colors">
                      {action.title}
                    </h3>
                    {action.available === false && (
                      <span className="rounded-full border border-[var(--border)] px-2 py-0.5 text-[10px] uppercase tracking-[0.12em] text-[var(--text-muted)]">
                        Soon
                      </span>
                    )}
                  </div>
                  
                  <p id={`${action.id}-description`} className="text-sm text-[var(--text-muted)] mb-4">
                    {action.description}
                  </p>
                  
                  <div className="flex items-center text-[var(--gold)] text-sm font-medium">
                    {action.available === false ? 'Planned next' : 'Get Started'}
                    <ArrowRight className={`w-4 h-4 ml-1 transition-transform ${action.available === false ? '' : 'group-hover:translate-x-1'}`} />
                  </div>
                </div>
              </button>
            )
          })}
        </div>
      </section>

      {/* Resources */}
      <section aria-labelledby="resources-heading">
        <h2 id="resources-heading" className="text-lg font-semibold text-[var(--text)] mb-4">
          Resources
        </h2>
        <div className="bg-[var(--dark2)] border border-[var(--border)] rounded-xl p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {resources.map((resource) => {
              const Icon = resource.icon
              return (
                <button
                  key={resource.id}
                  onClick={resource.action}
                  className="flex items-center gap-3 p-4 rounded-lg bg-[var(--dark)] hover:bg-[var(--mid)] transition-colors text-left"
                  aria-labelledby={`${resource.id}-title ${resource.id}-description`}
                >
                  <div className="w-10 h-10 bg-[var(--gold)]/20 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Icon className="w-5 h-5 text-[var(--gold)]" />
                  </div>
                  
                  <div>
                    <h3 id={`${resource.id}-title`} className="font-medium text-[var(--text)] text-sm mb-1">
                      {resource.title}
                    </h3>
                    <p id={`${resource.id}-description`} className="text-xs text-[var(--text-muted)]">
                      {resource.description}
                    </p>
                  </div>
                </button>
              )
            })}
          </div>
        </div>
      </section>

      {/* Recent Activity */}
      <section aria-labelledby="recent-activity-heading">
        <h2 id="recent-activity-heading" className="text-lg font-semibold text-[var(--text)] mb-4">
          Recent Activity
        </h2>
        <div className="bg-[var(--dark2)] border border-[var(--border)] rounded-xl p-6">
          <div className="text-center py-8 text-[var(--text-muted)]">
            <div className="w-12 h-12 bg-[var(--gold)]/20 rounded-full flex items-center justify-center mx-auto mb-3">
              <Zap className="w-6 h-6 text-[var(--gold)]" />
            </div>
            <p className="text-sm">No recent activity yet</p>
            <p className="text-xs mt-1">Start creating to see your activity here</p>
          </div>
        </div>
      </section>
    </div>
  )
}

