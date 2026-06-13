"use client"

import { useState, useEffect, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { SkipLink } from '@/components/accessibility/skip-link'
import { Navigation } from '@/components/navigation'
import { Footer } from '@/components/footer'
import { useToast } from '@/components/ui/use-toast'
import { SubscriptionManager } from '@/components/billing/subscription-manager'
import { useBillingData } from '@/hooks/use-billing-data'
import { useUnifiedAuth } from '@/hooks/use-unified-auth'
import { RouteGuard } from '@/components/auth/route-guard'
import { 
  Crown,
  Check,
  X,
  CreditCard,
  Zap,
  Star,
  TrendingUp,
  Calendar,
  Settings,
  AlertTriangle
} from 'lucide-react'


function BillingPageContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const { plans, loading: plansLoading, error, config, faq, usage, currentPlan } = useBillingData()
  
  // Use unified auth system
  const { user, isSignedIn, isLoading, needsOnboarding } = useUnifiedAuth()

  const success = searchParams.get('success')
  const canceled = searchParams.get('canceled')

  useEffect(() => {
    if (isLoading || !isSignedIn) {
      return
    }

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
  }, [success, canceled, isSignedIn, isLoading, toast])

  const handleSubscribe = async (priceId: string) => {
    if (!user) return
    
    setLoading(true)
    
    try {
      // Call our production checkout API
      const response = await fetch('/api/billing/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': user?.id || '',
          'x-user-email': user?.email || '',
        },
        body: JSON.stringify({ priceId }),
      })
      
      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to create checkout session')
      }
      
      const { sessionId, url } = await response.json()
      
      // Redirect to Stripe Checkout
      window.location.href = url
      
    } catch (error) {
      toast({
        title: "Checkout Error",
        description: error instanceof Error ? error.message : "Failed to start checkout",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }


  return (
    <RouteGuard>
      <div className="pt-24 min-h-screen bg-[var(--dark)] text-[var(--text)]">
      <SkipLink />
      <Navigation />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-[var(--text)] mb-4">
            Choose Your Design Plan
          </h1>
          <p className="text-xl text-[var(--text-muted)] mb-6">
            Professional design tools for every scale
          </p>
          <div className="flex items-center justify-center space-x-8 text-sm text-[var(--text-muted)]">
            <div className="flex items-center">
              <Check className="w-4 h-4 text-green-400 mr-2" />
              No credit card required for Free plan
            </div>
            <div className="flex items-center">
              <Check className="w-4 h-4 text-green-400 mr-2" />
              Cancel anytime
            </div>
            <div className="flex items-center">
              <Check className="w-4 h-4 text-green-400 mr-2" />
              30-day money-back guarantee
            </div>
          </div>
        </div>

        {/* Billing Configuration Notice - Only show if Stripe is not configured */}
        {!config.stripeConfigured && (
          <Card className="mb-8 border-yellow-800/50 bg-yellow-900/20">
            <CardContent className="p-6">
              <div className="flex items-start space-x-3">
                <AlertTriangle className="w-6 h-6 text-yellow-400 flex-shrink-0 mt-1" />
                <div>
                  <h3 className="text-lg font-semibold text-yellow-300">Payment Processing Unavailable</h3>
                  <p className="text-yellow-400 mt-1">
                    Online payment processing is currently disabled. You can still use all free features of DesignOS without any limitations.
                  </p>
                  <p className="text-yellow-200 text-sm mt-2">
                    To enable paid plans, please configure Stripe payment processing.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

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
          {plans.map((plan) => (
            <Card 
              key={plan.id} 
              className={`relative ${
                plan.popular ? 'border-[var(--gold)] ring-2 ring-[var(--gold)]/50 bg-[var(--dark2)]' : 'border-[var(--border)] bg-[var(--dark2)]'
              } ${currentPlan?.id === plan.id ? 'ring-2 ring-[var(--gold)]/30' : ''}`}
            >
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                  <Badge className="bg-[var(--gold)] text-[var(--dark)]">
                    <Crown className="w-3 h-3 mr-1" />
                    Most Popular
                  </Badge>
                </div>
              )}
              
              <CardHeader className="text-center pb-4">
                {plan.description && (
                  <div className="text-sm text-[var(--text-muted)] mb-2">
                    {plan.description}
                  </div>
                )}
                {plan.price > 0 ? (
                  <div>
                    <div className="text-4xl font-bold text-[var(--text)]">
                      ${plan.price}
                    </div>
                    <div className="text-sm text-[var(--text-muted)]">
                      per {plan.interval || 'month'}
                    </div>
                  </div>
                ) : (
                  <div className="text-4xl font-bold text-[var(--text)]">
                    Free
                  </div>
                )}
                
                {plan.savings && (
                  <div className="text-sm text-green-400 font-medium">
                    {plan.savings}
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
                    currentPlan?.id === plan.id 
                      ? 'bg-[var(--mid)] cursor-not-allowed border-[var(--border)]' 
                      : plan.price > 0 
                        ? 'bg-[var(--gold)] text-[var(--dark)] hover:bg-[var(--gold-light)]' 
                        : 'bg-[var(--mid)] text-[var(--text)] border-[var(--border)]'
                  }`}
                  disabled={currentPlan?.id === plan.id || loading || (plan.price > 0 && !config.stripeConfigured)}
                  onClick={() => plan.price > 0 && plan.priceId && handleSubscribe(plan.priceId)}
                >
                  {loading ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : currentPlan?.id === plan.id ? (
                    'Current Plan'
                  ) : plan.price > 0 && !config.stripeConfigured ? (
                    'Payments Unavailable'
                  ) : plan.price > 0 ? (
                    <>
                      <CreditCard className="w-4 h-4 mr-2" />
                      Upgrade Now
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
                    {usage.aiGenerationsUsed}
                  </div>
                  <div className="text-sm text-[var(--text-muted)]">Generations Used</div>
                </div>
                <div className="text-center p-4 bg-[var(--mid)] rounded-lg border border-[var(--border)]">
                  <div className="text-2xl font-bold text-blue-400">
                    {usage.aiGenerationsLimit === Infinity ? 'Unlimited' : usage.aiGenerationsLimit}
                  </div>
                  <div className="text-sm text-[var(--text-muted)]">Generations Limit</div>
                </div>
                <div className="text-center p-4 bg-[var(--mid)] rounded-lg border border-[var(--border)]">
                  <div className="text-2xl font-bold text-green-400">
                    {usage.aiGenerationsLimit === Infinity ? 'Unlimited' : Math.max(0, usage.aiGenerationsLimit - usage.aiGenerationsUsed)}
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
            {faq.map((item, index) => (
              <div key={index}>
                <h4 className="font-medium mb-2 text-[var(--text)]">{item.question}</h4>
                <p className="text-sm text-[var(--text-muted)]">{item.answer}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
      <Footer />
    </div>
    </RouteGuard>
  )
}

export default function BillingPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <BillingPageContent />
    </Suspense>
  )
}

