"use client"

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { SignOutButton } from '@clerk/nextjs'
import { SkipLink } from '@/components/accessibility/skip-link'
import { useScreenReader } from '@/hooks/use-accessibility'
import { SkeletonAuthForm } from '@/components/loading'
import { Button } from '@/components/ui/button'
import { LogOut, ArrowLeft } from 'lucide-react'

export default function SignOutPage() {
  const router = useRouter()
  const { announce } = useScreenReader()
  const [isLoading, setIsLoading] = useState(true)
  const [isSigningOut, setIsSigningOut] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false)
      announce('Sign out page loaded')
    }, 300)
    return () => clearTimeout(timer)
  }, [announce])

  const handleSignOut = () => {
    setIsSigningOut(true)
    announce('Signing out of your account...')
    
    // Track sign-out in localStorage for user flow system
    localStorage.setItem('designos_last_sign_out', new Date().toISOString())
    localStorage.setItem('designos_has_visited', 'true') // Mark as returning user
    
    // Clear any sensitive data
    localStorage.removeItem('designos_temp_data')
    
    // Redirect after a short delay to allow Clerk to process
    setTimeout(() => {
      announce('Signed out successfully. Redirecting to homepage...')
      router.push('/')
    }, 800)
  }

  const handleGoBack = () => {
    announce('Going back to previous page')
    router.back()
  }

  if (isLoading) {
    return (
      <>
        <SkipLink />
        <div className="auth-container" role="main" id="main-content">
          <div className="auth-card">
            <SkeletonAuthForm />
          </div>
        </div>
      </>
    )
  }

  if (isSigningOut) {
    return (
      <>
        <SkipLink />
        <div className="auth-container" role="main" id="main-content">
          <div className="auth-card text-center">
            <div className="mb-6">
              <div className="w-16 h-16 bg-gold/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <LogOut className="w-8 h-8 text-gold" />
              </div>
              <h1 className="text-2xl font-bold text-white mb-2">Signing Out</h1>
              <p className="text-text-muted">Thank you for using DesignOS!</p>
            </div>
            
            <div className="w-8 h-8 border-2 border-gold border-t-transparent rounded-full animate-spin mx-auto"></div>
            
            <p className="text-sm text-text-muted mt-4">Redirecting to homepage...</p>
          </div>
        </div>
      </>
    )
  }

  return (
    <>
      <SkipLink />
      
      <div className="auth-container" role="main" id="main-content">
        <div className="auth-card max-w-md">
          <div className="text-center space-y-6">
            {/* Sign Out Icon */}
            <div className="mx-auto w-16 h-16 bg-gold/10 rounded-full flex items-center justify-center">
              <LogOut className="w-8 h-8 text-gold" />
            </div>
            
            {/* Content */}
            <div>
              <h1 className="text-2xl font-bold text-white mb-3">
                Sign Out
              </h1>
              <p className="text-text-muted">
                Are you sure you want to sign out of your DesignOS account?
              </p>
            </div>
            
            {/* Actions */}
            <div className="space-y-3">
              <SignOutButton>
                <Button
                  onClick={handleSignOut}
                  className="w-full bg-gold hover:bg-gold-light text-dark font-medium"
                >
                  Sign Out
                </Button>
              </SignOutButton>
              
              <Button
                onClick={handleGoBack}
                variant="outline"
                className="w-full border-border bg-dark2/50 text-text-muted hover:bg-mid hover:text-text"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Go Back
              </Button>
            </div>
            
            {/* Info Message */}
            <div className="text-xs text-text-muted/70">
              You can always sign back in to access your designs and projects.
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
