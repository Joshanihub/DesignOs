import { SkeletonAuthForm } from '@/components/loading'
import { Skeleton } from '@/components/ui/skeleton'

export default function SignInLoading() {
  return (
    <div className="min-h-screen bg-[var(--dark)] text-[var(--text)] flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        {/* Logo and Title */}
        <div className="text-center mb-8">
          <Skeleton className="h-12 w-12 mx-auto mb-4" />
          <Skeleton className="h-6 w-32 mx-auto mb-2" />
          <Skeleton className="h-4 w-48 mx-auto" />
        </div>

        {/* Form */}
        <div className="bg-[var(--dark2)]/30 rounded-lg border border-[var(--border)] p-6">
          <SkeletonAuthForm />
        </div>

        {/* Footer Links */}
        <div className="mt-6 text-center space-y-2">
          <Skeleton className="h-4 w-48 mx-auto" />
          <Skeleton className="h-4 w-32 mx-auto" />
        </div>
      </div>
    </div>
  )
}

