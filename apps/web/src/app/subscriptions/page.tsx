'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
// Using custom useAuth hook
import { useUnifiedAuth } from '@/hooks/use-unified-auth'
import { useRouter } from 'next/navigation'
import { SkipLink } from '@/components/accessibility/skip-link'
import { useScreenReader } from '@/hooks/use-accessibility'
import { Navigation } from '@/components/navigation'
import { Footer } from '@/components/footer'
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
  ArrowRight,
  Users,
  Shield,
  Rocket,
  HeadphonesIcon,
  Database,
  Globe,
  RefreshCw,
  AlertCircle,
  CheckCircle,
  Play
} from 'lucide-react'

const subscriptionPlans = [
  {
    id: 'free',
    name: 'Free',
    price: 0,
    yearlyPrice: 0,
    interval: 'month',
    popular: false,
    icon: Globe,
    description: 'Perfect for individuals getting started with AI-powered design',
    features: [
      { name: 'AI Design Generation', included: true, description: 'Generate up to 10 designs per month' },
      { name: 'Basic Templates', included: true, description: 'Access to starter template library' },
      { name: 'Export Options', included: true, description: 'HTML, CSS, and image exports' },
      { name: 'Community Support', included: true, description: 'Get help from our community forum' },
      { name: 'Cloud Storage', included: true, description: '1GB cloud storage for projects' },
      { name: 'Advanced AI Models', included: false, description: 'Access to premium AI models' },
      { name: 'Priority Generation', included: false, description: 'Faster processing times' },
      { name: 'Team Collaboration', included: false, description: 'Real-time team features' },
      { name: 'API Access', included: false, description: 'Developer API access' }
    ],
    limitations: [
      '10 AI generations per month',
      'Basic template library',
      'Community support only',
      '1GB cloud storage'
    ],
    cta: 'Get Started Free'
  },
  {
    id: 'pro',
    name: 'Pro',
    price: 29,
    yearlyPrice: 290,
    interval: 'month',
    popular: true,
    icon: Zap,
    description: 'For professional designers and freelancers who need advanced features',
    features: [
      { name: 'AI Design Generation', included: true, description: 'Unlimited designs per month' },
      { name: 'Premium Templates', included: true, description: 'Full template library with 500+ designs' },
      { name: 'Advanced Export Options', included: true, description: 'React, Vue, Next.js, and more' },
      { name: 'Priority Support', included: true, description: '24/7 email and chat support' },
      { name: 'Enhanced Cloud Storage', included: true, description: '50GB cloud storage for projects' },
      { name: 'Advanced AI Models', included: true, description: 'Access to GPT-4 and premium models' },
      { name: 'Priority Generation', included: true, description: '2x faster processing times' },
      { name: 'Version History', included: true, description: 'Unlimited version control' },
      { name: 'Custom Domains', included: true, description: 'Publish to your custom domains' }
    ],
    limitations: [],
    cta: 'Start Pro Trial',
    badge: 'Most Popular',
    savings: 'Save 20% with yearly billing'
  },
  {
    id: 'team',
    name: 'Team',
    price: 49,
    yearlyPrice: 490,
    interval: 'month',
    popular: false,
    icon: Users,
    description: 'For creative teams and agencies collaborating on design projects',
    features: [
      { name: 'Everything in Pro', included: true, description: 'All Pro features included' },
      { name: 'Team Collaboration', included: true, description: 'Real-time collaboration tools' },
      { name: 'Team Management', included: true, description: 'Add up to 10 team members' },
      { name: 'Shared Libraries', included: true, description: 'Team component and asset libraries' },
      { name: 'Advanced Permissions', included: true, description: 'Role-based access control' },
      { name: 'Team Analytics', included: true, description: 'Team usage and performance insights' },
      { name: 'Priority Support', included: true, description: 'Dedicated support channel' },
      { name: 'SSO Integration', included: true, description: 'Single sign-on for teams' }
    ],
    limitations: [
      '$10 per additional team member'
    ],
    cta: 'Start Team Trial',
    badge: 'Best for Teams'
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    price: 99,
    yearlyPrice: 990,
    interval: 'month',
    popular: false,
    icon: Shield,
    description: 'For large organizations with advanced security and compliance needs',
    features: [
      { name: 'Everything in Team', included: true, description: 'All Team features included' },
      { name: 'Unlimited Team Members', included: true, description: 'No limit on team size' },
      { name: 'Advanced Security', included: true, description: 'SSO, 2FA, and audit logs' },
      { name: 'Custom AI Training', included: true, description: 'Train AI models on your brand data' },
      { name: 'Dedicated Infrastructure', included: true, description: 'Private cloud environment' },
      { name: 'SLA Guarantee', included: true, description: '99.9% uptime service level agreement' },
      { name: 'Custom Integrations', included: true, description: 'API and webhook customizations' },
      { name: 'Compliance Support', included: true, description: 'GDPR, SOC2, and HIPAA compliance' }
    ],
    limitations: [],
    cta: 'Contact Sales',
    badge: 'Custom Solutions'
  }
]

