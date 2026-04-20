"use client"

import { z } from 'zod'

// Billing plan schema
export const BillingPlanSchema = z.object({
  id: z.string(),
  name: z.string(),
  price: z.number(),
  priceId: z.string().nullable(),
  interval: z.string(),
  popular: z.boolean().default(false),
  description: z.string().nullable(),
  savings: z.string().nullable(),
  features: z.array(z.string()),
  limitations: z.array(z.string()).optional(),
  stripeProductId: z.string().nullable(),
})

export type BillingPlan = z.infer<typeof BillingPlanSchema>

// Default billing plans (fallback when Stripe is not configured)
export const getDefaultBillingPlans = (): BillingPlan[] => [
  {
    id: 'free',
    name: 'Free',
    price: 0,
    priceId: null,
    interval: 'month',
    popular: false,
    description: 'Perfect for trying out DesignOS',
    savings: null,
    features: [
      '3 projects',
      '10 AI generations per month',
      'Basic design templates',
      'Export to HTML/CSS only',
      'Community support',
      'Public gallery access',
      'Basic analytics'
    ],
    limitations: [
      'Limited to 3 projects',
      '10 AI generations per month',
      'Basic export formats only',
      'Community support only'
    ],
    stripeProductId: null,
  },
  {
    id: 'pro',
    name: 'Pro',
    price: 19,
    priceId: null,
    interval: 'month',
    popular: true,
    description: 'For professional designers and creators',
    savings: 'Most popular choice',
    features: [
      'Unlimited projects',
      '200 AI generations per month',
      'All design templates (200+)',
      'Export to HTML/CSS/React/Vue/Next.js',
      'Priority email support',
      'Custom domain publishing',
      'Advanced analytics',
      'Component library access',
      'Multiple AI providers',
      'API key management',
      'Version history (30 days)',
      'No DesignOS watermark'
    ],
    limitations: [
      '200 AI generations per month limit',
      'Email support only'
    ],
    stripeProductId: null,
  },
  {
    id: 'team',
    name: 'Team',
    price: 49,
    priceId: null,
    interval: 'month',
    popular: false,
    description: 'For teams and agencies',
    savings: 'Perfect for growing teams',
    features: [
      'Everything in Pro',
      '5 team members included',
      '500 AI generations per month',
      'Team collaboration workspace',
      'Real-time editing',
      'Comments & annotations',
      'Team project sharing',
      'Version control',
      'Advanced admin controls',
      'Team branding kit',
      'Priority support'
    ],
    limitations: [
      '5 team members included',
      '500 AI generations per month limit'
    ],
    stripeProductId: null,
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    price: 99,
    priceId: null,
    interval: 'month',
    popular: false,
    description: 'For large organizations',
    savings: 'Custom solutions for large teams',
    features: [
      'Everything in Team',
      'Unlimited team members',
      'Unlimited AI generations',
      'Advanced security (SSO/SAML)',
      'Custom integrations',
      'Dedicated account manager',
      'SLA guarantee (99.9%)',
      'Custom training sessions',
      'Full API access',
      'On-premise option available',
      'Custom contracts',
      '24/7 phone support'
    ],
    limitations: [
      'Custom pricing for very large teams'
    ],
    stripeProductId: null,
  }
]

// FAQ items
export const getBillingFAQ = () => [
  {
    question: "Can I change plans anytime?",
    answer: "Yes, you can upgrade or downgrade your plan at any time. Changes take effect immediately."
  },
  {
    question: "What happens if I exceed my AI generation limit?",
    answer: "Free plan users will need to wait until the next month or upgrade to Pro for unlimited generations."
  },
  {
    question: "Do you offer refunds?",
    answer: "Yes, we offer a 30-day money-back guarantee for all paid plans."
  },
  {
    question: "Can I cancel my subscription?",
    answer: "Yes, you can cancel your subscription at any time. Your access will continue until the end of the billing period."
  },
  {
    question: "What payment methods do you accept?",
    answer: "We accept all major credit cards, debit cards, and selected payment methods through Stripe."
  },
  {
    question: "Is my data secure?",
    answer: "Yes, we use industry-standard encryption and security measures to protect your data."
  }
]

// Billing configuration
export const getBillingConfig = () => {
  const publishableKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY
  
  return {
    stripeConfigured: !!(publishableKey && 
      (publishableKey.startsWith('pk_') || publishableKey.startsWith('rk_')) && 
      !publishableKey.includes('51234567890abcdef') && // Exclude placeholder keys
      publishableKey.includes('51SpssqAaMKo2GQNMbgPX6HYDbc2odCpp3h1V00adpVl0pEp4c6IC02gHpnnXoBvPs8SiLZKCaU0npFUmuqWmUri700i2Ja0PbQ') // Real key check
    ),
    supportEmail: 'support@designos.com',
    refundPolicy: '30-day money-back guarantee',
    billingCycle: 'monthly',
    currency: 'USD',
    trialDays: 14,
  }
}

// Usage limits by plan
export const getPlanLimits = (planId: string) => {
  const limits = {
    free: {
      projects: 3,
      aiGenerations: 10,
      teamMembers: 1,
      customDomains: 0,
      apiAccess: false,
      prioritySupport: false,
    },
    pro: {
      projects: Infinity,
      aiGenerations: 200,
      teamMembers: 1,
      customDomains: 1,
      apiAccess: true,
      prioritySupport: false,
    },
    team: {
      projects: Infinity,
      aiGenerations: 500,
      teamMembers: 5,
      customDomains: 3,
      apiAccess: true,
      prioritySupport: true,
    },
    enterprise: {
      projects: Infinity,
      aiGenerations: Infinity,
      teamMembers: Infinity,
      customDomains: Infinity,
      apiAccess: true,
      prioritySupport: true,
    },
  }
  
  return limits[planId as keyof typeof limits] || limits.free
}

// Feature comparison
export const getFeatureComparison = () => [
  {
    feature: 'Projects',
    free: '3',
    pro: 'Unlimited',
    team: 'Unlimited',
    enterprise: 'Unlimited',
  },
  {
    feature: 'AI Generations',
    free: '10/month',
    pro: '200/month',
    team: '500/month',
    enterprise: 'Unlimited',
  },
  {
    feature: 'Team Members',
    free: '1',
    pro: '1',
    team: '5',
    enterprise: 'Unlimited',
  },
  {
    feature: 'Custom Domains',
    free: 'No',
    pro: '1',
    team: '3',
    enterprise: 'Unlimited',
  },
  {
    feature: 'API Access',
    free: 'No',
    pro: 'Yes',
    team: 'Yes',
    enterprise: 'Yes',
  },
  {
    feature: 'Priority Support',
    free: 'No',
    pro: 'No',
    team: 'Yes',
    enterprise: '24/7 Support',
  },
  {
    feature: 'Version History',
    free: '7 days',
    pro: '30 days',
    team: '90 days',
    enterprise: 'Unlimited',
  },
]
