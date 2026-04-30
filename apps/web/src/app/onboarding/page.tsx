"use client"

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { SkipLink } from '@/components/accessibility/skip-link'
import { useScreenReader } from '@/hooks/use-accessibility'
import { useUnifiedAuth } from '@/hooks/use-unified-auth'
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
    description: 'Let\'s set up your premium design environment',
    icon: Sparkles
  },
  {
    id: 'personalization',
    title: 'Personalization',
    description: 'Tell us about your role and expertise',
    icon: Users
  },
  {
    id: 'goals',
    title: 'Goal Discovery',
    description: 'What are you planning to build today?',
    icon: Target
  },
  {
    id: 'brand',
    title: 'Brand Identity',
    description: 'Define your visual aesthetic and vibes',
    icon: Palette
  },
  {
    id: 'ai',
    title: 'AI Intelligence',
    description: 'Configure your design cognitive engine',
    icon: Zap
  },
  {
    id: 'workspace',
    title: 'Ready for Launch',
    description: 'Finalizing your personalized workspace',
    icon: Rocket
  }
]

export default function OnboardingPage() {
  const router = useRouter()
  const { toast } = useToast()
  const { announce } = useScreenReader()
  const { isSignedIn, user, isLoading: authLoading, refreshAuth } = useUnifiedAuth()
  
  const [currentStep, setCurrentStep] = useState(0)
  const [loading, setLoading] = useState(false)
  const [redirecting, setRedirecting] = useState(false)
  
  // Get data-driven form configuration
  const onboardingFields = getOnboardingFields()
  const roleOptions = getRoleOptions()
  const experienceOptions = getExperienceOptions()
  
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    company: '',
    role: '',
    experience: '',
    primaryGoal: '',
    projectType: 'Web App',
    aesthetic: 'Modern',
    colorPreference: 'Midnight & Gold',
    aiModel: 'Claude 3.5 Sonnet',
    autoSave: true
  })

  // Check if user has already completed onboarding
  useEffect(() => {
    if (redirecting) return; // Don't trigger auto-redirects if we're already handling it

    if (!authLoading && isSignedIn && user?.hasCompletedOnboarding) {
      router.push('/dashboard')
      return
    }
    
    if (!authLoading && !isSignedIn) {
      router.push('/sign-in')
      return
    }
  }, [authLoading, isSignedIn, user, router, redirecting])

  // Add loading timeout to prevent infinite loading
  useEffect(() => {
    if (authLoading) {
      const timeout = setTimeout(() => {
        console.warn('Onboarding page loading timed out, forcing refresh')
        refreshAuth()
      }, 8000) // 8 second timeout
      
      return () => clearTimeout(timeout)
    }
  }, [authLoading, refreshAuth])

  // Check authentication and loading state
  // SUPPRESS skeleton if we are in the middle of redirecting after completion
  if (authLoading && !redirecting) {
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

  if (!isSignedIn) {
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
    if (currentStep === 1) { // Personalization step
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
    }
    
    if (currentStep === 2) { // Goals step
      if (!formData.primaryGoal.trim()) {
        toast({
          title: "Validation Error",
          description: "Please tell us about your primary goal",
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
      console.log('Onboarding: Calling onboarding API...')
      const response = await fetch('/api/user/onboarding', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData)
      })

      console.log('Onboarding: API response status:', response.status)
      console.log('Onboarding: API response ok:', response.ok)
      
      if (!response.ok) {
        const errorText = await response.text()
        console.error('Onboarding: API error response:', errorText)
      }

      if (response.ok) {
        setRedirecting(true) // Start the transition now
        announce('Onboarding completed successfully! Redirecting to Dashboard...')
        toast({
          title: "Welcome aboard! ",
          description: "Your design studio is ready to use",
        })
        
        // Force refresh global authentication state using the hook
        console.log('Onboarding: Refreshing global auth state...')
        
        // Use the global auth hook to refresh state
        try {
          await refreshAuth()
          console.log('Onboarding: Global auth state refreshed')
          
          // The API completed successfully so we can redirect immediately
          console.log('Onboarding: Redirecting to Dashboard...')
          router.push('/dashboard')
        } catch (error) {
          console.error('Onboarding: Error refreshing global auth state:', error)
          // Even if refresh fails, we have the shadow cookie, so redirect anyway
          router.push('/dashboard')
        }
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
            <div className="mx-auto w-20 h-20 bg-gradient-to-br from-[var(--gold)] to-[var(--gold-light)] rounded-full flex items-center justify-center shadow-[0_0_30px_rgba(212,175,55,0.3)]">
              <Icon className="w-10 h-10 text-[var(--dark)]" />
            </div>
            <div>
              <h2 className="text-3xl font-bold text-[var(--text)] mb-4">{step.title}</h2>
              <p className="text-[var(--text-muted)] text-lg">{step.description}</p>
            </div>
            <div className="bg-[var(--mid)] border border-[var(--border)] rounded-xl p-8 text-left max-w-2xl mx-auto shadow-inner">
              <h3 className="text-xl font-semibold text-[var(--text)] mb-6">Your Design Journey:</h3>
              <ul className="space-y-4 text-[var(--text-muted)]">
                <li className="flex items-start">
                  <div className="w-2 h-2 bg-[var(--gold)] rounded-full mt-2 mr-4 flex-shrink-0" />
                  <div>
                    <div className="font-medium text-[var(--text)] mb-1">Tailored Experience</div>
                    <div className="text-sm">We'll customize the tools based on your specific role and mission.</div>
                  </div>
                </li>
                <li className="flex items-start">
                  <div className="w-2 h-2 bg-[var(--gold)] rounded-full mt-2 mr-4 flex-shrink-0" />
                  <div>
                    <div className="font-medium text-[var(--text)] mb-1">AI Cognitive Engine</div>
                    <div className="text-sm">Configure the intelligence that will power your design synthesis.</div>
                  </div>
                </li>
                <li className="flex items-start">
                  <div className="w-2 h-2 bg-[var(--gold)] rounded-full mt-2 mr-4 flex-shrink-0" />
                  <div>
                    <div className="font-medium text-[var(--text)] mb-1">Brand DNA</div>
                    <div className="text-sm">Define your aesthetic profile for consistent, multi-platform outputs.</div>
                  </div>
                </li>
              </ul>
            </div>
          </div>
        )

      case 'personalization':
        return (
          <div className="space-y-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-[var(--gold)] rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
                <Icon className="w-8 h-8 text-[var(--dark)]" />
              </div>
              <h2 className="text-3xl font-bold text-[var(--text)] mb-4">{step.title}</h2>
              <p className="text-[var(--text-muted)] text-lg">{step.description}</p>
            </div>

            <div className="space-y-6 max-w-2xl mx-auto">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-[var(--text-muted)] mb-2">First Name</label>
                  <Input
                    value={formData.firstName}
                    onChange={(e) => setFormData({...formData, firstName: e.target.value})}
                    placeholder="Enter your first name"
                    className="bg-[var(--dark2)] border-[var(--border)] text-[var(--text)] focus:border-[var(--gold)]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[var(--text-muted)] mb-2">Last Name</label>
                  <Input
                    value={formData.lastName}
                    onChange={(e) => setFormData({...formData, lastName: e.target.value})}
                    placeholder="Enter your last name"
                    className="bg-[var(--dark2)] border-[var(--border)] text-[var(--text)] focus:border-[var(--gold)]"
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-[var(--text-muted)] mb-2">Role</label>
                <Select 
                  value={formData.role} 
                  onValueChange={(value) => setFormData({...formData, role: value})}
                >
                  <SelectTrigger className="bg-[var(--dark2)] border-[var(--border)] text-[var(--text)]">
                    <SelectValue placeholder="Select your primary role" />
                  </SelectTrigger>
                  <SelectContent className="bg-[var(--dark2)] border-[var(--border)]">
                    {roleOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value} className="text-[var(--text)]">
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="block text-sm font-medium text-[var(--text-muted)] mb-2">Experience Level</label>
                <Select 
                  value={formData.experience} 
                  onValueChange={(value) => setFormData({...formData, experience: value})}
                >
                  <SelectTrigger className="bg-[var(--dark2)] border-[var(--border)] text-[var(--text)]">
                    <SelectValue placeholder="Select your experience level" />
                  </SelectTrigger>
                  <SelectContent className="bg-[var(--dark2)] border-[var(--border)]">
                    {experienceOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value} className="text-[var(--text)]">
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        )

      case 'goals':
        return (
          <div className="space-y-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-[var(--gold)] rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
                <Icon className="w-8 h-8 text-[var(--dark)]" />
              </div>
              <h2 className="text-3xl font-bold text-[var(--text)] mb-4">{step.title}</h2>
              <p className="text-[var(--text-muted)] text-lg">{step.description}</p>
            </div>

            <div className="space-y-6 max-w-2xl mx-auto">
              <div>
                <label className="block text-sm font-medium text-[var(--text-muted)] mb-2">What is your primary goal?</label>
                <textarea
                  value={formData.primaryGoal}
                  onChange={(e) => setFormData({...formData, primaryGoal: e.target.value})}
                  placeholder="e.g. Building a SaaS landing page, designing a mobile app, etc."
                  className="w-full min-h-[120px] bg-[var(--dark2)] border border-[var(--border)] text-[var(--text)] rounded-md p-3 focus:border-[var(--gold)] outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[var(--text-muted)] mb-2">Project Type</label>
                <Select 
                  value={formData.projectType} 
                  onValueChange={(value) => setFormData({...formData, projectType: value})}
                >
                  <SelectTrigger className="bg-[var(--dark2)] border-[var(--border)] text-[var(--text)]">
                    <SelectValue placeholder="Select project type" />
                  </SelectTrigger>
                  <SelectContent className="bg-[var(--dark2)] border-[var(--border)]">
                    <SelectItem value="Web App" className="text-[var(--text)]">Web Application</SelectItem>
                    <SelectItem value="Landing Page" className="text-[var(--text)]">Landing Page</SelectItem>
                    <SelectItem value="Mobile App" className="text-[var(--text)]">Mobile Application</SelectItem>
                    <SelectItem value="E-commerce" className="text-[var(--text)]">E-commerce Store</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        )

      case 'brand':
        return (
          <div className="space-y-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-[var(--gold)] rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
                <Icon className="w-8 h-8 text-[var(--dark)]" />
              </div>
              <h2 className="text-3xl font-bold text-[var(--text)] mb-4">{step.title}</h2>
              <p className="text-[var(--text-muted)] text-lg">{step.description}</p>
            </div>

            <div className="space-y-8 max-w-2xl mx-auto">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <label className="block text-sm font-medium text-[var(--text-muted)] mb-4">Aesthetic Style</label>
                  <div className="grid grid-cols-2 gap-4">
                    {['Modern', 'Minimalist', 'Brutalist', 'Futuristic'].map((style) => (
                      <button
                        key={style}
                        onClick={() => setFormData({...formData, aesthetic: style})}
                        className={`p-4 rounded-xl border transition-all ${
                          formData.aesthetic === style 
                            ? 'bg-gold/10 border-gold text-gold shadow-[0_0_15px_rgba(212,175,55,0.2)]' 
                            : 'bg-[var(--dark2)] border-[var(--border)] text-[var(--text-muted)] hover:border-gold/50'
                        }`}
                      >
                        {style}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-[var(--text-muted)] mb-4">Primary Palette</label>
                  <div className="grid grid-cols-1 gap-4">
                    {[
                      { name: 'Midnight & Gold', colors: ['#000', '#D4AF37'] },
                      { name: 'Pure Dark', colors: ['#000', '#FFF'] },
                      { name: 'Emerald Night', colors: ['#064e3b', '#10b981'] },
                      { name: 'Oceanic', colors: ['#1e3a8a', '#3b82f6'] }
                    ].map((palette) => (
                      <button
                        key={palette.name}
                        onClick={() => setFormData({...formData, colorPreference: palette.name})}
                        className={`p-4 rounded-xl border flex items-center justify-between transition-all ${
                          formData.colorPreference === palette.name 
                            ? 'bg-gold/10 border-gold text-gold' 
                            : 'bg-[var(--dark2)] border-[var(--border)] text-[var(--text-muted)] hover:border-gold/50'
                        }`}
                      >
                        <span>{palette.name}</span>
                        <div className="flex -space-x-2">
                          {palette.colors.map((c, i) => (
                            <div key={i} className="w-6 h-6 rounded-full border border-dark" style={{ backgroundColor: c }} />
                          ))}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )

      case 'ai':
        return (
          <div className="space-y-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-[var(--gold)] rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
                <Icon className="w-8 h-8 text-[var(--dark)]" />
              </div>
              <h2 className="text-3xl font-bold text-[var(--text)] mb-4">{step.title}</h2>
              <p className="text-[var(--text-muted)] text-lg">{step.description}</p>
            </div>

            <div className="max-w-2xl mx-auto space-y-8">
              <div className="bg-[var(--mid)] border border-gold/20 rounded-2xl p-6 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-10">
                  <Zap className="w-16 h-16 text-gold" />
                </div>
                <h3 className="text-xl font-bold text-white mb-4">Select Cognitive Engine</h3>
                <div className="space-y-4">
                  {[
                    { name: 'Claude 3.5 Sonnet', desc: 'Balanced intelligence & design intuition' },
                    { name: 'GPT-4o', desc: 'Powerful logical reasoning & code synthesis' },
                    { name: 'Mistral Large', desc: 'Open efficient design patterns' }
                  ].map((model) => (
                    <label 
                      key={model.name} 
                      className={`flex items-center p-4 rounded-xl border cursor-pointer transition-all ${
                        formData.aiModel === model.name 
                          ? 'bg-gold/10 border-gold' 
                          : 'bg-black/20 border-white/5 hover:border-white/20'
                      }`}
                    >
                      <input 
                        type="radio" 
                        name="aiModel" 
                        className="hidden" 
                        checked={formData.aiModel === model.name}
                        onChange={() => setFormData({...formData, aiModel: model.name})}
                      />
                      <div className={`w-5 h-5 rounded-full border-2 mr-4 flex items-center justify-center ${
                        formData.aiModel === model.name ? 'border-gold' : 'border-white/20'
                      }`}>
                        {formData.aiModel === model.name && <div className="w-2.5 h-2.5 bg-gold rounded-full" />}
                      </div>
                      <div>
                        <div className="font-bold text-white">{model.name}</div>
                        <div className="text-xs text-white/40">{model.desc}</div>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between p-4 bg-white/5 rounded-xl">
                <div className="flex items-center gap-3">
                  <Zap className="w-5 h-5 text-gold" />
                  <span className="text-sm">Enable Real-time AI Suggestions</span>
                </div>
                <input 
                  type="checkbox" 
                  checked={formData.autoSave}
                  onChange={(e) => setFormData({...formData, autoSave: e.target.checked})}
                  className="w-5 h-5 accent-gold"
                />
              </div>
            </div>
          </div>
        )

      case 'workspace':
        return (
          <div className="text-center space-y-8">
            <div className="relative mx-auto w-24 h-24">
              <div className="absolute inset-0 bg-gold blur-[20px] opacity-20 rounded-full animate-pulse" />
              <div className="relative w-full h-full bg-gradient-to-br from-gold to-gold-light rounded-2xl flex items-center justify-center transform rotate-12 shadow-2xl">
                <Icon className="w-12 h-12 text-[var(--dark)] -rotate-12" />
              </div>
            </div>
            <div>
              <h2 className="text-3xl font-bold text-white mb-4">Workspace Initialized</h2>
              <p className="text-[var(--text-muted)] text-lg">Your premium DesignOS environment is being synthesized.</p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 max-w-2xl mx-auto pt-8">
              {[
                { label: 'Style DNA', val: formData.aesthetic },
                { label: 'Role', val: formData.role },
                { label: 'Cognitive', val: formData.aiModel.split(' ')[0] },
                { label: 'Project', val: formData.projectType },
                { label: 'Experience', val: formData.experience || 'Pro' },
                { label: 'Security', val: 'End-to-End' }
              ].map((stat) => (
                <div key={stat.label} className="p-4 bg-[var(--mid)] border border-white/5 rounded-2xl text-left">
                  <p className="text-[10px] text-gold uppercase tracking-widest font-bold mb-1">{stat.label}</p>
                  <p className="text-sm font-bold text-white truncate">{stat.val}</p>
                </div>
              ))}
            </div>
            
            <p className="text-xs text-white/30 italic">
              "Every great design begins with an even better configuration."
            </p>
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
                  <div className="w-4 h-4 border-2 border-[var(--dark)] border-t-transparent rounded-full animate-spin" />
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

