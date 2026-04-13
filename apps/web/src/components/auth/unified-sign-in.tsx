'use client'

import { useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { SkipLink } from '@/components/accessibility/skip-link'
import { useScreenReader } from '@/hooks/use-accessibility'
import { useUnifiedAuth } from '@/hooks/use-unified-auth'
import { 
  Mail, 
  Lock, 
  Chrome, 
  Github, 
  Apple,
  ArrowRight,
  User,
  Shield,
  Zap
} from 'lucide-react'

interface AuthMethod {
  id: string
  name: string
  icon: React.ReactNode
  description: string
  action: () => void
  primary?: boolean
}

export default function UnifiedSignIn() {
  const [isLoading, setIsLoading] = useState(false)
  const [selectedMethod, setSelectedMethod] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  
  const router = useRouter()
  const searchParams = useSearchParams()
  const { announce } = useScreenReader()
  const { isSignedIn, user } = useUnifiedAuth()
  
  const urlError = searchParams.get('error')
  const message = searchParams.get('message')

  const authMethods: AuthMethod[] = [
    {
      id: 'email',
      name: 'Email & Password',
      icon: <Mail className="w-5 h-5" />,
      description: 'Sign in with your email address and password',
      primary: true,
      action: () => handleEmailSignIn()
    },
    {
      id: 'google',
      name: 'Google',
      icon: <Chrome className="w-5 h-5" />,
      description: 'Sign in with your Google account',
      action: () => handleOAuthSignIn('google')
    },
    {
      id: 'github',
      name: 'GitHub',
      icon: <Github className="w-5 h-5" />,
      description: 'Sign in with your GitHub account',
      action: () => handleOAuthSignIn('github')
    },
    {
      id: 'apple',
      name: 'Apple',
      icon: <Apple className="w-5 h-5" />,
      description: 'Sign in with your Apple ID',
      action: () => handleOAuthSignIn('apple')
    }
  ]

  // If already signed in, redirect to onboarding (unless already completed)
  if (isSignedIn && user) {
    // Check if user has completed onboarding
    if (!user.hasCompletedOnboarding) {
      router.push('/onboarding')
      return null
    }
    // If already completed onboarding, go to dashboard
    router.push('/dashboard')
    return null
  }

  const handleEmailSignIn = () => {
    setSelectedMethod('email')
    // TODO: Implement email sign-in form or redirect to existing auth flow
    announce('Email sign-in form coming soon')
  }

  const handleOAuthSignIn = async (provider: string) => {
    setIsLoading(true)
    setError(null)
    setSelectedMethod(provider)
    
    try {
      announce(`Initiating ${provider} sign in`)
      
      const response = await fetch(`/api/auth/${provider}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json'
        }
      })

      if (response.ok) {
        const data = await response.json()
        if (data.url) {
          announce(`Redirecting to ${provider} for authentication`)
          window.location.href = data.url
        } else {
          throw new Error('No authentication URL received')
        }
      } else {
        throw new Error('Failed to initiate authentication')
      }
    } catch (error) {
      // Log error securely in production monitoring
      setError(`Failed to sign in with ${provider}`)
      announce(`Failed to sign in with ${provider}`)
      setIsLoading(false)
      setSelectedMethod(null)
    }
  }

  return (
    <div className="min-h-screen bg-[var(--dark)] flex items-center justify-center p-4">
      <SkipLink />
      
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center mb-4">
            <div className="w-12 h-12 bg-[var(--gold)] rounded-lg flex items-center justify-center">
              <Zap className="w-6 h-6 text-white" />
            </div>
          </div>
          
          <h1 className="text-3xl font-bold text-[var(--text)] mb-2">
            Welcome to DesignOS
          </h1>
          
          <p className="text-[var(--text-muted)] mb-6">
            Choose your preferred sign-in method
          </p>
        </div>

        {/* Error Display */}
        {urlError && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-lg">
            <p className="text-red-400 text-sm">
              {urlError === 'oauth_callback_failed' && 'OAuth authentication failed. Please try again.'}
              {urlError === 'user_creation_failed' && 'Failed to create account. Please try again.'}
              {urlError === 'invalid_state' && 'Security error. Please try again.'}
              {urlError === 'missing_oauth_params' && 'Authentication parameters missing. Please try again.'}
              {!['oauth_callback_failed', 'user_creation_failed', 'invalid_state', 'missing_oauth_params'].includes(urlError) && 
                `Authentication error: ${urlError}`
              }
            </p>
          </div>
        )}

        {/* Message Display */}
        {message && (
          <div className="mb-6 p-4 bg-green-500/10 border border-green-500/20 rounded-lg">
            <p className="text-green-400 text-sm">
              {message === 'account-deleted' && 'Your account has been successfully deleted.'}
              {message === 'email_verified' && 'Your email has been verified. You can now sign in.'}
              {message === 'password_reset' && 'Your password has been reset. You can now sign in.'}
              {!['account-deleted', 'email_verified', 'password_reset'].includes(message) && 
                message
              }
            </p>
          </div>
        )}

        {/* Authentication Methods */}
        <div className="space-y-4">
          {/* Primary Method - Email */}
          <div className="bg-[var(--mid)] p-6 rounded-lg border border-[var(--border)]">
            <button
              onClick={handleEmailSignIn}
              disabled={isLoading}
              className="w-full flex items-center justify-between p-4 hover:bg-[var(--gold)]/10 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              aria-label="Sign in with email and password"
            >
              <div className="flex items-center space-x-3">
                <Mail className="w-5 h-5 text-[var(--text)]" />
                <div className="text-left">
                  <div className="font-semibold text-[var(--text)]">Email & Password</div>
                  <div className="text-sm text-[var(--text-muted)]">Traditional sign in method</div>
                </div>
              </div>
              
              <ArrowRight className="w-5 h-5 text-[var(--text)]" />
            </button>
          </div>

          {/* Divider */}
          <div className="flex items-center space-x-4 my-6">
            <div className="flex-1 h-px bg-[var(--border)]"></div>
            <span className="text-sm text-[var(--text-muted)] px-2">OR</span>
            <div className="flex-1 h-px bg-[var(--border)]"></div>
          </div>

          {/* OAuth Methods */}
          <div className="space-y-3">
            <h2 className="text-lg font-semibold text-[var(--text)] text-center mb-4">
              Quick Sign In
            </h2>
            
            <div className="grid grid-cols-1 gap-3">
              {authMethods.filter(method => method.id !== 'email').map((method) => (
                <button
                  key={method.id}
                  onClick={() => method.action()}
                  disabled={isLoading}
                  className="w-full flex items-center justify-center space-x-3 p-4 bg-[var(--mid)] hover:bg-[var(--gold)]/10 border border-[var(--border)] rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  aria-label={`Sign in with ${method.name}`}
                >
                  {method.icon}
                  <span className="font-medium text-[var(--text)]">{method.name}</span>
                  
                  {isLoading && selectedMethod === method.id && (
                    <div className="w-4 h-4 border-2 border-[var(--gold)] border-t-transparent animate-spin"></div>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Sign Up Link */}
        <div className="text-center mt-6">
          <p className="text-[var(--text-muted)]">
            Don't have an account?{' '}
            <button
              onClick={() => router.push('/sign-up')}
              className="text-[var(--gold)] hover:text-[var(--gold)]/80 font-medium transition-colors"
              aria-label="Create a new account"
            >
              Sign up
            </button>
          </p>
        </div>

        {/* Footer Links */}
        <div className="text-center mt-8 space-y-2">
          <div className="flex items-center justify-center space-x-4 text-sm text-[var(--text-muted)]">
            <button
              onClick={() => router.push('/forgot-password')}
              className="hover:text-[var(--text)] transition-colors"
              aria-label="Reset your password"
            >
              Forgot password?
            </button>
            
            <span className="text-[var(--border)]">•</span>
            
            <button
              onClick={() => {
                announce('Help documentation coming soon')
                // TODO: Create help page or redirect to documentation
              }}
              className="hover:text-[var(--text)] transition-colors"
              aria-label="Get help with sign in"
            >
              Need help?
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
