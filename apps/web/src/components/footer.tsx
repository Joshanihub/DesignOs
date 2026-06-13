"use client"

import Link from 'next/link'
import {
  ArrowUp,
  Box,
  Camera,
  FileText,
  HelpCircle,
  Mail,
  Palette,
  Shield,
  Sparkles,
  Video,
  Workflow
} from 'lucide-react'

const studioLinks = [
  { href: '/ai-generator', label: 'AI Generator', icon: Sparkles },
  { href: '/photo-studio', label: 'Photo Studio', icon: Camera },
  { href: '/3d-workspace', label: '3D Workspace', icon: Box },
  { href: '/animation-studio', label: 'Animation Studio', icon: Video },
  { href: '/infinite-canvas', label: 'Infinite Canvas', icon: Workflow },
  { href: '/templates', label: 'Templates', icon: Palette }
]

const resourceLinks = [
  { href: '/documentation', label: 'Documentation' },
  { href: '/tutorials', label: 'Tutorials' },
  { href: '/blog', label: 'Design Blog' },
  { href: '/support', label: 'Support Center' }
]

const accountLinks = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/projects', label: 'Projects' },
  { href: '/billing', label: 'Billing' },
  { href: '/settings', label: 'Settings' }
]

const legalLinks = [
  { href: '/privacy-policy', label: 'Privacy Policy', icon: Shield },
  { href: '/terms-of-service', label: 'Terms of Service', icon: FileText },
  { href: '/cookie-settings', label: 'Cookie Settings', icon: HelpCircle }
]

export function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <footer className="mt-auto border-t border-[var(--gold)]/15 bg-[#050505] text-[var(--text)]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[1.4fr_2fr]">
          <div className="max-w-md">
            <Link href="/" className="inline-flex items-center gap-3" aria-label="DesignOS homepage">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--gold)]/30 bg-[var(--gold)] text-black shadow-[0_0_30px_rgba(212,175,55,0.14)]">
                <Sparkles className="h-5 w-5" />
              </span>
              <span className="text-xl font-black tracking-tight text-[var(--gold)]">DesignOS</span>
            </Link>
            <p className="mt-5 text-sm leading-6 text-[var(--text-muted)]">
              AI-powered design studios for generating, editing, exporting, and shipping polished creative work from one focused workspace.
            </p>
            <a
              href="mailto:support@designos.com"
              className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-[var(--text-muted)] transition-colors hover:text-[var(--gold)]"
            >
              <Mail className="h-4 w-4" />
              support@designos.com
            </a>
          </div>

          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <h3 className="text-xs font-black uppercase tracking-[0.18em] text-[var(--gold)]">Studios</h3>
              <ul className="mt-4 space-y-3">
                {studioLinks.map((link) => {
                  const Icon = link.icon
                  return (
                    <li key={link.href}>
                      <Link href={link.href} className="group flex items-center gap-2 text-sm text-[var(--text-muted)] transition-colors hover:text-[var(--text)]">
                        <Icon className="h-4 w-4 text-[var(--gold)]/60 transition-colors group-hover:text-[var(--gold)]" />
                        {link.label}
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-black uppercase tracking-[0.18em] text-[var(--gold)]">Resources</h3>
              <ul className="mt-4 space-y-3">
                {resourceLinks.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="text-sm text-[var(--text-muted)] transition-colors hover:text-[var(--text)]">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-black uppercase tracking-[0.18em] text-[var(--gold)]">Account</h3>
              <ul className="mt-4 space-y-3">
                {accountLinks.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="text-sm text-[var(--text-muted)] transition-colors hover:text-[var(--text)]">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-black uppercase tracking-[0.18em] text-[var(--gold)]">Legal</h3>
              <ul className="mt-4 space-y-3">
                {legalLinks.map((link) => {
                  const Icon = link.icon
                  return (
                    <li key={link.href}>
                      <Link href={link.href} className="group flex items-center gap-2 text-sm text-[var(--text-muted)] transition-colors hover:text-[var(--text)]">
                        <Icon className="h-4 w-4 text-[var(--gold)]/60 transition-colors group-hover:text-[var(--gold)]" />
                        {link.label}
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-4 border-t border-[var(--gold)]/10 pt-6 text-sm text-[var(--text-muted)] sm:flex-row sm:items-center sm:justify-between">
          <p>Copyright 2026 DesignOS. All rights reserved.</p>
          <button
            type="button"
            onClick={scrollToTop}
            className="inline-flex w-fit items-center gap-2 rounded-md border border-[var(--border)] px-3 py-2 text-xs font-bold uppercase tracking-wider transition-colors hover:border-[var(--gold)]/50 hover:text-[var(--gold)]"
          >
            Back to top
            <ArrowUp className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </footer>
  )
}

