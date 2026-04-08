"use client"

import { ClerkSignUpWithConsent } from '@/components/auth/clerk-sign-up-with-consent'
import { SkipLink } from '@/components/accessibility/skip-link'
import { AuthNavigation } from '@/components/navigation'
import { useScreenReader } from '@/hooks/use-accessibility'
import { SkeletonAuthForm } from '@/components/loading'
import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'

export default function Page() {
  const { announce } = useScreenReader()
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()
  const searchParams = useSearchParams()
  
  const message = searchParams.get('message')
  const errorCode = searchParams.get('error')

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false)
      announce('Sign up page loaded')
      
      // Handle specific error codes
      if (errorCode === 'duplicate_account') {
        setError('An account with this email already exists. Please sign in instead.')
        announce('Account already exists with this email address')
      } else if (errorCode === 'oauth_account_exists') {
        setError('This account is already connected to another user. Please sign in with the correct method.')
        announce('Account already connected to another user')
      } else if (errorCode === 'identifier_exists') {
        setError('This email address is already in use. Please sign in or use a different email.')
        announce('Email address already in use')
      }
      
      // Announce any messages from URL params
      if (message === 'account-deleted') {
        announce('Your previous account has been deleted. You can create a new account.')
      }
    }, 300)
    return () => clearTimeout(timer)
  }, [announce, message, errorCode])

  // Handle successful sign-up
  const handleSignUpComplete = () => {
    // Navigate to onboarding after successful sign-up
    router.push('/onboarding')
  }

  // Handle sign-up errors
  const handleSignUpError = (error: any) => {
    console.error('Sign-up error:', error)
    
    // Handle specific Clerk errors for duplicate accounts
    if (error?.errors?.[0]?.code === 'form_identifier_exists') {
      setError('An account with this email already exists. Please sign in instead.')
      announce('Account already exists with this email address')
    } else if (error?.errors?.[0]?.code === 'form_password_pwned') {
      setError('This password has been found in data breaches. Please choose a different password.')
      announce('Password security issue detected')
    } else if (error?.errors?.[0]?.code === 'oauth_account_exists') {
      setError('This account is already connected to another user. Please sign in with the correct method.')
      announce('Account already connected to another user')
    } else {
      setError('Something went wrong during sign up. Please try again.')
      announce('Sign up failed, please try again')
    }
  }

  if (isLoading) {
    return (
      <>
        <SkipLink />
        <AuthNavigation />
        <div className="auth-container" role="main" id="main-content">
          <div className="auth-card">
            <SkeletonAuthForm />
          </div>
        </div>
      </>
    )
  }
  
  return (
    <>
      {/* Skip Navigation Link */}
      <SkipLink />
      
      {/* Auth Navigation */}
      <AuthNavigation />
      
      {/* Screen reader announcements */}
      <div aria-live="polite" aria-atomic="true" className="sr-only">
        {message === 'account-deleted' && 'Your previous account has been deleted. You can create a new account.'}
      </div>
      
      <div className="auth-container" role="main" id="main-content">
        <div className="auth-card">
          <h1 className="sr-only">Sign up for DesignOS</h1>
          
          {/* Error message display */}
          {error && (
            <div className="mb-6 p-4 bg-red-500/10 border border-red-500/30 rounded-lg" role="alert">
              <p className="text-red-400 text-sm">{error}</p>
              <div className="mt-3">
                <a 
                  href="/sign-in" 
                  className="text-gold hover:text-gold-light text-sm underline"
                >
                  Sign in to your existing account
                </a>
              </div>
            </div>
          )}
          
          {/* Account deleted message */}
          {message === 'account-deleted' && (
            <div className="mb-6 p-4 bg-gold/10 border border-gold/30 rounded-lg">
              <p className="text-gold text-sm">
                Welcome back! Your previous account has been deleted. You can create a fresh start with a new account.
              </p>
            </div>
          )}
          
          {/* Welcome message for first-time visitors */}
          <div className="mb-6 p-4 bg-gold/5 border border-gold/20 rounded-lg">
            <p className="text-text-muted text-sm">
              Welcome to DesignOS! Create your account to start designing with AI-powered tools.
            </p>
          </div>
          
          <ClerkSignUpWithConsent />
          
          {/* Sign in link for existing users */}
          <div className="mt-6 text-center">
            <p className="text-text-muted text-sm">
              Already have an account? 
              <a 
                href="/sign-in" 
                className="text-gold hover:text-gold-light ml-1 underline"
              >
                Sign in here
              </a>
            </p>
          </div>
        </div>
      </div>
    </>
  )
}
