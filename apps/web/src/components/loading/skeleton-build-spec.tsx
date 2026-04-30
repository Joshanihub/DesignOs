/**
 * Skeleton loading components for Build Spec page
 * Follows DesignOS dark/gold theme and accessibility standards
 */

'use client'

import { 
  BarChart3,
  Zap,
  Shield,
  Target,
  GitBranch,
  Box,
  Users,
  Download,
  Lock,
  Database,
  Globe,
  FileText
} from 'lucide-react'

export function SkeletonBuildSpecOverview() {
  return (
    <div className="space-y-10 animate-pulse">
      {/* Metrics Dashboard Skeleton */}
      <section>
        <div className="mb-6 flex items-center gap-3">
          <div className="h-5 w-5 rounded bg-[var(--gold)]/20" />
          <div className="h-8 w-48 rounded bg-[var(--dark2)]/10" />
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="rounded-2xl border border-white/10 bg-[var(--dark2)]/5 p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="mb-2 h-3 w-24 rounded bg-[var(--dark2)]/10" />
                  <div className="h-8 w-16 rounded bg-[var(--dark2)]/10" />
                  <div className="mt-1 h-3 w-20 rounded bg-[var(--dark2)]/10" />
                </div>
                <div className="h-4 w-12 rounded bg-[var(--dark2)]/10" />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Progress Overview Skeleton */}
      <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <section className="rounded-3xl border border-white/10 bg-[var(--dark2)]/5 p-6">
          <div className="mb-4 flex items-center gap-3">
            <div className="h-5 w-5 rounded bg-[var(--gold)]/20" />
            <div className="h-7 w-32 rounded bg-[var(--dark2)]/10" />
          </div>
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="flex justify-between">
                <div className="h-4 w-24 rounded bg-[var(--dark2)]/10" />
                <div className="h-4 w-16 rounded bg-[var(--gold)]/20" />
              </div>
            ))}
            <div className="mt-4 pt-4 border-t border-white/10">
              <div className="flex justify-between">
                <div className="h-4 w-24 rounded bg-[var(--dark2)]/10" />
                <div className="h-4 w-12 rounded bg-[var(--gold)]/20" />
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-[var(--dark2)]/10">
                <div className="h-full w-3/4 bg-gradient-to-r from-[var(--gold)]/20 to-[var(--gold-light)]/20" />
              </div>
            </div>
          </div>
        </section>

        <section className="rounded-3xl border border-white/10 bg-[var(--dark2)]/5 p-6">
          <div className="mb-4 flex items-center gap-3">
            <div className="h-5 w-5 rounded bg-[var(--gold)]/20" />
            <div className="h-7 w-28 rounded bg-[var(--dark2)]/10" />
          </div>
          <div className="space-y-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="flex justify-between">
                <div className="h-4 w-32 rounded bg-[var(--dark2)]/10" />
                <div className="h-4 w-16 rounded bg-emerald-400/20" />
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}

export function SkeletonBuildSpecFeatures() {
  return (
    <section className="mb-10">
      <div className="mb-6 flex items-center gap-3">
        <div className="h-5 w-5 rounded bg-[var(--gold)]/20" />
        <div className="h-8 w-48 rounded bg-[var(--dark2)]/10" />
      </div>
      <div className="overflow-hidden rounded-3xl border border-white/10 bg-black/20">
        <div className="grid grid-cols-[1fr_1.2fr_auto_auto] gap-4 border-b border-white/10 px-5 py-4">
          <div className="h-3 w-16 rounded bg-[var(--dark2)]/10" />
          <div className="h-3 w-24 rounded bg-[var(--dark2)]/10" />
          <div className="h-3 w-12 rounded bg-[var(--dark2)]/10" />
          <div className="h-3 w-16 rounded bg-[var(--dark2)]/10" />
        </div>
        {[...Array(8)].map((_, i) => (
          <div
            key={i}
            className="grid grid-cols-1 gap-3 border-b border-white/10 px-5 py-5 last:border-b-0 md:grid-cols-[1fr_1.2fr_auto_auto]"
          >
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <div className="h-4 w-4 rounded bg-[var(--dark2)]/10" />
                <div className="h-4 w-32 rounded bg-[var(--dark2)]/10" />
              </div>
              <div className="h-3 w-16 rounded bg-[var(--dark2)]/10" />
            </div>
            <div className="space-y-2">
              <div className="h-4 w-full rounded bg-[var(--dark2)]/10" />
              <div className="h-4 w-3/4 rounded bg-[var(--dark2)]/10" />
            </div>
            <div className="h-6 w-20 rounded-full bg-[var(--dark2)]/10" />
            <div className="h-6 w-16 rounded-full bg-[var(--dark2)]/10" />
          </div>
        ))}
      </div>
    </section>
  )
}

