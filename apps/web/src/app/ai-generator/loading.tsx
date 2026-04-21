import { SkeletonAIGenerator, SkeletonGenerationProgress } from '@/components/loading'
import { Skeleton } from '@/components/ui/skeleton'

export default function AIGeneratorLoading() {
  return (
    <div className="min-h-screen bg-[var(--dark)] text-[var(--text)]">
      {/* Header Skeleton */}
      <header className="border-b border-[var(--border)] bg-[var(--dark2)]/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-4">
              <Skeleton className="h-8 w-8" />
              <Skeleton className="h-6 w-32" />
            </div>
            
            <div className="flex items-center gap-3">
              <Skeleton className="h-8 w-20 hidden sm:block" />
              <Skeleton className="h-8 w-16" />
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Generator Area */}
          <div className="lg:col-span-2 space-y-6">
            {/* Input Section */}
            <div className="bg-[var(--dark2)]/30 rounded-lg border border-[var(--border)] p-6">
              <div className="space-y-4">
                <Skeleton className="h-6 w-32" />
                <Skeleton className="h-24 w-full" />
                <div className="flex gap-3">
                  <Skeleton className="h-10 w-24" />
                  <Skeleton className="h-10 w-32" />
                </div>
              </div>
            </div>

            {/* Generation Progress */}
            <div className="bg-[var(--dark2)]/30 rounded-lg border border-[var(--border)] p-6">
              <SkeletonGenerationProgress />
            </div>

            {/* Generated Output */}
            <div className="bg-[var(--dark2)]/30 rounded-lg border border-[var(--border)] p-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Skeleton className="h-6 w-24" />
                  <div className="flex gap-2">
                    <Skeleton className="h-8 w-20" />
                    <Skeleton className="h-8 w-16" />
                  </div>
                </div>
                
                {/* Preview Area */}
                <div className="bg-[var(--dark)] rounded-lg border border-[var(--border)] h-96">
                  <div className="w-full h-full flex items-center justify-center">
                    <div className="text-center space-y-4">
                      <Skeleton className="h-12 w-12 mx-auto rounded-full" />
                      <Skeleton className="h-4 w-48 mx-auto" />
                    </div>
                  </div>
                </div>

                {/* Export Options */}
                <div className="flex gap-2">
                  <Skeleton className="h-8 w-20" />
                  <Skeleton className="h-8 w-16" />
                  <Skeleton className="h-8 w-24" />
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Design Options */}
            <div className="bg-[var(--dark2)]/30 rounded-lg border border-[var(--border)] p-6">
              <div className="space-y-6">
                <Skeleton className="h-6 w-32" />
                
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-20" />
                    <div className="grid grid-cols-2 gap-2">
                      {[...Array(6)].map((_, i) => (
                        <Skeleton key={i} className="h-8" />
                      ))}
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-24" />
                    <div className="space-y-2">
                      {[...Array(4)].map((_, i) => (
                        <Skeleton key={i} className="h-8 w-full" />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Recent Designs */}
            <div className="bg-[var(--dark2)]/30 rounded-lg border border-[var(--border)] p-6">
              <div className="space-y-4">
                <Skeleton className="h-6 w-28" />
                <div className="space-y-3">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="flex items-center gap-3">
                      <Skeleton className="h-12 w-12 rounded" />
                      <div className="flex-1 space-y-2">
                        <Skeleton className="h-4 w-20" />
                        <Skeleton className="h-3 w-16" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}

