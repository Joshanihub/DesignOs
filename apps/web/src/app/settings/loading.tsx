import { SkeletonSettingsForm } from '@/components/loading'
import { Skeleton } from '@/components/ui/skeleton'

export default function SettingsLoading() {
  return (
    <div className="min-h-screen bg-[var(--dark)] text-[var(--text)]">
      {/* Header Skeleton */}
      <header className="border-b border-[var(--border)] bg-[var(--dark2)]/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-4">
              <Skeleton className="h-8 w-8" />
              <Skeleton className="h-6 w-24" />
            </div>
            
            <div className="flex items-center gap-3">
              <Skeleton className="h-10 w-20" />
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Page Title */}
        <div className="mb-8">
          <Skeleton className="h-8 w-32 mb-2" />
          <Skeleton className="h-4 w-64" />
        </div>

        {/* Settings Navigation */}
        <div className="flex flex-col sm:flex-row gap-8">
          {/* Sidebar Navigation */}
          <div className="w-full sm:w-64">
            <div className="bg-[var(--dark2)]/30 rounded-lg border border-[var(--border)] p-4">
              <div className="space-y-2">
                {[...Array(6)].map((_, i) => (
                  <Skeleton key={i} className="h-10 w-full" />
                ))}
              </div>
            </div>
          </div>

          {/* Settings Content */}
          <div className="flex-1">
            <div className="bg-[var(--dark2)]/30 rounded-lg border border-[var(--border)] p-6">
              <SkeletonSettingsForm />
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}

