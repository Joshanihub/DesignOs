'use client'

import { useEffect } from 'react'
import Link from 'next/link'

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    // Log the error to an error reporting service
    console.error(error)
  }, [error])

  return (
    <div className="min-h-screen flex items-center justify-center bg-dark text-text">
      <div className="text-center">
        <h1 className="text-6xl font-bold text-gold mb-4">Something went wrong!</h1>
        <h2 className="text-2xl font-semibold mb-4">Error occurred</h2>
        <p className="text-text-muted mb-8">We apologize for the inconvenience.</p>
        <div className="space-x-4">
          <button
            onClick={reset}
            className="inline-flex items-center px-6 py-3 bg-gold hover:bg-gold-light text-dark font-medium rounded-lg transition-colors"
          >
            Try again
          </button>
          <Link 
            href="/" 
            className="inline-flex items-center px-6 py-3 border border-gold text-gold hover:bg-gold hover:text-dark font-medium rounded-lg transition-colors"
          >
            Go Home
          </Link>
        </div>
      </div>
    </div>
  )
}

