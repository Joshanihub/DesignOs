'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { SkipLink } from '@/components/accessibility/skip-link'
import { useScreenReader } from '@/hooks/use-accessibility'
import { Navigation } from '@/components/navigation'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  const router = useRouter()
  const { announce } = useScreenReader()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)

    try {
      const response = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to send reset email')
      }

      setSuccess(true)
      announce('Password reset email sent successfully')
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred'
      setError(errorMessage)
      announce(`Failed to send reset email: ${errorMessage}`)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <>
      <SkipLink />
      <Navigation />
      <div className="pt-20 min-h-[80vh] flex items-center justify-center bg-gradient-to-br from-[var(--dark)] via-[var(--dark2)] to-[var(--dark)] px-4">
      
      <div className="max-w-md w-full space-y-8 mx-auto">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-white">
            Reset your password
          </h2>
          <p className="mt-2 text-sm text-[var(--text-muted)]">
            Or{' '}
            <Link 
              href="/sign-in" 
              className="font-medium text-[var(--gold)] hover:text-[var(--gold-light)] transition-colors"
            >
              back to sign in
            </Link>
          </p>
        </div>

        {/* Error Display */}
        {error && (
          <div className="bg-red-900/50 border border-red-500 text-red-200 px-4 py-3 rounded-lg">
            <p className="text-sm">{error}</p>
          </div>
        )}

        {/* Success Display */}
        {success && (
          <div className="bg-green-900/50 border border-green-500 text-green-200 px-4 py-3 rounded-lg">
            <p className="text-sm font-medium mb-2">
              Check your email for a reset link
            </p>
            <p className="text-xs">
              We've sent a password reset link to your email address. 
              The link will expire in 1 hour.
            </p>
          </div>
        )}

        {!success && (
          <div className="w-full max-w-md">
            <div className="bg-[var(--dark2)]/30 rounded-lg border border-[var(--border)] p-6">
              <form onSubmit={handleSubmit}>
                <div className="mb-6">
                  <label htmlFor="email" className="block text-sm font-medium text-[var(--text)] mb-2">
                    Email address
                  </label>
                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3 py-2 border border-[var(--border)] rounded-md bg-[var(--dark)] text-[var(--text)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[var(--gold)] transition-all duration-200"
                    placeholder="Enter your email"
                    required
                    disabled={isLoading}
                  />
                  <p className="mt-2 text-xs text-[var(--text-muted)]">
                    Enter the email address associated with your account.
                  </p>
                </div>

                <div>
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-lg text-black bg-[var(--gold)] hover:bg-[var(--gold-light)] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[var(--gold)] disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
                  >
                    {isLoading ? (
                      <div className="flex items-center">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        Sending reset link...
                      </div>
                    ) : (
                      'Send reset link'
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Instructions */}
        <div className="text-center">
          <p className="text-xs text-[var(--text-muted)]">
            If you don't receive an email within a few minutes, check your spam folder.
          </p>
        </div>
        </div>
      </div>
    </>
  )
}

