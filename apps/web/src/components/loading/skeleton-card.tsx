import { Skeleton } from "@/components/ui/skeleton"

export function SkeletonCard() {
  return (
    <div className="rounded-lg border border-designos-border bg-designos-card p-6 space-y-4">
      <div className="space-y-2">
        <Skeleton className="h-4 w-3/4 bg-designos-shimmer" />
        <Skeleton className="h-3 w-1/2 bg-designos-shimmer" />
      </div>
      <div className="space-y-2">
        <Skeleton className="h-4 w-full bg-designos-shimmer" />
      </div>
      <div className="space-y-2">
        <Skeleton className="h-3 w-5/6 bg-designos-shimmer" />
        <Skeleton className="h-3 w-1/2 bg-designos-shimmer" />
      </div>
      <div className="flex items-center justify-between pt-2">
        <Skeleton className="h-8 w-20 bg-designos-shimmer" />
        <Skeleton className="h-8 w-16 bg-designos-shimmer" />
      </div>
    </div>
  )
}

export function SkeletonProjectCard() {
  return (
    <div className="tour-date bg-slate-900/50 border border-gold/20 rounded-lg p-4 space-y-3">
      <div className="flex justify-between items-start">
        <div className="space-y-2">
          <Skeleton className="h-6 w-16" />
          <Skeleton className="h-4 w-20" />
        </div>
        <Skeleton className="h-6 w-24" />
      </div>
      <div className="space-y-2">
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
      </div>
      <Skeleton className="h-8 w-full" />
    </div>
  )
}

export function SkeletonFeatureCard() {
  return (
    <div className="feature-card bg-slate-900/50 border border-gold/20 rounded-lg p-6 space-y-4 relative overflow-hidden">
      <div className="flex items-start space-x-4">
        <Skeleton className="h-12 w-12 rounded-full" />
        <div className="flex-1 space-y-3">
          <Skeleton className="h-6 w-3/4" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
        </div>
      </div>
      <div className="space-y-2">
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-4/5" />
        <Skeleton className="h-3 w-3/5" />
      </div>
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-gold/5 to-transparent -skew-x-12" />
    </div>
  )
}

export function SkeletonToolCard() {
  return (
    <div className="tool-card bg-slate-900/50 border border-gold/20 rounded-lg p-6 space-y-4">
      <div className="flex items-center space-x-3">
        <Skeleton className="h-10 w-10 rounded-lg" />
        <Skeleton className="h-5 w-32" />
      </div>
      <div className="space-y-2">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
      </div>
      <div className="space-y-2">
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-4/5" />
      </div>
      <Skeleton className="h-8 w-24" />
    </div>
  )
}

export function SkeletonGalleryItem() {
  return (
    <div className="gallery-item bg-slate-900/50 border border-gold/20 rounded-lg overflow-hidden">
      <Skeleton className="h-48 w-full" />
      <div className="p-4 space-y-2">
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-3 w-1/2" />
        <Skeleton className="h-3 w-5/6" />
      </div>
    </div>
  )
}

export function SkeletonTeamMember() {
  return (
    <div className="team-member bg-slate-900/50 border border-gold/20 rounded-lg p-6 space-y-4 text-center">
      <Skeleton className="h-20 w-20 rounded-full mx-auto" />
      <div className="space-y-2">
        <Skeleton className="h-5 w-32 mx-auto" />
        <Skeleton className="h-4 w-24 mx-auto" />
      </div>
      <div className="space-y-2">
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-5/6 mx-auto" />
      </div>
      <div className="flex justify-center space-x-2">
        <Skeleton className="h-6 w-16" />
        <Skeleton className="h-6 w-16" />
      </div>
    </div>
  )
}

