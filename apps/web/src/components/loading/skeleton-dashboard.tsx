import { Skeleton } from "@/components/ui/skeleton"

// Removed unused SkeletonDashboard component to prevent confusion with AI Generator loading states

export function SkeletonCanvas() {
  return (
    <div className="flex-1 relative overflow-hidden bg-[var(--dark)]">
      <div className="absolute inset-4 rounded-lg border border-[var(--border)] bg-[var(--dark2)]">
        <div className="w-full h-full flex items-center justify-center">
          <div className="text-center space-y-4">
            <Skeleton className="h-16 w-16 rounded-full mx-auto" />
            <Skeleton className="h-6 w-64 mx-auto" />
            <Skeleton className="h-4 w-48 mx-auto" />
            <div className="flex justify-center gap-2">
              <Skeleton className="h-8 w-24" />
              <Skeleton className="h-8 w-20" />
            </div>
          </div>
        </div>
      </div>
      
      {/* Canvas overlay elements */}
      <div className="absolute top-8 left-8 space-y-2">
        <Skeleton className="h-6 w-20" />
        <Skeleton className="h-4 w-16" />
      </div>
      
      <div className="absolute top-8 right-8 space-y-2">
        <Skeleton className="h-8 w-8" />
        <Skeleton className="h-8 w-8" />
        <Skeleton className="h-8 w-8" />
      </div>
    </div>
  )
}

export function SkeletonLayerPanel() {
  return (
    <div className="space-y-1">
      {[...Array(8)].map((_, i) => (
        <div key={i} className="flex items-center gap-2 p-2">
          <Skeleton className="h-4 w-4" />
          <Skeleton className="h-4 w-32" />
          <div className="flex gap-1">
            <Skeleton className="h-3 w-3" />
            <Skeleton className="h-3 w-3" />
          </div>
        </div>
      ))}
    </div>
  )
}

export function SkeletonPropertiesPanel() {
  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <Skeleton className="h-3 w-32" />
        <div className="space-y-3">
          <div className="space-y-2">
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-8 w-full" />
          </div>
          <div className="space-y-2">
            <Skeleton className="h-4 w-16" />
            <Skeleton className="h-8 w-full" />
          </div>
          <div className="space-y-2">
            <Skeleton className="h-4 w-24" />
            <div className="grid grid-cols-3 gap-2">
              <Skeleton className="h-8" />
              <Skeleton className="h-8" />
              <Skeleton className="h-8" />
            </div>
          </div>
        </div>
      </div>
      
      <div className="space-y-4">
        <Skeleton className="h-3 w-28" />
        <div className="grid grid-cols-2 gap-2">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-8" />
          ))}
        </div>
      </div>
    </div>
  )
}

