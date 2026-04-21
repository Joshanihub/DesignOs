"use client"

import React, { useState, useEffect } from 'react'
// Using custom useAuth hook
import { useUnifiedAuth } from '@/hooks/use-unified-auth'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { useToast } from '@/components/ui/use-toast'
import { 
  Check, 
  ChevronRight, 
  ChevronLeft, 
  Sparkles, 
  Palette, 
  Rocket, 
  Users, 
  Settings,
  Zap,
  Star,
  ArrowRight,
  Play
} from 'lucide-react'

interface OnboardingStep {
  id: string
  title: string
  description: string
  icon: React.ElementType
  component: React.ComponentType<any>
  isCompleted: boolean
  isOptional?: boolean
}

interface OnboardingData {
  profile: {
    name?: string
    role?: string
    experience?: string
  }
  preferences: {
    designStyle?: string
    industry?: string
    primaryUse?: string
  }
  firstProject: {
    name?: string
    description?: string
    framework?: string
  }
  team?: {
    inviteMembers?: boolean
    memberEmails?: string[]
  }
}

const onboardingSteps: OnboardingStep[] = [
  {
    id: 'welcome',
    title: 'Welcome to DesignOS',
    description: 'Let\'s get you set up with the AI-powered design platform',
    icon: Sparkles,
    component: () => null,
    isCompleted: false
  },
  {
    id: 'profile',
    title: 'Complete Your Profile',
    description: 'Tell us a bit about yourself to personalize your experience',
    icon: Users,
    component: () => null,
    isCompleted: false
  },
  {
    id: 'preferences',
    title: 'Design Preferences',
    description: 'Set your design style and preferences',
    icon: Palette,
    component: () => null,
    isCompleted: false
  },
  {
    id: 'first-project',
    title: 'Create Your First Project',
    description: 'Generate your first AI-powered design',
    icon: Rocket,
    component: () => null,
    isCompleted: false
  },
  {
    id: 'team',
    title: 'Invite Team Members',
    description: 'Collaborate with your team (optional)',
    icon: Users,
    component: () => null,
    isCompleted: false,
    isOptional: true
  },
  {
    id: 'ready',
    title: 'You\'re All Set!',
    description: 'Start creating amazing designs with AI',
    icon: Star,
    component: () => null,
    isCompleted: false
  }
]

