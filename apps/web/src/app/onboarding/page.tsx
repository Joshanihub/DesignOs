"use client"

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { SkipLink } from '@/components/accessibility/skip-link'
import { useScreenReader } from '@/hooks/use-accessibility'
import { SkeletonAuthForm } from '@/components/loading'
import { getOnboardingFields, getRoleOptions, getExperienceOptions } from '@/lib/dynamic-data'
import { 
  Sparkles, 
  ArrowRight, 
  ArrowLeft, 
  Check, 
  Code, 
  Palette, 
  Zap,
  Users,
  Globe,
  Target,
  Rocket
} from 'lucide-react'
import { useToast } from '@/components/ui/use-toast'

const steps = [
  {
    id: 'welcome',
    title: 'Welcome!',
    description: 'Let\'s set up your account',
    icon: Sparkles
  },
  {
    id: 'profile',
    title: 'Your Profile',
    description: 'Complete your information',
    icon: Users
  }
]

export default function OnboardingPage() {
  const router = useRouter()
  const { toast } = useToast()
  const { announce } = useScreenReader()
  
  const [currentStep, setCurrentStep] = useState(0)
  const [loading, setLoading] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  
  // Manual auth state (working approach from dashboard, settings, and billing)
  const [authState, setAuthState] = useState<{
    isLoading: boolean;
    isSignedIn: boolean;
    user: any | null;
    hasCompletedOnboarding: boolean;
  }>({
    isLoading: true,
    isSignedIn: false,
    user: null,
    hasCompletedOnboarding: false
  })
  
  // Get data-driven form configuration
  const onboardingFields = getOnboardingFields()
  const roleOptions = getRoleOptions()
  const experienceOptions = getExperienceOptions()
  
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    company: '',
    role: '',
    experience: ''
  })

  // Manual auth check (working approach from dashboard, settings, and billing)
  useEffect(() => {
    // Prevent multiple calls if already loaded
    if (!authState.isLoading) {
      return
    }
    
    const checkAuth = async () => {
      try {
        const response = await fetch('/api/auth/me', {
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          }
        })
        
        if (response.ok) {
          const data = await response.json()
          if (data.user) {
            setAuthState({
              isLoading: false,
              isSignedIn: true,
              user: data.user,
              hasCompletedOnboarding: data.user.hasCompletedOnboarding || false
            })
            
            // If user has already completed onboarding, redirect to dashboard
            if (data.user.hasCompletedOnboarding) {
              router.push('/dashboard')
              return
            }
          } else {
            setAuthState({
              isLoading: false,
              isSignedIn: false,
              user: null,
              hasCompletedOnboarding: false
            })
            router.push('/sign-in')
          }
        } else {
          setAuthState({
            isLoading: false,
            isSignedIn: false,
            user: null,
            hasCompletedOnboarding: false
          })
          router.push('/sign-in')
        }
      } catch (error) {
        setAuthState({
          isLoading: false,
          isSignedIn: false,
          user: null,
          hasCompletedOnboarding: false
        })
        router.push('/sign-in')
      }
    }
    
    checkAuth()
  }, []) // Empty dependency array - only run once

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false)
      announce('Onboarding page loaded')
    }, 300)
    return () => clearTimeout(timer)
  }, [announce])

  // Check authentication and loading state
  if (authState.isLoading) {
    return (
      <>
        <SkipLink />
        <div className="pt-24 min-h-screen bg-[var(--dark)] text-[var(--text)]" role="main" id="main-content">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="bg-[var(--dark2)] border border-[var(--border)] rounded-xl shadow-xl p-8">
              <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[var(--gold)] mx-auto mb-4"></div>
                <p>Loading authentication...</p>
              </div>
            </div>
          </div>
        </div>
      </>
    )
  }

  if (!authState.isSignedIn) {
    return (
      <>
        <SkipLink />
        <div className="pt-24 min-h-screen bg-[var(--dark)] text-[var(--text)]" role="main" id="main-content">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="bg-[var(--dark2)] border border-[var(--border)] rounded-xl shadow-xl p-8">
              <div className="text-center">
                <h1 className="text-2xl font-bold text-[var(--gold)] mb-4">Authentication Required</h1>
                <p className="mb-4">Please sign in to access onboarding.</p>
                <button 
                  onClick={() => router.push('/sign-in')}
                  className="px-4 py-2 bg-[var(--gold)] text-[var(--dark)] rounded hover:bg-[var(--gold-light)]"
                >
                  Go to Sign-in
                </button>
              </div>
            </div>
          </div>
        </div>
      </>
    )
  }

  if (isLoading) {
    return (
      <>
        <SkipLink />
        <div className="pt-24 min-h-screen bg-[var(--dark)] text-[var(--text)]" role="main" id="main-content">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="bg-[var(--dark2)] border border-[var(--border)] rounded-xl shadow-xl p-8">
              <SkeletonAuthForm />
            </div>
          </div>
        </div>
      </>
    )
  }

  const handleNext = async () => {
    if (!validateStep()) {
      return
    }
    
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1)
      announce(`Moved to step ${currentStep + 2}: ${steps[currentStep + 1].title}`)
    } else {
      await completeOnboarding()
    }
  }

  const validateStep = () => {
    if (currentStep === 1) { // Profile step
      if (!formData.firstName.trim() || !formData.lastName.trim()) {
        toast({
          title: "Validation Error",
          description: "Please enter your first and last name",
          variant: "destructive",
        })
        return false
      }
      if (!formData.role) {
        toast({
          title: "Validation Error", 
          description: "Please select your role",
          variant: "destructive",
        })
        return false
      }
      if (!formData.experience) {
        toast({
          title: "Validation Error",
          description: "Please select your experience level", 
          variant: "destructive",
        })
        return false
      }
    }
    return true
  }

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1)
    }
  }

  const completeOnboarding = async () => {
    setLoading(true)
    announce('Completing onboarding setup...')
    
    try {
      // Save onboarding data to user profile
      const response = await fetch('/api/user/onboarding', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData)
      })

      if (response.ok) {
        announce('Onboarding completed successfully! Redirecting to AI Generator...')
        toast({
          title: "Welcome aboard! 🎉",
          description: "Your design studio is ready to use",
        })
        router.push('/ai-generator')
      } else {
        throw new Error('Failed to complete onboarding')
      }
    } catch (error) {
      console.error('Onboarding error:', error)
      announce('Failed to complete onboarding. Please try again.')
      toast({
        title: "Error",
        description: "Failed to complete onboarding. Please try again.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const renderStep = () => {
    const step = steps[currentStep]
    const Icon = step.icon

    switch (step.id) {
      case 'welcome':
        return (
          <div className="text-center space-y-8">
            <div className="mx-auto w-20 h-20 bg-gradient-to-br from-[var(--gold)] to-[var(--gold-light)] rounded-full flex items-center justify-center">
              <Icon className="w-10 h-10 text-[var(--dark)]" />
            </div>
            <div>
              <h2 className="text-3xl font-bold text-[var(--text)] mb-4">{step.title}</h2>
              <p className="text-[var(--text-muted)] text-lg">{step.description}</p>
            </div>
            <div className="bg-[var(--mid)] border border-[var(--border)] rounded-xl p-8 text-left max-w-2xl mx-auto">
              <h3 className="text-xl font-semibold text-[var(--text)] mb-6">What to expect:</h3>
              <ul className="space-y-4 text-[var(--text-muted)]">
                <li className="flex items-start">
                  <div className="w-2 h-2 bg-[var(--gold)] rounded-full mt-2 mr-4 flex-shrink-0" />
                  <div>
                    <div className="font-medium text-[var(--text)] mb-1">Set up your profile</div>
                    <div className="text-sm text-[var(--text-muted)]">Add your basic information to personalize your experience</div>
                  </div>
                </li>
                <li className="flex items-start">
                  <div className="w-2 h-2 bg-[var(--gold)] rounded-full mt-2 mr-4 flex-shrink-0" />
                  <div>
                    <div className="font-medium text-[var(--text)] mb-1">Tell us about your experience</div>
                    <div className="text-sm text-[var(--text-muted)]">Help us understand your design background</div>
                  </div>
                </li>
                <li className="flex items-start">
                  <div className="w-2 h-2 bg-[var(--gold)] rounded-full mt-2 mr-4 flex-shrink-0" />
                  <div>
                    <div className="font-medium text-[var(--text)] mb-1">Get access to your studio</div>
                    <div className="text-sm text-[var(--text-muted)]">Start creating amazing designs with AI-powered tools</div>
                  </div>
                </li>
              </ul>
            </div>
          </div>
        )

      case 'profile':
        return (
          <div className="space-y-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-[var(--gold)] rounded-full flex items-center justify-center mx-auto mb-6">
                <Icon className="w-8 h-8 text-[var(--dark)]" />
              </div>
              <h2 className="text-3xl font-bold text-[var(--text)] mb-4">{step.title}</h2>
              <p className="text-[var(--text-muted)] text-lg">{step.description}</p>
            </div>

            <div className="space-y-6 max-w-2xl mx-auto">
              {onboardingFields
                .filter(field => field.order <= 3) // Text inputs first
                .map((field) => (
                  <div key={field.id}>
                    <label className="block text-sm font-medium text-[var(--text-muted)] mb-2">
                      {field.label}
                      {field.required && <span className="text-red-400 ml-1">*</span>}
                    </label>
                    <Input
                      value={formData[field.id as keyof typeof formData]}
                      onChange={(e) => setFormData({...formData, [field.id]: e.target.value})}
                      placeholder={field.placeholder}
                      className="bg-[var(--dark2)] border-[var(--border)] text-[var(--text)] placeholder-[var(--text-muted)] focus:border-[var(--gold)] focus:ring-[var(--gold)]"
                    />
                  </div>
                ))}
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {onboardingFields
                  .filter(field => field.order > 3) // Select fields
                  .map((field) => (
                    <div key={field.id}>
                      <label className="block text-sm font-medium text-[var(--text-muted)] mb-2">
                        {field.label}
                        {field.required && <span className="text-red-400 ml-1">*</span>}
                      </label>
                      <Select 
                        value={formData[field.id as keyof typeof formData]} 
                        onValueChange={(value) => setFormData({...formData, [field.id]: value})}
                      >
                        <SelectTrigger className="bg-[var(--dark2)]/50 border-[var(--border)] text-[var(--text)] focus:border-[var(--gold)] focus:ring-[var(--gold)]">
                          <SelectValue placeholder={field.placeholder} />
                        </SelectTrigger>
                        <SelectContent className="bg-[var(--dark2)] border-[var(--border)]">
                          {(field.id === 'role' ? roleOptions : experienceOptions).map((option) => (
                            <SelectItem 
                              key={option.value} 
                              value={option.value} 
                              className="text-[var(--text)] focus:bg-[var(--mid)]"
                            >
                              {option.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        )

      default:
        return null
    }
  }

  return (
    <>
      {/* Skip Navigation Link */}
      <SkipLink />
      
      {/* Screen reader announcements */}
      <div aria-live="polite" aria-atomic="true" className="sr-only">
        {/* Dynamic announcements will go here */}
      </div>
      
      <div className="pt-24 min-h-screen bg-[var(--dark)] text-[var(--text)]" role="main" id="main-content">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="bg-[var(--dark2)] border border-[var(--border)] rounded-xl shadow-xl">
            {/* Progress Bar */}
            <div className="p-8 border-b border-[var(--border)]">
              <div className="flex items-center justify-between mb-6">
                {steps.map((step, index) => (
                  <div key={step.id} className="flex items-center">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium transition-colors duration-200 ${
                      index <= currentStep 
                        ? 'bg-[var(--gold)] text-[var(--dark)]' 
                        : 'bg-[var(--mid)] text-[var(--text-muted)]'
                    }`}>
                      {index < currentStep ? (
                        <Check className="w-5 h-5" />
                      ) : (
                        index + 1
                      )}
                    </div>
                    {index < steps.length - 1 && (
                      <div className={`w-full h-1 mx-4 transition-colors duration-200 ${
                        index < currentStep ? 'bg-[var(--gold)]' : 'bg-[var(--mid)]'
                      }`} />
                    )}
                  </div>
                ))}
              </div>
              <div className="text-center">
                <h3 className="text-xl font-semibold text-[var(--text)] mb-2">{steps[currentStep].title}</h3>
                <p className="text-[var(--text-muted)]">{steps[currentStep].description}</p>
              </div>
            </div>

            {/* Step Content */}
            <div className="p-8">
              {renderStep()}
            </div>

            {/* Navigation */}
            <div className="flex justify-between p-8 border-t border-[var(--border)]">
              <Button
                variant="outline"
                onClick={handlePrevious}
                disabled={currentStep === 0}
                className="border-[var(--border)] bg-[var(--dark2)]/50 text-[var(--text-muted)] hover:bg-[var(--mid)] hover:text-[var(--text)]"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Previous
              </Button>

              <Button
                onClick={handleNext}
                disabled={loading}
                className="bg-[var(--gold)] hover:bg-[var(--gold-light)] text-[var(--dark)] border-0"
              >
                {loading ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : currentStep === steps.length - 1 ? (
                  <>
                    Complete Setup
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </>
                ) : (
                  <>
                    Next
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