export function SkeletonBuildSpecSecurity() {
  return (
    <section className="mb-10">
      <div className="mb-6 flex items-center gap-3">
        <div className="h-5 w-5 rounded bg-[var(--gold)]/20" />
        <div className="h-8 w-40 rounded bg-[var(--dark2)]/10" />
      </div>
      <div className="space-y-3">
        {[...Array(8)].map((_, i) => (
          <div key={i} className="rounded-2xl border border-white/10 bg-black/20 p-5">
            <div className="flex items-start gap-4">
              <div className="mt-1 h-8 w-8 rounded-lg border bg-[var(--dark2)]/10" />
              <div className="flex-1 space-y-3">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-2">
                    <div className="h-4 w-full rounded bg-[var(--dark2)]/10" />
                    <div className="h-4 w-3/4 rounded bg-[var(--dark2)]/10" />
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <div className="h-5 w-16 rounded-full bg-[var(--dark2)]/10" />
                    <div className="h-4 w-20 rounded bg-[var(--dark2)]/10" />
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="h-3 w-16 rounded bg-[var(--dark2)]/10" />
                  <div className="h-3 w-20 rounded bg-[var(--dark2)]/10" />
                  <div className="h-3 w-24 rounded bg-[var(--dark2)]/10" />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

export function SkeletonBuildSpecCheckpoints() {
  return (
    <section className="mb-10">
      <div className="mb-6 flex items-center gap-3">
        <div className="h-5 w-5 rounded bg-[var(--gold)]/20" />
        <div className="h-8 w-44 rounded bg-[var(--dark2)]/10" />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="rounded-3xl border border-white/10 bg-[var(--dark2)]/5 p-6">
            <div className="mb-4 flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="mb-2 h-5 w-32 rounded bg-[var(--dark2)]/10" />
                <div className="h-4 w-full rounded bg-[var(--dark2)]/10" />
              </div>
              <div className="h-6 w-20 rounded-full bg-[var(--dark2)]/10" />
            </div>
            
            <div className="mb-4">
              <div className="mb-2 flex justify-between">
                <div className="h-3 w-16 rounded bg-[var(--dark2)]/10" />
                <div className="h-3 w-8 rounded bg-[var(--dark2)]/10" />
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-[var(--dark2)]/10">
                <div className="h-full w-3/5 bg-gradient-to-r from-[var(--gold)]/20 to-[var(--gold-light)]/20" />
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <div className="h-3 w-3 rounded bg-[var(--dark2)]/10" />
                <div className="h-3 w-16 rounded bg-[var(--dark2)]/10" />
                <div className="h-3 w-8 rounded bg-[var(--dark2)]/10" />
              </div>
              <div className="space-y-1">
                <div className="h-3 w-24 rounded bg-[var(--dark2)]/10" />
                {[...Array(3)].map((_, j) => (
                  <div key={j} className="flex items-center gap-2">
                    <div className="h-3 w-3 rounded bg-emerald-400/20" />
                    <div className="h-3 w-32 rounded bg-[var(--dark2)]/10" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

export function SkeletonBuildSpecFlow() {
  return (
    <section className="mb-10">
      <div className="mb-6 flex items-center gap-3">
        <div className="h-5 w-5 rounded bg-[var(--gold)]/20" />
        <div className="h-8 w-32 rounded bg-[var(--dark2)]/10" />
      </div>
      <div className="space-y-4">
        {[...Array(7)].map((_, i) => (
          <div key={i} className="rounded-2xl border border-white/10 bg-black/20 p-5">
            <div className="flex gap-4">
              <div className="h-8 w-8 rounded-xl bg-[var(--gold)]/20" />
              <div className="flex-1 space-y-3">
                <div>
                  <div className="h-4 w-full rounded bg-[var(--dark2)]/10" />
                  <div className="mt-1 h-3 w-3/4 rounded bg-[var(--dark2)]/10" />
                </div>
                
                <div className="flex items-center gap-4">
                  <div className="h-5 w-20 rounded-full bg-[var(--dark2)]/10" />
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1">
                      <div className="h-3 w-3 rounded bg-[var(--dark2)]/10" />
                      <div className="h-3 w-12 rounded bg-[var(--dark2)]/10" />
                    </div>
                    <div className="flex items-center gap-1">
                      <div className="h-3 w-3 rounded bg-[var(--dark2)]/10" />
                      <div className="h-3 w-8 rounded bg-[var(--dark2)]/10" />
                    </div>
                    <div className="flex items-center gap-1">
                      <div className="h-3 w-3 rounded bg-[var(--dark2)]/10" />
                      <div className="h-3 w-10 rounded bg-[var(--dark2)]/10" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

export function SkeletonBuildSpecTabs() {
  return (
    <div className="flex flex-wrap gap-2 border-t border-white/5 pt-6">
      {[
        { icon: BarChart3, label: 'Overview' },
        { icon: Zap, label: 'Features' },
        { icon: Shield, label: 'Security' },
        { icon: Target, label: 'Checkpoints' },
        { icon: GitBranch, label: 'Flow' }
      ].map((tab, i) => (
        <div
          key={i}
          className="inline-flex h-10 items-center gap-2 rounded-lg px-4 bg-[var(--dark2)]/5"
        >
          <div className="h-4 w-4 rounded bg-[var(--dark2)]/10" />
          <div className="h-4 w-16 rounded bg-[var(--dark2)]/10" />
          {i > 0 && <div className="h-4 w-6 rounded-full bg-[var(--dark2)]/10" />}
        </div>
      ))}
    </div>
  )
}

export function SkeletonBuildSpecFilters() {
  return (
    <div className="flex flex-wrap gap-3">
      <div className="relative">
        <div className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 rounded bg-[var(--dark2)]/10" />
        <div className="h-10 w-48 rounded-lg bg-[var(--dark2)]/5 pl-10" />
      </div>
      <div className="h-10 w-32 rounded-lg bg-[var(--dark2)]/5" />
      <div className="h-10 w-36 rounded-lg bg-[var(--dark2)]/5" />
    </div>
  )
}

export function SkeletonBuildSpecPrompt() {
  return (
    <section className="rounded-3xl border border-white/10 bg-[#090805] shadow-[0_30px_100px_rgba(0,0,0,0.35)]">
      <div className="flex flex-col gap-4 border-b border-white/10 px-6 py-5 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="mb-1 h-8 w-48 rounded bg-[var(--dark2)]/10" />
          <div className="h-4 w-64 rounded bg-[var(--dark2)]/10" />
        </div>
        <div className="flex items-center gap-3">
          <div className="text-right">
            <div className="h-3 w-12 rounded bg-[var(--dark2)]/10" />
            <div className="h-3 w-16 rounded bg-[var(--dark2)]/10" />
          </div>
          <div className="h-10 w-28 rounded-xl bg-[var(--gold)]/10" />
        </div>
      </div>
      <div className="max-h-[42rem] overflow-auto">
        <div className="px-6 py-6 space-y-2">
          {[...Array(20)].map((_, i) => (
            <div key={i} className="h-4 w-full rounded bg-[var(--dark2)]/5" />
          ))}
        </div>
      </div>
    </section>
  )
}