export function OnboardingWizard() {
  const { user, isSignedIn } = useUnifiedAuth()
  const router = useRouter()
  const { toast } = useToast()
  const [currentStep, setCurrentStep] = useState(0)
  const [onboardingData, setOnboardingData] = useState<OnboardingData>({
    profile: {},
    preferences: {},
    firstProject: {},
    team: {}
  })
  const [isLoading, setIsLoading] = useState(false)
  const [isSkipped, setIsSkipped] = useState(false)

  useEffect(() => {
    if (!isSignedIn) {
      router.push('/sign-in')
      return
    }

    // Check if onboarding is already completed
    checkOnboardingStatus()
  }, [isSignedIn])

  const checkOnboardingStatus = async () => {
    try {
      const response = await fetch('/api/user/onboarding-status')
      const data = await response.json()
      
      if (data.completed) {
        router.push('/dashboard')
        return
      }

      // Set completed steps
      if (data.completedSteps) {
        const updatedSteps = onboardingSteps.map((step, index) => ({
          ...step,
          isCompleted: data.completedSteps.includes(step.id)
        }))
        
        // Find next incomplete step
        const nextStep = updatedSteps.findIndex(step => !step.isCompleted)
        if (nextStep > 0) {
          setCurrentStep(nextStep)
        }
      }
    } catch (error) {
      console.error('Failed to check onboarding status:', error)
    }
  }

  const updateOnboardingData = (stepId: string, data: any) => {
    setOnboardingData(prev => ({
      ...prev,
      [stepId]: { ...prev[stepId as keyof OnboardingData], ...data }
    }))
  }

  const markStepCompleted = async (stepId: string) => {
    try {
      await fetch('/api/user/onboarding-progress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stepId, completed: true })
      })
    } catch (error) {
      console.error('Failed to mark step completed:', error)
    }
  }

  const handleNext = async () => {
    const step = onboardingSteps[currentStep]
    
    // Validate current step
    if (!await validateStep(step.id)) {
      return
    }

    // Mark step as completed
    await markStepCompleted(step.id)

    // Move to next step
    if (currentStep < onboardingSteps.length - 1) {
      setCurrentStep(currentStep + 1)
    } else {
      // Complete onboarding
      await completeOnboarding()
    }
  }

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1)
    }
  }

  const handleSkip = async () => {
    const step = onboardingSteps[currentStep]
    
    if (step.isOptional) {
      await markStepCompleted(step.id)
      
      if (currentStep < onboardingSteps.length - 1) {
        setCurrentStep(currentStep + 1)
      } else {
        await completeOnboarding()
      }
    }
  }

  const completeOnboarding = async () => {
    try {
      setIsLoading(true)
      
      // Save all onboarding data
      await fetch('/api/user/onboarding-complete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(onboardingData)
      })

      toast({
        title: "Welcome to DesignOS! 🎉",
        description: "Your onboarding is complete. Let's start creating!",
      })

      router.push('/dashboard')
    } catch (error) {
      console.error('Failed to complete onboarding:', error)
      toast({
        title: "Error",
        description: "Failed to complete onboarding",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const validateStep = async (stepId: string): Promise<boolean> => {
    switch (stepId) {
      case 'profile':
        return !!(onboardingData.profile.name && onboardingData.profile.role)
      case 'preferences':
        return !!(onboardingData.preferences.designStyle && onboardingData.preferences.primaryUse)
      case 'first-project':
        return !!(onboardingData.firstProject.name && onboardingData.firstProject.framework)
      default:
        return true
    }
  }

  const progress = (onboardingSteps.slice(0, currentStep + 1).filter(step => step.isCompleted).length / onboardingSteps.length) * 100

  const CurrentStepComponent = onboardingSteps[currentStep].component

  return (
    <div className="min-h-screen bg-[var(--dark)] text-[var(--text)]">
      {/* Progress Bar */}
      <div className="fixed top-0 left-0 right-0 z-50 bg-[var(--dark)]/90 backdrop-blur-sm border-b border-[var(--border)]">
        <div className="max-w-4xl mx-auto p-4">
          <div className="flex items-center justify-between mb-2">
            <h1 className="text-lg font-semibold text-[var(--text)]">
              DesignOS Onboarding
            </h1>
            <Badge variant="outline">
              Step {currentStep + 1} of {onboardingSteps.length}
            </Badge>
          </div>
          <Progress value={progress} className="h-2" />
        </div>
      </div>

      {/* Main Content */}
      <div className="pt-24 pb-12 px-4">
        <div className="max-w-4xl mx-auto">
          <Card className="border-[var(--border)]">
            <CardHeader className="text-center pb-8">
              <div className="flex justify-center mb-4">
                <div className="w-16 h-16 bg-[var(--gold)]/20 rounded-full flex items-center justify-center">
                  {React.createElement(onboardingSteps[currentStep].icon, {
                    className: "w-8 h-8 text-[var(--gold)]"
                  })}
                </div>
              </div>
              <CardTitle className="text-2xl font-bold text-[var(--text)]">
                {onboardingSteps[currentStep].title}
              </CardTitle>
              <CardDescription className="text-lg text-[var(--text-muted)]">
                {onboardingSteps[currentStep].description}
              </CardDescription>
            </CardHeader>

            <CardContent className="pb-8">
              {/* Step Content */}
              <div className="mb-8">
                <CurrentStepComponent 
                  data={onboardingData[onboardingSteps[currentStep].id as keyof OnboardingData]}
                  onChange={(data: any) => updateOnboardingData(onboardingSteps[currentStep].id, data)}
                />
              </div>

              {/* Navigation */}
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  {currentStep > 0 && (
                    <Button
                      variant="outline"
                      onClick={handlePrevious}
                      disabled={isLoading}
                    >
                      <ChevronLeft className="w-4 h-4 mr-2" />
                      Previous
                    </Button>
                  )}
                  
                  {onboardingSteps[currentStep].isOptional && (
                    <Button
                      variant="ghost"
                      onClick={handleSkip}
                      disabled={isLoading}
                      className="text-[var(--text-muted)]"
                    >
                      <ChevronRight className="w-4 h-4 mr-2" />
                      Skip
                    </Button>
                  )}
                </div>

                <Button
                  onClick={handleNext}
                  disabled={isLoading}
                  className="bg-[var(--gold)] hover:bg-[var(--gold-light)] text-[var(--dark)]"
                >
                  {isLoading ? (
                    <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin mr-2" />
                  ) : currentStep === onboardingSteps.length - 1 ? (
                    <>
                      <Sparkles className="w-4 h-4 mr-2" />
                      Get Started
                    </>
                  ) : (
                    <>
                      Next
                      <ChevronRight className="w-4 h-4 ml-2" />
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Step Indicators */}
          <div className="flex justify-center mt-8 space-x-2">
            {onboardingSteps.map((step, index) => (
              <button
                key={step.id}
                onClick={() => setCurrentStep(index)}
                className={`w-2 h-2 rounded-full transition-colors ${
                  index === currentStep
                    ? 'bg-[var(--gold)]'
                    : step.isCompleted
                    ? 'bg-green-500'
                    : 'bg-[var(--border)]'
                }`}
                disabled={index > currentStep}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

// Step Components
function WelcomeStep({ data, onChange }: { data: any; onChange: (data: any) => void }) {
  return (
    <div className="text-center space-y-6">
      <div className="max-w-2xl mx-auto">
        <h2 className="text-xl font-semibold text-[var(--text)] mb-4">
          Welcome to the future of design! 🚀
        </h2>
        <p className="text-[var(--text-muted)] mb-6">
          DesignOS is an AI-powered design platform that helps you create stunning designs in minutes, not hours.
        </p>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="p-4 bg-[var(--mid)] rounded-lg border border-[var(--border)]">
            <Zap className="w-8 h-8 text-[var(--gold)] mx-auto mb-2" />
            <h3 className="font-semibold text-[var(--text)] mb-1">AI-Powered</h3>
            <p className="text-sm text-[var(--text-muted)]">
              Generate designs with advanced AI technology
            </p>
          </div>
          <div className="p-4 bg-[var(--mid)] rounded-lg border border-[var(--border)]">
            <Users className="w-8 h-8 text-blue-400 mx-auto mb-2" />
            <h3 className="font-semibold text-[var(--text)] mb-1">Collaborative</h3>
            <p className="text-sm text-[var(--text-muted)]">
              Work together with your team in real-time
            </p>
          </div>
          <div className="p-4 bg-[var(--mid)] rounded-lg border border-[var(--border)]">
            <Rocket className="w-8 h-8 text-green-400 mx-auto mb-2" />
            <h3 className="font-semibold text-[var(--text)] mb-1">Fast Export</h3>
            <p className="text-sm text-[var(--text-muted)]">
              Export to React, Vue, HTML, and more
            </p>
          </div>
        </div>

        <div className="flex justify-center">
          <Button className="bg-[var(--gold)] hover:bg-[var(--gold-light)] text-[var(--dark)]">
            <Play className="w-4 h-4 mr-2" />
            Start Your Journey
          </Button>
        </div>
      </div>
    </div>
  )
}

function ProfileStep({ data, onChange }: { data: any; onChange: (data: any) => void }) {
  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <label className="block text-sm font-medium text-[var(--text)] mb-2">
          Your Name
        </label>
        <input
          type="text"
          value={data.name || ''}
          onChange={(e) => onChange({ name: e.target.value })}
          className="w-full px-3 py-2 bg-[var(--mid)] border border-[var(--border)] rounded-lg text-[var(--text)] placeholder-[var(--text-muted)]"
          placeholder="Enter your name"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-[var(--text)] mb-2">
          Your Role
        </label>
        <select
          value={data.role || ''}
          onChange={(e) => onChange({ role: e.target.value })}
          className="w-full px-3 py-2 bg-[var(--mid)] border border-[var(--border)] rounded-lg text-[var(--text)]"
        >
          <option value="">Select your role</option>
          <option value="designer">Designer</option>
          <option value="developer">Developer</option>
          <option value="product-manager">Product Manager</option>
          <option value="founder">Founder/Entrepreneur</option>
          <option value="student">Student</option>
          <option value="other">Other</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-[var(--text)] mb-2">
          Experience Level
        </label>
        <select
          value={data.experience || ''}
          onChange={(e) => onChange({ experience: e.target.value })}
          className="w-full px-3 py-2 bg-[var(--mid)] border border-[var(--border)] rounded-lg text-[var(--text)]"
        >
          <option value="">Select your experience</option>
          <option value="beginner">Beginner</option>
          <option value="intermediate">Intermediate</option>
          <option value="advanced">Advanced</option>
          <option value="expert">Expert</option>
        </select>
      </div>
    </div>
  )
}

function PreferencesStep({ data, onChange }: { data: any; onChange: (data: any) => void }) {
  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <label className="block text-sm font-medium text-[var(--text)] mb-2">
          Preferred Design Style
        </label>
        <select
          value={data.designStyle || ''}
          onChange={(e) => onChange({ designStyle: e.target.value })}
          className="w-full px-3 py-2 bg-[var(--mid)] border border-[var(--border)] rounded-lg text-[var(--text)]"
        >
          <option value="">Select your style</option>
          <option value="modern">Modern</option>
          <option value="minimal">Minimal</option>
          <option value="bold">Bold</option>
          <option value="elegant">Elegant</option>
          <option value="playful">Playful</option>
          <option value="corporate">Corporate</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-[var(--text)] mb-2">
          Industry
        </label>
        <select
          value={data.industry || ''}
          onChange={(e) => onChange({ industry: e.target.value })}
          className="w-full px-3 py-2 bg-[var(--mid)] border border-[var(--border)] rounded-lg text-[var(--text)]"
        >
          <option value="">Select your industry</option>
          <option value="saas">SaaS</option>
          <option value="ecommerce">E-commerce</option>
          <option value="portfolio">Portfolio</option>
          <option value="blog">Blog/Media</option>
          <option value="education">Education</option>
          <option value="healthcare">Healthcare</option>
          <option value="finance">Finance</option>
          <option value="other">Other</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-[var(--text)] mb-2">
          Primary Use Case
        </label>
        <select
          value={data.primaryUse || ''}
          onChange={(e) => onChange({ primaryUse: e.target.value })}
          className="w-full px-3 py-2 bg-[var(--mid)] border border-[var(--border)] rounded-lg text-[var(--text)]"
        >
          <option value="">Select your use case</option>
          <option value="landing-page">Landing Pages</option>
          <option value="dashboard">Dashboards</option>
          <option value="portfolio">Portfolio Sites</option>
          <option value="mobile-app">Mobile App UI</option>
          <option value="web-app">Web Applications</option>
          <option value="marketing">Marketing Materials</option>
        </select>
      </div>
    </div>
  )
}

function FirstProjectStep({ data, onChange }: { data: any; onChange: (data: any) => void }) {
  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <label className="block text-sm font-medium text-[var(--text)] mb-2">
          Project Name
        </label>
        <input
          type="text"
          value={data.name || ''}
          onChange={(e) => onChange({ name: e.target.value })}
          className="w-full px-3 py-2 bg-[var(--mid)] border border-[var(--border)] rounded-lg text-[var(--text)] placeholder-[var(--text-muted)]"
          placeholder="My First Design"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-[var(--text)] mb-2">
          Description (optional)
        </label>
        <textarea
          value={data.description || ''}
          onChange={(e) => onChange({ description: e.target.value })}
          className="w-full px-3 py-2 bg-[var(--mid)] border border-[var(--border)] rounded-lg text-[var(--text)] placeholder-[var(--text-muted)]"
          rows={3}
          placeholder="Describe what you want to create..."
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-[var(--text)] mb-2">
          Framework
        </label>
        <select
          value={data.framework || ''}
          onChange={(e) => onChange({ framework: e.target.value })}
          className="w-full px-3 py-2 bg-[var(--mid)] border border-[var(--border)] rounded-lg text-[var(--text)]"
        >
          <option value="">Select framework</option>
          <option value="html">HTML/CSS</option>
          <option value="react">React</option>
          <option value="vue">Vue</option>
          <option value="nextjs">Next.js</option>
        </select>
      </div>

      <div className="text-center">
        <Button className="bg-[var(--gold)] hover:bg-[var(--gold-light)] text-[var(--dark)]">
          <Rocket className="w-4 h-4 mr-2" />
          Create Project
        </Button>
      </div>
    </div>
  )
}

function TeamStep({ data, onChange }: { data: any; onChange: (data: any) => void }) {
  return (
    <div className="max-w-2xl mx-auto space-y-6 text-center">
      <div className="p-8 bg-[var(--mid)] rounded-lg border border-[var(--border)]">
        <Users className="w-12 h-12 text-[var(--gold)] mx-auto mb-4" />
        <h3 className="text-xl font-semibold text-[var(--text)] mb-2">
          Invite Your Team
        </h3>
        <p className="text-[var(--text-muted)] mb-6">
          DesignOS is better together. Invite team members to collaborate on designs.
        </p>
        
        <div className="space-y-4">
          <input
            type="email"
            placeholder="team@example.com"
            className="w-full px-3 py-2 bg-[var(--dark)] border border-[var(--border)] rounded-lg text-[var(--text)] placeholder-[var(--text-muted)]"
          />
          
          <Button variant="outline" className="w-full">
            <Users className="w-4 h-4 mr-2" />
            Add Team Member
          </Button>
        </div>
      </div>

      <p className="text-sm text-[var(--text-muted)]">
        You can always invite team members later from your dashboard.
      </p>
    </div>
  )
}

function ReadyStep({ data, onChange }: { data: any; onChange: (data: any) => void }) {
  return (
    <div className="text-center space-y-6">
      <div className="max-w-2xl mx-auto">
        <div className="w-20 h-20 bg-gradient-to-r from-[var(--gold)] to-[var(--gold-light)] rounded-full flex items-center justify-center mx-auto mb-6">
          <Star className="w-10 h-10 text-[var(--dark)]" />
        </div>
        
        <h2 className="text-2xl font-bold text-[var(--text)] mb-4">
          You're Ready to Create! 🎉
        </h2>
        
        <p className="text-[var(--text-muted)] mb-8">
          Your DesignOS account is set up and ready to go. Here's what you can do next:
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          <div className="p-4 bg-[var(--mid)] rounded-lg border border-[var(--border)]">
            <Zap className="w-6 h-6 text-[var(--gold)] mx-auto mb-2" />
            <h3 className="font-semibold text-[var(--text)] mb-1">Generate Designs</h3>
            <p className="text-sm text-[var(--text-muted)]">
              Use AI to create stunning designs instantly
            </p>
          </div>
          <div className="p-4 bg-[var(--mid)] rounded-lg border border-[var(--border)]">
            <Users className="w-6 h-6 text-blue-400 mx-auto mb-2" />
            <h3 className="font-semibold text-[var(--text)] mb-1">Collaborate</h3>
            <p className="text-sm text-[var(--text-muted)]">
              Work together with your team in real-time
            </p>
          </div>
        </div>

        <Button className="bg-[var(--gold)] hover:bg-[var(--gold-light)] text-[var(--dark)]">
          <ArrowRight className="w-4 h-4 mr-2" />
          Go to Dashboard
        </Button>
      </div>
    </div>
  )
}

// Update the step components
onboardingSteps[0].component = WelcomeStep
onboardingSteps[1].component = ProfileStep
onboardingSteps[2].component = PreferencesStep
onboardingSteps[3].component = FirstProjectStep
onboardingSteps[4].component = TeamStep
onboardingSteps[5].component = ReadyStep

