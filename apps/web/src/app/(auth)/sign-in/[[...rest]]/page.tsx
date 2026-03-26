"use client"

import { SignIn } from "@clerk/nextjs"
import { SkipLink } from '@/components/accessibility/skip-link'
import { useScreenReader } from '@/hooks/use-accessibility'
import { SkeletonForm } from '@/components/loading/skeleton-form'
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
      announce('Sign in page loaded')
      
      // Handle specific error codes
      if (errorCode === 'account_not_found') {
        setError('No account found with this email. Please sign up first.')
        announce('No account found with this email address')
      } else if (errorCode === 'invalid_credentials') {
        setError('Invalid email or password. Please try again.')
        announce('Invalid sign in credentials')
      } else if (errorCode === 'oauth_account_exists') {
        setError('This account is already connected to another user. Please sign in with the correct method.')
        announce('Account already connected to another user')
      }
      
      // Announce any messages from URL params
      if (message === 'account-deleted') {
        announce('Your account has been deleted. You can create a new account.')
      }
    }, 300)
    return () => clearTimeout(timer)
  }, [announce, message, errorCode])

  // Handle successful sign-in
  const handleSignInComplete = () => {
    // Navigate to dashboard after successful sign-in
    router.push('/dashboard')
  }

  // Handle sign-in errors
  const handleSignInError = (error: any) => {
    console.error('Sign-in error:', error)
    
    // Handle specific Clerk errors
    if (error?.errors?.[0]?.code === 'form_identifier_not_found') {
      setError('No account found with this email. Please sign up first.')
      announce('No account found with this email address')
    } else if (error?.errors?.[0]?.code === 'form_password_incorrect') {
      setError('Incorrect password. Please try again.')
      announce('Incorrect password entered')
    } else {
      setError('Something went wrong during sign in. Please try again.')
      announce('Sign in failed, please try again')
    }
  }

  if (isLoading) {
    return (
      <>
        <SkipLink />
        <div className="auth-container" role="main" id="main-content">
          <div className="auth-card">
            <SkeletonForm />
          </div>
        </div>
      </>
    )
  }
  
  return (
    <>
      {/* Skip Navigation Link */}
      <SkipLink />
      
      {/* Screen reader announcements */}
      <div aria-live="polite" aria-atomic="true" className="sr-only">
        {message === 'account-deleted' && 'Your account has been deleted. You can create a new account.'}
      </div>
      
      <div className="auth-container" role="main" id="main-content">
        <div className="auth-card">
          <h1 className="sr-only">Sign in to DesignOS</h1>
          
          {/* Error message display */}
          {error && (
            <div className="mb-6 p-4 bg-red-500/10 border border-red-500/30 rounded-lg" role="alert">
              <p className="text-red-400 text-sm">{error}</p>
              <div className="mt-3">
                <a 
                  href="/sign-up" 
                  className="text-gold hover:text-gold-light text-sm underline"
                >
                  Create a new account
                </a>
              </div>
            </div>
          )}
          
          {/* Account deleted message */}
          {message === 'account-deleted' && (
            <div className="mb-6 p-4 bg-gold/10 border border-gold/30 rounded-lg">
              <p className="text-gold text-sm">
                Your previous account has been deleted. You can create a new account or sign in with a different email.
              </p>
            </div>
          )}
          
          <SignIn 
            appearance={{
              elements: {
                rootBox: "mx-auto",
                card: "bg-transparent border-0 shadow-none",
                headerTitle: "text-white font-semibold text-xl",
                headerSubtitle: "text-text-muted text-sm",
                socialButtonsBlockButton: "border-border bg-dark hover:bg-gold hover:text-dark transition-colors",
                formFieldLabel: "text-text-muted text-sm font-medium",
                formFieldInput: "bg-dark/50 border-border text-white placeholder-text-muted focus:border-gold focus:ring-gold",
                footerActionLink: "text-gold hover:text-gold-light",
                identityPreviewText: "text-text-muted",
                identityPreviewEditButton: "text-gold hover:text-gold-light",
              }
            }}
          />
          
          {/* Sign up link for deleted account users */}
          <div className="mt-6 text-center">
            <p className="text-text-muted text-sm">
              Want to start fresh? 
              <a 
                href="/sign-up" 
                className="text-gold hover:text-gold-light ml-1 underline"
              >
                Create a new account
              </a>
            </p>
          </div>
        </div>
      </div>
    </>
  )
}
