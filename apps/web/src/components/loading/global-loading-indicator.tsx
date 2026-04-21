"use client"

import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import { Skeleton } from '@/components/ui/skeleton'

export function GlobalLoadingIndicator() {
  const [isLoading, setIsLoading] = useState(false)
  const [loadingKey, setLoadingKey] = useState(0)
  const pathname = usePathname()

  useEffect(() => {
    // Show loading indicator when route changes
    setIsLoading(true)
    setLoadingKey(prev => prev + 1)

    // Hide loading indicator after a short delay to prevent flickering
    const timer = setTimeout(() => {
      setIsLoading(false)
    }, 300)

    return () => clearTimeout(timer)
  }, [pathname])

  if (!isLoading) return null

  return (
    <div className="fixed top-0 left-0 right-0 z-50 pointer-events-none">
      {/* Progress Bar */}
      <div className="h-1 bg-[var(--dark)]/80 backdrop-blur-sm">
        <div 
          key={loadingKey}
          className="h-full bg-gradient-to-r from-[var(--gold)] to-[var(--gold-light)] animate-pulse"
          style={{
            animation: 'slideIn 0.3s ease-out, pulse 1s ease-in-out infinite',
          }}
        />
      </div>

      {/* Loading Overlay for full screen loading */}
      <div className="fixed inset-0 bg-[var(--dark)]/20 backdrop-blur-sm flex items-center justify-center">
        <div className="bg-[var(--dark2)]/90 border border-[var(--border)] rounded-lg p-6 shadow-xl">
          <div className="flex items-center space-x-3">
            <div className="animate-spin">
              <div className="w-6 h-6 border-2 border-[var(--gold)] border-t-transparent rounded-full" />
            </div>
            <span className="text-[var(--text)] font-medium">Loading...</span>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes slideIn {
          from {
            transform: translateX(-100%);
          }
          to {
            transform: translateX(0);
          }
        }
      `}</style>
    </div>
  )
}

export function NavigationLoadingBar() {
  const [isLoading, setIsLoading] = useState(false)
  const [progress, setProgress] = useState(0)
  const pathname = usePathname()

  useEffect(() => {
    let progressInterval: NodeJS.Timeout
    let timeoutId: NodeJS.Timeout

    const startLoading = () => {
      setIsLoading(true)
      setProgress(0)
      
      // Simulate progress
      progressInterval = setInterval(() => {
        setProgress(prev => {
          if (prev >= 90) return prev
          return prev + Math.random() * 30
        })
      }, 100)

      // Complete loading
      timeoutId = setTimeout(() => {
        setProgress(100)
        setTimeout(() => {
          setIsLoading(false)
          setProgress(0)
        }, 200)
      }, 500)
    }

    startLoading()

    return () => {
      if (progressInterval) clearInterval(progressInterval)
      if (timeoutId) clearTimeout(timeoutId)
    }
  }, [pathname])

  if (!isLoading) return null

  return (
    <div className="fixed top-0 left-0 right-0 z-50 pointer-events-none">
      <div className="h-1 bg-[var(--dark)]/80 backdrop-blur-sm">
        <div 
          className="h-full bg-gradient-to-r from-[var(--gold)] to-[var(--gold-light)] transition-all duration-300 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  )
}

export function PageLoadingSkeleton() {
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
              <Skeleton className="h-8 w-20" />
              <Skeleton className="h-8 w-16" />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Skeleton */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-8">
          {/* Title Section */}
          <div className="space-y-4">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-4 w-96" />
          </div>

          {/* Content Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-[var(--dark2)]/30 rounded-lg border border-[var(--border)] p-6 space-y-4">
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6" />
                <Skeleton className="h-8 w-24" />
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  )
}

