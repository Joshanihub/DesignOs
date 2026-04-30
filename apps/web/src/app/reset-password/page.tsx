'use client'

import { useState, useEffect, Suspense } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { SkipLink } from '@/components/accessibility/skip-link'
import { useScreenReader } from '@/hooks/use-accessibility'

function ResetPasswordPageContent() {
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [tokenValid, setTokenValid] = useState<boolean | null>(null)
  const [token, setToken] = useState('')

  const searchParams = useSearchParams()
  const router = useRouter()
  const { announce } = useScreenReader()

  useEffect(() => {
    const resetToken = searchParams.get('token')
    
    if (!resetToken) {
      setError('Invalid reset link. Please request a new password reset.')
      setTokenValid(false)
      announce('Invalid reset link provided')
      return
    }

    setToken(resetToken)
    setTokenValid(true)
  }, [searchParams, announce])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)

    // Validate passwords match
    if (password !== confirmPassword) {
      setError('Passwords do not match')
      announce('Passwords do not match')
      setIsLoading(false)
      return
    }

    // Validate password strength
    if (password.length < 8) {
      setError('Password must be at least 8 characters long')
      announce('Password too short')
      setIsLoading(false)
      return
    }

    try {
      const response = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ token, password })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to reset password')
      }

      setSuccess(true)
      announce('Password reset successfully')
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred'
      setError(errorMessage)
      announce(`Password reset failed: ${errorMessage}`)
    } finally {
      setIsLoading(false)
    }
  }

  if (tokenValid === null) {
    return (
      <div className="min-h-[80vh] pt-20 flex items-center justify-center bg-gradient-to-br from-[var(--dark)] via-[var(--dark2)] to-[var(--dark)] px-4">
        <SkipLink />
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[var(--gold)] mx-auto"></div>
          <p className="mt-4 text-[var(--text)]">Validating reset link...</p>
        </div>
      </div>
    )
  }

  if (tokenValid === false) {
    return (
      <div className="min-h-[80vh] pt-20 flex items-center justify-center bg-gradient-to-br from-[var(--dark)] via-[var(--dark2)] to-[var(--dark)] px-4">
        <SkipLink />
        <div className="max-w-md w-full space-y-8 mx-auto text-center">
          <div className="bg-red-900/50 border border-red-500 text-red-200 px-4 py-3 rounded-lg">
            <p className="text-sm font-medium">{error}</p>
          </div>
          <Link 
            href="/forgot-password" 
            className="font-medium text-[var(--gold)] hover:text-[var(--gold-light)] transition-colors"
          >
            Request a new reset link
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-[80vh] pt-20 flex items-center justify-center bg-gradient-to-br from-[var(--dark)] via-[var(--dark2)] to-[var(--dark)] px-4">
      <SkipLink />
      
      <div className="max-w-md w-full space-y-8 mx-auto">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-white">
            Set new password
          </h2>
          <p className="mt-2 text-sm text-[var(--text-muted)]">
            Enter your new password below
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
              Password reset successful!
            </p>
            <p className="text-xs mb-4">
              Your password has been updated successfully. You can now sign in with your new password.
            </p>
            <Link 
              href="/sign-in" 
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg text-black bg-[var(--gold)] hover:bg-[var(--gold-light)] transition-colors"
            >
              Sign in
            </Link>
          </div>
        )}

        {!success && (
          <div className="w-full max-w-md">
            <div className="bg-[var(--dark2)]/30 rounded-lg border border-[var(--border)] p-6">
              <form onSubmit={handleSubmit}>
                <div className="mb-4">
                  <label htmlFor="password" className="block text-sm font-medium text-[var(--text)] mb-2">
                    New password
                  </label>
                  <input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-3 py-2 border border-[var(--border)] rounded-md bg-[var(--dark)] text-[var(--text)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[var(--gold)] transition-all duration-200"
                    placeholder="Enter new password"
                    required
                    disabled={isLoading}
                    minLength={8}
                  />
                  <p className="mt-1 text-xs text-[var(--text-muted)]">
                    Must be at least 8 characters long
                  </p>
                </div>

                <div className="mb-6">
                  <label htmlFor="confirmPassword" className="block text-sm font-medium text-[var(--text)] mb-2">
                    Confirm new password
                  </label>
                  <input
                    id="confirmPassword"
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full px-3 py-2 border border-[var(--border)] rounded-md bg-[var(--dark)] text-[var(--text)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[var(--gold)] transition-all duration-200"
                    placeholder="Confirm new password"
                    required
                    disabled={isLoading}
                    minLength={8}
                  />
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
                        Resetting password...
                      </div>
                    ) : (
                      'Reset password'
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Security Note */}
        <div className="text-center">
          <p className="text-xs text-[var(--text-muted)]">
            This reset link will expire in 1 hour for security reasons.
          </p>
        </div>
      </div>
    </div>
  )
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={
      <div className="min-h-[80vh] pt-20 flex items-center justify-center bg-gradient-to-br from-[var(--dark)] via-[var(--dark2)] to-[var(--dark)] px-4">
        <SkipLink />
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[var(--gold)] mx-auto"></div>
          <p className="mt-4 text-[var(--text)]">Loading...</p>
        </div>
      </div>
    }>
      <ResetPasswordPageContent />
    </Suspense>
  )
}

