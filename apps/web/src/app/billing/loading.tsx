import { SkeletonCard } from '@/components/loading'
import { Skeleton } from '@/components/ui/skeleton'

export default function BillingLoading() {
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

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Current Plan */}
        <div className="mb-8">
          <Skeleton className="h-6 w-32 mb-4" />
          <div className="bg-[var(--dark2)]/30 rounded-lg border border-[var(--border)] p-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
              <div>
                <Skeleton className="h-5 w-24 mb-2" />
                <Skeleton className="h-4 w-32 mb-1" />
                <Skeleton className="h-4 w-48" />
              </div>
              <div className="mt-4 sm:mt-0">
                <Skeleton className="h-10 w-24" />
              </div>
            </div>
          </div>
        </div>

        {/* Pricing Plans */}
        <div className="mb-8">
          <Skeleton className="h-6 w-40 mb-4" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Free Plan */}
            <div className="bg-[var(--dark2)]/30 rounded-lg border border-[var(--border)] p-6">
              <div className="text-center space-y-4">
                <Skeleton className="h-6 w-20 mx-auto" />
                <Skeleton className="h-8 w-16 mx-auto" />
                <Skeleton className="h-4 w-32 mx-auto" />
                <div className="space-y-2">
                  {[...Array(5)].map((_, i) => (
                    <Skeleton key={i} className="h-4 w-full" />
                  ))}
                </div>
                <Skeleton className="h-10 w-full" />
              </div>
            </div>

            {/* Pro Plan */}
            <div className="bg-[var(--dark2)]/30 rounded-lg border border-[var(--border)] p-6 relative">
              <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                <Skeleton className="h-6 w-16" />
              </div>
              <div className="text-center space-y-4 pt-3">
                <Skeleton className="h-6 w-20 mx-auto" />
                <Skeleton className="h-8 w-16 mx-auto" />
                <Skeleton className="h-4 w-32 mx-auto" />
                <div className="space-y-2">
                  {[...Array(7)].map((_, i) => (
                    <Skeleton key={i} className="h-4 w-full" />
                  ))}
                </div>
                <Skeleton className="h-10 w-full" />
              </div>
            </div>

            {/* Enterprise Plan */}
            <div className="bg-[var(--dark2)]/30 rounded-lg border border-[var(--border)] p-6">
              <div className="text-center space-y-4">
                <Skeleton className="h-6 w-28 mx-auto" />
                <Skeleton className="h-8 w-20 mx-auto" />
                <Skeleton className="h-4 w-40 mx-auto" />
                <div className="space-y-2">
                  {[...Array(8)].map((_, i) => (
                    <Skeleton key={i} className="h-4 w-full" />
                  ))}
                </div>
                <Skeleton className="h-10 w-full" />
              </div>
            </div>
          </div>
        </div>

        {/* Billing History */}
        <div>
          <Skeleton className="h-6 w-32 mb-4" />
          <div className="bg-[var(--dark2)]/30 rounded-lg border border-[var(--border)] p-6">
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="flex items-center justify-between py-3 border-b border-[var(--border)] last:border-0">
                  <div>
                    <Skeleton className="h-4 w-32 mb-1" />
                    <Skeleton className="h-3 w-24" />
                  </div>
                  <div className="text-right">
                    <Skeleton className="h-4 w-16 mb-1" />
                    <Skeleton className="h-3 w-20" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}

