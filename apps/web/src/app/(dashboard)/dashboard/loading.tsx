import { SkeletonCanvas, SkeletonLayerPanel, SkeletonPropertiesPanel } from '@/components/loading'
import { Skeleton } from '@/components/ui/skeleton'

export default function DashboardLoading() {
  return (
    <div className="min-h-screen bg-[var(--dark)] text-[var(--text)]">
      {/* Header Skeleton */}
      <header className="border-b border-[var(--border)] bg-[var(--dark2)]/50 backdrop-blur-sm">
        <div className="flex items-center justify-between h-16 px-6">
          <div className="flex items-center gap-4">
            <Skeleton className="h-6 w-24" />
            <div className="hidden md:flex items-center gap-2">
              <div className="w-2 h-2 bg-gold/20 rounded-full" />
              <Skeleton className="h-4 w-32" />
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <Skeleton className="h-8 w-20 hidden md:block" />
            <Skeleton className="h-8 w-24 hidden md:block" />
            <div className="flex items-center gap-1 bg-[var(--dark)] border border-[var(--border)] rounded-lg p-1">
              <Skeleton className="h-6 w-6" />
              <Skeleton className="h-6 w-6" />
            </div>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar Skeleton */}
        <aside className="w-64 border-r border-[var(--border)] bg-[var(--dark2)]/30 min-h-screen p-4">
          <div className="space-y-6">
            <div className="space-y-2">
              <Skeleton className="h-4 w-16" />
              <div className="space-y-1">
                {[...Array(5)].map((_, i) => (
                  <Skeleton key={i} className="h-8 w-full" />
                ))}
              </div>
            </div>
            
            <div className="space-y-2">
              <Skeleton className="h-4 w-20" />
              <div className="space-y-1">
                {[...Array(3)].map((_, i) => (
                  <Skeleton key={i} className="h-8 w-full" />
                ))}
              </div>
            </div>
          </div>
        </aside>

        {/* Main Content Skeleton */}
        <div className="flex-1 flex">
          {/* Canvas Area */}
          <div className="flex-1 relative">
            <SkeletonCanvas />
          </div>

          {/* Right Panel */}
          <div className="w-80 border-l border-[var(--border)] bg-[var(--dark2)]/30">
            {/* Tab Navigation */}
            <div className="border-b border-[var(--border)]">
              <div className="flex">
                <Skeleton className="h-10 w-20" />
                <Skeleton className="h-10 w-24" />
                <Skeleton className="h-10 w-28" />
              </div>
            </div>

            {/* Panel Content */}
            <div className="h-[calc(100vh-4rem)]">
              {/* Layers Panel */}
              <div className="h-full">
                <SkeletonLayerPanel />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

