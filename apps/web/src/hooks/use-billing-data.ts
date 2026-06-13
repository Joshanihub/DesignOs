"use client"

import { useState, useEffect } from 'react'
import { useUnifiedAuth } from './use-unified-auth'
import { BillingPlan, getDefaultBillingPlans, getBillingFAQ, getBillingConfig, getPlanLimits } from '@/lib/data/billing-data'

interface UseBillingDataReturn {
  plans: BillingPlan[]
  loading: boolean
  error: string | null
  refreshPlans: () => void
  config: ReturnType<typeof getBillingConfig>
  faq: ReturnType<typeof getBillingFAQ>
  getPlanLimits: (planId: string) => ReturnType<typeof getPlanLimits>
  currentPlan: BillingPlan | null
  usage: {
    projectsUsed: number
    projectsLimit: number
    aiGenerationsUsed: number
    aiGenerationsLimit: number
    teamMembersUsed: number
    teamMembersLimit: number
  }
}

export function useBillingData(): UseBillingDataReturn {
  const { user, isSignedIn } = useUnifiedAuth()
  const [plans, setPlans] = useState<BillingPlan[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchPlansFromStripe = async () => {
    try {
      setLoading(true)
      setError(null)

      const response = await fetch('/api/billing/products', {
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        }
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data = await response.json()
      
      if (data.error === 'Stripe is not configured') {
        setPlans(getDefaultBillingPlans())
        return
      }

      if (data.error) {
        throw new Error(data.error)
      }

      // Update plans with real Stripe data
      const updatedPlans = getDefaultBillingPlans().map(plan => {
        if (plan.id === 'pro') {
          const proProduct = data.products.find((p: any) => 
            p.name?.toLowerCase().includes('pro') || p.prices?.[0]?.amount === 1900
          )
          if (proProduct?.prices?.[0]) {
            return {
              ...plan,
              priceId: proProduct.prices[0].id,
              price: proProduct.prices[0].amount / 100,
              stripeProductId: proProduct.id,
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
              price: teamProduct.prices[0].amount / 100,
              stripeProductId: teamProduct.id,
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
              price: enterpriseProduct.prices[0].amount / 100,
              stripeProductId: enterpriseProduct.id,
            }
          }
        }
        return plan
      })

      setPlans(updatedPlans)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch billing plans'
      console.error('Failed to fetch billing plans:', err)
      setError(message)
      // Fall back to default plans only on real errors
      setPlans(getDefaultBillingPlans())
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (isSignedIn) {
      fetchPlansFromStripe()
    } else {
      // Set default plans for non-signed in users
      setPlans(getDefaultBillingPlans())
      setLoading(false)
    }
  }, [isSignedIn])

  const currentPlanId = user?.publicMetadata?.plan || 'free'
  const currentPlan = plans.find(p => p.id === currentPlanId) || plans[0] || getDefaultBillingPlans()[0]

  const usage = {
    projectsUsed: user?.publicMetadata?.projectsUsed || 0,
    projectsLimit: getPlanLimits(currentPlanId).projects,
    aiGenerationsUsed: user?.publicMetadata?.aiGenerationsUsed || 0,
    aiGenerationsLimit: getPlanLimits(currentPlanId).aiGenerations,
    teamMembersUsed: user?.publicMetadata?.teamMembersUsed || 0,
    teamMembersLimit: getPlanLimits(currentPlanId).teamMembers,
  }

  return {
    plans,
    loading,
    error,
    refreshPlans: fetchPlansFromStripe,
    config: getBillingConfig(),
    faq: getBillingFAQ(),
    getPlanLimits,
    currentPlan,
    usage,
  }
}
