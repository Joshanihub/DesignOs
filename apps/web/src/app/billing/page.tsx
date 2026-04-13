"use client"

import { useState, useEffect, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { SkipLink } from '@/components/accessibility/skip-link'
import { BillingNavigation } from '@/components/navigation'
import { useToast } from '@/components/ui/use-toast'
import { SubscriptionManager } from '@/components/billing/subscription-manager'
import { 
  Crown,
  Check,
  X,
  CreditCard,
  Zap,
  Star,
  TrendingUp,
  Calendar,
  Settings
} from 'lucide-react'

const plans = [
  {
    id: 'unlimited',
    name: 'Unlimited',
    price: 0,
    priceId: null,
    interval: 'month',
    popular: true,
    features: [
      '∞ Unlimited AI generations',
      'All design templates',
      'Export to HTML/CSS/React/Vue',
      'Community support',
      'Unlimited projects',
      'Advanced analytics',
      'Custom domain publishing',
      'Component library access',
      'Multiple AI providers',
      'API key management'
    ],
    limitations: [
      'Add your own API keys for best performance',
      'Provider rate limits may apply'
    ]
  },
  {
    id: 'pro',
    name: 'Pro (Coming Soon)',
    price: 29,
    priceId: null, // Will be populated from Stripe
    interval: 'month',
    popular: false,
    savings: 'Enhanced features & support',
    features: [
      '∞ Unlimited AI generations',
      'Everything in Unlimited',
      'Priority email support',
      'Advanced collaboration',
      'Custom branding',
      'White-label options',
      'Dedicated support',
      'Advanced integrations'
    ],
    limitations: []
  },
  {
    id: 'team',
    name: 'Team (Coming Soon)',
    price: 49,
    priceId: null, // Will be populated from Stripe
    interval: 'month',
    popular: false,
    savings: 'Perfect for growing teams',
    features: [
      '∞ Unlimited AI generations',
      'Everything in Pro',
      'Team collaboration workspace',
      'Real-time editing',
      'Comments & annotations',
      'Unlimited team members',
      'Team project sharing',
      'Version control',
      'Advanced admin controls'
    ],
    limitations: []
  },
  {
    id: 'enterprise',
    name: 'Enterprise (Coming Soon)',
    price: 99,
    priceId: null, // Will be populated from Stripe
    interval: 'month',
    popular: false,
    savings: 'Custom solutions for large teams',
    features: [
      '∞ Unlimited AI generations',
      'Everything in Team',
      'Unlimited team members',
      'Advanced security (SSO)',
      'Custom integrations',
      'Dedicated account manager',
      'SLA guarantee',
      'Custom training',
      'API access',
      'On-premise option'
    ],
    limitations: []
  }
]

function BillingPageContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const [displayPlans, setDisplayPlans] = useState(plans)
  
  // Manual auth state (working approach from dashboard and settings)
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

  const success = searchParams.get('success')
  const canceled = searchParams.get('canceled')

  // Manual auth check (working approach from dashboard and settings)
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
    if (authState.isLoading || !authState.isSignedIn) {
      return
    }

    // Fetch Stripe products
    fetch('/api/stripe/products', {
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      }
    })
      .then(res => {
        if (!res.ok) {
          throw new Error(`HTTP error! status: ${res.status}`)
        }
        return res.json()
      })
      .then(data => {
        // Update plans with real pricing data
        const updatedPlans = plans.map(plan => {
          if (plan.id === 'pro') {
            const proProduct = data.products.find((p: any) => 
              p.name?.toLowerCase().includes('pro') || p.prices?.[0]?.amount === 2900
            )
            if (proProduct?.prices?.[0]) {
              return {
                ...plan,
                priceId: proProduct.prices[0].id,
                price: proProduct.prices[0].amount / 100
              }
            }
          } else if (plan.id === 'team') {
            const teamProduct = data.products.find((p: any) => 
              p.name?.toLowerCase().includes('team') || p.prices?.[0]?.amount === 4900
            )
            if (teamProduct?.prices?.[0]) {
              return {
                ...plan,
                priceId: teamProduct.prices[0].id,
                price: teamProduct.prices[0].amount / 100
              }
            }
          } else if (plan.id === 'enterprise') {
            const enterpriseProduct = data.products.find((p: any) => 
              p.name?.toLowerCase().includes('enterprise') || p.prices?.[0]?.amount === 9900
            )
            if (enterpriseProduct?.prices?.[0]) {
              return {
                ...plan,
                priceId: enterpriseProduct.prices[0].id,
                price: enterpriseProduct.prices[0].amount / 100
              }
            }
          }
          return plan
        })
        setDisplayPlans(updatedPlans)
      })
      .catch(error => {
        console.error('Error fetching Stripe products:', error)
        // Keep using default plans if Stripe API fails
      })

    // Show notifications based on URL params
    if (success === 'true') {
      toast({
        title: "Payment Successful!",
        description: "Your subscription has been activated.",
      })
    } else if (canceled === 'true') {
      toast({
        title: "Payment Canceled",
        description: "Your subscription was not activated.",
        variant: "destructive",
      })
    }
  }, [success, canceled, authState.isSignedIn, router, toast])

  // Check authentication and loading state
  if (authState.isLoading) {
    return (
      <div className="pt-24 min-h-screen bg-[var(--dark)] text-[var(--text)]">
        <SkipLink />
        <div className="flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[var(--gold)] mx-auto mb-4"></div>
            <p>Loading authentication...</p>
          </div>
        </div>
      </div>
    )
  }

  if (!authState.isSignedIn) {
    return (
      <div className="pt-24 min-h-screen bg-[var(--dark)] text-[var(--text)]">
        <SkipLink />
        <div className="flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-[var(--gold)] mb-4">Authentication Required</h1>
            <p className="mb-4">Please sign in to access billing.</p>
            <button 
              onClick={() => router.push('/sign-in')}
              className="px-4 py-2 bg-[var(--gold)] text-[var(--dark)] rounded hover:bg-[var(--gold-light)]"
            >
              Go to Sign-in
            </button>
          </div>
        </div>
      </div>
    )
  }

  const handleSubscribe = async (priceId: string) => {
    if (!authState.user) return

    setLoading(true)
    try {
      const response = await fetch('/api/stripe/checkout', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': authState.user.id
        },
        body: JSON.stringify({
          priceId,
          user_id: authState.user.id
        })
      })

      const data = await response.json()
      
      if (data.sessionId) {
        // Redirect to Stripe Checkout
        const { loadStripe } = await import('@stripe/stripe-js')
        const stripe = await loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!)
        if (stripe) {
          await stripe.redirectToCheckout({ sessionId: data.sessionId })
        } else {
          throw new Error('Failed to load Stripe')
        }
      } else {
        throw new Error(data.error || 'Failed to create checkout session')
      }
    } catch (error) {
      console.error('Subscription error:', error)
      setLoading(false)
    }
  }

  const currentPlan = authState.user?.publicMetadata?.plan ?? 'free'

  return (
    <div className="pt-24 min-h-screen bg-[var(--dark)] text-[var(--text)]">
      <SkipLink />
      <BillingNavigation />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-[var(--text)] mb-4">
            Choose Your Plan
          </h1>
          <p className="text-xl text-[var(--text-muted)]">
            Unlock unlimited design possibilities with DesignOS Pro
          </p>
        </div>

        {/* Status Messages */}
        {success === 'true' && (
          <Card className="mb-8 border-green-800/50 bg-green-900/20">
            <CardContent className="p-6 text-center">
              <Check className="w-8 h-8 text-green-400 mx-auto mb-2" />
              <h3 className="text-lg font-semibold text-green-300">Payment Successful!</h3>
              <p className="text-green-400">Your subscription has been activated.</p>
            </CardContent>
          </Card>
        )}

        {canceled === 'true' && (
          <Card className="mb-8 border-yellow-800/50 bg-yellow-900/20">
            <CardContent className="p-6 text-center">
              <X className="w-8 h-8 text-yellow-400 mx-auto mb-2" />
              <h3 className="text-lg font-semibold text-yellow-300">Payment Canceled</h3>
              <p className="text-yellow-400">Your subscription was not activated.</p>
            </CardContent>
          </Card>
        )}

        {/* Subscription Management */}
        <div className="mb-12">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-[var(--text)]">
              <Settings className="w-6 h-6 mr-2 inline text-[var(--gold)]" />
              Subscription Management
            </h2>
          </div>
          <SubscriptionManager />
        </div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
          {displayPlans.map((plan) => (
            <Card 
              key={plan.id} 
              className={`relative ${
                (plan as any).popular ? 'border-[var(--gold)] ring-2 ring-[var(--gold)]/50 bg-[var(--dark2)]' : 'border-[var(--border)] bg-[var(--dark2)]'
              } ${currentPlan === plan.id ? 'ring-2 ring-[var(--gold)]/30' : ''}`}
            >
              {(plan as any).popular && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                  <Badge className="bg-[var(--gold)] text-[var(--dark)]">
                    <Crown className="w-3 h-3 mr-1" />
                    Most Popular
                  </Badge>
                </div>
              )}
              
              <CardHeader className="text-center pb-4">
                {plan.price > 0 ? (
                  <div>
                    <div className="text-4xl font-bold text-[var(--text)]">
                      ${plan.price}
                    </div>
                    <div className="text-sm text-[var(--text-muted)]">
                      per {(plan as any).interval || 'month'}
                    </div>
                  </div>
                ) : (
                  <div className="text-4xl font-bold text-[var(--text)]">
                    Free
                  </div>
                )}
                
                {(plan as any).savings && (
                  <div className="text-sm text-green-400 font-medium">
                    {(plan as any).savings}
                  </div>
                )}
              </CardHeader>

              <CardContent className="space-y-4">
                {/* Features */}
                <div className="space-y-3">
                  {plan.features.map((feature, index) => (
                    <div key={index} className="flex items-center">
                      <Check className="w-4 h-4 text-green-400 mr-3 flex-shrink-0" />
                      <span className="text-sm text-[var(--text)]">{feature}</span>
                    </div>
                  ))}
                </div>

                {/* Limitations */}
                {plan.limitations && (
                  <div className="space-y-2 pt-4 border-t">
                    {plan.limitations.map((limitation, index) => (
                      <div key={index} className="flex items-center text-sm text-[var(--text-muted)]">
                        <X className="w-3 h-3 mr-2" />
                        {limitation}
                      </div>
                    ))}
                  </div>
                )}

                {/* CTA Button */}
                <Button 
                  className={`w-full ${
                    currentPlan === plan.id 
                      ? 'bg-[var(--mid)] cursor-not-allowed border-[var(--border)]' 
                      : plan.price > 0 
                        ? 'bg-[var(--gold)] hover:bg-[var(--gold-light)] text-[var(--dark)] border-0' 
                        : 'bg-[var(--mid)] text-[var(--text)] border-[var(--border)]'
                  }`}
                  disabled={currentPlan === plan.id || loading}
                  onClick={() => plan.priceId && handleSubscribe(plan.priceId)}
                >
                  {loading ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : currentPlan === plan.id ? (
                    'Current Plan'
                  ) : plan.price > 0 ? (
                    <>
                      <CreditCard className="w-4 h-4 mr-2" />
                      Subscribe Now
                    </>
                  ) : (
                    'Current Plan'
                  )}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Usage Stats */}
        {authState.user && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <TrendingUp className="w-5 h-5 mr-2 text-[var(--gold)]" />
                Current Usage
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center p-4 bg-[var(--mid)] rounded-lg border border-[var(--border)]">
                  <div className="text-2xl font-bold text-[var(--gold)]">
                    {authState.user?.publicMetadata?.aiGenerationsUsed ?? 0}
                  </div>
                  <div className="text-sm text-[var(--text-muted)]">Generations Used</div>
                </div>
                <div className="text-center p-4 bg-[var(--mid)] rounded-lg border border-[var(--border)]">
                  <div className="text-2xl font-bold text-blue-400">
                    {authState.user?.publicMetadata?.aiGenerationsLimit ?? 10}
                  </div>
                  <div className="text-sm text-[var(--text-muted)]">Generations Limit</div>
                </div>
                <div className="text-center p-4 bg-[var(--mid)] rounded-lg border border-[var(--border)]">
                  <div className="text-2xl font-bold text-green-400">
                    {Math.max(0, (authState.user?.publicMetadata?.aiGenerationsLimit ?? 10) - (authState.user?.publicMetadata?.aiGenerationsUsed ?? 0))}
                  </div>
                  <div className="text-sm text-[var(--text-muted)]">Generations Left</div>
                </div>
              </div>
              
              <div className="mt-6 text-center">
                <p className="text-sm text-[var(--text-muted)]">
                  <Calendar className="w-4 h-4 inline mr-2" />
                  Resets on the 1st of each month
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* FAQ Section */}
        <Card>
          <CardHeader>
            <CardTitle>Frequently Asked Questions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <h4 className="font-medium mb-2 text-[var(--text)]">Can I change plans anytime?</h4>
              <p className="text-sm text-[var(--text-muted)]">
                Yes, you can upgrade or downgrade your plan at any time. Changes take effect immediately.
              </p>
            </div>
            <div>
              <h4 className="font-medium mb-2 text-[var(--text)]">What happens if I exceed my AI generation limit?</h4>
              <p className="text-sm text-[var(--text-muted)]">
                Free plan users will need to wait until the next month or upgrade to Pro for unlimited generations.
              </p>
            </div>
            <div>
              <h4 className="font-medium mb-2 text-[var(--text)]">Do you offer refunds?</h4>
              <p className="text-sm text-[var(--text-muted)]">
                Yes, we offer a 30-day money-back guarantee for all paid plans.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default function BillingPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <BillingPageContent />
    </Suspense>
  )
}
