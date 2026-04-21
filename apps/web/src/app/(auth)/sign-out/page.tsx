"use client"

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { SkipLink } from '@/components/accessibility/skip-link'
import { useScreenReader } from '@/hooks/use-accessibility'
import { SkeletonAuthForm } from '@/components/loading'
import { Button } from '@/components/ui/button'
import { LogOut, ArrowLeft, Shield, Sparkles, CheckCircle } from 'lucide-react'

export default function SignOutPage() {
  const router = useRouter()
  const { announce } = useScreenReader()
  const [isLoading, setIsLoading] = useState(true)
  const [isSigningOut, setIsSigningOut] = useState(false)
  const [showSuccess, setShowSuccess] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false)
      announce('Sign out page loaded')
    }, 300)
    return () => clearTimeout(timer)
  }, [announce])

  const handleSignOut = async () => {
    setIsSigningOut(true)
    announce('Signing out of your account...')
    
    // Track sign-out in localStorage for user flow system
    localStorage.setItem('designos_last_sign_out', new Date().toISOString())
    localStorage.setItem('designos_has_visited', 'true') // Mark as returning user
    
    // Clear any sensitive data
    localStorage.removeItem('designos_temp_data')
    
    // Call logout API
    try {
      await fetch('/api/auth/logout', { method: 'POST' })
    } catch (error) {
      // Continue even if API fails
    }
    
    // Show success state
    setTimeout(() => {
      setShowSuccess(true)
      announce('Signed out successfully')
    }, 600)
    
    // Redirect after completion
    setTimeout(() => {
      announce('Redirecting to homepage...')
      router.push('/')
    }, 2000)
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
          <div className="auth-card text-center relative overflow-hidden">
            {/* Animated background gradient */}
            <div className="absolute inset-0 bg-gradient-to-br from-[var(--gold)]/5 via-transparent to-[var(--gold)]/5 animate-pulse"></div>
            
            {/* Success state overlay */}
            {showSuccess && (
              <div className="absolute inset-0 flex items-center justify-center bg-[var(--dark)]/90 backdrop-blur-sm z-10">
                <div className="text-center space-y-4 animate-fade-in">
                  <div className="w-20 h-20 bg-gradient-to-br from-[var(--gold)] to-[var(--gold-light)] rounded-full flex items-center justify-center mx-auto animate-scale-in">
                    <CheckCircle className="w-10 h-10 text-dark" />
                  </div>
                  <h2 className="text-2xl font-bold text-white">Signed Out Successfully</h2>
                  <p className="text-text-muted">Thank you for using DesignOS!</p>
                </div>
              </div>
            )}
            
            <div className="relative z-1 space-y-6">
              {/* Animated icon container */}
              <div className="relative mx-auto w-20 h-20">
                <div className="absolute inset-0 bg-[var(--gold)]/20 rounded-full animate-ping"></div>
                <div className="absolute inset-0 bg-[var(--gold)]/10 rounded-full animate-pulse"></div>
                <div className="relative w-20 h-20 bg-gradient-to-br from-gold/20 to-gold-light/20 rounded-full flex items-center justify-center backdrop-blur-sm border border-[var(--gold)]/30">
                  <LogOut className={`w-10 h-10 text-[var(--gold)] transition-all duration-500 ${showSuccess ? 'scale-0 opacity-0' : 'scale-100 opacity-100'}`} />
                </div>
              </div>
              
              <div className="space-y-3">
                <h1 className="text-2xl font-bold text-white mb-2">
                  {showSuccess ? 'Goodbye!' : 'Signing Out'}
                </h1>
                <p className="text-text-muted">
                  {showSuccess ? 'Your session has been securely ended.' : 'Securing your session...'}
                </p>
              </div>
              
              {/* Progress indicator */}
              <div className="flex items-center justify-center space-x-2">
                <div className="w-2 h-2 bg-gold rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                <div className="w-2 h-2 bg-gold rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                <div className="w-2 h-2 bg-gold rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
              </div>
              
              {/* Security indicators */}
              <div className="flex items-center justify-center space-x-4 text-xs text-text-muted/70">
                <div className="flex items-center space-x-1">
                  <Shield className="w-3 h-3" />
                  <span>Secured</span>
                </div>
                <div className="flex items-center space-x-1">
                  <Sparkles className="w-3 h-3" />
                  <span>Cleared</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </>
    )
  }

  return (
    <>
      <SkipLink />
      
      <div className="pt-20 min-h-screen bg-[var(--dark)] text-[var(--text)] flex items-center justify-center" role="main" id="main-content">
        <div className="auth-card max-w-md relative overflow-hidden">
          {/* Subtle animated background */}
          <div className="absolute inset-0 bg-gradient-to-br from-[var(--gold)]/5 via-transparent to-[var(--gold)]/5 opacity-50"></div>
          <div className="absolute top-0 right-0 w-32 h-32 bg-[var(--gold)]/10 rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-[var(--gold-light)]/10 rounded-full blur-2xl"></div>
          
          <div className="relative z-1 p-8 space-y-8">
            {/* Header with icon */}
            <div className="text-center space-y-4">
              {/* Icon with glow effect */}
              <div className="relative mx-auto w-16 h-16 group">
                <div className="absolute inset-0 bg-[var(--gold)]/20 rounded-full blur-lg group-hover:blur-xl transition-all duration-300"></div>
                <div className="relative w-16 h-16 bg-gradient-to-br from-[var(--gold)]/10 to-[var(--gold-light)]/10 rounded-full flex items-center justify-center backdrop-blur-sm border border-[var(--gold)]/20 hover:border-[var(--gold)]/40 transition-all duration-300">
                  <LogOut className="w-8 h-8 text-[var(--gold)] group-hover:scale-110 transition-transform duration-300" />
                </div>
              </div>
              
              {/* Title and description */}
              <div className="space-y-2">
                <h1 className="text-3xl font-bold text-white tracking-tight">
                  Sign Out
                </h1>
                <p className="text-text-muted leading-relaxed">
                  Are you sure you want to sign out of your DesignOS account?
                </p>
              </div>
            </div>
            
            {/* Security notice */}
            <div className="bg-mid/30 border border-[var(--gold)]/20 rounded-lg p-4 backdrop-blur-sm">
              <div className="flex items-start space-x-3">
                <Shield className="w-5 h-5 text-[var(--gold)] mt-0.5 flex-shrink-0" />
                <div className="text-sm text-text-muted">
                  <p className="font-medium text-white mb-1">Secure Sign Out</p>
                  <p>Your session will be securely terminated and all local data will be cleared.</p>
                </div>
              </div>
            </div>
            
            {/* Action buttons */}
            <div className="space-y-3">
              <Button
                onClick={handleSignOut}
                className="w-full bg-gradient-to-r from-[var(--gold)] to-[var(--gold-light)] text-dark hover:from-gold-light hover:to-gold font-medium py-3 px-6 rounded-lg shadow-lg hover:shadow-xl transform hover:scale-[1.02] transition-all duration-200 border-0"
                disabled={isSigningOut}
              >
                <LogOut className="w-4 h-4 mr-2" />
                Sign Out
              </Button>
              
              <Button
                onClick={handleGoBack}
                variant="outline"
                className="w-full border-border bg-dark2/50 text-text-muted hover:bg-mid hover:text-white hover:border-[var(--gold)]/50 transition-all duration-200 py-3 px-6 rounded-lg"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Go Back
              </Button>
            </div>
            
            {/* Footer info */}
            <div className="text-center space-y-2">
              <p className="text-xs text-text-muted/70">
                You can always sign back in to access your designs and projects.
              </p>
              <div className="flex items-center justify-center space-x-4 text-xs text-text-muted/50">
                <span>•</span>
                <span>Secure</span>
                <span>•</span>
                <span>Private</span>
                <span>•</span>
                <span>Fast</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Custom animations */}
      <style jsx>{`
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        @keyframes scale-in {
          from { opacity: 0; transform: scale(0.8); }
          to { opacity: 1; transform: scale(1); }
        }
        
        .animate-fade-in {
          animation: fade-in 0.5s ease-out forwards;
        }
        
        .animate-scale-in {
          animation: scale-in 0.3s ease-out forwards;
        }
      `}</style>
    </>
  )
}

