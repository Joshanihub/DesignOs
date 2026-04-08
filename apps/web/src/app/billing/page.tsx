"use client"

import { useState, useEffect, Suspense } from 'react'
import { useUser } from '@clerk/nextjs'
import { useRouter, useSearchParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { SkipLink } from '@/components/accessibility/skip-link'
import { SettingsNavigation } from '@/components/navigation/SettingsNavigation'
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
    id: 'free',
    name: 'Free',
    price: 0,
    priceId: null,
    interval: 'month',
    popular: false,
    features: [
      '10 AI generations per month',
      'Basic design templates',
      'Export to HTML/CSS',
      'Community support',
      '1 project',
      'Basic analytics'
    ],
    limitations: [
      'Limited generations per month',
      'Basic templates only',
      'No priority support',
      'No collaboration features',
      'No custom branding'
    ]
  },
  {
    id: 'pro',
    name: 'Pro',
    price: 29,
    priceId: null, // Will be populated from Stripe
    interval: 'month',
    popular: true,
    savings: 'Save 20% with annual billing',
    features: [
      '100 AI generations per month',
      'Premium design templates',
      'Export to React, Vue, Next.js',
      'Priority email support',
      'Unlimited projects',
      'Advanced analytics',
      'Custom domain publishing',
      'Component library access'
    ],
    limitations: []
  },
  {
    id: 'team',
    name: 'Team',
    price: 49,
    priceId: null, // Will be populated from Stripe
    interval: 'month',
    popular: false,
    savings: 'Perfect for small teams',
    features: [
      '500 AI generations per month',
      'Everything in Pro',
      'Team collaboration',
      'Real-time editing',
      'Comments & annotations',
      '5 team members',
      'Team project sharing',
      'Version control',
      'White-label options'
    ],
    limitations: [
      'Additional members $10/month'
    ]
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    price: 99,
    priceId: null, // Will be populated from Stripe
    interval: 'month',
    popular: false,
    savings: 'Custom solutions for large teams',
    features: [
      'Unlimited AI generations',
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
  const { user, isSignedIn } = useUser()
  const router = useRouter()
  const searchParams = useSearchParams()
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const [displayPlans, setDisplayPlans] = useState(plans)

  const success = searchParams.get('success')
  const canceled = searchParams.get('canceled')

  useEffect(() => {
    if (isSignedIn === false) {
      router.replace('/sign-in')
      return
    }

    if (!isSignedIn) {
      return
    }

    // Fetch Stripe products
    fetch('/api/stripe/products')
      .then(res => res.json())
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
      .catch(err => console.error('Failed to fetch products:', err))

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
  }, [success, canceled, isSignedIn, router, toast])

  if (!isSignedIn) {
    return null
  }

  const handleSubscribe = async (priceId: string) => {
    if (!user) return

    setLoading(true)
    try {
      const response = await fetch('/api/stripe/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          priceId,
          userId: user.id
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

  const currentPlan = user?.publicMetadata?.plan || 'free'

  return (
    <div className="pt-20 min-h-screen bg-[var(--dark)] text-[var(--text)]">
      <SkipLink />
      <SettingsNavigation />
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
                      <div className="flex items-center text-sm text-[var(--text-muted)]">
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
        {user && (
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
                    {user.publicMetadata?.aiGenerationsUsed as number || 0}
                  </div>
                  <div className="text-sm text-[var(--text-muted)]">Generations Used</div>
                </div>
                <div className="text-center p-4 bg-[var(--mid)] rounded-lg border border-[var(--border)]">
                  <div className="text-2xl font-bold text-blue-400">
                    {user.publicMetadata?.aiGenerationsLimit as number || 10}
                  </div>
                  <div className="text-sm text-[var(--text-muted)]">Generations Limit</div>
                </div>
                <div className="text-center p-4 bg-[var(--mid)] rounded-lg border border-[var(--border)]">
                  <div className="text-2xl font-bold text-green-400">
                    {Math.max(0, (user.publicMetadata?.aiGenerationsLimit as number || 10) - (user.publicMetadata?.aiGenerationsUsed as number || 0))}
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
