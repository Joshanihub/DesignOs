import { Skeleton } from "@/components/ui/skeleton"

export function SkeletonForm() {
  return (
    <div className="space-y-6">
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

export function SkeletonAuthForm() {
  return (
    <div className="w-full max-w-md mx-auto space-y-6">
      <div className="text-center space-y-2">
        <Skeleton className="h-8 w-48 mx-auto bg-designos-shimmer" />
        <Skeleton className="h-4 w-64 mx-auto bg-designos-shimmer" />
      </div>
      
      <div className="space-y-4">
        <div className="space-y-2">
          <Skeleton className="h-4 w-16 bg-designos-shimmer" />
          <Skeleton className="h-10 w-full bg-designos-shimmer" />
        </div>
        <div className="space-y-2">
          <Skeleton className="h-4 w-20 bg-designos-shimmer" />
          <Skeleton className="h-10 w-full bg-designos-shimmer" />
        </div>
        <div className="flex items-center justify-between">
          <Skeleton className="h-4 w-32 bg-designos-shimmer" />
          <Skeleton className="h-4 w-24 bg-designos-shimmer" />
        </div>
        <Skeleton className="h-10 w-full bg-designos-shimmer" />
      </div>
      
      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <Skeleton className="h-px w-full bg-designos-shimmer" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <Skeleton className="h-4 w-16 bg-designos-shimmer" />
        </div>
      </div>
      
      <div className="space-y-2">
        <Skeleton className="h-10 w-full bg-designos-shimmer" />
        <Skeleton className="h-10 w-full bg-designos-shimmer" />
      </div>
    </div>
  )
}

export function SkeletonSettingsForm() {
  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <Skeleton className="h-6 w-32 bg-designos-shimmer" />
        <Skeleton className="h-4 w-full bg-designos-shimmer" />
        <Skeleton className="h-4 w-5/6 bg-designos-shimmer" />
      </div>
      
      <div className="space-y-6">
        <div className="space-y-3">
          <Skeleton className="h-5 w-24 bg-designos-shimmer" />
          <Skeleton className="h-10 w-full max-w-md bg-designos-shimmer" />
        </div>
        
        <div className="space-y-3">
          <Skeleton className="h-5 w-28 bg-designos-shimmer" />
          <Skeleton className="h-10 w-full max-w-md bg-designos-shimmer" />
        </div>
        
        <div className="space-y-3">
          <Skeleton className="h-5 w-20 bg-designos-shimmer" />
          <Skeleton className="h-24 w-full max-w-md bg-designos-shimmer" />
          <Skeleton className="h-5 w-20" />
          <Skeleton className="h-24 w-full max-w-md" />
        </div>
        
        <div className="flex items-center space-x-3">
          <Skeleton className="h-5 w-5" />
          <div className="space-y-1">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-3 w-48" />
          </div>
        </div>
        
        <div className="space-y-3">
          <Skeleton className="h-5 w-36" />
          <div className="space-y-2">
            <Skeleton className="h-4 w-4" />
            <Skeleton className="h-4 w-40" />
          </div>
        </div>
      </div>
      
      <div className="flex items-center space-x-4 pt-4">
        <Skeleton className="h-10 w-24" />
        <Skeleton className="h-10 w-20" />
      </div>
    </div>
  )
}

