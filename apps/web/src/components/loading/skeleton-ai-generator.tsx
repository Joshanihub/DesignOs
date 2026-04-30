import { Skeleton } from "@/components/ui/skeleton"

export function SkeletonAIGenerator() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-[var(--dark)] via-[var(--dark2)] to-[var(--dark)] text-[var(--text)]">
      {/* Header Skeleton */}
      <header className="border-b border-white/10 backdrop-blur-lg bg-black/20">
        <div className="max-w-screen-2xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Skeleton className="h-8 w-8 rounded-lg" />
                <Skeleton className="h-5 w-48" />
              </div>
              <div className="flex items-center gap-1">
                <Skeleton className="h-3 w-3" />
                <Skeleton className="h-3 w-32" />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Skeleton className="h-8 w-16" />
              <Skeleton className="h-8 w-20" />
              <Skeleton className="h-8 w-20" />
            </div>
          </div>
        </div>
      </header>

      {/* Main Layout Skeleton */}
      <div className="flex h-[calc(100vh-60px)]">
        {/* Left Sidebar */}
        <div className="w-96 border-r border-white/10 flex flex-col">
          {/* Tabs */}
          <div className="grid w-full grid-cols-3 bg-black/30 border-b border-white/10">
            {[...Array(3)].map((_, i) => (
              <Skeleton key={i} className="h-10 mx-1" />
            ))}
          </div>

          {/* AI Studio Tab Content */}
          <div className="flex-1 flex flex-col p-4 space-y-4 overflow-hidden">
            {/* Design Mode */}
            <div>
              <Skeleton className="h-4 w-24 mb-2" />
              <div className="grid grid-cols-2 gap-2">
                {[...Array(6)].map((_, i) => (
                  <Skeleton key={i} className="h-8" />
                ))}
              </div>
            </div>

            {/* Prompt Input */}
            <div className="flex-1 flex flex-col">
              <Skeleton className="h-4 w-32 mb-2" />
              <Skeleton className="h-24 w-full" />
              
              {/* Quick Prompts */}
              <div className="mt-2">
                <Skeleton className="h-3 w-24 mb-2" />
                <div className="space-y-1">
                  {[...Array(2)].map((_, i) => (
                    <Skeleton key={i} className="h-8 w-full" />
                  ))}
                </div>
              </div>
            </div>

            {/* Style Chips */}
            <div>
              <Skeleton className="h-4 w-20 mb-2" />
              <div className="flex flex-wrap gap-1">
                {[...Array(8)].map((_, i) => (
                  <Skeleton key={i} className="h-6 w-16" />
                ))}
              </div>
            </div>

            {/* Advanced Controls */}
            <div className="space-y-4">
              <div>
                <Skeleton className="h-4 w-28 mb-2" />
                <Skeleton className="h-2 w-full" />
              </div>
              <div>
                <Skeleton className="h-4 w-32 mb-2" />
                <Skeleton className="h-2 w-full" />
              </div>
            </div>

            {/* Generate Button */}
            <Skeleton className="h-12 w-full" />
          </div>
        </div>

        {/* Main Content Area */}
        <main className="flex-1 flex">
          {/* Canvas Area */}
          <div className="flex-1 relative">
            {/* Toolbar */}
            <div className="h-12 border-b border-white/10 bg-black/20 flex items-center justify-between px-4">
              <div className="flex items-center gap-3">
                <Skeleton className="h-8 w-20" />
                <Skeleton className="h-8 w-16" />
                <Skeleton className="h-8 w-12" />
              </div>
              <div className="flex items-center gap-3">
                <Skeleton className="h-8 w-16" />
                <Skeleton className="h-8 w-16" />
                <Skeleton className="h-8 w-16" />
              </div>
            </div>

            {/* Preview Area */}
            <div className="h-[calc(100%-3rem)] relative">
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center space-y-4">
                  <Skeleton className="h-16 w-16 rounded-full mx-auto" />
                  <Skeleton className="h-6 w-48" />
                  <Skeleton className="h-4 w-64" />
                  <div className="flex justify-center gap-2">
                    <Skeleton className="h-8 w-24" />
                    <Skeleton className="h-8 w-20" />
                  </div>
                </div>
              </div>
              
              {/* Device Preview Frame */}
              <div className="absolute inset-8 border border-white/10 rounded-lg bg-[var(--dark2)]/5">
                <div className="w-full h-full flex items-center justify-center">
                  <Skeleton className="h-32 w-48" />
                </div>
              </div>
            </div>
          </div>

          {/* Right Sidebar - Gallery */}
          <div className="w-80 border-l border-white/10 flex flex-col">
            <div className="p-4 border-b border-white/10">
              <Skeleton className="h-5 w-24" />
            </div>
            <div className="flex-1 overflow-y-auto p-4">
              <div className="space-y-3">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="bg-[var(--dark2)]/5 border border-white/10 rounded-lg p-3 space-y-2">
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-3 w-1/2" />
                    <Skeleton className="h-2 w-full" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}

export function SkeletonDesignPreview() {
  return (
    <div className="w-full h-full bg-[var(--dark2)] rounded-lg shadow-lg">
      <div className="h-8 bg-[var(--dark2)] rounded-t-lg flex items-center px-2 space-x-2">
        <Skeleton className="h-3 w-3 rounded-full" />
        <Skeleton className="h-3 w-3 rounded-full" />
        <Skeleton className="h-3 w-3 rounded-full" />
      </div>
      <div className="p-8 space-y-4">
        <Skeleton className="h-8 w-3/4" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
        <div className="grid grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="space-y-2">
              <Skeleton className="h-20 w-full" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-3 w-1/2" />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export function SkeletonGenerationProgress() {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-4 w-16" />
      </div>
      <Skeleton className="h-2 w-full" />
      <div className="space-y-2">
        <Skeleton className="h-3 w-48" />
        <Skeleton className="h-3 w-64" />
        <Skeleton className="h-3 w-56" />
      </div>
    </div>
  )
}

export function SkeletonShuffleOptions() {
  return (
    <div className="space-y-3">
      {[...Array(5)].map((_, i) => (
        <div key={i} className="flex items-center justify-between p-3 bg-[var(--dark2)]/5 border border-white/10 rounded-lg">
          <div className="flex items-center space-x-3">
            <Skeleton className="h-8 w-8 rounded" />
            <div>
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-3 w-32" />
            </div>
          </div>
          <Skeleton className="h-8 w-20" />
        </div>
      ))}
    </div>
  )
}