const faqs = [
  {
    question: 'Can I change plans anytime?',
    answer: 'Yes! You can upgrade, downgrade, or cancel your subscription at any time. Changes take effect immediately, and we\'ll prorate any billing adjustments.'
  },
  {
    question: 'What payment methods do you accept?',
    answer: 'We accept all major credit cards (Visa, MasterCard, American Express), PayPal, and wire transfers for Enterprise plans.'
  },
  {
    question: 'Is there a free trial?',
    answer: 'Yes! Pro and Team plans include a 14-day free trial. No credit card required to start your trial.'
  },
  {
    question: 'Can I cancel my subscription?',
    answer: 'Absolutely. You can cancel your subscription at any time with no cancellation fees. Your access continues until the end of your billing period.'
  },
  {
    question: 'Do you offer discounts?',
    answer: 'We offer 20% off annual billing for Pro and Team plans. Students and nonprofits can apply for special discounts through our support team.'
  }
]

export default function SubscriptionsPage() {
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly')
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null)
  const { user, isSignedIn } = useUnifiedAuth()
  const router = useRouter()
  const { announce } = useScreenReader()

  useEffect(() => {
    if (isSignedIn === false) {
      router.replace('/sign-in')
      return
    }
  }, [isSignedIn, router])

  const handlePlanSelect = (planId: string) => {
    setSelectedPlan(planId)
    announce(`Selected ${planId} plan`)
  }

  const handleSubscribe = (planId: string) => {
    if (!user) return
    
    announce(`Subscribing to ${planId} plan...`)
    // In real implementation, this would redirect to checkout
    router.push(`/billing?plan=${planId}&cycle=${billingCycle}`)
  }

  const getPlanIcon = (icon: any) => {
    const Icon = icon
    return <Icon className="w-8 h-8" />
  }

  const currentPlan = user?.plan || 'free'

  return (
    <div className="pt-20 min-h-screen bg-[var(--dark)] text-[var(--text)]">
      <SkipLink />
      <Navigation />
      
      {/* Screen reader announcements */}
      <div aria-live="polite" aria-atomic="true" className="sr-only">
        {selectedPlan && `Selected ${selectedPlan} plan`}
      </div>

      {/* Hero Section */}
      <div className="bg-gradient-to-b from-[var(--dark2)] to-[var(--dark)] border-b border-[var(--border)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center">
            <div className="flex items-center justify-center mb-6">
              <Crown className="w-12 h-12 text-[var(--gold)] mr-4" />
              <h1 className="text-4xl md:text-5xl font-bold text-[var(--text)]">
                Choose Your Plan
              </h1>
            </div>
            <p className="text-xl text-[var(--text-muted)] max-w-3xl mx-auto mb-8">
              Unlock the full power of AI-powered design. Choose the plan that fits your needs and scale as you grow.
            </p>

            {/* Billing Cycle Toggle */}
            <div className="flex items-center justify-center space-x-4 mb-8">
              <span className="text-[var(--text-muted)]">Billing:</span>
              <div className="flex bg-[var(--mid)] rounded-lg p-1">
                <button
                  onClick={() => setBillingCycle('monthly')}
                  className={`px-4 py-2 rounded-md font-medium transition-colors ${
                    billingCycle === 'monthly'
                      ? 'bg-[var(--gold)] text-[var(--dark)]'
                      : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                  }`}
                >
                  Monthly
                </button>
                <button
                  onClick={() => setBillingCycle('yearly')}
                  className={`px-4 py-2 rounded-md font-medium transition-colors ${
                    billingCycle === 'yearly'
                      ? 'bg-[var(--gold)] text-[var(--dark)]'
                      : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                  }`}
                >
                  Yearly
                  <span className="ml-2 text-xs text-green-400">Save 20%</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Pricing Cards */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
          {subscriptionPlans.map((plan) => {
            const displayPrice = billingCycle === 'yearly' ? plan.yearlyPrice / 12 : plan.price
            const isCurrentPlan = currentPlan === plan.id
            
            return (
              <div
                key={plan.id}
                className={`relative bg-[var(--mid)]/30 rounded-2xl border-2 transition-all ${
                  plan.popular
                    ? 'border-[var(--gold)] ring-2 ring-[var(--gold)]/20'
                    : 'border-[var(--border)] hover:border-[var(--gold)]/50'
                } ${isCurrentPlan ? 'ring-2 ring-green-500/20 border-green-500/50' : ''}`}
              >
                {/* Popular Badge */}
                {plan.badge && (
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                    <span className="px-3 py-1 bg-[var(--gold)] text-[var(--dark)] text-xs font-medium rounded-full">
                      {plan.badge}
                    </span>
                  </div>
                )}

                {/* Current Plan Badge */}
                {isCurrentPlan && (
                  <div className="absolute -top-4 right-4">
                    <span className="px-3 py-1 bg-green-500 text-white text-xs font-medium rounded-full">
                      Current Plan
                    </span>
                  </div>
                )}

                <div className="p-6 h-full flex flex-col">
                  {/* Plan Icon */}
                  <div className="flex justify-center mb-4">
                    <div className={`p-3 rounded-xl ${plan.popular ? 'bg-[var(--gold)]/20 text-[var(--gold)]' : 'bg-[var(--mid)] text-[var(--text)]'}`}>
                      {getPlanIcon(plan.icon)}
                    </div>
                  </div>

                  {/* Plan Name */}
                  <h3 className="text-xl font-bold text-[var(--text)] text-center mb-2">
                    {plan.name}
                  </h3>

                  {/* Price */}
                  <div className="text-center mb-4">
                    {displayPrice === 0 ? (
                      <span className="text-3xl font-bold text-[var(--text)]">Free</span>
                    ) : (
                      <div>
                        <span className="text-4xl font-bold text-[var(--text)]">${displayPrice}</span>
                        <span className="text-[var(--text-muted)]">/{billingCycle === 'yearly' ? 'month' : 'mo'}</span>
                      </div>
                    )}
                    {billingCycle === 'yearly' && plan.yearlyPrice > 0 && (
                      <div className="text-sm text-green-400 mt-1">
                        {plan.savings}
                      </div>
                    )}
                  </div>

                  {/* Description */}
                  <p className="text-[var(--text-muted)] text-sm text-center mb-6">
                    {plan.description}
                  </p>

                  {/* Features */}
                  <div className="flex-1 space-y-3 mb-6">
                    {plan.features.map((feature, index) => (
                      <div key={index} className="flex items-start space-x-3">
                        <div className="mt-0.5">
                          {feature.included ? (
                            <CheckCircle className="w-4 h-4 text-green-400 flex-shrink-0" />
                          ) : (
                            <X className="w-4 h-4 text-gray-500 flex-shrink-0" />
                          )}
                        </div>
                        <div className="flex-1">
                          <div className={`text-sm font-medium ${feature.included ? 'text-[var(--text)]' : 'text-gray-500'}`}>
                            {feature.name}
                          </div>
                          <div className="text-xs text-[var(--text-muted)]">
                            {feature.description}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Limitations */}
                  {plan.limitations.length > 0 && (
                    <div className="mb-6 p-3 bg-[var(--dark)]/50 rounded-lg">
                      <div className="text-xs text-[var(--text-muted)]">
                        {plan.limitations.map((limitation, index) => (
                          <div key={index}>• {limitation}</div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* CTA Button */}
                  <div className="mt-auto">
                    {isCurrentPlan ? (
                      <button
                        disabled
                        className="w-full py-3 bg-green-500/20 text-green-400 font-medium rounded-lg border border-green-500/30 cursor-not-allowed"
                      >
                        <div className="flex items-center justify-center space-x-2">
                          <CheckCircle className="w-4 h-4" />
                          <span>Current Plan</span>
                        </div>
                      </button>
                    ) : plan.id === 'enterprise' ? (
                      <Link
                        href="/contact-sales"
                        className="block w-full py-3 bg-[var(--gold)] hover:bg-[var(--gold-light)] text-[var(--dark)] font-medium rounded-lg text-center transition-colors"
                      >
                        <div className="flex items-center justify-center space-x-2">
                          <span>{plan.cta}</span>
                          <ArrowRight className="w-4 h-4" />
                        </div>
                      </Link>
                    ) : (
                      <button
                        onClick={() => handleSubscribe(plan.id)}
                        className="w-full py-3 bg-[var(--gold)] hover:bg-[var(--gold-light)] text-[var(--dark)] font-medium rounded-lg transition-colors"
                      >
                        <div className="flex items-center justify-center space-x-2">
                          <Rocket className="w-4 h-4" />
                          <span>{plan.cta}</span>
                        </div>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        {/* Feature Comparison */}
        <div className="mb-16">
          <h2 className="text-2xl font-bold text-[var(--text)] text-center mb-8">
            Compare All Features
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full bg-[var(--mid)]/30 rounded-2xl border border-[var(--border)]">
              <thead>
                <tr className="border-b border-[var(--border)]">
                  <th className="text-left p-4 font-semibold text-[var(--text)]">Feature</th>
                  {subscriptionPlans.map((plan) => (
                    <th key={plan.id} className="text-center p-4 font-semibold text-[var(--text)]">
                      {plan.name}
                      {plan.popular && (
                        <div className="text-xs text-[var(--gold)] mt-1">Most Popular</div>
                      )}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[
                  { name: 'AI Generations', description: 'Monthly design generation limit' },
                  { name: 'Templates', description: 'Access to template library' },
                  { name: 'Cloud Storage', description: 'Project storage space' },
                  { name: 'Support', description: 'Customer support level' },
                  { name: 'Team Members', description: 'Number of team members allowed' },
                  { name: 'API Access', description: 'Developer API access' },
                  { name: 'Custom Domains', description: 'Publish to custom domains' },
                  { name: 'Advanced AI', description: 'Premium AI model access' }
                ].map((feature, rowIndex) => (
                  <tr key={rowIndex} className="border-b border-[var(--border)]">
                    <td className="p-4">
                      <div>
                        <div className="font-medium text-[var(--text)]">{feature.name}</div>
                        <div className="text-xs text-[var(--text-muted)]">{feature.description}</div>
                      </div>
                    </td>
                    {subscriptionPlans.map((plan) => {
                      const featureData = plan.features.find(f => f.name === feature.name)
                      const isIncluded = featureData?.included || false
                      
                      return (
                        <td key={plan.id} className="text-center p-4">
                          {isIncluded ? (
                            <CheckCircle className="w-5 h-5 text-green-400 mx-auto" />
                          ) : (
                            <X className="w-5 h-5 text-gray-500 mx-auto" />
                          )}
                        </td>
                      )
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* FAQ Section */}
        <div className="mb-16">
          <h2 className="text-2xl font-bold text-[var(--text)] text-center mb-8">
            Frequently Asked Questions
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {faqs.map((faq, index) => (
              <div key={index} className="bg-[var(--mid)]/30 rounded-2xl p-6 border border-[var(--border)]">
                <h3 className="text-lg font-semibold text-[var(--text)] mb-3">
                  {faq.question}
                </h3>
                <p className="text-[var(--text-muted)]">
                  {faq.answer}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* CTA Section */}
        <div className="text-center bg-gradient-to-r from-[var(--gold)]/10 to-[var(--gold-light)]/10 rounded-2xl p-8 border border-[var(--gold)]/20">
          <div className="flex items-center justify-center space-x-3 mb-4">
            <HeadphonesIcon className="w-8 h-8 text-[var(--gold)]" />
            <h3 className="text-2xl font-bold text-[var(--text)]">
              Need Help Choosing?
            </h3>
          </div>
          <p className="text-[var(--text-muted)] mb-6 max-w-2xl mx-auto">
            Our sales team can help you find the perfect plan for your needs. Get personalized recommendations and answers to your questions.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/contact-sales"
              className="flex items-center space-x-2 px-6 py-3 bg-[var(--gold)] hover:bg-[var(--gold-light)] text-[var(--dark)] font-medium rounded-lg transition-colors"
            >
              <Users className="w-4 h-4" />
              <span>Talk to Sales</span>
            </Link>
            <Link
              href="/demo"
              className="flex items-center space-x-2 px-6 py-3 bg-[var(--mid)] hover:bg-[var(--mid)]/80 text-[var(--text)] font-medium rounded-lg transition-colors border border-[var(--border)]"
            >
              <Play className="w-4 h-4" />
              <span>Schedule Demo</span>
            </Link>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  )
}

