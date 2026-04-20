'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { SkipLink } from '@/components/accessibility/skip-link'
import { useScreenReader } from '@/hooks/use-accessibility'
import { useUnifiedAuth } from '@/hooks/use-unified-auth'

export default function SignUpForm() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    agreeToTerms: false
  })
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [passwordErrors, setPasswordErrors] = useState<string[]>([])

  const router = useRouter()
  const { announce } = useScreenReader()

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }))

    // Clear errors when user starts typing
    if (error) {
      setError(null)
    }
    if (passwordErrors.length > 0 && name === 'password') {
      setPasswordErrors([])
    }
  }

  const validatePassword = (password: string): string[] => {
    const errors: string[] = []
    
    if (password.length < 8) {
      errors.push('Password must be at least 8 characters long')
    }
    
    if (password.length > 128) {
      errors.push('Password must be less than 128 characters long')
    }
    
    if (!/[A-Z]/.test(password)) {
      errors.push('Password must contain at least one uppercase letter')
    }
    
    if (!/[a-z]/.test(password)) {
      errors.push('Password must contain at least one lowercase letter')
    }
    
    if (!/\d/.test(password)) {
      errors.push('Password must contain at least one number')
    }
    
    if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
      errors.push('Password must contain at least one special character')
    }
    
    return errors
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)
    setPasswordErrors([])

    try {
      // Validate passwords match
      if (formData.password !== formData.confirmPassword) {
        throw new Error('Passwords do not match')
      }

      // Validate password strength
      const pwdErrors = validatePassword(formData.password)
      if (pwdErrors.length > 0) {
        setPasswordErrors(pwdErrors)
        throw new Error('Password does not meet security requirements')
      }

      // Create account with real authentication
      announce('Creating account...')
      
      const response = await fetch('/api/auth/sign-up', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          password: formData.password,
          agreeToTerms: formData.agreeToTerms
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Registration failed')
      }

      setSuccess(true)
      announce('Account created successfully!')
      
      // Redirect to dashboard after successful registration
      setTimeout(() => {
        router.push('/dashboard')
      }, 1500)

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred'
      setError(errorMessage)
      announce(`Registration failed: ${errorMessage}`)
      setIsLoading(false)
    }
  }

  const handleSocialLogin = async (provider: 'google' | 'github' | 'apple') => {
    try {
      setIsLoading(true)
      announce(`Initiating ${provider} sign up`)
      
      const response = await fetch(`/api/auth/${provider}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include'
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.error || `Failed to sign up with ${provider}`)
        announce(`Failed to sign up with ${provider}: ${data.error}`)
        setIsLoading(false)
        return
      }

      // Redirect to OAuth provider
      if (data.url) {
        window.location.href = data.url
      }
    } catch (error) {
      setError(`Failed to initiate ${provider} sign up`)
      announce(`Failed to initiate ${provider} sign up`)
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center bg-gradient-to-br from-[var(--dark)] via-[var(--dark2)] to-[var(--dark)] px-4">
      <SkipLink />
      
      <div className="max-w-md w-full space-y-8 mx-auto">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-[var(--text)]">
            Create your account
          </h2>
          <p className="mt-2 text-sm text-[var(--text-muted)]">
            Or{' '}
            <Link 
              href="/sign-in" 
              className="font-medium text-[var(--gold)] hover:text-[var(--gold-light)] transition-colors"
            >
              sign in to your existing account
            </Link>
          </p>
        </div>

        {/* Error Display */}
        {error && (
          <div className="bg-red-900/50 border border-red-500 text-red-200 px-4 py-3 rounded-lg">
            <p className="text-sm">
              {error}
            </p>
          </div>
        )}

        {/* Success Display */}
        {success && (
          <div className="bg-green-900/50 border border-green-500 text-green-200 px-4 py-3 rounded-lg">
            <p className="text-sm">
              Account created successfully! Redirecting...
            </p>
          </div>
        )}

        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div>
              <label htmlFor="name" className="sr-only">
                Full name
              </label>
              <input
                id="name"
                name="name"
                type="text"
                autoComplete="name"
                required
                className="appearance-none relative block w-full px-3 py-2 border border-[var(--border)] placeholder-[var(--text-muted)] text-[var(--text)] rounded-lg bg-[var(--dark2)] focus:outline-none focus:ring-2 focus:ring-[var(--gold)] focus:border-transparent sm:text-sm"
                placeholder="Full name"
                value={formData.name}
                onChange={handleInputChange}
                disabled={isLoading}
              />
            </div>

            <div>
              <label htmlFor="email" className="sr-only">
                Email address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                className="appearance-none relative block w-full px-3 py-2 border border-[var(--border)] placeholder-[var(--text-muted)] text-[var(--text)] rounded-lg bg-[var(--dark2)] focus:outline-none focus:ring-2 focus:ring-[var(--gold)] focus:border-transparent sm:text-sm"
                placeholder="Email address"
                value={formData.email}
                onChange={handleInputChange}
                disabled={isLoading}
              />
            </div>

            <div>
              <label htmlFor="password" className="sr-only">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="new-password"
                required
                className={`appearance-none relative block w-full px-3 py-2 border ${
                  passwordErrors.length > 0 ? 'border-red-500' : 'border-[var(--border)]'
                } placeholder-[var(--text-muted)] text-[var(--text)] rounded-lg bg-[var(--dark2)] focus:outline-none focus:ring-2 focus:ring-[var(--gold)] focus:border-transparent sm:text-sm`}
                placeholder="Password"
                value={formData.password}
                onChange={handleInputChange}
                disabled={isLoading}
              />
              
              {/* Password Errors */}
              {passwordErrors.length > 0 && (
                <div className="mt-2 text-xs text-red-400">
                  <ul className="list-disc list-inside space-y-1">
                    {passwordErrors.map((error, index) => (
                      <li key={index}>{error}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div>
              <label htmlFor="confirmPassword" className="sr-only">
                Confirm password
              </label>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                autoComplete="new-password"
                required
                className="appearance-none relative block w-full px-3 py-2 border border-[var(--border)] placeholder-[var(--text-muted)] text-[var(--text)] rounded-lg bg-[var(--dark2)] focus:outline-none focus:ring-2 focus:ring-[var(--gold)] focus:border-transparent sm:text-sm"
                placeholder="Confirm password"
                value={formData.confirmPassword}
                onChange={handleInputChange}
                disabled={isLoading}
              />
            </div>
          </div>

          <div className="flex items-center">
            <input
              id="agreeToTerms"
              name="agreeToTerms"
              type="checkbox"
              className="h-4 w-4 text-[var(--gold)] focus:ring-[var(--gold)] border-[var(--border)] rounded bg-[var(--dark2)]"
              checked={formData.agreeToTerms}
              onChange={handleInputChange}
              disabled={isLoading}
            />
            <label htmlFor="agreeToTerms" className="ml-2 block text-sm text-[var(--text-muted)]">
              I agree to the{' '}
              <Link 
                href="/terms-of-service" 
                className="text-[var(--gold)] hover:text-[var(--gold-light)] transition-colors"
                target="_blank"
              >
                Terms of Service
              </Link>{' '}
              and{' '}
              <Link 
                href="/privacy-policy" 
                className="text-[var(--gold)] hover:text-[var(--gold-light)] transition-colors"
                target="_blank"
              >
                Privacy Policy
              </Link>
            </label>
          </div>

          <div>
            <button
              type="submit"
              disabled={isLoading || !formData.agreeToTerms}
              className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-lg text-black bg-[var(--gold)] hover:bg-[var(--gold-light)] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[var(--gold)] disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
            >
              {isLoading ? (
                <div className="flex items-center">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Creating account...
                </div>
              ) : (
                'Create account'
              )}
            </button>
          </div>
        </form>

        {/* Social Login */}
        <div className="mt-6">
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-[var(--border)]"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-[var(--dark)] text-[var(--text-muted)]">Or sign up with</span>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-3">
            <button
              type="button"
              onClick={() => handleSocialLogin('google')}
              className="w-full inline-flex justify-center py-2 px-4 border border-[var(--border)] rounded-lg shadow-sm bg-[var(--dark2)] text-sm font-medium text-[var(--text)] hover:bg-[var(--dark)] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[var(--gold)] transition-all duration-200"
            >
              <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24" fill="currentColor">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
              </svg>
              Continue with Google
            </button>

            <button
              type="button"
              onClick={() => handleSocialLogin('github')}
              className="w-full inline-flex justify-center py-2 px-4 border border-[var(--border)] rounded-lg shadow-sm bg-[var(--dark2)] text-sm font-medium text-[var(--text)] hover:bg-[var(--dark)] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[var(--gold)] transition-all duration-200"
            >
              <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
              </svg>
              Continue with GitHub
            </button>

            <button
              type="button"
              onClick={() => handleSocialLogin('apple')}
              className="w-full inline-flex justify-center py-2 px-4 border border-[var(--border)] rounded-lg shadow-sm bg-[var(--dark2)] text-sm font-medium text-[var(--text)] hover:bg-[var(--dark)] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[var(--gold)] transition-all duration-200"
            >
              <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 24 24">
                <path d="M17.05 20.28c-.98.95-2.05.8-3.83.88-1.78.09-3.55.3-5.32.3-1.77 0-3.55-.21-5.32-.3-1.78-.08-2.85-.07-3.83.88-1.01.98-1.23 2.45-.87 4.06.36 1.61-.11 3.66-.11 3.66s.22 2.05-.11 3.66c-.36 1.61-.14 3.08.87 4.06zm-8.06-17.28c1.16.84 1.62 2.09 1.38 3.33-.24 1.23-1.11 2.21-2.35 2.45-1.24.24-2.49-.22-3.33-1.38-.84-1.16-.78-2.09.11-3.33.89-1.24 2.09-1.62 3.33-1.38 1.24.24 2.21 1.11 2.45 2.35.24 1.24-.22 2.49-1.38 3.33z"/>
              </svg>
              Continue with Apple
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
